import type {
  CefrLevel,
  ConversationResponse,
  ConversationSubMode,
  DifficultyTier,
  RolePlayScenario,
  TopicCard,
} from '../types/tutor.ts';
import { analyzeSpokenEnglish } from './grammarAnalyzer.ts';

export interface ConversationRequestContext {
  learnerUtterance: string;
  subMode: ConversationSubMode;
  topic?: TopicCard;
  rolePlay?: RolePlayScenario;
  turnIndex: number;
  learnerCefr: CefrLevel;
  difficulty: DifficultyTier;
}

const STOP_WORDS = new Set([
  'the', 'and', 'but', 'for', 'with', 'that', 'this', 'have', 'from', 'they',
  'what', 'when', 'where', 'which', 'would', 'could', 'should', 'about',
  'there', 'their', 'because', 'really', 'just', 'like', 'very', 'more',
  'some', 'then', 'than', 'also', 'into', 'been', 'were', 'your', 'will',
]);

function extractKeyThemeWord(utterance: string): string | null {
  const words = utterance
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  if (words.length === 0) return null;
  // Prefer the longest meaningful content word
  return words.sort((a, b) => b.length - a.length)[0];
}

function effectiveBand(cefr: CefrLevel, difficulty: DifficultyTier): 'foundations' | 'intermediate' | 'advanced' {
  if (difficulty !== 'adaptive') return difficulty;
  if (cefr === 'A1' || cefr === 'A2') return 'foundations';
  if (cefr === 'B1' || cefr === 'B2') return 'intermediate';
  return 'advanced';
}

function detectNonEnglishHint(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  // Check if text contains significant non-ASCII characters (e.g. non-Latin scripts)
  const nonAsciiLetters = trimmed.match(/[^\x20-\x7E\s]/g);
  if (nonAsciiLetters && nonAsciiLetters.length > trimmed.length * 0.25) {
    return true;
  }
  return false;
}

export function generateOfflineConversationReply(
  ctx: ConversationRequestContext,
): ConversationResponse {
  const { learnerUtterance, subMode, topic, rolePlay, turnIndex, learnerCefr, difficulty } = ctx;
  const trimmed = learnerUtterance.trim();
  const band = effectiveBand(learnerCefr, difficulty);

  if (detectNonEnglishHint(trimmed)) {
    const reply =
      'Let us keep our studio strictly in English so your ear and speaking reflexes stay immersed.';
    const followUp =
      'How would you express that same idea in simple English words?';
    return {
      tutorReply: reply,
      followUpQuestion: followUp,
      spokenScript: `${reply} ${followUp}`,
      sourceEngine: 'offline',
    };
  }

  const analysis = analyzeSpokenEnglish(trimmed, { targetCefr: learnerCefr });
  const keyWord = extractKeyThemeWord(trimmed);
  const wordCount = analysis.fluency.wordCount;

  // Gentle conversational recasting if there is a clear grammar issue
  const recastNote =
    analysis.grammarIssues.length > 0
      ? `Natural phrasing: "${analysis.correctedTranscript}"`
      : undefined;

  if (wordCount <= 3) {
    const gentleBridge =
      band === 'foundations'
        ? 'I heard you! Tell me a little more in one full sentence.'
        : 'Got it—could you expand on that a bit so we can build momentum?';
    const followUp =
      subMode === 'roleplay' && rolePlay
        ? rolePlay.stagePrompts[Math.min(turnIndex, rolePlay.stagePrompts.length - 1)]
        : topic?.followUpAngles[turnIndex % (topic.followUpAngles.length || 1)] ??
          'What made you think of that?';

    return {
      tutorReply: gentleBridge,
      followUpQuestion: followUp,
      recastNote,
      spokenScript: `${gentleBridge} ${followUp}`,
      sourceEngine: 'offline',
    };
  }

  if (subMode === 'roleplay' && rolePlay) {
    const stageIdx = Math.min(turnIndex, rolePlay.stagePrompts.length - 1);
    const stagePrompt = rolePlay.stagePrompts[stageIdx];
    const ack = buildRolePlayAck(trimmed, keyWord, band, analysis.grammarIssues[0]?.suggestedSnippet);
    const vocabHint =
      rolePlay.usefulExpressions[turnIndex % rolePlay.usefulExpressions.length];

    return {
      tutorReply: ack,
      followUpQuestion: stagePrompt,
      recastNote,
      vocabularyHighlight: vocabHint,
      spokenScript: `${ack} ${stagePrompt}`,
      sourceEngine: 'offline',
    };
  }

  // Topic conversation mode
  const matchedTopicVocab = topic?.keyVocabulary.find((v) =>
    new RegExp(`\\b${v}\\b`, 'i').test(trimmed),
  );
  const ack = buildTopicAck(trimmed, keyWord, band, analysis, matchedTopicVocab);
  const angles = topic?.followUpAngles ?? [
    'What stands out most to you about that?',
    'How has your perspective on this changed over time?',
  ];
  const followUp = angles[turnIndex % angles.length];
  const vocabHint = topic?.keyVocabulary[turnIndex % (topic.keyVocabulary.length || 1)];

  const adaptiveTail =
    band === 'advanced' && vocabHint
      ? ` Try weaving in a word like "${vocabHint}" as you answer.`
      : '';

  return {
    tutorReply: ack,
    followUpQuestion: `${followUp}${adaptiveTail}`,
    recastNote,
    vocabularyHighlight: vocabHint,
    spokenScript: `${ack} ${followUp}${adaptiveTail}`,
    sourceEngine: 'offline',
  };
}

function buildRolePlayAck(
  utterance: string,
  keyWord: string | null,
  band: 'foundations' | 'intermediate' | 'advanced',
  recastSnippet?: string,
): string {
  const lower = utterance.toLowerCase();
  if (
    lower.includes('thank') ||
    lower.includes('please') ||
    lower.includes('appreciate') ||
    /\b(would you|could you|may i)\b/i.test(lower)
  ) {
    return band === 'foundations'
      ? 'You are very polite—thank you for explaining clearly!'
      : 'I really appreciate how clearly and courteously you put that.';
  }
  if (recastSnippet) {
    return `Ah, understood—so ${recastSnippet.toLowerCase()}. That makes complete sense.`;
  }
  if (keyWord) {
    return band === 'advanced'
      ? `Right, focusing on ${keyWord} is completely reasonable here.`
      : `Got it, thanks for mentioning ${keyWord}.`;
  }
  return 'Thanks for letting me know—I follow you completely.';
}

function buildTopicAck(
  utterance: string,
  keyWord: string | null,
  band: 'foundations' | 'intermediate' | 'advanced',
  analysis: ReturnType<typeof analyzeSpokenEnglish>,
  matchedTopicVocab?: string,
): string {
  const lower = utterance.toLowerCase();

  // Gentle inline recast in conversation without lecturing
  if (analysis.grammarIssues.length > 0) {
    const firstFix = analysis.grammarIssues[0];
    if (band === 'foundations') {
      return `I see what you mean! We usually say "${firstFix.suggestedSnippet}". That is a helpful point.`;
    }
    return `That makes sense—a natural way to phrase that is "${firstFix.suggestedSnippet}".`;
  }

  if (matchedTopicVocab) {
    return `Great use of "${matchedTopicVocab}"—it fits naturally in your sentence!`;
  }

  if (lower.includes('because') || lower.includes('although') || lower.includes('however')) {
    return band === 'advanced'
      ? `You framed the trade-off around ${keyWord ?? 'that point'} thoughtfully.`
      : `Nice reasoning! Explaining your "why" makes your English sound much more natural.`;
  }

  if (keyWord) {
    if (band === 'foundations') {
      return `That is really interesting about ${keyWord}!`;
    }
    if (band === 'intermediate') {
      return `I like how you highlighted ${keyWord}—that brings the story to life.`;
    }
    return `Your perspective on ${keyWord} is compelling and well-structured.`;
  }

  return band === 'foundations'
    ? 'Great job sharing that in English!'
    : 'That is a vivid way to put it.';
}
