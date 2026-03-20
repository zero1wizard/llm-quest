import { useEffect, useMemo, useState } from "react";
import {
  addCuratedContent,
  getCuratedContentCatalog,
  parseCuratedContentDraft,
} from "../engine/curatedContent";
import { quests } from "../data/quests";
import { generateQuestionsWithFallback } from "../engine/questionGeneration";
import {
  addGeneratedQuestions,
  advanceOnboarding,
  dismissOnboarding,
  getAvailableQuests,
  getBadgeCount,
  getCompletionRate,
  getDailyChallenge,
  getDueQuestionCount,
  getLearnerProfile,
  getLevelFromXp,
  getNextQuizRecommendation,
  getQuestionCatalog,
  getRecommendedQuestIds,
  getReviewQueue,
  getWeakAreaHints,
  getWeeklyChallengeSummary,
  getWorldMastery,
  markQuestCompleted,
  scoreQuizAttempt,
  setQuestionGenerationMode,
  startQuest,
  syncDailyChallenge,
  syncWeeklyChallenge,
} from "../engine/progression";
import { exportState, importState, loadState, saveState } from "../engine/storage";
import type { CuratedContentDraft, QuestionGenerationMode, QuizAttempt, WorldId } from "../types";

const getToday = () => new Date().toISOString().slice(0, 10);

const syncState = () => syncWeeklyChallenge(syncDailyChallenge(loadState(), getToday()), getToday());

export const useGameState = () => {
  const [state, setState] = useState(syncState);
  const [generationStatus, setGenerationStatus] = useState<{
    pending: boolean;
    providerId?: string;
    fallbackReason?: string;
    error?: string;
  }>({ pending: false });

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
      learnerProfile: getLearnerProfile(state),
      nextQuizRecommendation: getNextQuizRecommendation(state, today),
      weeklyChallenge: getWeeklyChallengeSummary(state, today),
    };
  }, [state]);

  const beginQuest = (questId: string) => setState((current) => startQuest(current, questId));
  const finishQuest = (questId: string) =>
    setState((current) => markQuestCompleted(current, questId, getToday()));
  const submitQuiz = (attempts: QuizAttempt[]) =>
    setState((current) => scoreQuizAttempt(current, attempts, getToday()));
  const updateQuestionMode = (mode: QuestionGenerationMode) =>
    setState((current) => setQuestionGenerationMode(current, mode));

  const createPracticeSet = async (worldId: WorldId) => {
    setGenerationStatus({ pending: true });

    try {
      const outcome = await generateQuestionsWithFallback({
        worldId,
        mode: state.questionGenerationMode,
      });

      setState((current) => addGeneratedQuestions(current, outcome.questions));
      setGenerationStatus({
        pending: false,
        providerId: outcome.providerId,
        fallbackReason: outcome.fallbackReason,
      });
    } catch (error) {
      setGenerationStatus({
        pending: false,
        error: error instanceof Error ? error.message : "Question generation failed",
      });
    }
  };

  const nextOnboardingStep = () => setState((current) => advanceOnboarding(current));
  const closeOnboarding = () => setState((current) => dismissOnboarding(current));
  const curatedContents = useMemo(() => getCuratedContentCatalog(state), [state]);
  const importCuratedContent = (draft: CuratedContentDraft) => {
    const result = parseCuratedContentDraft(
      draft,
      curatedContents.map((item) => item.id),
    );

    if (!result.item) {
      return result;
    }

    setState((current) => addCuratedContent(current, result.item!));
    return result;
  };
  const importProgress = (raw: string) =>
    setState(syncWeeklyChallenge(syncDailyChallenge(importState(raw), getToday()), getToday()));
  const resetProgress = () => setState(syncState());

  return {
    state,
    quests,
    curatedContents,
    questions: derived.questionCatalog,
    derived,
    generationStatus,
    beginQuest,
    finishQuest,
    submitQuiz,
    createPracticeSet,
    setQuestionGenerationMode: updateQuestionMode,
    nextOnboardingStep,
    closeOnboarding,
    importCuratedContent,
    exportProgress: () => exportState(state),
    importProgress,
    resetProgress,
  };
};
