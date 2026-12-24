import {
  BookOpen,
  Clock,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Theater,
  Volume2,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS, TOPIC_CARDS } from '../data/curriculum.ts';
import { formatDuration } from '../hooks/useSessionTimer.ts';
import type {
  ConversationSubMode,
  ConversationTurn,
  RolePlayScenario,
  SessionLifecycle,
  TopicCard,
} from '../types/tutor.ts';

interface LiveConversationViewProps {
  subMode: ConversationSubMode;
  onChangeSubMode: (mode: ConversationSubMode) => void;
  selectedTopic: TopicCard;
  onSelectTopic: (topic: TopicCard) => void;
  selectedRolePlay: RolePlayScenario;
  onSelectRolePlay: (scenario: RolePlayScenario) => void;
  lifecycle: SessionLifecycle;
  elapsedSeconds: number;
  turns: ConversationTurn[];
  activeQuestion: string;
  onStartSession: () => void;
  onPauseSession: () => void;
  onResumeSession: () => void;
  onEndSession: () => void;
  onReplayQuestion: () => void;
  onNextQuestion: () => void;
  sessionCompleteBanner: string | null;
}

export function LiveConversationView({
  subMode,
  onChangeSubMode,
  selectedTopic,
  onSelectTopic,
  selectedRolePlay,
  onSelectRolePlay,
  lifecycle,
  elapsedSeconds,
  turns,
  activeQuestion,
  onStartSession,
  onPauseSession,
  onResumeSession,
  onEndSession,
  onReplayQuestion,
  onNextQuestion,
  sessionCompleteBanner,
}: LiveConversationViewProps) {
  const isIdleOrEnded = lifecycle === 'idle' || lifecycle === 'ended';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Session Control Header + Active Tutor Question */}
      <section className="surface-card" style={{ padding: '18px 20px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className={`btn ${subMode === 'topic' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onChangeSubMode('topic')}
              disabled={!isIdleOrEnded}
            >
              <BookOpen size={16} aria-hidden="true" />
              Topic Cards
            </button>
            <button
              type="button"
              className={`btn ${subMode === 'roleplay' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onChangeSubMode('roleplay')}
              disabled={!isIdleOrEnded}
            >
              <Theater size={16} aria-hidden="true" />
              Role-Play Scenarios
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
            <span className="pill pill-indigo mono-text" aria-label="Session elapsed timer">
              <Clock size={14} aria-hidden="true" />
              {formatDuration(elapsedSeconds)}
            </span>

            {isIdleOrEnded && (
              <button type="button" className="btn btn-primary" onClick={onStartSession}>
                <Play size={16} aria-hidden="true" />
                {lifecycle === 'ended' ? 'Start New Session' : 'Begin Voice Session'}
              </button>
            )}

            {lifecycle === 'active' && (
              <>
                <button type="button" className="btn btn-secondary" onClick={onPauseSession}>
                  <Pause size={16} aria-hidden="true" />
                  Pause
                </button>
                <button type="button" className="btn btn-danger" onClick={onEndSession}>
                  <Square size={15} aria-hidden="true" />
                  End & Save
                </button>
              </>
            )}

            {lifecycle === 'paused' && (
              <>
                <button type="button" className="btn btn-warm" onClick={onResumeSession}>
                  <RotateCcw size={16} aria-hidden="true" />
                  Resume
                </button>
                <button type="button" className="btn btn-danger" onClick={onEndSession}>
                  <Square size={15} aria-hidden="true" />
                  End & Save
                </button>
              </>
            )}
          </div>
        </div>

        {sessionCompleteBanner && (
          <div
            role="status"
            className="surface-card-elevated"
            style={{
              padding: '12px 14px',
              marginBottom: '14px',
              borderColor: 'var(--border-teal)',
              color: 'var(--teal-300)',
              fontSize: '0.9rem',
            }}
          >
            {sessionCompleteBanner}
          </div>
        )}

        {/* Active Prompt / Tutor Question Card */}
        <div
          className="surface-card-elevated"
          style={{
            padding: '16px 18px',
            borderColor: 'var(--border-teal)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span className="pill pill-teal">
              <Sparkles size={13} aria-hidden="true" />
              {subMode === 'topic' ? selectedTopic.title : selectedRolePlay.title}
            </span>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 11px', fontSize: '0.82rem' }}
                onClick={onReplayQuestion}
              >
                <Volume2 size={14} aria-hidden="true" />
                Hear Tutor
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 11px', fontSize: '0.82rem' }}
                onClick={onNextQuestion}
              >
                <HelpCircle size={14} aria-hidden="true" />
                New Question
              </button>
            </div>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: '1.06rem',
              fontWeight: 500,
              color: 'var(--text-primary)',
            }}
          >
            {activeQuestion}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {subMode === 'topic' ? 'Try weaving in:' : 'Useful expressions:'}
            </span>
            {(subMode === 'topic'
              ? selectedTopic.keyVocabulary
              : selectedRolePlay.usefulExpressions
            ).map((hint) => (
              <span key={hint} className="pill" style={{ fontSize: '0.76rem' }}>
                {hint}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="grid-two">
        {/* Topic / Role-play Selector */}
        <section className="surface-card" style={{ padding: '18px 20px' }}>
          <h2 className="display-heading" style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>
            {subMode === 'topic' ? 'Curated Topic Cards' : 'Interactive Role-Play'}
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            {isIdleOrEnded
              ? 'Choose a scenario below; your tutor opens aloud and adapts to your CEFR level.'
              : 'End or pause your current session to switch scenarios.'}
          </p>

          <div className="grid-cards">
            {subMode === 'topic'
              ? TOPIC_CARDS.map((topic) => {
                  const active = topic.id === selectedTopic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      disabled={!isIdleOrEnded}
                      onClick={() => onSelectTopic(topic)}
                      className="surface-card-elevated"
                      aria-pressed={active}
                      style={{
                        textAlign: 'left',
                        padding: '14px',
                        cursor: isIdleOrEnded ? 'pointer' : 'not-allowed',
                        borderColor: active ? 'var(--teal-400)' : 'var(--border-subtle)',
                        background: active
                          ? 'rgba(20, 184, 166, 0.14)'
                          : 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span className="pill pill-indigo" style={{ fontSize: '0.72rem' }}>
                          {topic.category}
                        </span>
                        <span className="pill pill-teal" style={{ fontSize: '0.72rem' }}>
                          {topic.cefrMin}+
                        </span>
                      </div>
                      <strong style={{ fontSize: '0.95rem' }}>{topic.title}</strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {topic.description}
                      </span>
                    </button>
                  );
                })
              : ROLEPLAY_SCENARIOS.map((rp) => {
                  const active = rp.id === selectedRolePlay.id;
                  return (
                    <button
                      key={rp.id}
                      type="button"
                      disabled={!isIdleOrEnded}
                      onClick={() => onSelectRolePlay(rp)}
                      className="surface-card-elevated"
                      aria-pressed={active}
                      style={{
                        textAlign: 'left',
                        padding: '14px',
                        cursor: isIdleOrEnded ? 'pointer' : 'not-allowed',
                        borderColor: active ? 'var(--teal-400)' : 'var(--border-subtle)',
                        background: active
                          ? 'rgba(20, 184, 166, 0.14)'
                          : 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span className="pill pill-amber" style={{ fontSize: '0.72rem' }}>
                          Role-Play
                        </span>
                        <span className="pill pill-teal" style={{ fontSize: '0.72rem' }}>
                          {rp.cefrMin}+
                        </span>
                      </div>
                      <strong style={{ fontSize: '0.95rem' }}>{rp.title}</strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {rp.setting}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--teal-300)' }}>
                        Goal: {rp.learnerGoal}
                      </span>
                    </button>
                  );
                })}
          </div>
        </section>

        {/* Learning Feedback & Transcript History (Read-Only Feedback Log) */}
        <section className="surface-card" style={{ padding: '18px 20px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <h2 className="display-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
              Spoken Feedback Log
            </h2>
            <span className="pill">{turns.length} turns</span>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Voice-first transcript history with gentle phrasing recasts—no typing required.
          </p>

          {turns.length === 0 ? (
            <div
              className="surface-card-elevated"
              style={{
                padding: '22px 16px',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
              }}
            >
              Tap <strong>Begin Voice Session</strong> or press the voice orb above to start speaking.
            </div>
          ) : (
            <ol
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                maxHeight: '420px',
                overflowY: 'auto',
              }}
            >
              {turns.map((turn) => (
                <li
                  key={turn.id}
                  className="surface-card-elevated"
                  style={{
                    padding: '12px 14px',
                    borderColor:
                      turn.speaker === 'tutor'
                        ? 'rgba(129, 140, 248, 0.35)'
                        : 'rgba(45, 212, 191, 0.35)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '4px',
                      fontSize: '0.76rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <strong
                      style={{
                        color: turn.speaker === 'tutor' ? 'var(--indigo-300)' : 'var(--teal-300)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {turn.speaker === 'tutor' ? 'Tutor' : 'You Spoke'}
                    </strong>
                    <span>
                      {new Date(turn.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.92rem' }}>{turn.text}</p>
                  {turn.followUpQuestion && (
                    <p
                      style={{
                        margin: '6px 0 0',
                        fontSize: '0.88rem',
                        color: 'var(--teal-300)',
                        fontWeight: 500,
                      }}
                    >
                      Question: {turn.followUpQuestion}
                    </p>
                  )}
                  {turn.recastNote && (
                    <p
                      style={{
                        margin: '6px 0 0',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        background: 'rgba(251, 191, 36, 0.1)',
                        color: 'var(--amber-300)',
                        fontSize: '0.82rem',
                      }}
                    >
                      {turn.recastNote}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
