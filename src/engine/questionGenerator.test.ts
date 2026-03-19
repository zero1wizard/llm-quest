import { describe, expect, it, vi } from "vitest";
import { generateQuestionsWithFallback } from "./questionGeneration";
import { generatePracticeQuestions } from "./questionGenerator";

describe("question generator", () => {
  it("generates 5 deterministic practice questions per world", () => {
    const first = generatePracticeQuestions("intro");
    const second = generatePracticeQuestions("intro");

    expect(first).toHaveLength(5);
    expect(first).toEqual(second);
  });

  it("marks generated questions separately", () => {
    const generated = generatePracticeQuestions("apps");

    expect(generated.every((question) => question.source === "generated")).toBe(true);
    expect(generated.every((question) => question.id.startsWith("generated-apps-"))).toBe(true);
    expect(generated.every((question) => question.generationSource === "offline")).toBe(true);
  });

  it("falls back to offline generation when llm provider fails", async () => {
    const llmProvider = {
      id: "openai-compatible" as const,
      generate: vi.fn().mockRejectedValue(new Error("boom")),
    };
    const offlineProvider = {
      id: "offline" as const,
      generate: vi.fn().mockResolvedValue({
        providerId: "offline" as const,
        questions: generatePracticeQuestions("intro"),
      }),
    };

    const result = await generateQuestionsWithFallback(
      { worldId: "intro", mode: "llm" },
      { llmProvider, offlineProvider },
    );

    expect(result.providerId).toBe("offline");
    expect(result.fallbackReason).toContain("boom");
    expect(offlineProvider.generate).toHaveBeenCalled();
  });
});
