import {
  getProviderForMode,
  offlineQuestionProvider,
  type QuestionGenerationProvider,
  type QuestionGenerationResult,
} from "./questionGenerationProviders";
import type { QuestionGenerationMode, WorldId } from "../types";

interface GenerateQuestionsParams {
  worldId: WorldId;
  count?: number;
  mode: QuestionGenerationMode;
}

interface GenerateQuestionsOptions {
  llmProvider?: QuestionGenerationProvider;
  offlineProvider?: QuestionGenerationProvider;
}

export interface GenerateQuestionsOutcome extends QuestionGenerationResult {
  requestedMode: QuestionGenerationMode;
  fallbackReason?: string;
}

export const generateQuestionsWithFallback = async (
  { worldId, count = 5, mode }: GenerateQuestionsParams,
  options: GenerateQuestionsOptions = {},
): Promise<GenerateQuestionsOutcome> => {
  const offlineProvider = options.offlineProvider ?? offlineQuestionProvider;
  const llmProvider = options.llmProvider ?? getProviderForMode("llm");

  if (mode === "offline") {
    const result = await offlineProvider.generate({ worldId, count });
    return { ...result, requestedMode: mode };
  }

  try {
    const result = await llmProvider.generate({ worldId, count });
    if (result.questions.length === 0) {
      throw new Error("Provider returned zero questions");
    }

    return { ...result, requestedMode: mode };
  } catch (error) {
    const fallback = await offlineProvider.generate({ worldId, count });
    return {
      ...fallback,
      requestedMode: mode,
      fallbackReason: error instanceof Error ? error.message : "Unknown provider error",
    };
  }
};
