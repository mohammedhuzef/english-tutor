import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, X } from 'lucide-react';
import { AcousticOrb } from './components/AcousticOrb.tsx';
import { BrowserSupportBanner } from './components/BrowserSupportBanner.tsx';
import { FallbackInputModal } from './components/FallbackInputModal.tsx';
import { GrammarCoachView } from './components/GrammarCoachView.tsx';
import { HeaderBar } from './components/HeaderBar.tsx';
import { LiveConversationView } from './components/LiveConversationView.tsx';
import { ProfileAssessmentView } from './components/ProfileAssessmentView.tsx';
import { ProgressDashboardView } from './components/ProgressDashboardView.tsx';
import { VoiceControlsBar } from './components/VoiceControlsBar.tsx';
import { ASSESSMENT_PROMPTS, ROLEPLAY_SCENARIOS, TOPIC_CARDS } from './data/curriculum.ts';
import { evaluateLevelAssessment } from './engine/assessmentEngine.ts';
import { evaluateRetryAttempt } from './engine/grammarAnalyzer.ts';
import {
  fetchServerEngineStatus,
  requestCoachAnalysis,
  requestConversationTurn,
} from './engine/tutorService.ts';
import { useSessionTimer } from './hooks/useSessionTimer.ts';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.ts';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis.ts';
import { useTutorStore } from './hooks/useTutorStore.ts';
import type {
  AppView,
  AssessmentResult,
  CoachAnalysis,
  ConversationSubMode,
  ConversationTurn,
  LessonRecommendation,
  RetryEvaluation,
  RolePlayScenario,
  ServerEngineStatus,
  SessionLifecycle,
  TopicCard,
} from './types/tutor.ts';

export function App() {
  const {
    profile,
    sessions,
    unlockedAchievements,
    learnedVocabulary,
    latestAchievement,
    dismissAchievement,
    updateProfile,
    updateGoals,
    recordSession,
    markRetryAchievement,
    resetAllProgress,
  } = useTutorStore();

  const [activeView, setActiveView] = useState<AppView>('conversation');
  const [serverStatus, setServerStatus] = useState<ServerEngineStatus>({
    checked: false,
    aiConfigured: false,
    providerLabel: null,
    model: null,
  });
  const [useServerAi, setUseServerAi] = useState(true);
  const [fallbackOpen, setFallbackOpen] = useState(false);

  // Live Conversation Friend state
  const [subMode, setSubMode] = useState<ConversationSubMode>('topic');
  const [selectedTopic, setSelectedTopic] = useState<TopicCard>(TOPIC_CARDS[0]);
  const [selectedRolePlay, setSelectedRolePlay] = useState<RolePlayScenario>(ROLEPLAY_SCENARIOS[0]);
  const [lifecycle, setLifecycle] = useState<SessionLifecycle>('idle');
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const turnsRef = useRef<ConversationTurn[]>([]);
  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);
  const [activeQuestion, setActiveQuestion] = useState<string>(TOPIC_CARDS[0].starterQuestion);
  const [questionCursor, setQuestionCursor] = useState(0);
  const [sessionCompleteBanner, setSessionCompleteBanner] = useState<string | null>(null);

  // Grammar Coach state
  const [latestCoachAnalysis, setLatestCoachAnalysis] = useState<CoachAnalysis | null>(null);
  const [coachHistory, setCoachHistory] = useState<CoachAnalysis[]>([]);
  const [retryModeActive, setRetryModeActive] = useState(false);
  const [retryEvaluation, setRetryEvaluation] = useState<RetryEvaluation | null>(null);

  // Assessment state
  const [assessmentActive, setAssessmentActive] = useState(false);
  const [assessmentStep, setAssessmentStep] = useState(0);
  const [assessmentResponses, setAssessmentResponses] = useState<string[]>([]);
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);

  const { elapsedSeconds, resetTimer } = useSessionTimer(
    lifecycle === 'active' || lifecycle === 'paused',
    lifecycle === 'paused',
  );

  // Refs for syncing TTS pause/resume with SpeechRecognition
  const suspendMicRef = useRef<() => void>(() => {});
  const resumeMicRef = useRef<() => void>(() => {});

  const {
    isSupported: synthesisSupported,
    voices,
    isSpeaking,
    activeText: tutorActiveText,
    speak,
    stopSpeaking,
  } = useSpeechSynthesis({
    enabled: profile.tutorVoiceEnabled,
    voiceUri: profile.preferredVoiceUri,
    rate: profile.playbackSpeed,
    onSpeechStart: () => {
      suspendMicRef.current();
    },
    onSpeechEnd: () => {
      resumeMicRef.current();
    },
  });

  useEffect(() => {
    fetchServerEngineStatus().then(setServerStatus);
  }, []);

  const aiEnabledForTurn = serverStatus.aiConfigured && useServerAi;

  const handleLearnerUtterance = useCallback(
    async (transcript: string, durationSeconds: number) => {
      const clean = transcript.trim();
      if (!clean) return;

      // Route spoken input based on active studio view
      if (activeView === 'assessment' && assessmentActive) {
        setAssessmentResponses((prev) => {
          const copy = [...prev];
          copy[assessmentStep] = clean;
          return copy;
        });
        speak(
          assessmentStep < ASSESSMENT_PROMPTS.length - 1
            ? 'Got it! Tap Next Prompt whenever you are ready.'
            : 'Great response! Tap Calculate My CEFR Level to see your placement.',
        );
        return;
      }

      if (activeView === 'coach') {
        if (retryModeActive && latestCoachAnalysis) {
          const evaluation = evaluateRetryAttempt(clean, latestCoachAnalysis);
          setRetryEvaluation(evaluation);
          setRetryModeActive(false);
          if (evaluation.passed) {
            markRetryAchievement();
          }
          speak(evaluation.spokenFeedback);
          return;
        }

        const analysis = await requestCoachAnalysis(
          clean,
          { durationSeconds, targetCefr: profile.cefrLevel },
          aiEnabledForTurn,
        );
        setLatestCoachAnalysis(analysis);
        setCoachHistory((prev) => [analysis, ...prev].slice(0, 12));
        setRetryEvaluation(null);
        speak(analysis.spokenFeedback);
        return;
      }

      // Live Conversation Friend (auto-starts session if user taps Orb directly)
      if (lifecycle === 'idle' || lifecycle === 'ended') {
        resetTimer();
        setLifecycle('active');
        setSessionCompleteBanner(null);
      }

      const learnerTurn: ConversationTurn = {
        id: `turn-l-${Date.now()}`,
        speaker: 'learner',
        text: clean,
        timestamp: new Date().toISOString(),
      };
      setTurns((prev) => [...prev, learnerTurn]);

      const turnIndex = turnsRef.current.filter((t) => t.speaker === 'learner').length;
      const reply = await requestConversationTurn(
        {
          learnerUtterance: clean,
          subMode,
          topic: selectedTopic,
          rolePlay: selectedRolePlay,
          turnIndex,
          learnerCefr: profile.cefrLevel,
          difficulty: profile.difficulty,
        },
        aiEnabledForTurn,
      );

      const tutorTurn: ConversationTurn = {
        id: `turn-t-${Date.now() + 1}`,
        speaker: 'tutor',
        text: reply.tutorReply,
        followUpQuestion: reply.followUpQuestion,
        recastNote: reply.recastNote,
        timestamp: new Date().toISOString(),
        sourceEngine: reply.sourceEngine,
      };
      setTurns((prev) => [...prev, tutorTurn]);
      setActiveQuestion(reply.followUpQuestion);
      speak(reply.spokenScript);
    },
    [
      activeView,
      aiEnabledForTurn,
      assessmentActive,
      assessmentStep,
      latestCoachAnalysis,
      lifecycle,
      markRetryAchievement,
      profile.cefrLevel,
      profile.difficulty,
      resetTimer,
      retryModeActive,
      selectedRolePlay,
      selectedTopic,
      speak,
      subMode,
    ],
  );

  const {
    isSupported: recognitionSupported,
    permissionState,
    isListening,
    recognitionStage,
    liveCaption,
    errorMessage,
    clearError,
    startListening,
    stopListening,
    flushUtterance,
    armListeningAfterTutorSpeech,
    suspendForTutorSpeech,
    resumeAfterTutorSpeech,
  } = useSpeechRecognition({
    locale: profile.preferredLocale,
    onUtteranceComplete: (transcript, durationSec) => {
      void handleLearnerUtterance(transcript, durationSec);
    },
  });

  useEffect(() => {
    suspendMicRef.current = suspendForTutorSpeech;
    resumeMicRef.current = resumeAfterTutorSpeech;
  }, [resumeAfterTutorSpeech, suspendForTutorSpeech]);

  const handleToggleListening = useCallback(() => {
    if (lifecycle === 'paused') return;
    if (isListening) {
      stopListening(true);
    } else {
      stopSpeaking();
      startListening();
    }
  }, [isListening, lifecycle, startListening, stopListening, stopSpeaking]);

  // Keyboard shortcut: 'm' toggles microphone when not typing in a form field
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleToggleListening();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleListening]);

  // Conversation Session Lifecycle handlers
  const handleStartConversationSession = useCallback(() => {
    resetTimer();
    setSessionCompleteBanner(null);
    const opening =
      subMode === 'topic' ? selectedTopic.starterQuestion : selectedRolePlay.openingLine;
    setActiveQuestion(opening);
    setQuestionCursor(0);
    setTurns([
      {
        id: `turn-open-${Date.now()}`,
        speaker: 'tutor',
        text: opening,
        timestamp: new Date().toISOString(),
        sourceEngine: 'offline',
      },
    ]);
    setLifecycle('active');
    if (recognitionSupported) {
      armListeningAfterTutorSpeech();
    }
    speak(opening);
  }, [
    armListeningAfterTutorSpeech,
    recognitionSupported,
    resetTimer,
    selectedRolePlay.openingLine,
    selectedTopic.starterQuestion,
    speak,
    subMode,
  ]);

  const handlePauseSession = useCallback(() => {
    setLifecycle('paused');
    stopListening(false);
    stopSpeaking();
  }, [stopListening, stopSpeaking]);

  const handleResumeSession = useCallback(() => {
    setLifecycle('active');
    if (recognitionSupported) {
      armListeningAfterTutorSpeech();
    }
    speak(`Welcome back! Here is where we left off: ${activeQuestion}`);
  }, [activeQuestion, armListeningAfterTutorSpeech, recognitionSupported, speak]);

  const handleEndSession = useCallback(() => {
    stopListening(true);
    const learnerTurns = turns.filter((t) => t.speaker === 'learner');
    const title =
      subMode === 'topic'
        ? `Topic: ${selectedTopic.title}`
        : `Role-Play: ${selectedRolePlay.title}`;
    const correctionsCount = turns.filter((t) => Boolean(t.recastNote)).length;
    const score = Math.max(
      62,
      Math.min(96, 74 + learnerTurns.length * 4 - correctionsCount * 2),
    );
    const vocab =
      subMode === 'topic'
        ? selectedTopic.keyVocabulary.slice(0, 3)
        : selectedRolePlay.usefulExpressions.slice(0, 2);

    recordSession(
      {
        mode: 'conversation',
        title,
        durationSeconds: Math.max(15, elapsedSeconds),
        turnsCount: turns.length,
        overallScore: score,
        cefrSnapshot: profile.cefrLevel,
        highlights: [
          learnerTurns.length > 0
            ? `Completed ${learnerTurns.length} spoken exchanges with ${correctionsCount} gentle phrasing recast(s).`
            : 'Reviewed scenario opening and key expressions.',
        ],
        correctionsCount,
        vocabularyLearned: vocab,
      },
      {
        fluency: learnerTurns.length >= 2 ? 2 : 1,
        vocabulary: 1,
      },
    );

    setLifecycle('ended');
    const closing = `Session saved! You practiced for ${Math.max(1, Math.round(elapsedSeconds / 60))} minute(s) with ${learnerTurns.length} spoken turns.`;
    setSessionCompleteBanner(closing);
    speak(closing);
  }, [
    elapsedSeconds,
    profile.cefrLevel,
    recordSession,
    selectedRolePlay,
    selectedTopic,
    speak,
    stopListening,
    subMode,
    turns,
  ]);

  const handleNextQuestion = useCallback(() => {
    const nextIdx = questionCursor + 1;
    setQuestionCursor(nextIdx);
    const nextPrompt =
      subMode === 'topic'
        ? selectedTopic.followUpAngles[nextIdx % selectedTopic.followUpAngles.length]
        : selectedRolePlay.stagePrompts[nextIdx % selectedRolePlay.stagePrompts.length];
    setActiveQuestion(nextPrompt);
    speak(nextPrompt);
  }, [questionCursor, selectedRolePlay.stagePrompts, selectedTopic.followUpAngles, speak, subMode]);

  const handleSaveCoachSession = useCallback(() => {
    if (!latestCoachAnalysis) return;
    const vocab = latestCoachAnalysis.vocabularyUpgrades.flatMap((u) => u.suggestions.slice(0, 2));
    recordSession(
      {
        mode: 'coach',
        title: `Grammar Lab (${latestCoachAnalysis.grammarIssues.length} fixes)`,
        durationSeconds: Math.max(30, coachHistory.length * 40),
        turnsCount: coachHistory.length,
        overallScore: latestCoachAnalysis.overallScore,
        cefrSnapshot: latestCoachAnalysis.estimatedCefr,
        highlights: [latestCoachAnalysis.praiseNote],
        correctionsCount: latestCoachAnalysis.grammarIssues.length,
        vocabularyLearned: vocab,
      },
      {
        grammar: latestCoachAnalysis.grammarIssues.length === 0 ? 2 : 1,
        pronunciation: 1,
        fluency: latestCoachAnalysis.fluency.fillerCount === 0 ? 2 : 0,
      },
      { retryPassed: retryEvaluation?.passed },
    );
    speak('Your Grammar Coach drill has been saved to your progress dashboard.');
  }, [coachHistory.length, latestCoachAnalysis, recordSession, retryEvaluation?.passed, speak]);

  // Assessment handlers
  const handleStartAssessment = useCallback(() => {
    setAssessmentActive(true);
    setAssessmentStep(0);
    setAssessmentResponses([]);
    setAssessmentResult(null);
    if (recognitionSupported) {
      armListeningAfterTutorSpeech();
    }
    speak(`Step 1: ${ASSESSMENT_PROMPTS[0].prompt}`);
  }, [armListeningAfterTutorSpeech, recognitionSupported, speak]);

  const handleNextAssessmentStep = useCallback(() => {
    const next = Math.min(ASSESSMENT_PROMPTS.length - 1, assessmentStep + 1);
    setAssessmentStep(next);
    if (recognitionSupported) {
      armListeningAfterTutorSpeech();
    }
    speak(`Step ${next + 1}: ${ASSESSMENT_PROMPTS[next].prompt}`);
  }, [armListeningAfterTutorSpeech, assessmentStep, recognitionSupported, speak]);

  const handleFinishAssessment = useCallback(() => {
    const result = evaluateLevelAssessment(assessmentResponses);
    setAssessmentActive(false);
    setAssessmentResult(result);
    updateProfile({
      cefrLevel: result.assignedLevel,
      skillScores: result.skillScores,
      assessmentCompleted: true,
      lastAssessedAt: new Date().toISOString(),
    });
    recordSession({
      mode: 'assessment',
      title: `CEFR Level Check → ${result.assignedLevel}`,
      durationSeconds: 120,
      turnsCount: assessmentResponses.filter(Boolean).length,
      overallScore: Math.round(
        (result.skillScores.grammar +
          result.skillScores.vocabulary +
          result.skillScores.fluency +
          result.skillScores.pronunciation) /
          4,
      ),
      cefrSnapshot: result.assignedLevel,
      highlights: [result.summary],
      correctionsCount: 0,
      vocabularyLearned: [],
    });
    speak(result.spokenSummary);
  }, [assessmentResponses, recordSession, speak, updateProfile]);

  const handleLaunchRecommendation = useCallback(
    (rec: LessonRecommendation) => {
      if (rec.targetMode === 'coach') {
        setActiveView('coach');
        speak(`Opened Grammar Lab for ${rec.title}. Tap the orb and speak whenever ready.`);
        return;
      }
      setActiveView('conversation');
      if (rec.subMode) setSubMode(rec.subMode);
      if (rec.topicId) {
        const topic = TOPIC_CARDS.find((t) => t.id === rec.topicId);
        if (topic) {
          setSelectedTopic(topic);
          setActiveQuestion(topic.starterQuestion);
        }
      }
      if (rec.rolePlayId) {
        const rp = ROLEPLAY_SCENARIOS.find((r) => r.id === rec.rolePlayId);
        if (rp) {
          setSelectedRolePlay(rp);
          setActiveQuestion(rp.openingLine);
        }
      }
      setLifecycle('idle');
      speak(`Loaded ${rec.title}. Tap Begin Voice Session when you are ready.`);
    },
    [speak],
  );

  const showVoiceStage = activeView !== 'progress';

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-studio">
        Skip to main studio
      </a>

      <HeaderBar
        activeView={activeView}
        onSelectView={(view) => {
          if (view === activeView) return;
          setActiveView(view);
          setRetryModeActive(false);
          if (isListening) {
            stopListening(false);
          }
          stopSpeaking();
        }}
        cefrLevel={profile.cefrLevel}
        streakDays={profile.currentStreakDays}
        todayMinutes={profile.todayMinutes}
        dailyMinutesTarget={profile.goals.dailyMinutesTarget}
        serverStatus={serverStatus}
        useServerAi={useServerAi}
        onToggleServerAi={() => setUseServerAi((v) => !v)}
      />

      <BrowserSupportBanner
        recognitionSupported={recognitionSupported}
        synthesisSupported={synthesisSupported}
        englishVoiceCount={voices.length}
        permissionState={permissionState}
        errorMessage={errorMessage}
        onDismissError={clearError}
        onOpenFallback={() => setFallbackOpen(true)}
        onRetryMic={() => {
          startListening();
        }}
      />

      {latestAchievement && (
        <div
          role="status"
          className="surface-card-elevated"
          style={{
            marginBottom: '14px',
            padding: '12px 16px',
            borderColor: 'var(--amber-400)',
            background: 'rgba(251, 191, 36, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontSize: '0.92rem' }}>
            <Award size={20} color="#fbbf24" aria-hidden="true" />
            <span>
              <strong style={{ color: 'var(--amber-300)' }}>Achievement Unlocked:</strong>{' '}
              {latestAchievement.title} — {latestAchievement.description}
            </span>
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={dismissAchievement}
            aria-label="Dismiss achievement banner"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <main id="main-studio">
        {showVoiceStage ? (
          <div className="assistant-workspace">
            <aside className="assistant-dock" aria-label="Voice Assistant Controls">
              <AcousticOrb
                isListening={isListening}
                recognitionStage={recognitionStage}
                permissionState={permissionState}
                errorMessage={errorMessage}
                isSpeaking={isSpeaking}
                sessionLifecycle={activeView === 'conversation' ? lifecycle : 'idle'}
                liveCaption={liveCaption}
                tutorActiveText={tutorActiveText}
                speechSupported={recognitionSupported}
                onToggleListening={handleToggleListening}
                onCommitSpeechNow={flushUtterance}
                onStopSpeaking={() => {
                  stopSpeaking();
                  if (recognitionSupported && !(activeView === 'conversation' && lifecycle === 'paused')) {
                    startListening();
                  }
                }}
                onOpenFallback={() => setFallbackOpen(true)}
                primaryPromptLabel={
                  activeView === 'coach'
                    ? retryModeActive
                      ? 'Tap orb and speak the corrected sentence'
                      : 'Tap orb (or press M) for spoken grammar coaching'
                    : activeView === 'assessment'
                      ? 'Tap orb to record your placement answer'
                      : 'Tap orb (or press M) to talk with Aria'
                }
              />

              <VoiceControlsBar
                compactDock
                isListening={isListening}
                isPaused={lifecycle === 'paused'}
                onToggleListening={handleToggleListening}
                tutorVoiceEnabled={profile.tutorVoiceEnabled}
                onToggleTutorVoice={() =>
                  updateProfile({ tutorVoiceEnabled: !profile.tutorVoiceEnabled })
                }
                voices={voices}
                selectedVoiceUri={profile.preferredVoiceUri}
                onSelectVoice={(uri) => updateProfile({ preferredVoiceUri: uri })}
                onPreviewVoice={() =>
                  speak(`Hi ${profile.name}! I am Aria, ready to practice English with you.`)
                }
                playbackSpeed={profile.playbackSpeed}
                onChangeSpeed={(rate) => updateProfile({ playbackSpeed: rate })}
                difficulty={profile.difficulty}
                onChangeDifficulty={(tier) => updateProfile({ difficulty: tier })}
                locale={profile.preferredLocale}
                onChangeLocale={(loc) => updateProfile({ preferredLocale: loc })}
              />
            </aside>

            <div className="assistant-main-pane">
              {activeView === 'conversation' && (
                <LiveConversationView
                  subMode={subMode}
                  onChangeSubMode={(mode) => {
                    setSubMode(mode);
                    setActiveQuestion(
                      mode === 'topic' ? selectedTopic.starterQuestion : selectedRolePlay.openingLine,
                    );
                  }}
                  selectedTopic={selectedTopic}
                  onSelectTopic={(topic) => {
                    setSelectedTopic(topic);
                    setActiveQuestion(topic.starterQuestion);
                    setQuestionCursor(0);
                  }}
                  selectedRolePlay={selectedRolePlay}
                  onSelectRolePlay={(rp) => {
                    setSelectedRolePlay(rp);
                    setActiveQuestion(rp.openingLine);
                    setQuestionCursor(0);
                  }}
                  lifecycle={lifecycle}
                  elapsedSeconds={elapsedSeconds}
                  turns={turns}
                  activeQuestion={activeQuestion}
                  onStartSession={handleStartConversationSession}
                  onPauseSession={handlePauseSession}
                  onResumeSession={handleResumeSession}
                  onEndSession={handleEndSession}
                  onReplayQuestion={() => speak(activeQuestion)}
                  onNextQuestion={handleNextQuestion}
                  onSpeakText={(text) => speak(text)}
                  sessionCompleteBanner={sessionCompleteBanner}
                />
              )}

              {activeView === 'coach' && (
                <GrammarCoachView
                  analysis={latestCoachAnalysis}
                  isListening={isListening}
                  retryModeActive={retryModeActive}
                  retryEvaluation={retryEvaluation}
                  onStartRetry={() => {
                    if (!latestCoachAnalysis) return;
                    setRetryModeActive(true);
                    setRetryEvaluation(null);
                    if (recognitionSupported) {
                      armListeningAfterTutorSpeech();
                    }
                    speak(`Try repeating: ${latestCoachAnalysis.retryTargetSentence}`);
                  }}
                  onCancelRetry={() => setRetryModeActive(false)}
                  onSpeakText={(text, slow) =>
                    speak(text, slow ? Math.max(0.75, profile.playbackSpeed - 0.18) : undefined)
                  }
                  onSaveCoachSession={handleSaveCoachSession}
                  coachHistory={coachHistory}
                />
              )}

              {activeView === 'assessment' && (
                <ProfileAssessmentView
                  profile={profile}
                  onUpdateProfile={updateProfile}
                  onResetProgress={resetAllProgress}
                  assessmentActive={assessmentActive}
                  assessmentStep={assessmentStep}
                  assessmentResponses={assessmentResponses}
                  assessmentResult={assessmentResult}
                  onStartAssessment={handleStartAssessment}
                  onNextAssessmentStep={handleNextAssessmentStep}
                  onFinishAssessment={handleFinishAssessment}
                  onCancelAssessment={() => {
                    setAssessmentActive(false);
                    stopListening(false);
                    stopSpeaking();
                  }}
                  onSpeakText={(text) => speak(text)}
                />
              )}
            </div>
          </div>
        ) : (
          <ProgressDashboardView
            profile={profile}
            sessions={sessions}
            unlockedAchievements={unlockedAchievements}
            learnedVocabulary={learnedVocabulary}
            onLaunchRecommendation={handleLaunchRecommendation}
            onUpdateGoals={updateGoals}
            onSpeakText={(text) => speak(text)}
          />
        )}
      </main>

      <FallbackInputModal
        isOpen={fallbackOpen}
        onClose={() => setFallbackOpen(false)}
        onSubmitSpokenFallback={(text) => {
          const words = text.trim().split(/\s+/).length;
          void handleLearnerUtterance(text, Math.max(3, Math.round(words / 2.2)));
        }}
        modeLabel={
          activeView === 'coach'
            ? 'Grammar Coach'
            : activeView === 'assessment'
              ? 'Level Assessment'
              : 'Conversation Friend'
        }
      />
    </div>
  );
}

export default App;
