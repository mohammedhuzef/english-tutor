import { describe, expect, it } from 'vitest';
import { ROLEPLAY_SCENARIOS, TOPIC_CARDS } from '../../data/curriculum.ts';
import { generateOfflineConversationReply } from '../conversationEngine.ts';

describe('conversationEngine', () => {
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
});
