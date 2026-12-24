import { Mic, MicOff, Pause, Send, Volume2 } from 'lucide-react';
import type { SessionLifecycle } from '../types/tutor.ts';

interface AcousticOrbProps {
  isListening: boolean;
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

  const statusText = isSpeaking
    ? 'Tutor speaking — listen naturally'
    : isPaused
      ? 'Session paused'
      : isListening
        ? 'Listening continuously in English...'
        : primaryPromptLabel ?? 'Tap the orb or press Space to speak';

  return (
    <section className="acoustic-stage" aria-label="Voice Interaction Stage">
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
            <Volume2 size={30} aria-hidden="true" />
          ) : isPaused ? (
            <Pause size={30} aria-hidden="true" />
          ) : isListening ? (
            <Mic size={30} aria-hidden="true" />
          ) : (
            <MicOff size={28} aria-hidden="true" />
          )}
          <span style={{ fontSize: '0.73rem', fontWeight: 700, letterSpacing: '0.03em' }}>
            {isSpeaking ? 'SPEAKING' : isPaused ? 'PAUSED' : isListening ? 'LISTENING' : 'SPEAK'}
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
          margin: '10px 0 6px',
          fontSize: '0.9rem',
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

      <div
        aria-live="polite"
        style={{
          minHeight: '48px',
          width: '100%',
          maxWidth: '580px',
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(8, 11, 25, 0.72)',
          border: '1px solid var(--border-subtle)',
          textAlign: 'center',
          fontSize: '0.92rem',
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
              ? 'Live spoken caption appears here while you speak.'
              : 'Microphone speech recognition is unavailable in this browser.'}
          </span>
        )}
      </div>

      {isListening && liveCaption && !isSpeaking && (
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginTop: '10px', fontSize: '0.84rem', padding: '7px 14px' }}
          onClick={onCommitSpeechNow}
        >
          <Send size={14} aria-hidden="true" />
          Send Speech Now
        </button>
      )}

      {onOpenFallback && !speechSupported && (
        <button
          type="button"
          className="btn btn-secondary"
          style={{ marginTop: '12px', fontSize: '0.84rem' }}
          onClick={onOpenFallback}
        >
          Open Voice-Free Fallback
        </button>
      )}
    </section>
  );
}
