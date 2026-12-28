import { describe, expect, it } from 'vitest';
import { ROLEPLAY_SCENARIOS, TOPIC_CARDS } from '../../data/curriculum.ts';
import { generateOfflineConversationReply } from '../conversationEngine.ts';

describe('conversationEngine', () => {
  it('includes a broad curriculum of topics and role-play scenarios with valid prompts', () => {
    expect(TOPIC_CARDS.length).toBeGreaterThanOrEqual(8);
    expect(ROLEPLAY_SCENARIOS.length).toBeGreaterThanOrEqual(5);
    for (const topic of TOPIC_CARDS) {
      expect(topic.keyVocabulary.length).toBeGreaterThanOrEqual(3);
      expect(topic.followUpAngles.length).toBeGreaterThanOrEqual(2);
    }
    for (const rp of ROLEPLAY_SCENARIOS) {
      expect(rp.stagePrompts.length).toBeGreaterThanOrEqual(3);
      expect(rp.usefulExpressions.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('generates adaptive topic replies with follow-up questions and gentle recasting', () => {
    const reply = generateOfflineConversationReply({
      learnerUtterance: "Yesterday I didn't went out because I was tired after work.",
      subMode: 'topic',
      topic: TOPIC_CARDS[0],
      turnIndex: 0,
      learnerCefr: 'B1',
      difficulty: 'adaptive',
    });

    expect(reply.sourceEngine).toBe('offline');
    expect(reply.recastNote).toContain("didn't go");
    expect(reply.followUpQuestion.length).toBeGreaterThan(10);
    expect(reply.spokenScript).toContain(reply.followUpQuestion);
  });

  it('advances through role-play stages and surfaces useful expressions', () => {
    const reply = generateOfflineConversationReply({
      learnerUtterance: 'Actually I ordered oat milk, thank you for checking.',
      subMode: 'roleplay',
      rolePlay: ROLEPLAY_SCENARIOS[0],
      turnIndex: 1,
      learnerCefr: 'A2',
      difficulty: 'foundations',
    });

    expect(reply.tutorReply.length).toBeGreaterThan(10);
    expect(reply.followUpQuestion).toBe(ROLEPLAY_SCENARIOS[0].stagePrompts[1]);
    expect(reply.vocabularyHighlight).toBeTruthy();
  });

  it('keeps the session strictly in English when non-Latin text is supplied', () => {
    const reply = generateOfflineConversationReply({
      learnerUtterance: 'こんにちは 今日は元気です',
      subMode: 'topic',
      topic: TOPIC_CARDS[0],
      turnIndex: 0,
      learnerCefr: 'B1',
      difficulty: 'adaptive',
    });

    expect(reply.tutorReply.toLowerCase()).toContain('english');
  });

  it('recognizes target topic vocabulary and polite role-play modals', () => {
    const topicReply = generateOfflineConversationReply({
      learnerUtterance: 'I try to stay consistent with morning stretching so I recharge early.',
      subMode: 'topic',
      topic: TOPIC_CARDS[0],
      turnIndex: 0,
      learnerCefr: 'B1',
      difficulty: 'intermediate',
    });
    expect(topicReply.tutorReply.toLowerCase()).toContain('consistent');

    const rolePlayReply = generateOfflineConversationReply({
      learnerUtterance: 'Could you move me to a courtyard room?',
      subMode: 'roleplay',
      rolePlay: ROLEPLAY_SCENARIOS[2],
      turnIndex: 0,
      learnerCefr: 'B1',
      difficulty: 'intermediate',
    });
    expect(rolePlayReply.tutorReply.toLowerCase()).toContain('courteously');
  });
});
