import { describe, expect, it } from 'vitest';
import {
  analyzeSpokenEnglish,
  detectFillers,
  evaluateRetryAttempt,
} from '../grammarAnalyzer.ts';

describe('grammarAnalyzer', () => {
  it('detects common ESL grammar errors and produces a corrected sentence', () => {
    const result = analyzeSpokenEnglish(
      "Yesterday I didn't went to the office because he don't have many information.",
      { durationSeconds: 8 },
    );

    expect(result.grammarIssues.length).toBeGreaterThanOrEqual(3);
    expect(result.correctedTranscript).toContain("didn't go");
    expect(result.correctedTranscript).toContain("doesn't");
    expect(result.correctedTranscript).toContain('a lot of information');
    expect(result.sourceEngine).toBe('offline');
    expect(result.spokenFeedback.length).toBeGreaterThan(20);
  });

  it('flags filler words without false-positiving on normal uses of "like"', () => {
    const cleanLike = detectFillers('I really like drinking warm tea in the morning.');
    expect(cleanLike).toHaveLength(0);

    const filled = detectFillers(
      'Um, I was like, basically trying to, you know, explain it, uh, clearly.',
    );
    const words = filled.map((f) => f.word);
    expect(words).toContain('um');
    expect(words).toContain('uh');
    expect(words).toContain('basically');
    expect(words).toContain('you know');
  });

  it('suggests vocabulary upgrades and pronunciation tips', () => {
    const result = analyzeSpokenEnglish(
      'I think that this project is very good and very important for our world.',
      { durationSeconds: 6 },
    );

    expect(result.vocabularyUpgrades.map((v) => v.original)).toContain('very good');
    expect(result.vocabularyUpgrades.map((v) => v.original)).toContain('very important');
    expect(result.pronunciationTips.length).toBeGreaterThanOrEqual(1);
    expect(result.pronunciationTips.some((t) => t.word.includes('think'))).toBe(true);
  });

  it('evaluates retry correction attempts accurately', () => {
    const initial = analyzeSpokenEnglish("He don't agree with me and I am agree with you.");
    expect(initial.correctedTranscript).toBe("He doesn't agree with me and I agree with you.");

    const goodRetry = evaluateRetryAttempt(
      "He doesn't agree with me and I agree with you",
      initial,
    );
    expect(goodRetry.passed).toBe(true);
    expect(goodRetry.resolvedPreviousIssues).toBe(true);
    expect(goodRetry.similarityScore).toBeGreaterThanOrEqual(90);

    const flawedRetry = evaluateRetryAttempt("He don't agree with me", initial);
    expect(flawedRetry.passed).toBe(false);
    expect(flawedRetry.resolvedPreviousIssues).toBe(false);
  });

  it('catches despite of, redundant return back, and suggest/recommend person to', () => {
    const result = analyzeSpokenEnglish(
      'Despite of the rain, he suggest me to return back early.',
    );

    expect(result.correctedTranscript).toContain('Despite the rain');
    expect(result.correctedTranscript).toContain('suggest that I return early');
    expect(result.grammarIssues.length).toBeGreaterThanOrEqual(3);
  });

  it('provides collocation upgrades for very hard, do a mistake, and short/long vowel drills', () => {
    const result = analyzeSpokenEnglish(
      'We live near a busy street and it is very hard not to do a mistake when moving very fast.',
    );

    const originals = result.vocabularyUpgrades.map((v) => v.original);
    expect(originals).toContain('very hard');
    expect(originals).toContain('do a mistake');
    expect(originals).toContain('very fast');
    expect(result.pronunciationTips.some((t) => t.word.includes('live / leave'))).toBe(true);
  });

  it('fixes missing preposition after listen and irregular plurals childs/persons', () => {
    const result = analyzeSpokenEnglish(
      'The childs love to listen music with many persons nearby.',
    );

    expect(result.correctedTranscript).toContain('children');
    expect(result.correctedTranscript).toContain('listen to music');
    expect(result.correctedTranscript).toContain('people');
  });
});
