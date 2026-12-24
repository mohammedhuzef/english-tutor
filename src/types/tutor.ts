export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type DifficultyTier = 'adaptive' | 'foundations' | 'intermediate' | 'advanced';

export type AppView = 'conversation' | 'coach' | 'progress' | 'assessment';

export type ConversationSubMode = 'topic' | 'roleplay';

export type SessionLifecycle = 'idle' | 'active' | 'paused' | 'ended';

export type EngineMode = 'offline' | 'ai-connected' | 'ai-fallback';

export type SkillKey = 'grammar' | 'vocabulary' | 'fluency' | 'pronunciation';

export type EnglishLocale = 'en-US' | 'en-GB' | 'en-AU' | 'en-CA';

export interface SkillScores {
  grammar: number; // 0-100
  vocabulary: number; // 0-100
  fluency: number; // 0-100
  pronunciation: number; // 0-100
}

export interface TopicCard {
  id: string;
  title: string;
  category: 'Daily Life' | 'Career' | 'Culture & Ideas' | 'Travel' | 'Tech & Future';
  cefrMin: CefrLevel;
  description: string;
  starterQuestion: string;
  keyVocabulary: string[];
  followUpAngles: string[];
}

export interface RolePlayScenario {
  id: string;
  title: string;
  setting: string;
  tutorPersona: string;
  learnerGoal: string;
  cefrMin: CefrLevel;
  openingLine: string;
  stagePrompts: string[];
  usefulExpressions: string[];
}

export type GrammarSeverity = 'gentle' | 'important';

export interface GrammarIssue {
  id: string;
  category:
    | 'Verb Tense'
    | 'Subject-Verb Agreement'
    | 'Articles'
    | 'Prepositions'
    | 'Plural & Countability'
    | 'Word Order & Structure'
    | 'Modal & Conditional'
    | 'Pronoun & Reference';
  originalSnippet: string;
  suggestedSnippet: string;
  explanation: string;
  ruleTip: string;
  severity: GrammarSeverity;
}

export interface VocabularyUpgrade {
  original: string;
  suggestions: string[];
  contextTip: string;
  cefrTarget: CefrLevel;
}

export interface FillerDetection {
  word: string;
  count: number;
}

export interface PronunciationTip {
  word: string;
  ipa: string;
  focusSound: string;
  coachingTip: string;
  practicePhrase: string;
}

export interface FluencyMetrics {
  wordCount: number;
  estimatedWpm: number;
  fillerCount: number;
  fillerRatePercent: number;
  sentenceCount: number;
  lexicalDiversity: number; // 0-1
  fluencyScore: number; // 0-100
  pacingLabel: 'Deliberate' | 'Natural' | 'Brisk' | 'Too Brief';
}

export interface CoachAnalysis {
  id: string;
  timestamp: string;
  originalTranscript: string;
  correctedTranscript: string;
  praiseNote: string;
  spokenFeedback: string;
  grammarIssues: GrammarIssue[];
  vocabularyUpgrades: VocabularyUpgrade[];
  fillers: FillerDetection[];
  pronunciationTips: PronunciationTip[];
  fluency: FluencyMetrics;
  overallScore: number; // 0-100
  estimatedCefr: CefrLevel;
  retryTargetSentence: string;
  sourceEngine: EngineMode;
}

export interface RetryEvaluation {
  attemptTranscript: string;
  targetSentence: string;
  similarityScore: number; // 0-100
  resolvedPreviousIssues: boolean;
  fillerFree: boolean;
  passed: boolean;
  spokenFeedback: string;
  remainingNotes: string[];
}

export interface ConversationTurn {
  id: string;
  speaker: 'tutor' | 'learner';
  text: string;
  timestamp: string;
  recastNote?: string;
  followUpQuestion?: string;
  sourceEngine?: EngineMode;
}

export interface ConversationResponse {
  tutorReply: string;
  followUpQuestion: string;
  recastNote?: string;
  vocabularyHighlight?: string;
  spokenScript: string;
  sourceEngine: EngineMode;
}

export interface SessionSummary {
  id: string;
  dateIso: string;
  mode: 'conversation' | 'coach' | 'assessment';
  title: string;
  durationSeconds: number;
  turnsCount: number;
  overallScore: number;
  cefrSnapshot: CefrLevel;
  highlights: string[];
  correctionsCount: number;
  vocabularyLearned: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconKey: 'sparkles' | 'flame' | 'mic' | 'award' | 'target' | 'book';
  unlockedAt?: string;
}

export interface LessonRecommendation {
  id: string;
  title: string;
  reason: string;
  targetMode: 'conversation' | 'coach';
  subMode?: ConversationSubMode;
  topicId?: string;
  rolePlayId?: string;
  focusSkill: SkillKey;
  estimatedMinutes: number;
}

export interface LearnerGoals {
  dailyMinutesTarget: number;
  weeklySessionsTarget: number;
  maxFillersPerTurnTarget: number;
}

export interface LearnerProfile {
  name: string;
  learningFocus: 'Everyday Fluency' | 'Career & Interviews' | 'Travel & Culture' | 'Academic Precision';
  cefrLevel: CefrLevel;
  skillScores: SkillScores;
  assessmentCompleted: boolean;
  lastAssessedAt?: string;
  preferredLocale: EnglishLocale;
  preferredVoiceUri: string;
  playbackSpeed: number;
  tutorVoiceEnabled: boolean;
  difficulty: DifficultyTier;
  goals: LearnerGoals;
  currentStreakDays: number;
  longestStreakDays: number;
  lastActiveDate?: string; // YYYY-MM-DD local date
  todayMinutes: number;
  todayDate?: string; // YYYY-MM-DD
  xp: number;
}

export interface AssessmentPrompt {
  id: string;
  stepTitle: string;
  cefrTarget: CefrLevel;
  prompt: string;
  hint: string;
}

export interface AssessmentResult {
  assignedLevel: CefrLevel;
  skillScores: SkillScores;
  summary: string;
  spokenSummary: string;
  strengths: string[];
  nextFocus: string;
}

export interface ServerEngineStatus {
  checked: boolean;
  aiConfigured: boolean;
  providerLabel: string | null;
  model: string | null;
  error?: string;
}

export interface PersistedTutorState {
  version: number;
  profile: LearnerProfile;
  sessions: SessionSummary[];
  unlockedAchievements: Record<string, string>;
  learnedVocabulary: string[];
}
