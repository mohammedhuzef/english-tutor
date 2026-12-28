import { AlertTriangle, CheckCircle2, Info, MicOff, ShieldAlert } from 'lucide-react';
import type { MicPermissionState } from '../hooks/useSpeechRecognition.ts';

interface BrowserSupportBannerProps {
  recognitionSupported: boolean;
  synthesisSupported: boolean;
  englishVoiceCount: number;
  permissionState: MicPermissionState;
  errorMessage: string | null;
  onDismissError: () => void;
  onOpenFallback: () => void;
  onRetryMic: () => void;
}

export function BrowserSupportBanner({
  recognitionSupported,
  synthesisSupported,
  englishVoiceCount,
  permissionState,
  errorMessage,
  onDismissError,
  onOpenFallback,
  onRetryMic,
}: BrowserSupportBannerProps) {
  const showWarning = !recognitionSupported || !synthesisSupported || permissionState === 'denied' || Boolean(errorMessage);

  return (
    <section aria-label="Browser and microphone status" style={{ marginBottom: '16px' }}>
      {showWarning ? (
        <div
          role="status"
          className="surface-card-elevated"
          style={{
            padding: '12px 16px',
            borderColor:
              permissionState === 'denied' || !recognitionSupported
                ? 'var(--border-amber)'
                : 'rgba(251, 113, 133, 0.45)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', flex: '1 1 320px' }}>
            {permissionState === 'denied' ? (
              <ShieldAlert size={20} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
            ) : !recognitionSupported ? (
              <MicOff size={20} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
            ) : (
              <AlertTriangle size={20} color="#fb7185" style={{ flexShrink: 0, marginTop: '2px' }} />
            )}
            <div style={{ fontSize: '0.88rem' }}>
              <strong style={{ color: 'var(--text-primary)' }}>
                {!recognitionSupported
                  ? 'Browser Speech Recognition Unsupported'
                  : permissionState === 'denied'
                    ? 'Microphone Permission Blocked'
                    : !synthesisSupported
                      ? 'Speech Synthesis Unavailable'
                      : 'Microphone Notice'}
              </strong>
              <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)' }}>
                {errorMessage ||
                  (!recognitionSupported
                    ? 'Your browser does not expose the Web Speech Recognition API (Chrome or Microsoft Edge on desktop/Android provide best continuous voice support). You can still listen to the tutor and practice via the fallback input.'
                    : permissionState === 'denied'
                      ? 'Allow microphone access in your browser site settings, then tap Retry Mic—or practice using the voice-free fallback.'
                      : 'Spoken tutor voice synthesis is unavailable in this browser environment; transcripts remain visible.')}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {recognitionSupported && (
              <button type="button" className="btn btn-secondary" onClick={onRetryMic}>
                Retry Mic
              </button>
            )}
            <button type="button" className="btn btn-warm" onClick={onOpenFallback}>
              Fallback Input
            </button>
            {errorMessage && (
              <button type="button" className="btn btn-ghost" onClick={onDismissError}>
                Dismiss
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '8px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(15, 22, 52, 0.72)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={15} color="#2dd4bf" aria-hidden="true" />
            <span>
              Web Speech API ready ({permissionState === 'granted' ? 'Microphone granted' : 'Mic permission requested on start'}) ·{' '}
              {englishVoiceCount > 0
                ? `${englishVoiceCount} English voice${englishVoiceCount === 1 ? '' : 's'} loaded`
                : 'Default English voice'}
            </span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
            <Info size={14} aria-hidden="true" />
            <span>Best in Chrome/Edge ·</span>
            <button
              type="button"
              className="btn-ghost"
              style={{
                padding: '2px 6px',
                fontSize: '0.8rem',
                borderRadius: '6px',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
              onClick={onOpenFallback}
            >
              No mic? Fallback
            </button>
          </span>
        </div>
      )}
    </section>
  );
}
