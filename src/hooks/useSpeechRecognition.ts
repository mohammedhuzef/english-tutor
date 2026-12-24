import { useCallback, useEffect, useRef, useState } from 'react';
import type { EnglishLocale } from '../types/tutor.ts';

export type MicPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';
export type RecognitionStage = 'idle' | 'starting' | 'ready' | 'hearing-speech';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: ((ev: Event) => void) | null;
  onaudiostart: ((ev: Event) => void) | null;
  onsoundstart: ((ev: Event) => void) | null;
  onspeechstart: ((ev: Event) => void) | null;
  onspeechend: ((ev: Event) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((ev: Event) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface UseSpeechRecognitionOptions {
  locale: EnglishLocale;
  onUtteranceComplete: (transcript: string, durationSeconds: number) => void;
  silenceCommitMs?: number;
}

export function useSpeechRecognition({
  locale,
  onUtteranceComplete,
  silenceCommitMs = 1200,
}: UseSpeechRecognitionOptions) {
  const ctor = getSpeechRecognitionCtor();
  const isSupported = Boolean(ctor);

  const [permissionState, setPermissionState] = useState<MicPermissionState>(
    isSupported ? 'prompt' : 'unsupported',
  );
  const [isListening, setIsListening] = useState(false);
  const [recognitionStage, setRecognitionStage] = useState<RecognitionStage>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [committedBuffer, setCommittedBuffer] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const shouldKeepListeningRef = useRef(false);
  const suspendedForTtsRef = useRef(false);
  const bufferRef = useRef('');
  const interimRef = useRef('');
  const utteranceStartRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCompleteRef = useRef(onUtteranceComplete);
  const startInstanceRef = useRef<() => void>(() => {});

  useEffect(() => {
    onCompleteRef.current = onUtteranceComplete;
  }, [onUtteranceComplete]);

  useEffect(() => {
    if (!isSupported) return;
    let cancelled = false;
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          if (cancelled) return;
          if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
            setPermissionState(status.state);
          }
          status.onchange = () => {
            if (
              status.state === 'granted' ||
              status.state === 'denied' ||
              status.state === 'prompt'
            ) {
              setPermissionState(status.state);
            }
          };
        })
        .catch(() => {
          // Permissions API for microphone is not supported in all browsers
        });
    }
    return () => {
      cancelled = true;
    };
  }, [isSupported]);

  const clearTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const flushUtterance = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    const combined = `${bufferRef.current} ${interimRef.current}`.trim();
    bufferRef.current = '';
    interimRef.current = '';
    setCommittedBuffer('');
    setInterimTranscript('');

    if (combined.length > 0) {
      const durationSec = utteranceStartRef.current
        ? Math.max(2, Math.round((Date.now() - utteranceStartRef.current) / 1000))
        : 4;
      utteranceStartRef.current = null;
      onCompleteRef.current(combined, durationSec);
    } else {
      utteranceStartRef.current = null;
    }
  }, []);

  const startRecognitionInstance = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    }

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = locale;
    recognition.maxAlternatives = 1;

    setRecognitionStage('starting');

    recognition.onstart = () => {
      setIsListening(true);
      setRecognitionStage('ready');
      setErrorMessage(null);
      setPermissionState('granted');
      if (!utteranceStartRef.current) {
        utteranceStartRef.current = Date.now();
      }
    };

    recognition.onsoundstart = () => {
      setRecognitionStage('hearing-speech');
    };

    recognition.onspeechstart = () => {
      setRecognitionStage('hearing-speech');
    };

    recognition.onspeechend = () => {
      setRecognitionStage((prev) => (prev === 'idle' ? 'idle' : 'ready'));
    };

    recognition.onresult = (event) => {
      setRecognitionStage('hearing-speech');
      let newFinals = '';
      let currentInterim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0]?.transcript ?? '';
        if (res.isFinal) {
          newFinals += ` ${text}`;
        } else {
          currentInterim += ` ${text}`;
        }
      }

      if (newFinals.trim()) {
        bufferRef.current = `${bufferRef.current} ${newFinals}`.trim();
        setCommittedBuffer(bufferRef.current);
      }

      interimRef.current = currentInterim.trim();
      setInterimTranscript(interimRef.current);

      if (!utteranceStartRef.current) {
        utteranceStartRef.current = Date.now();
      }

      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }

      if (bufferRef.current.length > 0 && !interimRef.current) {
        silenceTimerRef.current = setTimeout(() => {
          flushUtterance();
        }, silenceCommitMs);
      } else if (bufferRef.current.length > 0 || interimRef.current.length > 0) {
        silenceTimerRef.current = setTimeout(() => {
          flushUtterance();
        }, silenceCommitMs + 750);
      }
    };

    recognition.onerror = (event) => {
      const code = event.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        shouldKeepListeningRef.current = false;
        setIsListening(false);
        setRecognitionStage('idle');
        setPermissionState('denied');
        setErrorMessage(
          'Microphone permission was denied or blocked. Click the lock/mic icon in your address bar to allow microphone access, or use Voice-Free Fallback.',
        );
      } else if (code === 'audio-capture') {
        shouldKeepListeningRef.current = false;
        setIsListening(false);
        setRecognitionStage('idle');
        setErrorMessage(
          'No microphone input was detected. Check your microphone connection and Windows audio privacy settings.',
        );
      } else if (code === 'network') {
        shouldKeepListeningRef.current = false;
        setIsListening(false);
        setRecognitionStage('idle');
        setErrorMessage(
          'Browser speech service is unreachable ("network" error). Use Chrome/Edge online for live mic recognition, or use Voice-Free Fallback below.',
        );
      } else if (code !== 'no-speech' && code !== 'aborted') {
        setErrorMessage(`Speech recognition notice: ${code}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setRecognitionStage('idle');
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
      if (shouldKeepListeningRef.current && !suspendedForTtsRef.current) {
        restartTimerRef.current = setTimeout(() => {
          if (shouldKeepListeningRef.current && !suspendedForTtsRef.current) {
            try {
              startInstanceRef.current();
            } catch {
              shouldKeepListeningRef.current = false;
              setIsListening(false);
              setRecognitionStage('idle');
            }
          }
        }, 180);
      } else if (!shouldKeepListeningRef.current && (bufferRef.current || interimRef.current)) {
        flushUtterance();
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setRecognitionStage('idle');
      shouldKeepListeningRef.current = false;
      recognitionRef.current = null;
      setErrorMessage('Could not start microphone listener. Tap Ask Aria again or check browser permissions.');
    }
  }, [flushUtterance, locale, silenceCommitMs]);

  useEffect(() => {
    startInstanceRef.current = startRecognitionInstance;
  }, [startRecognitionInstance]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setPermissionState('unsupported');
      setErrorMessage(
        'Web Speech Recognition is not supported in this browser. Use Google Chrome or Microsoft Edge, or open Voice-Free Fallback.',
      );
      return false;
    }

    setErrorMessage(null);
    shouldKeepListeningRef.current = true;
    suspendedForTtsRef.current = false;
    startRecognitionInstance();
    return true;
  }, [isSupported, startRecognitionInstance]);

  const stopListening = useCallback(
    (commitPending = true) => {
      shouldKeepListeningRef.current = false;
      suspendedForTtsRef.current = false;
      clearTimers();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors
        }
        recognitionRef.current = null;
      }
      setIsListening(false);
      setRecognitionStage('idle');
      if (commitPending) {
        flushUtterance();
      } else {
        bufferRef.current = '';
        interimRef.current = '';
        setCommittedBuffer('');
        setInterimTranscript('');
        utteranceStartRef.current = null;
      }
    },
    [clearTimers, flushUtterance],
  );

  // Arms listening so the mic starts automatically once the tutor finishes speaking
  const armListeningAfterTutorSpeech = useCallback(() => {
    if (!isSupported || permissionState !== 'granted') return;
    shouldKeepListeningRef.current = true;
    suspendedForTtsRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setRecognitionStage('idle');
  }, [isSupported, permissionState]);

  const suspendForTutorSpeech = useCallback(() => {
    if (!shouldKeepListeningRef.current) return;
    suspendedForTtsRef.current = true;
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setRecognitionStage('idle');
  }, []);

  const resumeAfterTutorSpeech = useCallback(() => {
    if (!shouldKeepListeningRef.current || !suspendedForTtsRef.current) return;
    suspendedForTtsRef.current = false;
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
    }
    restartTimerRef.current = setTimeout(() => {
      if (shouldKeepListeningRef.current && !suspendedForTtsRef.current) {
        startInstanceRef.current();
      }
    }, 160);
  }, []);

  useEffect(() => {
    return () => {
      shouldKeepListeningRef.current = false;
      clearTimers();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
    };
  }, [clearTimers]);

  const liveCaption = `${committedBuffer} ${interimTranscript}`.trim();

  return {
    isSupported,
    permissionState,
    isListening,
    recognitionStage,
    liveCaption,
    errorMessage,
    clearError: () => setErrorMessage(null),
    startListening,
    stopListening,
    flushUtterance,
    armListeningAfterTutorSpeech,
    suspendForTutorSpeech,
    resumeAfterTutorSpeech,
  };
}
