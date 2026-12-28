import { AlertTriangle, Bot, Mic, MicOff, Pause, Send, Volume2 } from 'lucide-react';
import type { MicPermissionState, RecognitionStage } from '../hooks/useSpeechRecognition.ts';
import type { SessionLifecycle } from '../types/tutor.ts';

interface AcousticOrbProps {
  isListening: boolean;
  recognitionStage: RecognitionStage;
  permissionState: MicPermissionState;
  errorMessage: string | null;
  isSpeaking: boolean;
  sessionLifecycle: SessionLifecycle;
  liveCaption: string;
  tutorActiveText: string;
  speechSupported: boolean;
  onToggleListening: () => void;
  onCommitSpeechNow: () => void;
  onStopSpeaking: () => void;
  onOpenFallback?: () => void;
  primaryPromptLabel?: string;
}

export function AcousticOrb({
  isListening,
  recognitionStage,
  permissionState,
  errorMessage,
  isSpeaking,
  sessionLifecycle,
  liveCaption,
  tutorActiveText,
  speechSupported,
  onToggleListening,
  onCommitSpeechNow,
  onStopSpeaking,
  onOpenFallback,
  primaryPromptLabel,
}: AcousticOrbProps) {
  const isPaused = sessionLifecycle === 'paused';
  const stateClass = isSpeaking
    ? 'state-speaking'
    : isListening
      ? 'state-listening'
      : 'state-idle';

  const statusPillLabel = isSpeaking
    ? 'Speaking'
    : isPaused
      ? 'Paused'
      : recognitionStage === 'hearing-speech'
        ? 'Hearing You'
        : isListening
          ? 'Listening'
          : 'Ready';

  const statusText = isSpeaking
    ? 'Aria is speaking — tap orb to interrupt'
    : isPaused
      ? 'Session paused — resume to speak'
      : recognitionStage === 'hearing-speech'
        ? 'Voice detected — keep speaking naturally...'
        : isListening
          ? 'Microphone active — speak English now'
          : permissionState === 'prompt' && speechSupported
            ? 'Tap the orb to allow microphone & speak'
            : primaryPromptLabel ?? 'Tap the orb or press M to talk';

  return (
    <section className="acoustic-stage" aria-label="Voice Assistant Companion">
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            aria-hidden="true"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'rgba(45, 212, 191, 0.16)',
              border: '1px solid var(--border-teal)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--teal-300)',
            }}
          >
            <Bot size={15} />
          </span>
          <div style={{ lineHeight: 1.2 }}>
            <strong style={{ fontSize: '0.9rem' }}>Aria</strong>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
              English Tutor Assistant
            </div>
          </div>
        </div>
        <span
          className={`pill ${
            isSpeaking ? 'pill-indigo' : isListening ? 'pill-teal' : isPaused ? 'pill-amber' : ''
          }`}
        >
          {statusPillLabel}
        </span>
      </div>

      <div className={`orb-wrapper ${stateClass}`}>
        <span className="orb-ring" aria-hidden="true" />
        <span className="orb-ring orb-ring-outer" aria-hidden="true" />
        <button
          type="button"
          className={`orb-button ${isListening ? 'is-listening' : ''} ${isSpeaking ? 'is-speaking' : ''} ${isPaused ? 'is-paused' : ''}`}
          onClick={isSpeaking ? onStopSpeaking : onToggleListening}
          aria-pressed={isListening}
          aria-label={
            isSpeaking
              ? 'Stop tutor voice playback'
              : isListening
                ? 'Stop listening and send speech'
                : 'Start listening with microphone'
          }
          disabled={isPaused}
        >
          {isSpeaking ? (
            <Volume2 size={28} aria-hidden="true" />
          ) : isPaused ? (
            <Pause size={28} aria-hidden="true" />
          ) : isListening ? (
            <Mic size={28} aria-hidden="true" />
          ) : (
            <MicOff size={26} aria-hidden="true" />
          )}
          <span style={{ fontSize: '0.71rem', fontWeight: 700, letterSpacing: '0.04em' }}>
            {isSpeaking ? 'SPEAKING' : isPaused ? 'PAUSED' : isListening ? 'LISTENING' : 'ASK ARIA'}
          </span>
        </button>
      </div>

      <div
        className={`wave-bars ${isListening ? 'active' : ''} ${isSpeaking ? 'speaking' : ''}`}
        aria-hidden="true"
      >
        <span className="wave-bar" />
        <span className="wave-bar" />
        <span className="wave-bar" />
        <span className="wave-bar" />
        <span className="wave-bar" />
        <span className="wave-bar" />
        <span className="wave-bar" />
      </div>

      <p
        style={{
          margin: '10px 0 8px',
          fontSize: '0.84rem',
          fontWeight: 600,
          color: isSpeaking
            ? 'var(--indigo-300)'
            : isListening
              ? 'var(--teal-300)'
              : 'var(--text-secondary)',
          textAlign: 'center',
        }}
      >
        {statusText}
      </p>

      {speechSupported && (
        <p style={{ margin: '0 0 8px', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          Keyboard shortcut: press <kbd className="mono-text">M</kbd> to toggle mic
        </p>
      )}

      <div
        aria-live="polite"
        style={{
          minHeight: '54px',
          width: '100%',
          padding: '10px 12px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(8, 11, 25, 0.78)',
          border: '1px solid var(--border-subtle)',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: liveCaption || tutorActiveText ? 'var(--text-primary)' : 'var(--text-muted)',
        }}
      >
        {isSpeaking && tutorActiveText ? (
          <span>“{tutorActiveText}”</span>
        ) : liveCaption ? (
          <span>{liveCaption}</span>
        ) : (
          <span>
            {speechSupported
              ? 'Live voice transcript appears here as you speak.'
              : 'Browser speech recognition is unavailable.'}
          </span>
        )}
      </div>

      {isListening && liveCaption && !isSpeaking && (
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginTop: '10px', width: '100%', fontSize: '0.85rem', padding: '8px 14px' }}
          onClick={onCommitSpeechNow}
        >
          <Send size={14} aria-hidden="true" />
          Send Speech Now
        </button>
      )}

      {(errorMessage || !speechSupported || permissionState === 'denied') && onOpenFallback && (
        <div
          role="alert"
          style={{
            marginTop: '10px',
            width: '100%',
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(251, 191, 36, 0.1)',
            border: '1px solid var(--border-amber)',
            fontSize: '0.8rem',
            color: 'var(--amber-300)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <span>
              {errorMessage ||
                (!speechSupported
                  ? 'Web Speech Recognition is not supported in this browser.'
                  : 'Microphone permission is blocked in your browser.')}
            </span>
          </span>
          <button
            type="button"
            className="btn btn-warm"
            style={{ width: '100%', fontSize: '0.82rem', padding: '7px 12px' }}
            onClick={onOpenFallback}
          >
            Use Voice-Free Fallback
          </button>
        </div>
      )}
    </section>
  );
}
