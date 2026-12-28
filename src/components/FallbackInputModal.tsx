import { useEffect, useState } from 'react';
import { MicOff, Send, X } from 'lucide-react';

interface FallbackInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSpokenFallback: (text: string) => void;
  modeLabel: string;
}

const SAMPLE_UTTERANCES = [
  "Yesterday I didn't went to the office because I was very tired, um, there is many things to finish.",
  'I really enjoy morning walks because it helps me clear my head before work.',
  'Actually, I ordered an oat milk latte, would it be possible to swap this please?',
  'If we had more green parks, people would probably feel less stressed and talk to neighbors more.',
];

export function FallbackInputModal({
  isOpen,
  onClose,
  onSubmitSpokenFallback,
  modeLabel,
}: FallbackInputModalProps) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmitSpokenFallback(trimmed);
    setText('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fallback-dialog-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(5, 8, 20, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: '16px',
      }}
    >
      <div
        className="surface-card"
        style={{
          width: '100%',
          maxWidth: '560px',
          padding: '20px 22px',
          borderColor: 'var(--border-amber)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px',
          }}
        >
          <h2
            id="fallback-dialog-title"
            className="display-heading"
            style={{ margin: 0, fontSize: '1.2rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <MicOff size={18} color="#fbbf24" aria-hidden="true" />
            Voice-Free Fallback ({modeLabel})
          </h2>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            aria-label="Close fallback input dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p style={{ margin: '0 0 12px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          VocaLoom is designed for live voice practice. Use this fallback only when your microphone is blocked or your browser lacks Web Speech Recognition.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label htmlFor="fallback-utterance" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
            Simulated Spoken English Phrase
          </label>
          <textarea
            id="fallback-utterance"
            className="studio-input"
            rows={3}
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type an English sentence you want the tutor to analyze or respond to..."
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {wordCount} {wordCount === 1 ? 'word' : 'words'} · Esc to close
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-warm" disabled={!text.trim()}>
                <Send size={15} aria-hidden="true" />
                Send to Tutor
              </button>
            </div>
          </div>
        </form>

        <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Or try a sample spoken utterance:
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {SAMPLE_UTTERANCES.map((sample) => (
              <button
                key={sample}
                type="button"
                className="btn btn-secondary"
                style={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  fontSize: '0.82rem',
                  fontWeight: 400,
                }}
                onClick={() => {
                  onSubmitSpokenFallback(sample);
                  onClose();
                }}
              >
                “{sample}”
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
