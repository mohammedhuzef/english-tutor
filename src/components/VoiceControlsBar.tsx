import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Gauge,
  Mic,
  MicOff,
  Play,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DifficultyTier, EnglishLocale } from '../types/tutor.ts';

interface VoiceControlsBarProps {
  compactDock?: boolean;
  isListening: boolean;
  isPaused: boolean;
  onToggleListening: () => void;
  tutorVoiceEnabled: boolean;
  onToggleTutorVoice: () => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceUri: string;
  onSelectVoice: (uri: string) => void;
  onPreviewVoice: () => void;
  playbackSpeed: number;
  onChangeSpeed: (rate: number) => void;
  difficulty: DifficultyTier;
  onChangeDifficulty: (tier: DifficultyTier) => void;
  locale: EnglishLocale;
  onChangeLocale: (locale: EnglishLocale) => void;
}

const SPEED_OPTIONS = [0.75, 0.9, 1.0, 1.15, 1.3];

export function VoiceControlsBar({
  compactDock = false,
  isListening,
  isPaused,
  onToggleListening,
  tutorVoiceEnabled,
  onToggleTutorVoice,
  voices,
  selectedVoiceUri,
  onSelectVoice,
  onPreviewVoice,
  playbackSpeed,
  onChangeSpeed,
  difficulty,
  onChangeDifficulty,
  locale,
  onChangeLocale,
}: VoiceControlsBarProps) {
  const [tuningOpen, setTuningOpen] = useState(true);

  return (
    <section
      className="surface-card"
      aria-label="Voice and difficulty controls"
      style={{
        padding: '14px 16px',
        marginBottom: compactDock ? 0 : '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', flex: compactDock ? '1 1 100%' : undefined }}>
          <button
            type="button"
            className={`btn ${isListening ? 'btn-warm' : 'btn-primary'}`}
            style={{ flex: compactDock ? 1 : undefined }}
            onClick={onToggleListening}
            disabled={isPaused}
            aria-pressed={isListening}
          >
            {isListening ? (
              <MicOff size={16} aria-hidden="true" />
            ) : (
              <Mic size={16} aria-hidden="true" />
            )}
            {isListening ? 'Stop Mic' : 'Start Mic'}
          </button>

          <button
            type="button"
            className={`btn ${tutorVoiceEnabled ? 'btn-secondary' : 'btn-danger'}`}
            style={{ flex: compactDock ? 1 : undefined }}
            onClick={onToggleTutorVoice}
            aria-pressed={tutorVoiceEnabled}
          >
            {tutorVoiceEnabled ? (
              <Volume2 size={16} aria-hidden="true" />
            ) : (
              <VolumeX size={16} aria-hidden="true" />
            )}
            Voice: {tutorVoiceEnabled ? 'On' : 'Muted'}
          </button>
        </div>

        {compactDock && (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%', justifyContent: 'space-between', padding: '6px 8px', fontSize: '0.82rem' }}
            onClick={() => setTuningOpen((v) => !v)}
            aria-expanded={tuningOpen}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Sliders size={14} aria-hidden="true" />
              Assistant Voice & Difficulty
            </span>
            {tuningOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        )}
      </div>

      {(!compactDock || tuningOpen) && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compactDock ? '1fr 1fr' : 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '10px',
          }}
        >
          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span>Accent</span>
            <select
              className="studio-select"
              aria-label="Speech recognition English locale"
              value={locale}
              onChange={(e) => onChangeLocale(e.target.value as EnglishLocale)}
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="en-AU">English (AU)</option>
              <option value="en-CA">English (CA)</option>
            </select>
          </label>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Gauge size={12} aria-hidden="true" /> Speed
            </span>
            <select
              className="studio-select"
              aria-label="Tutor playback speed"
              value={playbackSpeed}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
            >
              {SPEED_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.toFixed(s % 1 === 0 ? 1 : 2)}x
                </option>
              ))}
            </select>
          </label>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              gridColumn: compactDock ? '1 / -1' : undefined,
            }}
          >
            <label
              htmlFor="voice-select"
              style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
            >
              Tutor Voice
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <select
                id="voice-select"
                className="studio-select"
                style={{ flex: 1, minWidth: 0 }}
                value={selectedVoiceUri}
                onChange={(e) => onSelectVoice(e.target.value)}
                disabled={voices.length === 0}
              >
                {voices.length === 0 ? (
                  <option value="">Browser Default English</option>
                ) : (
                  <>
                    <option value="">Auto English Voice</option>
                    {voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </>
                )}
              </select>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '8px 10px' }}
                onClick={onPreviewVoice}
                aria-label="Preview selected tutor voice"
                title="Preview tutor voice"
                disabled={!tutorVoiceEnabled}
              >
                <Play size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              gridColumn: compactDock ? '1 / -1' : undefined,
            }}
          >
            <span>Difficulty</span>
            <select
              className="studio-select"
              aria-label="Conversation difficulty tier"
              value={difficulty}
              onChange={(e) => onChangeDifficulty(e.target.value as DifficultyTier)}
            >
              <option value="adaptive">Adaptive (Profile)</option>
              <option value="foundations">Foundations (A1–A2)</option>
              <option value="intermediate">Intermediate (B1–B2)</option>
              <option value="advanced">Advanced (C1–C2)</option>
            </select>
          </label>
        </div>
      )}
    </section>
  );
}
