import { describe, expect, it } from "vitest";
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
  });
});
