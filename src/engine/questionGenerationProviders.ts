import { quests } from "../data/quests";
import { worlds } from "../data/worlds";
import { generatePracticeQuestions } from "./questionGenerator";
import type {
  QuestionGenerationMode,
  QuestionGenerationProviderId,
  Quest,
  QuizQuestion,
  WorldId,
} from "../types";

export interface QuestionGenerationRequest {
  worldId: WorldId;
  count: number;
}

export interface QuestionGenerationResult {
  providerId: QuestionGenerationProviderId;
  questions: QuizQuestion[];
}

export interface QuestionGenerationProvider {
  id: QuestionGenerationProviderId;
  generate: (request: QuestionGenerationRequest) => Promise<QuestionGenerationResult>;
}

const getOpenAiConfig = () => ({
  apiKey: import.meta.env.VITE_LLM_QUEST_OPENAI_API_KEY?.trim(),
  baseUrl:
    import.meta.env.VITE_LLM_QUEST_OPENAI_BASE_URL?.trim() ||
    "https://api.openai.com/v1",
  model: import.meta.env.VITE_LLM_QUEST_OPENAI_MODEL?.trim() || "gpt-4o-mini",
});

const buildWorldContext = (worldId: WorldId, count: number): string => {
  const world = worlds.find((item) => item.id === worldId);
  const worldQuests = quests.filter((quest) => quest.worldId === worldId).slice(0, count + 2);

  return JSON.stringify({
    world: {
      id: world?.id,
      title: world?.title,
      subtitle: world?.subtitle,
      description: world?.description,
    },
    quests: worldQuests.map((quest) => ({
      id: quest.id,
      title: quest.title,
      objective: quest.objective,
      summary: quest.summary,
      tags: quest.tags,
      completionCriteria: quest.completionCriteria,
    })),
  });
};

const extractJson = (content: string): string => {
  const trimmed = content.trim();
  if (!trimmed.startsWith("```")) {
    return trimmed;
  }

  return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
};

const pickQuestIds = (suggested: unknown, fallbackQuest: Quest | undefined): string[] => {
  const validIds = Array.isArray(suggested)
    ? suggested.filter((item): item is string => typeof item === "string" && quests.some((quest) => quest.id === item))
    : [];

  if (validIds.length > 0) {
    return validIds.slice(0, 2);
  }

  return fallbackQuest ? [fallbackQuest.id] : [];
};

const normalizeLlmQuestions = (items: unknown, worldId: WorldId): QuizQuestion[] => {
  if (!Array.isArray(items)) {
    throw new Error("LLM response did not contain a question array");
  }

  const worldQuests = quests.filter((quest) => quest.worldId === worldId);

  return items.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error("LLM response contained an invalid question item");
    }

    const record = item as Record<string, unknown>;
    const fallbackQuest = worldQuests[index % worldQuests.length];
    const options = Array.isArray(record.options)
      ? record.options.filter((option): option is string => typeof option === "string").slice(0, 4)
      : [];

    if (typeof record.prompt !== "string" || options.length !== 4) {
      throw new Error("LLM response question is missing a prompt or four options");
    }

    const rawAnswerIndex = typeof record.answerIndex === "number" ? record.answerIndex : 0;
    const answerIndex = Math.min(3, Math.max(0, Math.round(rawAnswerIndex)));

    return {
      id: `generated-llm-${worldId}-${Date.now()}-${index}`,
      worldId,
      prompt: record.prompt,
      options,
      answerIndex,
      explanation:
        typeof record.explanation === "string"
          ? record.explanation
          : "该题由 LLM 根据当前世界任务上下文生成。",
      relatedQuestIds: pickQuestIds(record.relatedQuestIds, fallbackQuest),
      generatedFromQuestId: fallbackQuest?.id,
      source: "generated",
      generationSource: "openai-compatible",
    } satisfies QuizQuestion;
  });
};

export const offlineQuestionProvider: QuestionGenerationProvider = {
  id: "offline",
  async generate({ worldId, count }) {
    return {
      providerId: "offline",
      questions: generatePracticeQuestions(worldId, count).map((question) => ({
        ...question,
        generationSource: "offline",
      })),
    };
  },
};

export const openAiCompatibleQuestionProvider: QuestionGenerationProvider = {
  id: "openai-compatible",
  async generate({ worldId, count }) {
    const { apiKey, baseUrl, model } = getOpenAiConfig();

    if (!apiKey) {
      throw new Error("Missing VITE_LLM_QUEST_OPENAI_API_KEY");
    }

    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You generate concise Chinese multiple-choice questions for an LLM learning game. Return strict JSON with a top-level `questions` array. Each item must contain prompt, options (4 strings), answerIndex, explanation, and relatedQuestIds.",
          },
          {
            role: "user",
            content: `Generate ${count} questions for world ${worldId}. Context: ${buildWorldContext(worldId, count)}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Provider request failed: ${response.status}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("Provider returned an empty completion");
    }

    const parsed = JSON.parse(extractJson(content)) as { questions?: unknown };

    return {
      providerId: "openai-compatible",
      questions: normalizeLlmQuestions(parsed.questions, worldId),
    };
  },
};

export const getProviderForMode = (
  mode: QuestionGenerationMode,
): QuestionGenerationProvider => (mode === "llm" ? openAiCompatibleQuestionProvider : offlineQuestionProvider);
