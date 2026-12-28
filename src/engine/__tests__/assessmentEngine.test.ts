import { describe, expect, it } from 'vitest';
import { DEFAULT_LEARNER_PROFILE } from '../../data/curriculum.ts';
import {
  evaluateLevelAssessment,
  evaluateUnlockedAchievements,
  generateLessonRecommendations,
} from '../assessmentEngine.ts';

describe('assessmentEngine', () => {
  it('assigns higher CEFR level for complex, accurate multi-sentence responses', () => {
    const result = evaluateLevelAssessment([
      'I work as a product designer in Seattle and I want to communicate more persuasively with international stakeholders.',
      'Last month I traveled through northern Italy by train, and although my connection was delayed, the scenery made it unforgettable.',
      'Remote collaboration boosts deep focus; however, spontaneous hallway conversations are harder to replicate online.',
      'If neighborhoods prioritized shaded pedestrian plazas, residents would naturally interact more thoughtfully every day.',
    ]);

    expect(['B2', 'C1', 'C2']).toContain(result.assignedLevel);
    expect(result.skillScores.grammar).toBeGreaterThanOrEqual(75);
    expect(result.spokenSummary).toContain(result.assignedLevel);
  });

  it('assigns a lower starting band when responses are very short or contain errors', () => {
    const result = evaluateLevelAssessment(["I am agree. Yesterday I didn't went."]);
    expect(['A1', 'A2', 'B1']).toContain(result.assignedLevel);
  });

  it('recommends lessons targeting the learner weakest skill pillar', () => {
    const profile = {
      ...DEFAULT_LEARNER_PROFILE,
      skillScores: {
        grammar: 40,
        vocabulary: 78,
        fluency: 75,
        pronunciation: 70,
      },
    };
    const recs = generateLessonRecommendations(profile, []);
    expect(recs.length).toBeGreaterThanOrEqual(3);
    expect(recs[0].focusSkill).toBe('grammar');
    expect(recs[0].targetMode).toBe('coach');
  });

  it('unlocks achievements accurately when milestones are met', () => {
    const profile = {
      ...DEFAULT_LEARNER_PROFILE,
      assessmentCompleted: true,
      currentStreakDays: 7,
    };
    const { newlyUnlocked } = evaluateUnlockedAchievements(
      profile,
      [
        {
          id: 's1',
          dateIso: new Date().toISOString(),
          mode: 'conversation',
          title: 'Test',
          durationSeconds: 120,
          turnsCount: 4,
          overallScore: 85,
          cefrSnapshot: 'B1',
          highlights: [],
          correctionsCount: 0,
          vocabularyLearned: [],
        },
      ],
      {},
      { retryPassed: true, learnedVocabCount: 10 },
    );

    const ids = newlyUnlocked.map((a) => a.id);
    expect(ids).toContain('first-voice');
    expect(ids).toContain('assessment-done');
    expect(ids).toContain('clean-retry');
    expect(ids).toContain('streak-3');
    expect(ids).toContain('streak-7');
    expect(ids).toContain('vocab-collector');
  });
});
