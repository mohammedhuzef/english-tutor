import { Gauge, Mic, MicOff, Play, Sliders, Volume2, VolumeX } from 'lucide-react';
import type { DifficultyTier, EnglishLocale } from '../types/tutor.ts';

interface VoiceControlsBarProps {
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
  return (
    <section
      className="surface-card"
      aria-label="Voice and difficulty controls"
      style={{
        padding: '12px 16px',
        marginBottom: '16px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '12px',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          className={`btn ${isListening ? 'btn-warm' : 'btn-primary'}`}
          onClick={onToggleListening}
          disabled={isPaused}
          aria-pressed={isListening}
        >
          {isListening ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
          {isListening ? 'Stop Listening' : 'Start Listening'}
        </button>

        <button
          type="button"
          className={`btn ${tutorVoiceEnabled ? 'btn-secondary' : 'btn-danger'}`}
          onClick={onToggleTutorVoice}
          aria-pressed={tutorVoiceEnabled}
        >
          {tutorVoiceEnabled ? (
            <Volume2 size={16} aria-hidden="true" />
          ) : (
            <VolumeX size={16} aria-hidden="true" />
          )}
          Tutor Voice: {tutorVoiceEnabled ? 'On' : 'Muted'}
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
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

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <label
            htmlFor="voice-select"
            style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}
          >
            Voice
          </label>
          <select
            id="voice-select"
            className="studio-select"
            style={{ maxWidth: '185px' }}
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

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          <Gauge size={14} aria-hidden="true" />
          <span>Speed</span>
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

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          <Sliders size={14} aria-hidden="true" />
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
    </section>
  );
}
