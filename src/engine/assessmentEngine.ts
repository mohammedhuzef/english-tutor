import {
  ACHIEVEMENT_DEFINITIONS,
  CEFR_DESCRIPTORS,
  CEFR_ORDER,
  ROLEPLAY_SCENARIOS,
  TOPIC_CARDS,
} from '../data/curriculum.ts';
import type {
  Achievement,
  AssessmentResult,
  CefrLevel,
  LearnerProfile,
  LessonRecommendation,
  SessionSummary,
  SkillKey,
  SkillScores,
} from '../types/tutor.ts';
import { analyzeSpokenEnglish } from './grammarAnalyzer.ts';

export function evaluateLevelAssessment(responses: string[]): AssessmentResult {
  const validResponses = responses.map((r) => r.trim()).filter(Boolean);

  if (validResponses.length === 0) {
    return {
      assignedLevel: 'A2',
      skillScores: { grammar: 45, vocabulary: 42, fluency: 44, pronunciation: 50 },
      summary: 'No spoken responses were recorded, so we set a comfortable A2 starting point.',
      spokenSummary:
        'We set your starting level to A2 Waystage. You can retake the voice check anytime.',
      strengths: ['Ready to start speaking practice'],
      nextFocus: 'fluency',
    };
  }

  const analyses = validResponses.map((text) => analyzeSpokenEnglish(text));
  const totalWords = analyses.reduce((sum, a) => sum + a.fluency.wordCount, 0);
  const avgWords = totalWords / analyses.length;
  const totalIssues = analyses.reduce((sum, a) => sum + a.grammarIssues.length, 0);
  const issuesPerResponse = totalIssues / analyses.length;
  const avgFillers =
    analyses.reduce((sum, a) => sum + a.fluency.fillerCount, 0) / analyses.length;
  const avgDiversity =
    analyses.reduce((sum, a) => sum + a.fluency.lexicalDiversity, 0) / analyses.length;

  const lengthWeight = Math.min(1, avgWords / 18);

  const grammarScore = Math.max(
    28,
    Math.min(
      96,
      Math.round(78 + lengthWeight * 14 - issuesPerResponse * 18 - totalIssues * 4),
    ),
  );
  const fluencyScore = Math.max(
    28,
    Math.min(96, Math.round(38 + Math.min(44, avgWords * 2.1) - avgFillers * 7)),
  );
  const vocabScore = Math.max(
    28,
    Math.min(
      96,
      Math.round(36 + avgDiversity * 36 * lengthWeight + Math.min(22, avgWords * 1.1)),
    ),
  );
  const pronunciationScore = Math.max(
    36,
    Math.min(94, Math.round((grammarScore + fluencyScore) * 0.48 + 8)),
  );

  const skillScores: SkillScores = {
    grammar: grammarScore,
    vocabulary: vocabScore,
    fluency: fluencyScore,
    pronunciation: pronunciationScore,
  };

  const composite = Math.round(
    grammarScore * 0.3 + vocabScore * 0.25 + fluencyScore * 0.3 + pronunciationScore * 0.15,
  );

  let assignedLevel: CefrLevel = 'A1';
  for (const level of CEFR_ORDER) {
    if (composite >= CEFR_DESCRIPTORS[level].minScore) {
      assignedLevel = level;
    }
  }

  const sortedSkills = (Object.entries(skillScores) as Array<[SkillKey, number]>).sort(
    (a, b) => b[1] - a[1],
  );
  const topSkill = sortedSkills[0][0];
  const weakestSkill = sortedSkills[sortedSkills.length - 1][0];

  const strengths: string[] = [
    `Strongest pillar: ${capitalize(topSkill)} (${skillScores[topSkill]}/100)`,
    avgWords >= 16
      ? 'Develops ideas with helpful spoken detail'
      : 'Communicates concise core ideas clearly',
  ];

  const descriptor = CEFR_DESCRIPTORS[assignedLevel];
  const summary = `Placed at ${assignedLevel} (${descriptor.label}) with a composite score of ${composite}/100. Your strongest area is ${topSkill}; focusing next on ${weakestSkill} will unlock the fastest gains.`;
  const spokenSummary = `Assessment complete! Your current English level is ${assignedLevel}, ${descriptor.label}. Your strongest skill is ${topSkill}, and our next focus together will be ${weakestSkill}.`;

  return {
    assignedLevel,
    skillScores,
    summary,
    spokenSummary,
    strengths,
    nextFocus: weakestSkill,
  };
}

export function generateLessonRecommendations(
  profile: LearnerProfile,
  recentSessions: SessionSummary[],
): LessonRecommendation[] {
  const skills = Object.entries(profile.skillScores) as Array<[SkillKey, number]>;
  skills.sort((a, b) => a[1] - b[1]);
  const weakest = skills[0][0];
  const secondWeakest = skills[1][0];

  const levelIndex = CEFR_ORDER.indexOf(profile.cefrLevel);
  const matchingTopic =
    TOPIC_CARDS.find((t) => CEFR_ORDER.indexOf(t.cefrMin) >= Math.max(0, levelIndex - 1)) ??
    TOPIC_CARDS[0];

  const matchingRolePlay =
    ROLEPLAY_SCENARIOS.find((r) => {
      if (profile.learningFocus === 'Career & Interviews') return r.id === 'behavioral-interview';
      if (profile.learningFocus === 'Travel & Culture') return r.id === 'hotel-upgrade';
      return CEFR_ORDER.indexOf(r.cefrMin) <= levelIndex + 1;
    }) ?? ROLEPLAY_SCENARIOS[0];

  const recs: LessonRecommendation[] = [
    {
      id: `rec-${weakest}`,
      title:
        weakest === 'grammar'
          ? 'Grammar Lab: Clean Verb & Preposition Drill'
          : weakest === 'pronunciation'
            ? 'Grammar Lab: Rhythm, TH & Ending Sounds'
            : weakest === 'vocabulary'
              ? `Topic Talk: ${matchingTopic.title}`
              : `Fluency Sprint: ${matchingTopic.title}`,
      reason: `Targets your lowest current pillar (${capitalize(weakest)}: ${profile.skillScores[weakest]}/100).`,
      targetMode: weakest === 'grammar' || weakest === 'pronunciation' ? 'coach' : 'conversation',
      subMode: weakest === 'grammar' || weakest === 'pronunciation' ? undefined : 'topic',
      topicId: matchingTopic.id,
      focusSkill: weakest,
      estimatedMinutes: 5,
    },
    {
      id: `rec-roleplay-${matchingRolePlay.id}`,
      title: `Role-Play: ${matchingRolePlay.title}`,
      reason: `Tailored to your "${profile.learningFocus}" goal at CEFR ${profile.cefrLevel}.`,
      targetMode: 'conversation',
      subMode: 'roleplay',
      rolePlayId: matchingRolePlay.id,
      focusSkill: secondWeakest,
      estimatedMinutes: 7,
    },
    {
      id: 'rec-filler-zero',
      title: 'Zero-Filler 60-Second Explanation',
      reason:
        recentSessions.length > 0
          ? 'Build crisp pauses instead of "um" and "like" under gentle time pressure.'
          : 'Great warm-up to establish clean speaking cadence from day one.',
      targetMode: 'coach',
      focusSkill: 'fluency',
      estimatedMinutes: 4,
    },
  ];

  return recs;
}

export function evaluateUnlockedAchievements(
  profile: LearnerProfile,
  sessions: SessionSummary[],
  unlockedMap: Record<string, string>,
  extras?: { retryPassed?: boolean; learnedVocabCount?: number },
): { updatedMap: Record<string, string>; newlyUnlocked: Achievement[] } {
  const nextMap = { ...unlockedMap };
  const newlyUnlocked: Achievement[] = [];
  const now = new Date().toISOString();

  const tryUnlock = (id: string, condition: boolean) => {
    if (condition && !nextMap[id]) {
      nextMap[id] = now;
      const def = ACHIEVEMENT_DEFINITIONS.find((a) => a.id === id);
      if (def) newlyUnlocked.push({ ...def, unlockedAt: now });
    }
  };

  tryUnlock('first-voice', sessions.length >= 1);
  tryUnlock('assessment-done', profile.assessmentCompleted);
  tryUnlock('clean-retry', Boolean(extras?.retryPassed));
  tryUnlock('streak-3', profile.currentStreakDays >= 3 || profile.longestStreakDays >= 3);
  tryUnlock('streak-7', profile.currentStreakDays >= 7 || profile.longestStreakDays >= 7);
  tryUnlock(
    'roleplay-pro',
    sessions.filter((s) => s.mode === 'conversation').length >= 3,
  );
  tryUnlock('vocab-collector', (extras?.learnedVocabCount ?? 0) >= 10);

  return { updatedMap: nextMap, newlyUnlocked };
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
