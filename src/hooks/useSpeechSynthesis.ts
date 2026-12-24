import { useCallback, useEffect, useRef, useState } from 'react';

interface UseSpeechSynthesisOptions {
  enabled: boolean;
  voiceUri: string;
  rate: number;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
}

export function useSpeechSynthesis({
  enabled,
  voiceUri,
  rate,
  onSpeechStart,
  onSpeechEnd,
}: UseSpeechSynthesisOptions) {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeText, setActiveText] = useState('');

  const onStartRef = useRef(onSpeechStart);
  const onEndRef = useRef(onSpeechEnd);

  useEffect(() => {
    onStartRef.current = onSpeechStart;
    onEndRef.current = onSpeechEnd;
  }, [onSpeechStart, onSpeechEnd]);

  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speakSeqRef = useRef(0);

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const englishOnly = all.filter((v) => /^en([-_]|$)/i.test(v.lang));
      englishOnly.sort((a, b) => {
        if (a.localService !== b.localService) return a.localService ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
      setVoices(englishOnly);
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const clearTimers = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (speakDelayTimerRef.current) {
      clearTimeout(speakDelayTimerRef.current);
      speakDelayTimerRef.current = null;
    }
    if (resumeIntervalRef.current) {
      clearInterval(resumeIntervalRef.current);
      resumeIntervalRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    speakSeqRef.current += 1;
    clearTimers();
    activeUtteranceRef.current = null;
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setActiveText('');
  }, [clearTimers, isSupported]);

  useEffect(() => {
    if (!enabled && isSupported) {
      speakSeqRef.current += 1;
      clearTimers();
      activeUtteranceRef.current = null;
      window.speechSynthesis.cancel();
    }
  }, [clearTimers, enabled, isSupported]);

  const speak = useCallback(
    (text: string, overrideRate?: number) => {
      const clean = text.trim();
      if (!clean) return;

      if (!isSupported || !enabled) {
        onEndRef.current?.();
        return;
      }

      const seq = ++speakSeqRef.current;
      clearTimers();

      const startUtterance = (allowVoiceFallback: boolean) => {
        if (seq !== speakSeqRef.current) return;

        const utterance = new SpeechSynthesisUtterance(clean);
        activeUtteranceRef.current = utterance;

        const availableVoices =
          voices.length > 0
            ? voices
            : window.speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));

        if (allowVoiceFallback) {
          const chosenVoice =
            availableVoices.find((v) => v.voiceURI === voiceUri) ??
            availableVoices.find((v) => v.localService && v.lang === 'en-US') ??
            availableVoices.find((v) => v.localService) ??
            availableVoices.find((v) => v.lang === 'en-US') ??
            availableVoices[0];

          if (chosenVoice) {
            utterance.voice = chosenVoice;
            utterance.lang = chosenVoice.lang;
          } else {
            utterance.lang = 'en-US';
          }
        } else {
          utterance.lang = 'en-US';
        }

        const appliedRate = Math.max(0.65, Math.min(1.5, overrideRate ?? rate));
        utterance.rate = appliedRate;
        utterance.pitch = 1.0;

        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimers();
          if (activeUtteranceRef.current === utterance) {
            activeUtteranceRef.current = null;
          }
          if (seq === speakSeqRef.current) {
            setIsSpeaking(false);
            setActiveText('');
            onEndRef.current?.();
          }
        };

        utterance.onstart = () => {
          if (seq !== speakSeqRef.current) return;
          setIsSpeaking(true);
          setActiveText(clean);
          onStartRef.current?.();
        };

        utterance.onend = finish;

        utterance.onerror = (ev) => {
          // If a specific selected/remote voice errored on first try, retry once with default voice
          if (
            allowVoiceFallback &&
            ev.error !== 'canceled' &&
            ev.error !== 'interrupted' &&
            seq === speakSeqRef.current
          ) {
            finished = true;
            clearTimers();
            startUtterance(false);
            return;
          }
          finish();
        };

        // Safety timeout if browser speechSynthesis silently drops onend
        const estimatedMs = Math.max(3500, Math.round((clean.length * 80) / appliedRate) + 3000);
        fallbackTimerRef.current = setTimeout(finish, estimatedMs);

        // Chrome bug workaround: keep paused queue unpaused during longer utterances
        resumeIntervalRef.current = setInterval(() => {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        }, 5000);

        setIsSpeaking(true);
        setActiveText(clean);
        onStartRef.current?.();

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      };

      // Chrome silently cancels newly queued utterances if cancel() runs on the exact same tick
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        speakDelayTimerRef.current = setTimeout(() => {
          startUtterance(true);
        }, 65);
      } else {
        startUtterance(true);
      }
    },
    [clearTimers, enabled, isSupported, rate, voiceUri, voices],
  );

  useEffect(() => {
    return () => {
      speakSeqRef.current += 1;
      clearTimers();
      activeUtteranceRef.current = null;
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearTimers, isSupported]);

  return {
    isSupported,
    voices,
    isSpeaking: enabled && isSpeaking,
    activeText: enabled ? activeText : '',
    speak,
    stopSpeaking,
  };
}
