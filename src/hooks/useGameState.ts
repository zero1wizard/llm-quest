import { useEffect, useMemo, useState } from "react";
import { questions } from "../data/questions";
import { quests } from "../data/quests";
import {
  getAvailableQuests,
  getBadgeCount,
  getCompletionRate,
  getDailyChallenge,
  getLevelFromXp,
  getRecommendedQuestIds,
  getWeakAreaHints,
  getWorldMastery,
  markQuestCompleted,
  scoreQuizAttempt,
  startQuest,
  syncDailyChallenge,
} from "../engine/progression";
import { loadState, saveState } from "../engine/storage";
import type { QuizAttempt } from "../types";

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
      recommendedQuestIds: getRecommendedQuestIds(state),
      weakAreaHints: getWeakAreaHints(state),
      availableCount: getAvailableQuests(state).length,
      introMastery: getWorldMastery(state, "intro"),
      appsMastery: getWorldMastery(state, "apps"),
      deepMastery: getWorldMastery(state, "deep"),
    };
  }, [state]);

  const beginQuest = (questId: string) => setState((current) => startQuest(current, questId));
  const finishQuest = (questId: string) =>
    setState((current) => markQuestCompleted(current, questId, getToday()));
  const submitQuiz = (attempts: QuizAttempt[]) =>
    setState((current) => scoreQuizAttempt(current, attempts, getToday()));
  const resetProgress = () => setState(syncDailyChallenge(loadState(), getToday()));

  return {
    state,
    quests,
    questions,
    derived,
    beginQuest,
    finishQuest,
    submitQuiz,
    resetProgress,
  };
};
