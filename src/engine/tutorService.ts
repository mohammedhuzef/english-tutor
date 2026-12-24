import type {
  CoachAnalysis,
  ConversationResponse,
  ServerEngineStatus,
} from '../types/tutor.ts';
import {
  generateOfflineConversationReply,
  type ConversationRequestContext,
} from './conversationEngine.ts';
import { analyzeSpokenEnglish } from './grammarAnalyzer.ts';

export async function fetchServerEngineStatus(): Promise<ServerEngineStatus> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch('/api/status', { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      return {
        checked: true,
        aiConfigured: false,
        providerLabel: null,
        model: null,
      };
    }

    const data = (await res.json()) as {
      aiConfigured?: boolean;
      providerLabel?: string | null;
      model?: string | null;
    };
    return {
      checked: true,
      aiConfigured: Boolean(data.aiConfigured),
      providerLabel: data.aiConfigured ? (data.providerLabel ?? 'Server AI') : null,
      model: data.aiConfigured ? (data.model ?? null) : null,
    };
  } catch {
    return {
      checked: true,
      aiConfigured: false,
      providerLabel: null,
      model: null,
    };
  }
}

export async function requestConversationTurn(
  ctx: ConversationRequestContext,
  useServerAi: boolean,
): Promise<ConversationResponse> {
  if (!useServerAi) {
    return generateOfflineConversationReply(ctx);
  }

  try {
    const res = await fetch('/api/tutor/converse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        learnerUtterance: ctx.learnerUtterance,
        subMode: ctx.subMode,
        topicTitle: ctx.topic?.title,
        rolePlayTitle: ctx.rolePlay?.title,
        tutorPersona: ctx.rolePlay?.tutorPersona,
        turnIndex: ctx.turnIndex,
        learnerCefr: ctx.learnerCefr,
        difficulty: ctx.difficulty,
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as Partial<ConversationResponse>;
    if (!data.tutorReply || !data.followUpQuestion) {
      throw new Error('Incomplete AI payload');
    }

    return {
      tutorReply: data.tutorReply,
      followUpQuestion: data.followUpQuestion,
      recastNote: data.recastNote,
      vocabularyHighlight: data.vocabularyHighlight,
      spokenScript: data.spokenScript ?? `${data.tutorReply} ${data.followUpQuestion}`,
      sourceEngine: 'ai-connected',
    };
  } catch {
    const fallback = generateOfflineConversationReply(ctx);
    return {
      ...fallback,
      sourceEngine: 'ai-fallback',
    };
  }
}

export async function requestCoachAnalysis(
  transcript: string,
  options: { durationSeconds?: number; targetCefr?: CoachAnalysis['estimatedCefr'] },
  useServerAi: boolean,
): Promise<CoachAnalysis> {
  const baseline = analyzeSpokenEnglish(transcript, options);
  if (!useServerAi) {
    return baseline;
  }

  try {
    const res = await fetch('/api/tutor/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript,
        targetCefr: options.targetCefr,
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const aiData = (await res.json()) as Partial<CoachAnalysis>;
    if (!aiData.correctedTranscript || !aiData.spokenFeedback) {
      throw new Error('Incomplete AI coach payload');
    }

    return {
      ...baseline,
      correctedTranscript: aiData.correctedTranscript,
      praiseNote: aiData.praiseNote ?? baseline.praiseNote,
      spokenFeedback: aiData.spokenFeedback,
      grammarIssues:
        Array.isArray(aiData.grammarIssues) && aiData.grammarIssues.length > 0
          ? aiData.grammarIssues
          : baseline.grammarIssues,
      vocabularyUpgrades:
        Array.isArray(aiData.vocabularyUpgrades) && aiData.vocabularyUpgrades.length > 0
          ? aiData.vocabularyUpgrades
          : baseline.vocabularyUpgrades,
      retryTargetSentence: aiData.retryTargetSentence ?? aiData.correctedTranscript,
      sourceEngine: 'ai-connected',
    };
  } catch {
    return {
      ...baseline,
      sourceEngine: 'ai-fallback',
    };
  }
}
