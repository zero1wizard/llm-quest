import { useEffect, useMemo, useState } from "react";
import { quests } from "../data/quests";
import {
  advanceOnboarding,
  dismissOnboarding,
  generateWorldPractice,
  getAvailableQuests,
  getBadgeCount,
  getCompletionRate,
  getDailyChallenge,
  getDueQuestionCount,
  getQuestionCatalog,
  getLevelFromXp,
  getRecommendedQuestIds,
  getReviewQueue,
  getWeakAreaHints,
  getWorldMastery,
  markQuestCompleted,
  scoreQuizAttempt,
  startQuest,
  syncDailyChallenge,
} from "../engine/progression";
import { exportState, importState, loadState, saveState } from "../engine/storage";
import type { QuizAttempt, WorldId } from "../types";

const getToday = () => new Date().toISOString().slice(0, 10);

export const useGameState = () => {
  const [state, setState] = useState(() => syncDailyChallenge(loadState(), getToday()));

  useEffect(() => {
    saveState(state);
  }, [state]);

  const derived = useMemo(() => {
    const today = getToday();
    return {
      level: getLevelFromXp(state.xp),
      completionRate: getCompletionRate(state),
      badgeCount: getBadgeCount(state),
      dailyChallenge: getDailyChallenge(state, today),
      recommendedQuestIds: getRecommendedQuestIds(state, today),
      weakAreaHints: getWeakAreaHints(state),
      availableCount: getAvailableQuests(state).length,
      introMastery: getWorldMastery(state, "intro"),
      appsMastery: getWorldMastery(state, "apps"),
      deepMastery: getWorldMastery(state, "deep"),
      questionCatalog: getQuestionCatalog(state),
      reviewQueue: getReviewQueue(state, today),
      dueQuestionCount: getDueQuestionCount(state, today),
    };
  }, [state]);

  const beginQuest = (questId: string) => setState((current) => startQuest(current, questId));
  const finishQuest = (questId: string) =>
    setState((current) => markQuestCompleted(current, questId, getToday()));
  const submitQuiz = (attempts: QuizAttempt[]) =>
    setState((current) => scoreQuizAttempt(current, attempts, getToday()));
  const createPracticeSet = (worldId: WorldId) =>
    setState((current) => generateWorldPractice(current, worldId));
  const nextOnboardingStep = () => setState((current) => advanceOnboarding(current));
  const closeOnboarding = () => setState((current) => dismissOnboarding(current));
  const importProgress = (raw: string) =>
    setState(syncDailyChallenge(importState(raw), getToday()));
  const resetProgress = () => setState(syncDailyChallenge(loadState(), getToday()));

  return {
    state,
    quests,
    questions: derived.questionCatalog,
    derived,
    beginQuest,
    finishQuest,
    submitQuiz,
    createPracticeSet,
    nextOnboardingStep,
    closeOnboarding,
    exportProgress: () => exportState(state),
    importProgress,
    resetProgress,
  };
};
