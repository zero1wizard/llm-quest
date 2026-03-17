import { describe, expect, it } from "vitest";
import { quests } from "../data/quests";
import {
  LEVEL_XP_STEP,
  computeNextStreak,
  createInitialState,
  generateWorldPractice,
  getAvailableQuests,
  getCompletionRate,
  getDailyChallenge,
  getDueQuestionCount,
  getLevelFromXp,
  getQuestStatus,
  getReviewQueue,
  getRecommendedQuestIds,
  getWeakAreaHints,
  getWorldMastery,
  isWorldUnlocked,
  markQuestCompleted,
  scoreQuizAttempt,
  startQuest,
  syncDailyChallenge,
} from "./progression";

describe("progression engine", () => {
  it("starts at level 1", () => {
    expect(getLevelFromXp(0)).toBe(1);
  });

  it("levels up per xp threshold", () => {
    expect(getLevelFromXp(LEVEL_XP_STEP)).toBe(2);
  });

  it("keeps intro world unlocked by default", () => {
    expect(isWorldUnlocked(createInitialState(), "intro")).toBe(true);
  });

  it("locks apps world until level requirement", () => {
    expect(isWorldUnlocked(createInitialState(), "apps")).toBe(false);
  });

  it("allows first quest immediately", () => {
    const state = createInitialState();
    const quest = quests.find((item) => item.id === "intro-openai-quickstart");
    expect(quest).toBeDefined();
    expect(getQuestStatus(state, quest!)).toBe("available");
  });

  it("starts quest only when available", () => {
    const next = startQuest(createInitialState(), "intro-openai-quickstart");
    expect(next.startedQuestIds).toContain("intro-openai-quickstart");
  });

  it("completes quest and grants xp", () => {
    const state = markQuestCompleted(createInitialState(), "intro-openai-quickstart", "2026-03-16");
    expect(state.completedQuestIds).toContain("intro-openai-quickstart");
    expect(state.xp).toBeGreaterThan(0);
  });

  it("unlocks prerequisite quest after completion", () => {
    const state = markQuestCompleted(createInitialState(), "intro-openai-quickstart", "2026-03-16");
    const quest = quests.find((item) => item.id === "intro-prompt-basics");
    expect(getQuestStatus(state, quest!)).toBe("available");
  });

  it("computes world mastery", () => {
    let state = createInitialState();
    state = markQuestCompleted(state, "intro-openai-quickstart", "2026-03-16");
    expect(getWorldMastery(state, "intro")).toBeGreaterThan(0);
  });

  it("computes total completion rate", () => {
    let state = createInitialState();
    state = markQuestCompleted(state, "intro-openai-quickstart", "2026-03-16");
    expect(getCompletionRate(state)).toBeGreaterThan(0);
  });

  it("tracks streak on consecutive days", () => {
    expect(computeNextStreak("2026-03-15", "2026-03-16", 2)).toBe(3);
  });

  it("resets streak on gap days", () => {
    expect(computeNextStreak("2026-03-10", "2026-03-16", 4)).toBe(1);
  });

  it("scores quiz attempts into xp", () => {
    const state = scoreQuizAttempt(
      createInitialState(),
      [
        { questionId: "q01", selectedIndex: 1, correct: true },
        { questionId: "q02", selectedIndex: 1, correct: true },
      ],
      "2026-03-16",
    );
    expect(state.xp).toBe(24);
  });

  it("stores SRS metadata after quiz attempts", () => {
    const state = scoreQuizAttempt(
      createInitialState(),
      [{ questionId: "q01", selectedIndex: 0, correct: false }],
      "2026-03-16",
    );
    expect(state.srs.q01.reviewCount).toBe(1);
    expect(state.srs.q01.dueDate).toBe("2026-03-17");
  });

  it("prioritizes due questions in the review queue", () => {
    let state = scoreQuizAttempt(
      createInitialState(),
      [{ questionId: "q11", selectedIndex: 0, correct: false }],
      "2026-03-10",
    );
    state = scoreQuizAttempt(
      state,
      [{ questionId: "q01", selectedIndex: 1, correct: true }],
      "2026-03-10",
    );
    expect(getReviewQueue(state, "2026-03-17")[0]?.id).toBe("q11");
    expect(getDueQuestionCount(state, "2026-03-17")).toBeGreaterThan(0);
  });

  it("provides a stable daily challenge for a day", () => {
    const synced = syncDailyChallenge(createInitialState(), "2026-03-16");
    expect(getDailyChallenge(synced, "2026-03-16")?.id).toBe(synced.dailyChallengeQuestId);
  });

  it("lists available quests", () => {
    expect(getAvailableQuests(createInitialState()).length).toBeGreaterThan(0);
  });

  it("derives weak area hints from quiz misses", () => {
    const state = scoreQuizAttempt(
      createInitialState(),
      [{ questionId: "q11", selectedIndex: 0, correct: false }],
      "2026-03-16",
    );
    expect(getWeakAreaHints(state)[0]).toContain("应用篇");
  });

  it("recommends quests", () => {
    expect(getRecommendedQuestIds(createInitialState(), "2026-03-16").length).toBeGreaterThan(0);
  });

  it("pulls related quests into recommendations for due review items", () => {
    const state = scoreQuizAttempt(
      createInitialState(),
      [{ questionId: "q12", selectedIndex: 0, correct: false }],
      "2026-03-15",
    );
    expect(getRecommendedQuestIds(state, "2026-03-17")).toContain("apps-rag-basics");
  });

  it("adds generated practice once per world", () => {
    const state = generateWorldPractice(createInitialState(), "intro");
    const next = generateWorldPractice(state, "intro");
    expect(state.generatedQuestions).toHaveLength(5);
    expect(next.generatedQuestions).toHaveLength(5);
  });
});
