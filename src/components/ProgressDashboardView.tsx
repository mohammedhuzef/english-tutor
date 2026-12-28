import { useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  Copy,
  Flame,
  Mic,
  Sparkles,
  Target,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import {
  ACHIEVEMENT_DEFINITIONS,
  CEFR_DESCRIPTORS,
  CEFR_ORDER,
} from '../data/curriculum.ts';
import { generateLessonRecommendations } from '../engine/assessmentEngine.ts';
import { formatDuration } from '../hooks/useSessionTimer.ts';
import type {
  LearnerProfile,
  LessonRecommendation,
  SessionSummary,
  SkillKey,
} from '../types/tutor.ts';

interface ProgressDashboardViewProps {
  profile: LearnerProfile;
  sessions: SessionSummary[];
  unlockedAchievements: Record<string, string>;
  learnedVocabulary: string[];
  onLaunchRecommendation: (rec: LessonRecommendation) => void;
  onUpdateGoals: (patch: Partial<LearnerProfile['goals']>) => void;
  onSpeakText: (text: string) => void;
}

const SKILL_LABELS: Record<SkillKey, string> = {
  grammar: 'Grammar Accuracy',
  vocabulary: 'Lexical Range',
  fluency: 'Fluency & Flow',
  pronunciation: 'Pronunciation & Rhythm',
};

const ICON_MAP = {
  sparkles: Sparkles,
  flame: Flame,
  mic: Mic,
  award: Award,
  target: Target,
  book: BookOpen,
};

export function ProgressDashboardView({
  profile,
  sessions,
  unlockedAchievements,
  learnedVocabulary,
  onLaunchRecommendation,
  onUpdateGoals,
  onSpeakText,
}: ProgressDashboardViewProps) {
  const [referenceTime] = useState(() => Date.now());
  const [copiedSummary, setCopiedSummary] = useState(false);
  const recommendations = generateLessonRecommendations(profile, sessions);

  const unlockedCount = ACHIEVEMENT_DEFINITIONS.filter((a) => Boolean(unlockedAchievements[a.id])).length;
  const averageScore =
    sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.overallScore, 0) / sessions.length)
      : null;

  const handleCopyProgressSummary = async () => {
    const lines = [
      `VocaLoom Progress Summary — ${profile.name}`,
      `CEFR Level: ${profile.cefrLevel} (${CEFR_DESCRIPTORS[profile.cefrLevel].label})`,
      `Streak: ${profile.currentStreakDays} day(s) | XP: ${profile.xp}`,
      `Skills: Grammar ${profile.skillScores.grammar}/100, Vocabulary ${profile.skillScores.vocabulary}/100, Fluency ${profile.skillScores.fluency}/100, Pronunciation ${profile.skillScores.pronunciation}/100`,
      `Sessions Completed: ${sessions.length}`,
    ];
    if (learnedVocabulary.length > 0) {
      lines.push(`Vocabulary Bank: ${learnedVocabulary.slice(0, 12).join(', ')}`);
    }
    try {
      await navigator.clipboard?.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      // Clipboard unavailable in restricted browser contexts
    }
  };

  const weekSessions = sessions.filter(
    (s) => referenceTime - new Date(s.dateIso).getTime() <= 7 * 24 * 60 * 60 * 1000,
  ).length;

  const dailyPct = Math.min(
    100,
    Math.round((profile.todayMinutes / Math.max(1, profile.goals.dailyMinutesTarget)) * 100),
  );
  const weeklyPct = Math.min(
    100,
    Math.round((weekSessions / Math.max(1, profile.goals.weeklySessionsTarget)) * 100),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Top KPI Cards */}
      <section className="grid-stats" aria-label="Progress highlights">
        <div className="surface-card" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current CEFR Band</div>
          <div
            className="display-heading"
            style={{ fontSize: '1.8rem', color: 'var(--teal-300)', marginTop: '4px' }}
          >
            {profile.cefrLevel} · {CEFR_DESCRIPTORS[profile.cefrLevel].label}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {profile.xp} XP earned
          </div>
        </div>

        <div className="surface-card" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Speaking Streak</div>
          <div
            style={{
              fontSize: '1.8rem',
              fontWeight: 700,
              color: 'var(--amber-300)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '4px',
            }}
          >
            <Flame size={24} aria-hidden="true" />
            {profile.currentStreakDays} days
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Longest streak: {profile.longestStreakDays} days
          </div>
        </div>

        <div className="surface-card" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Daily Speaking Goal</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '4px' }}>
            {profile.todayMinutes} / {profile.goals.dailyMinutesTarget} min
          </div>
          <div
            aria-hidden="true"
            style={{
              height: '7px',
              borderRadius: '999px',
              background: 'rgba(148, 163, 255, 0.16)',
              marginTop: '10px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${dailyPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--teal-400), var(--amber-400))',
              }}
            />
          </div>
        </div>

        <div className="surface-card" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weekly Sessions</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '4px' }}>
            {weekSessions} / {profile.goals.weeklySessionsTarget}
          </div>
          <div
            aria-hidden="true"
            style={{
              height: '7px',
              borderRadius: '999px',
              background: 'rgba(148, 163, 255, 0.16)',
              marginTop: '10px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${weeklyPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--indigo-400), var(--teal-400))',
              }}
            />
          </div>
        </div>
      </section>

      {/* CEFR Ladder & Skill Breakdown */}
      <div className="grid-two">
        <section className="surface-card" style={{ padding: '18px 20px' }}>
          <h2 className="display-heading" style={{ margin: '0 0 12px', fontSize: '1.18rem' }}>
            CEFR Proficiency Ladder
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {CEFR_ORDER.map((lvl) => {
              const isCurrent = lvl === profile.cefrLevel;
              const passed = CEFR_ORDER.indexOf(lvl) < CEFR_ORDER.indexOf(profile.cefrLevel);
              return (
                <div
                  key={lvl}
                  className="surface-card-elevated"
                  style={{
                    padding: '10px 14px',
                    borderColor: isCurrent
                      ? 'var(--teal-400)'
                      : passed
                        ? 'rgba(52, 211, 153, 0.35)'
                        : 'var(--border-subtle)',
                    background: isCurrent ? 'rgba(20, 184, 166, 0.16)' : 'var(--bg-elevated)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ color: isCurrent ? 'var(--teal-300)' : 'var(--text-primary)' }}>
                        {lvl} — {CEFR_DESCRIPTORS[lvl].label}
                      </strong>
                      {isCurrent && <span className="pill pill-teal">Current</span>}
                    </div>
                    <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {CEFR_DESCRIPTORS[lvl].summary}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface-card" style={{ padding: '18px 20px' }}>
          <h2 className="display-heading" style={{ margin: '0 0 12px', fontSize: '1.18rem' }}>
            Four-Pillar Skill Profile & Goals
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
            {(Object.keys(SKILL_LABELS) as SkillKey[]).map((key) => {
              const score = profile.skillScores[key];
              return (
                <div key={key}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.88rem',
                      marginBottom: '5px',
                    }}
                  >
                    <span>{SKILL_LABELS[key]}</span>
                    <strong className="mono-text" style={{ color: 'var(--teal-300)' }}>
                      {score}/100
                    </strong>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={score}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={SKILL_LABELS[key]}
                    style={{
                      height: '9px',
                      borderRadius: '999px',
                      background: 'rgba(148, 163, 255, 0.14)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${score}%`,
                        height: '100%',
                        borderRadius: '999px',
                        background:
                          score >= 75
                            ? 'linear-gradient(90deg, var(--teal-400), #34d399)'
                            : score >= 55
                              ? 'linear-gradient(90deg, var(--indigo-400), var(--teal-400))'
                              : 'linear-gradient(90deg, var(--amber-400), var(--coral-400))',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="surface-card-elevated"
            style={{ padding: '14px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.82rem', flex: '1 1 130px' }}>
              <span>Daily Minutes Goal</span>
              <input
                type="number"
                min={5}
                max={90}
                className="studio-input"
                value={profile.goals.dailyMinutesTarget}
                onChange={(e) =>
                  onUpdateGoals({ dailyMinutesTarget: Math.max(5, Number(e.target.value) || 10) })
                }
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.82rem', flex: '1 1 130px' }}>
              <span>Weekly Sessions Goal</span>
              <input
                type="number"
                min={1}
                max={21}
                className="studio-input"
                value={profile.goals.weeklySessionsTarget}
                onChange={(e) =>
                  onUpdateGoals({ weeklySessionsTarget: Math.max(1, Number(e.target.value) || 5) })
                }
              />
            </label>
          </div>

          {learnedVocabulary.length > 0 && (
            <div style={{ marginTop: '14px' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Vocabulary Bank ({learnedVocabulary.length}) — tap any phrase to hear it
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {learnedVocabulary.slice(0, 14).map((word) => (
                  <button
                    key={word}
                    type="button"
                    className="pill pill-teal"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSpeakText(word)}
                    title={`Hear pronunciation of "${word}"`}
                  >
                    <Volume2 size={12} aria-hidden="true" />
                    {word}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Personalized Lesson Recommendations */}
      <section className="surface-card" style={{ padding: '18px 20px' }}>
        <h2
          className="display-heading"
          style={{ margin: '0 0 12px', fontSize: '1.18rem', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <TrendingUp size={18} color="#2dd4bf" aria-hidden="true" />
          Recommended Next Lessons
        </h2>
        <div className="grid-cards">
          {recommendations.map((rec) => (
            <article
              key={rec.id}
              className="surface-card-elevated"
              style={{
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                  <span className="pill pill-indigo">{rec.focusSkill}</span>
                  <span className="pill">~{rec.estimatedMinutes} min</span>
                </div>
                <strong style={{ fontSize: '0.96rem' }}>{rec.title}</strong>
                <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {rec.reason}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onLaunchRecommendation(rec)}
              >
                Launch Lesson
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Achievements + Saved Session Summaries */}
      <div className="grid-two">
        <section className="surface-card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="display-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
              Achievements
            </h2>
            <span className="pill pill-amber">
              {unlockedCount} / {ACHIEVEMENT_DEFINITIONS.length} unlocked
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '10px' }}>
            {ACHIEVEMENT_DEFINITIONS.map((ach) => {
              const unlockedAt = unlockedAchievements[ach.id];
              const Icon = ICON_MAP[ach.iconKey];
              return (
                <div
                  key={ach.id}
                  className="surface-card-elevated"
                  style={{
                    padding: '12px',
                    opacity: unlockedAt ? 1 : 0.58,
                    borderColor: unlockedAt ? 'var(--border-amber)' : 'var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <Icon
                      size={16}
                      color={unlockedAt ? '#fbbf24' : '#94a3b8'}
                      aria-hidden="true"
                    />
                    <strong style={{ fontSize: '0.88rem' }}>{ach.title}</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {ach.description}
                  </p>
                  <div style={{ marginTop: '6px', fontSize: '0.74rem', color: unlockedAt ? 'var(--amber-300)' : 'var(--text-muted)' }}>
                    {unlockedAt
                      ? `Unlocked ${new Date(unlockedAt).toLocaleDateString()}`
                      : 'Locked'}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface-card" style={{ padding: '18px 20px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '12px',
            }}
          >
            <h2
              className="display-heading"
              style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <CalendarCheck size={18} color="#2dd4bf" aria-hidden="true" />
              Saved Session Summaries
              {averageScore !== null && (
                <span className="pill pill-teal" style={{ fontSize: '0.74rem' }}>
                  Avg {averageScore}/100
                </span>
              )}
            </h2>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '6px 10px', fontSize: '0.8rem' }}
              onClick={() => void handleCopyProgressSummary()}
            >
              {copiedSummary ? (
                <>
                  <Check size={14} color="#34d399" aria-hidden="true" />
                  Copied Summary
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  Copy Progress Summary
                </>
              )}
            </button>
          </div>
          {sessions.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Complete a Conversation Friend session, Grammar Coach drill, or Level Check to save persistent summaries here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '380px', overflowY: 'auto' }}>
              {sessions.map((sess) => (
                <article key={sess.id} className="surface-card-elevated" style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                    <strong style={{ fontSize: '0.92rem' }}>{sess.title}</strong>
                    <span className="pill pill-teal">{sess.overallScore}/100 · {sess.cefrSnapshot}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '10px',
                      marginTop: '4px',
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span>{new Date(sess.dateIso).toLocaleString()}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} aria-hidden="true" />
                      {formatDuration(sess.durationSeconds)}
                    </span>
                    <span>{sess.turnsCount} turns</span>
                  </div>
                  {sess.highlights.length > 0 && (
                    <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {sess.highlights[0]}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
