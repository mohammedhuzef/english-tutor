import { CheckCircle2, Play, RotateCcw, ShieldCheck, Trash2, Volume2 } from 'lucide-react';
import { ASSESSMENT_PROMPTS, CEFR_DESCRIPTORS, CEFR_ORDER } from '../data/curriculum.ts';
import type { AssessmentResult, CefrLevel, LearnerProfile } from '../types/tutor.ts';

interface ProfileAssessmentViewProps {
  profile: LearnerProfile;
  onUpdateProfile: (patch: Partial<LearnerProfile>) => void;
  onResetProgress: () => void;
  assessmentActive: boolean;
  assessmentStep: number;
  assessmentResponses: string[];
  assessmentResult: AssessmentResult | null;
  onStartAssessment: () => void;
  onNextAssessmentStep: () => void;
  onFinishAssessment: () => void;
  onCancelAssessment: () => void;
  onSpeakText: (text: string) => void;
}

export function ProfileAssessmentView({
  profile,
  onUpdateProfile,
  onResetProgress,
  assessmentActive,
  assessmentStep,
  assessmentResponses,
  assessmentResult,
  onStartAssessment,
  onNextAssessmentStep,
  onFinishAssessment,
  onCancelAssessment,
  onSpeakText,
}: ProfileAssessmentViewProps) {
  const currentPrompt = ASSESSMENT_PROMPTS[assessmentStep] ?? ASSESSMENT_PROMPTS[0];
  const currentResponse = assessmentResponses[assessmentStep] ?? '';
  const progressPct = Math.round(((assessmentStep + 1) / ASSESSMENT_PROMPTS.length) * 100);

  return (
    <div className="grid-two">
      {/* Interactive Voice-First Level Assessment */}
      <section className="surface-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <h2 className="display-heading" style={{ margin: 0, fontSize: '1.22rem' }}>
            Voice-First CEFR Level Assessment
          </h2>
          <span className="pill pill-teal">
            {profile.assessmentCompleted ? `Calibrated: ${profile.cefrLevel}` : 'Not yet calibrated'}
          </span>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Answer 4 short spoken prompts using the voice orb above. Your tutor scores grammar accuracy, lexical range, fluency, and assigns your CEFR band.
        </p>

        {!assessmentActive && !assessmentResult && (
          <div className="surface-card-elevated" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Estimated time: ~2 minutes. Each prompt is read aloud automatically.
            </p>
            <button type="button" className="btn btn-primary" onClick={onStartAssessment}>
              <Play size={16} aria-hidden="true" />
              {profile.assessmentCompleted ? 'Retake Level Assessment' : 'Start Level Assessment'}
            </button>
          </div>
        )}

        {assessmentActive && (
          <div className="surface-card-elevated" style={{ padding: '16px', borderColor: 'var(--border-teal)' }}>
            <div
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Level assessment progress"
              style={{
                height: '6px',
                borderRadius: '999px',
                background: 'rgba(148, 163, 255, 0.16)',
                marginBottom: '12px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--teal-400), var(--indigo-400))',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span className="pill pill-indigo">
                Step {assessmentStep + 1} of {ASSESSMENT_PROMPTS.length} · {currentPrompt.stepTitle}
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                onClick={() => onSpeakText(currentPrompt.prompt)}
              >
                <Volume2 size={14} aria-hidden="true" />
                Hear Prompt
              </button>
            </div>

            <p style={{ margin: '6px 0', fontSize: '1rem', fontWeight: 600 }}>{currentPrompt.prompt}</p>
            <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: 'var(--amber-300)' }}>
              Tip: {currentPrompt.hint}
            </p>

            <div
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(7, 10, 25, 0.7)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '12px',
                fontSize: '0.88rem',
                color: currentResponse ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {currentResponse ? `Captured: “${currentResponse}”` : 'Tap the Voice Orb above and speak your answer...'}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <button type="button" className="btn btn-ghost" onClick={onCancelAssessment}>
                Cancel Assessment
              </button>
              {assessmentStep < ASSESSMENT_PROMPTS.length - 1 ? (
                <button type="button" className="btn btn-primary" onClick={onNextAssessmentStep}>
                  Next Prompt
                </button>
              ) : (
                <button type="button" className="btn btn-warm" onClick={onFinishAssessment}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Calculate My CEFR Level
                </button>
              )}
            </div>
          </div>
        )}

        {assessmentResult && (
          <div
            role="status"
            className="surface-card-elevated"
            style={{ padding: '16px', borderColor: 'var(--teal-400)', marginTop: '12px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <strong style={{ fontSize: '1.05rem', color: 'var(--teal-300)' }}>
                Placed at CEFR {assessmentResult.assignedLevel} —{' '}
                {CEFR_DESCRIPTORS[assessmentResult.assignedLevel].label}
              </strong>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                onClick={onStartAssessment}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Retake
              </button>
            </div>
            <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {assessmentResult.summary}
            </p>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: 'var(--text-primary)' }}>
              {assessmentResult.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Learner Profile Settings */}
      <section className="surface-card" style={{ padding: '20px' }}>
        <h2 className="display-heading" style={{ margin: '0 0 12px', fontSize: '1.22rem' }}>
          Learner Profile & Preferences
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.86rem' }}>
            <span>Display Name</span>
            <input
              type="text"
              className="studio-input"
              value={profile.name}
              maxLength={40}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.86rem' }}>
            <span>Primary Communication Goal</span>
            <select
              className="studio-select"
              value={profile.learningFocus}
              onChange={(e) =>
                onUpdateProfile({
                  learningFocus: e.target.value as LearnerProfile['learningFocus'],
                })
              }
            >
              <option value="Everyday Fluency">Everyday Fluency</option>
              <option value="Career & Interviews">Career & Interviews</option>
              <option value="Travel & Culture">Travel & Culture</option>
              <option value="Academic Precision">Academic Precision</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.86rem' }}>
            <span>Manual CEFR Override</span>
            <select
              className="studio-select"
              value={profile.cefrLevel}
              onChange={(e) => onUpdateProfile({ cefrLevel: e.target.value as CefrLevel })}
            >
              {CEFR_ORDER.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl} — {CEFR_DESCRIPTORS[lvl].label}
                </option>
              ))}
            </select>
          </label>

          <div
            className="surface-card-elevated"
            style={{
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)',
            }}
          >
            <ShieldCheck size={18} color="#2dd4bf" style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>
              All progress, streaks, and session summaries persist locally in your browser&apos;s{' '}
              <code>localStorage</code>. No speech audio is stored remotely.
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '6px' }}>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (window.confirm('Reset all local progress, streaks, and session history?')) {
                  onResetProgress();
                }
              }}
            >
              <Trash2 size={15} aria-hidden="true" />
              Reset Saved Progress
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
