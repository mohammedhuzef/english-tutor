import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LEARNER_PROFILE } from '../data/curriculum.ts';
import { evaluateUnlockedAchievements } from '../engine/assessmentEngine.ts';
import type {
  Achievement,
  LearnerProfile,
  PersistedTutorState,
  SessionSummary,
  SkillScores,
} from '../types/tutor.ts';

const STORAGE_KEY = 'fluent-orbit-english-tutor-v1';
const CURRENT_VERSION = 1;

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

function loadInitialState(): PersistedTutorState {
  const fallback: PersistedTutorState = {
    version: CURRENT_VERSION,
    profile: DEFAULT_LEARNER_PROFILE,
    sessions: [],
    unlockedAchievements: {},
    learnedVocabulary: [],
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedTutorState>;
    const today = getLocalDateKey();

    const mergedProfile: LearnerProfile = {
      ...DEFAULT_LEARNER_PROFILE,
      ...(parsed.profile ?? {}),
      skillScores: {
        ...DEFAULT_LEARNER_PROFILE.skillScores,
        ...(parsed.profile?.skillScores ?? {}),
      },
      goals: {
        ...DEFAULT_LEARNER_PROFILE.goals,
        ...(parsed.profile?.goals ?? {}),
      },
    };

    if (mergedProfile.todayDate !== today) {
      mergedProfile.todayMinutes = 0;
      mergedProfile.todayDate = today;
    }

    return {
      version: CURRENT_VERSION,
      profile: mergedProfile,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, 50) : [],
      unlockedAchievements: parsed.unlockedAchievements ?? {},
      learnedVocabulary: Array.isArray(parsed.learnedVocabulary)
        ? parsed.learnedVocabulary
        : [],
    };
  } catch {
    return fallback;
  }
}

export function useTutorStore() {
  const [state, setState] = useState<PersistedTutorState>(loadInitialState);
  const [latestAchievement, setLatestAchievement] = useState<Achievement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [state]);

  const updateProfile = useCallback((patch: Partial<LearnerProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  }, []);

  const updateGoals = useCallback((patch: Partial<LearnerProfile['goals']>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        goals: {
          ...prev.profile.goals,
          ...patch,
        },
      },
    }));
  }, []);

  const recordSession = useCallback(
    (
      summary: Omit<SessionSummary, 'id' | 'dateIso'>,
      skillDelta?: Partial<SkillScores>,
      extras?: { retryPassed?: boolean },
    ) => {
      let unlockedNow: Achievement | null = null;

      setState((prev) => {
        const today = getLocalDateKey();
        const yesterday = getYesterdayKey();
        const previousDate = prev.profile.lastActiveDate;

        let nextStreak = prev.profile.currentStreakDays;
        if (previousDate === today) {
          nextStreak = Math.max(1, nextStreak);
        } else if (previousDate === yesterday) {
          nextStreak = nextStreak + 1;
        } else {
          nextStreak = 1;
        }

        const addedMinutes = Math.max(1, Math.round(summary.durationSeconds / 60));
        const currentTodayMinutes =
          prev.profile.todayDate === today ? prev.profile.todayMinutes : 0;

        const nextSkills: SkillScores = {
          grammar: clampScore(prev.profile.skillScores.grammar + (skillDelta?.grammar ?? 0)),
          vocabulary: clampScore(
            prev.profile.skillScores.vocabulary + (skillDelta?.vocabulary ?? 0),
          ),
          fluency: clampScore(prev.profile.skillScores.fluency + (skillDelta?.fluency ?? 0)),
          pronunciation: clampScore(
            prev.profile.skillScores.pronunciation + (skillDelta?.pronunciation ?? 0),
          ),
        };

        const fullSummary: SessionSummary = {
          ...summary,
          id: `sess-${Date.now()}`,
          dateIso: new Date().toISOString(),
        };

        const nextSessions = [fullSummary, ...prev.sessions].slice(0, 50);
        const nextVocab = Array.from(
          new Set([...prev.learnedVocabulary, ...summary.vocabularyLearned]),
        ).slice(0, 120);

        const nextProfile: LearnerProfile = {
          ...prev.profile,
          skillScores: nextSkills,
          currentStreakDays: nextStreak,
          longestStreakDays: Math.max(prev.profile.longestStreakDays, nextStreak),
          lastActiveDate: today,
          todayDate: today,
          todayMinutes: currentTodayMinutes + addedMinutes,
          xp: prev.profile.xp + Math.max(15, Math.round(summary.overallScore * 0.6)),
        };

        const { updatedMap, newlyUnlocked } = evaluateUnlockedAchievements(
          nextProfile,
          nextSessions,
          prev.unlockedAchievements,
          {
            retryPassed: extras?.retryPassed,
            learnedVocabCount: nextVocab.length,
          },
        );

        if (newlyUnlocked.length > 0) {
          unlockedNow = newlyUnlocked[0];
        }

        return {
          ...prev,
          profile: nextProfile,
          sessions: nextSessions,
          unlockedAchievements: updatedMap,
          learnedVocabulary: nextVocab,
        };
      });

      if (unlockedNow) {
        setLatestAchievement(unlockedNow);
      }
    },
    [],
  );

  const markRetryAchievement = useCallback(() => {
    setState((prev) => {
      const { updatedMap, newlyUnlocked } = evaluateUnlockedAchievements(
        prev.profile,
        prev.sessions,
        prev.unlockedAchievements,
        {
          retryPassed: true,
          learnedVocabCount: prev.learnedVocabulary.length,
        },
      );
      if (newlyUnlocked.length > 0) {
        setLatestAchievement(newlyUnlocked[0]);
      }
      return {
        ...prev,
        profile: {
          ...prev.profile,
          xp: prev.profile.xp + 20,
        },
        unlockedAchievements: updatedMap,
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setState({
      version: CURRENT_VERSION,
      profile: DEFAULT_LEARNER_PROFILE,
      sessions: [],
      unlockedAchievements: {},
      learnedVocabulary: [],
    });
    setLatestAchievement(null);
  }, []);

  return {
    profile: state.profile,
    sessions: state.sessions,
    unlockedAchievements: state.unlockedAchievements,
    learnedVocabulary: state.learnedVocabulary,
    latestAchievement,
    dismissAchievement: () => setLatestAchievement(null),
    updateProfile,
    updateGoals,
    recordSession,
    markRetryAchievement,
    resetAllProgress,
  };
}

function clampScore(value: number): number {
  return Math.max(20, Math.min(99, Math.round(value)));
}
