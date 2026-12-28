import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookMarked,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Mic,
  RefreshCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { CoachAnalysis, RetryEvaluation } from '../types/tutor.ts';

interface GrammarCoachViewProps {
  analysis: CoachAnalysis | null;
  isListening: boolean;
  retryModeActive: boolean;
  retryEvaluation: RetryEvaluation | null;
  onStartRetry: () => void;
  onCancelRetry: () => void;
  onSpeakText: (text: string, slow?: boolean) => void;
  onSaveCoachSession: () => void;
  coachHistory: CoachAnalysis[];
}

const COACH_STARTER_PROMPTS = [
  'Yesterday I finished my project early and went for an evening walk.',
  'I am looking forward to meeting our new team leads next week.',
  'Despite the tight deadline, we made a clear decision together.',
];

export function GrammarCoachView({
  analysis,
  isListening,
  retryModeActive,
  retryEvaluation,
  onStartRetry,
  onCancelRetry,
  onSpeakText,
  onSaveCoachSession,
  coachHistory,
}: GrammarCoachViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copiedCorrected = Boolean(analysis && copiedId === analysis.id);

  const handleCopyCorrected = async () => {
    if (!analysis) return;
    try {
      await navigator.clipboard?.writeText(analysis.correctedTranscript);
      setCopiedId(analysis.id);
      setTimeout(() => setCopiedId((prev) => (prev === analysis.id ? null : prev)), 2200);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Coaching Guidance Strip */}
      <section className="surface-card" style={{ padding: '18px 20px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div>
            <h2 className="display-heading" style={{ margin: '0 0 4px', fontSize: '1.25rem' }}>
              Spoken Grammar & Pronunciation Lab
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Speak one or two natural sentences. Your coach analyzes grammar, vocabulary, filler words, fluency, and pronunciation—then speaks the correction aloud for you to retry.
            </p>
          </div>
          {analysis && (
            <button type="button" className="btn btn-secondary" onClick={onSaveCoachSession}>
              Save Drill to Summary
            </button>
          )}
        </div>

        {retryModeActive && analysis && (
          <div
            role="status"
            className="surface-card-elevated"
            style={{
              marginTop: '14px',
              padding: '14px 16px',
              borderColor: 'var(--amber-400)',
              background: 'rgba(251, 191, 36, 0.1)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <strong style={{ color: 'var(--amber-300)', fontSize: '0.92rem' }}>
                Retry Correction Active {isListening ? '— Listening now...' : ''}
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.95rem' }}>
                Target sentence: <strong>“{analysis.retryTargetSentence}”</strong>
              </p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={onCancelRetry}>
              Cancel Retry
            </button>
          </div>
        )}
      </section>

      {!analysis ? (
        <section
          className="surface-card"
          style={{ padding: '26px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}
        >
          <Sparkles size={28} color="#2dd4bf" style={{ marginBottom: '8px' }} aria-hidden="true" />
          <h3 style={{ margin: '0 0 6px' }}>Ready for your first spoken check</h3>
          <p style={{ margin: '0 auto 16px', maxWidth: '540px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Tap <strong>Ask Aria</strong> and speak naturally—or tap any shadowing model below to hear Aria read it aloud first:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '560px', margin: '0 auto' }}>
            {COACH_STARTER_PROMPTS.map((phrase) => (
              <button
                key={phrase}
                type="button"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', textAlign: 'left', fontSize: '0.84rem', fontWeight: 500 }}
                onClick={() => onSpeakText(phrase, true)}
              >
                <Volume2 size={14} color="#2dd4bf" style={{ flexShrink: 0 }} aria-hidden="true" />
                <span>“{phrase}”</span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* Top Summary + Retry Correction Bar */}
          <section className="surface-card" style={{ padding: '18px 20px' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <span className="pill pill-teal">Score: {analysis.overallScore}/100</span>
                <span className="pill pill-indigo">Est. CEFR: {analysis.estimatedCefr}</span>
                <span className="pill">
                  {analysis.fluency.estimatedWpm} WPM · {analysis.fluency.pacingLabel}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onSpeakText(analysis.spokenFeedback)}
                >
                  <Volume2 size={16} aria-hidden="true" />
                  Replay Feedback
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onSpeakText(analysis.correctedTranscript, true)}
                >
                  <Volume2 size={16} aria-hidden="true" />
                  Hear Slow Model
                </button>
                <button type="button" className="btn btn-warm" onClick={onStartRetry}>
                  <RefreshCw size={16} aria-hidden="true" />
                  Retry Correction
                </button>
              </div>
            </div>

            <div className="grid-two">
              <div className="surface-card-elevated" style={{ padding: '14px 16px' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  What You Said
                </span>
                <p style={{ margin: '6px 0 0', fontSize: '0.96rem', color: 'var(--text-secondary)' }}>
                  “{analysis.originalTranscript}”
                </p>
              </div>

              <div
                className="surface-card-elevated"
                style={{ padding: '14px 16px', borderColor: 'var(--border-teal)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--teal-300)', textTransform: 'uppercase' }}>
                    Natural Corrected English
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: '3px 8px', fontSize: '0.75rem' }}
                    onClick={() => void handleCopyCorrected()}
                    aria-label="Copy corrected English sentence"
                  >
                    {copiedCorrected ? (
                      <>
                        <Check size={13} color="#34d399" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} aria-hidden="true" />
                        Copy Corrected
                      </>
                    )}
                  </button>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '0.98rem', fontWeight: 600 }}>
                  “{analysis.correctedTranscript}”
                </p>
              </div>
            </div>

            <p
              className="dialogue-bubble-tutor"
              style={{
                margin: '14px 0 0',
                maxWidth: '100%',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                fontSize: '0.9rem',
              }}
            >
              <Bot size={18} color="#a5b4fc" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
              <span>
                <strong style={{ color: 'var(--teal-300)' }}>Aria&apos;s Coaching Note:</strong>{' '}
                {analysis.spokenFeedback}
              </span>
            </p>

            {retryEvaluation && (
              <div
                role="status"
                className="surface-card-elevated"
                style={{
                  marginTop: '14px',
                  padding: '14px 16px',
                  borderColor: retryEvaluation.passed ? 'var(--emerald-400)' : 'var(--amber-400)',
                  background: retryEvaluation.passed
                    ? 'rgba(52, 211, 153, 0.12)'
                    : 'rgba(251, 191, 36, 0.1)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    {retryEvaluation.passed ? (
                      <CheckCircle2 size={18} color="#34d399" aria-hidden="true" />
                    ) : (
                      <Mic size={18} color="#fbbf24" aria-hidden="true" />
                    )}
                    Retry Attempt: {retryEvaluation.similarityScore}% match
                  </strong>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span className={`pill ${retryEvaluation.resolvedPreviousIssues ? 'pill-teal' : 'pill-coral'}`}>
                      {retryEvaluation.resolvedPreviousIssues ? 'Grammar Clean' : 'Needs Grammar Polish'}
                    </span>
                    <span className={`pill ${retryEvaluation.fillerFree ? 'pill-teal' : 'pill-amber'}`}>
                      {retryEvaluation.fillerFree ? 'Zero Fillers' : 'Filler Detected'}
                    </span>
                  </div>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '0.9rem' }}>
                  You said: “{retryEvaluation.attemptTranscript}”
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {retryEvaluation.spokenFeedback}
                </p>
              </div>
            )}
          </section>

          {/* Detailed Pillars: Grammar, Fillers & Fluency, Vocabulary, Pronunciation */}
          <div className="grid-two">
            <section className="surface-card" style={{ padding: '18px 20px' }}>
              <h3 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.05rem' }}>
                <AlertCircle size={18} color="#fb7185" aria-hidden="true" />
                Grammar Diagnostics ({analysis.grammarIssues.length})
              </h3>
              {analysis.grammarIssues.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--teal-300)', fontSize: '0.9rem' }}>
                  No grammar errors detected in this utterance. Clean syntax!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {analysis.grammarIssues.map((issue) => (
                    <article
                      key={issue.id}
                      className="surface-card-elevated"
                      style={{ padding: '12px 14px', borderColor: 'rgba(251, 113, 133, 0.35)' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span className="pill pill-coral">{issue.category}</span>
                      </div>
                      <p style={{ margin: '0 0 4px', fontSize: '0.92rem' }}>
                        <span style={{ textDecoration: 'line-through', color: 'var(--coral-300)' }}>
                          {issue.originalSnippet}
                        </span>{' '}
                        →{' '}
                        <strong style={{ color: 'var(--teal-300)' }}>
                          {issue.suggestedSnippet}
                        </strong>
                      </p>
                      <p style={{ margin: '0 0 4px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {issue.explanation}
                      </p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--amber-300)' }}>
                        Rule tip: {issue.ruleTip}
                      </p>
                    </article>
                  ))}
                </div>
              )}

              <h3 style={{ margin: '18px 0 10px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.05rem' }}>
                <BookMarked size={18} color="#fbbf24" aria-hidden="true" />
                Vocabulary Upgrades ({analysis.vocabularyUpgrades.length})
              </h3>
              {analysis.vocabularyUpgrades.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Solid word choice! Try longer topic responses to unlock B2/C1 collocation suggestions.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {analysis.vocabularyUpgrades.map((v) => (
                    <div key={v.original} className="surface-card-elevated" style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span>
                          Instead of <strong>“{v.original}”</strong>:
                        </span>
                        <span className="pill pill-amber">{v.cefrTarget}</span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '8px 0' }}>
                        {v.suggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className="pill pill-teal"
                            style={{ cursor: 'pointer' }}
                            onClick={() => onSpeakText(s)}
                            title={`Hear pronunciation of "${s}"`}
                          >
                            <Volume2 size={12} aria-hidden="true" />
                            {s}
                          </button>
                        ))}
                      </div>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {v.contextTip}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="surface-card" style={{ padding: '18px 20px' }}>
              <h3 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.05rem' }}>
                <Activity size={18} color="#2dd4bf" aria-hidden="true" />
                Fluency & Filler Words
              </h3>

              <div className="grid-stats" style={{ marginBottom: '14px' }}>
                <div className="surface-card-elevated" style={{ padding: '12px' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Fluency Score</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--teal-300)' }}>
                    {analysis.fluency.fluencyScore}/100
                  </div>
                </div>
                <div className="surface-card-elevated" style={{ padding: '12px' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Filler Words</div>
                  <div
                    style={{
                      fontSize: '1.4rem',
                      fontWeight: 700,
                      color: analysis.fluency.fillerCount === 0 ? 'var(--emerald-400)' : 'var(--amber-300)',
                    }}
                  >
                    {analysis.fluency.fillerCount}
                  </div>
                </div>
                <div className="surface-card-elevated" style={{ padding: '12px' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Lexical Variety</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                    {Math.round(analysis.fluency.lexicalDiversity * 100)}%
                  </div>
                </div>
              </div>

              {analysis.fillers.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                  {analysis.fillers.map((f) => (
                    <span key={f.word} className="pill pill-amber">
                      “{f.word}” × {f.count}
                    </span>
                  ))}
                </div>
              ) : (
                <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: 'var(--emerald-400)' }}>
                  Zero filler words spotted—clean, deliberate pacing!
                </p>
              )}

              <h3 style={{ margin: '8px 0 10px', fontSize: '1.05rem' }}>
                Pronunciation Practice Drills
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {analysis.pronunciationTips.map((tip) => (
                  <article key={tip.word} className="surface-card-elevated" style={{ padding: '12px 14px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <strong>{tip.word}</strong>{' '}
                        <span className="mono-text" style={{ fontSize: '0.8rem', color: 'var(--teal-300)' }}>
                          {tip.ipa}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                        onClick={() => onSpeakText(tip.practicePhrase, true)}
                      >
                        <Volume2 size={13} aria-hidden="true" />
                        Play Drill
                      </button>
                    </div>
                    <p style={{ margin: '6px 0 4px', fontSize: '0.82rem', color: 'var(--indigo-300)' }}>
                      Focus: {tip.focusSound}
                    </p>
                    <p style={{ margin: '0 0 6px', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                      {tip.coachingTip}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.85rem', fontStyle: 'italic' }}>
                      Shadow: “{tip.practicePhrase}”
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {coachHistory.length > 1 && (
        <section className="surface-card" style={{ padding: '16px 20px' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>Recent Spoken Checks</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {coachHistory.slice(1, 5).map((item) => (
              <div
                key={item.id}
                className="surface-card-elevated"
                style={{
                  padding: '10px 14px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: '8px',
                  fontSize: '0.86rem',
                }}
              >
                <span>“{item.correctedTranscript}”</span>
                <span className="pill pill-teal">
                  {item.overallScore}/100 · {item.grammarIssues.length} fixes
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
