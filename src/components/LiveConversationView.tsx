import { useState } from 'react';
import {
  BookOpen,
  Bot,
  Clock,
  HelpCircle,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Theater,
  User,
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
  onSpeakText: (text: string) => void;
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
  onSpeakText,
  sessionCompleteBanner,
}: LiveConversationViewProps) {
  const isIdleOrEnded = lifecycle === 'idle' || lifecycle === 'ended';
  const activeScenarioKey =
    subMode === 'topic' ? `topic:${selectedTopic.id}` : `roleplay:${selectedRolePlay.id}`;
  const [hintState, setHintState] = useState<{ key: string; text: string } | null>(null);
  const [topicCategoryFilter, setTopicCategoryFilter] = useState<'All' | TopicCard['category']>('All');
  const visibleHintText = hintState?.key === activeScenarioKey ? hintState.text : null;

  const topicCategories: Array<'All' | TopicCard['category']> = [
    'All',
    'Daily Life',
    'Career',
    'Travel',
    'Culture & Ideas',
    'Tech & Future',
  ];
  const filteredTopics =
    topicCategoryFilter === 'All'
      ? TOPIC_CARDS
      : TOPIC_CARDS.filter((t) => t.category === topicCategoryFilter);

  const handleRevealHint = () => {
    const sample =
      subMode === 'roleplay'
        ? `Try starting with: "${selectedRolePlay.usefulExpressions[0]}"`
        : `You could start with: "Usually I try to ${selectedTopic.keyVocabulary[0]}, because..."`;
    setHintState({ key: activeScenarioKey, text: sample });
    onSpeakText(sample);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Assistant Dialogue Stage */}
      <section className="surface-card" style={{ padding: '18px 20px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className={`btn ${subMode === 'topic' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '7px 13px', fontSize: '0.84rem' }}
              onClick={() => onChangeSubMode('topic')}
              disabled={!isIdleOrEnded}
            >
              <BookOpen size={15} aria-hidden="true" />
              Topics
            </button>
            <button
              type="button"
              className={`btn ${subMode === 'roleplay' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '7px 13px', fontSize: '0.84rem' }}
              onClick={() => onChangeSubMode('roleplay')}
              disabled={!isIdleOrEnded}
            >
              <Theater size={15} aria-hidden="true" />
              Role-Play
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span className="pill pill-indigo mono-text" aria-label="Session elapsed timer">
              <Clock size={13} aria-hidden="true" />
              {formatDuration(elapsedSeconds)}
            </span>

            {isIdleOrEnded && (
              <button type="button" className="btn btn-primary" onClick={onStartSession}>
                <Play size={15} aria-hidden="true" />
                {lifecycle === 'ended' ? 'New Session' : 'Begin Session'}
              </button>
            )}

            {lifecycle === 'active' && (
              <>
                <button type="button" className="btn btn-secondary" onClick={onPauseSession}>
                  <Pause size={15} aria-hidden="true" />
                  Pause
                </button>
                <button type="button" className="btn btn-danger" onClick={onEndSession}>
                  <Square size={14} aria-hidden="true" />
                  End & Save
                </button>
              </>
            )}

            {lifecycle === 'paused' && (
              <>
                <button type="button" className="btn btn-warm" onClick={onResumeSession}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Resume
                </button>
                <button type="button" className="btn btn-danger" onClick={onEndSession}>
                  <Square size={14} aria-hidden="true" />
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
              padding: '11px 14px',
              marginBottom: '14px',
              borderColor: 'var(--border-teal)',
              color: 'var(--teal-300)',
              fontSize: '0.88rem',
            }}
          >
            {sessionCompleteBanner}
          </div>
        )}

        {/* Active Assistant Prompt Bubble */}
        <div
          className="surface-card-elevated"
          style={{
            padding: '15px 16px',
            borderColor: 'var(--border-teal)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            marginBottom: '16px',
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

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                onClick={onReplayQuestion}
              >
                <Volume2 size={14} aria-hidden="true" />
                Hear Aria
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                onClick={handleRevealHint}
              >
                <Lightbulb size={14} aria-hidden="true" />
                Hint
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                onClick={() => {
                  setHintState(null);
                  onNextQuestion();
                }}
              >
                <HelpCircle size={14} aria-hidden="true" />
                Next Prompt
              </button>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '1.02rem', fontWeight: 500, color: 'var(--text-primary)' }}>
            {activeQuestion}
          </p>

          {visibleHintText && (
            <p
              role="status"
              style={{
                margin: 0,
                padding: '8px 10px',
                borderRadius: '8px',
                background: 'rgba(251, 191, 36, 0.1)',
                color: 'var(--amber-300)',
                fontSize: '0.84rem',
              }}
            >
              {visibleHintText}
            </p>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {subMode === 'topic' ? 'Try weaving in:' : 'Useful expressions:'}
            </span>
            {(subMode === 'topic'
              ? selectedTopic.keyVocabulary
              : selectedRolePlay.usefulExpressions
            ).map((hint) => (
              <span key={hint} className="pill" style={{ fontSize: '0.74rem' }}>
                {hint}
              </span>
            ))}
          </div>
        </div>

        {/* Assistant <-> Learner Dialogue Stream */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <h2 className="display-heading" style={{ margin: 0, fontSize: '1.08rem' }}>
              Live Assistant Dialogue
            </h2>
            <span className="pill">{turns.length} turns</span>
          </div>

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
              Tap <strong>Begin Session</strong> or click <strong>Ask Aria</strong> on the left to start your spoken conversation.
            </div>
          ) : (
            <ol
              style={{
                listStyle: 'none',
                margin: 0,
                padding: '4px 2px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                maxHeight: '360px',
                overflowY: 'auto',
              }}
            >
              {turns.map((turn) => {
                const isTutor = turn.speaker === 'tutor';
                return (
                  <li
                    key={turn.id}
                    className={isTutor ? 'dialogue-bubble-tutor' : 'dialogue-bubble-learner'}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        marginBottom: '4px',
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <strong
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          color: isTutor ? 'var(--indigo-300)' : 'var(--teal-300)',
                        }}
                      >
                        {isTutor ? (
                          <Bot size={13} aria-hidden="true" />
                        ) : (
                          <User size={13} aria-hidden="true" />
                        )}
                        {isTutor ? 'Aria · Tutor' : 'You (Spoken)'}
                      </strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isTutor && (
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={{ padding: '2px 6px', fontSize: '0.74rem' }}
                            onClick={() =>
                              onSpeakText(
                                turn.followUpQuestion
                                  ? `${turn.text} ${turn.followUpQuestion}`
                                  : turn.text,
                              )
                            }
                            aria-label="Replay Aria response"
                          >
                            <Volume2 size={12} aria-hidden="true" />
                            Listen
                          </button>
                        )}
                        <span>
                          {new Date(turn.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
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
                        {turn.followUpQuestion}
                      </p>
                    )}
                    {turn.recastNote && (
                      <p
                        style={{
                          margin: '8px 0 0',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          background: 'rgba(251, 191, 36, 0.12)',
                          color: 'var(--amber-300)',
                          fontSize: '0.81rem',
                        }}
                      >
                        {turn.recastNote}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      {/* Topic / Role-Play Picker */}
      <section className="surface-card" style={{ padding: '18px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <h2 className="display-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            {subMode === 'topic' ? 'Switch Topic Card' : 'Switch Role-Play Scenario'}
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {isIdleOrEnded ? 'Select any scenario to load' : 'Pause or end session to switch'}
          </span>
        </div>

        {subMode === 'topic' && (
          <div
            role="group"
            aria-label="Filter topic cards by category"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}
          >
            {topicCategories.map((cat) => {
              const selected = topicCategoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`pill ${selected ? 'pill-teal' : ''}`}
                  style={{ cursor: 'pointer' }}
                  aria-pressed={selected}
                  onClick={() => setTopicCategoryFilter(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        <div className="grid-cards">
          {subMode === 'topic'
            ? filteredTopics.map((topic) => {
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
                      padding: '13px',
                      cursor: isIdleOrEnded ? 'pointer' : 'not-allowed',
                      borderColor: active ? 'var(--teal-400)' : 'var(--border-subtle)',
                      background: active ? 'rgba(20, 184, 166, 0.14)' : 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span className="pill pill-indigo" style={{ fontSize: '0.7rem' }}>
                        {topic.category}
                      </span>
                      <span className="pill pill-teal" style={{ fontSize: '0.7rem' }}>
                        {topic.cefrMin}+
                      </span>
                    </div>
                    <strong style={{ fontSize: '0.92rem' }}>{topic.title}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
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
                      padding: '13px',
                      cursor: isIdleOrEnded ? 'pointer' : 'not-allowed',
                      borderColor: active ? 'var(--teal-400)' : 'var(--border-subtle)',
                      background: active ? 'rgba(20, 184, 166, 0.14)' : 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span className="pill pill-amber" style={{ fontSize: '0.7rem' }}>
                        Role-Play
                      </span>
                      <span className="pill pill-teal" style={{ fontSize: '0.7rem' }}>
                        {rp.cefrMin}+
                      </span>
                    </div>
                    <strong style={{ fontSize: '0.92rem' }}>{rp.title}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {rp.setting}
                    </span>
                    <span style={{ fontSize: '0.77rem', color: 'var(--teal-300)' }}>
                      Goal: {rp.learnerGoal}
                    </span>
                  </button>
                );
              })}
        </div>
      </section>
    </div>
  );
}
