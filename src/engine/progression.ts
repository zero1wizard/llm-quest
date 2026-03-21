import { questions } from "../data/questions";
import { quests } from "../data/quests";
import { worlds } from "../data/worlds";
import { buildLearnerProfile, createWeeklyChallenge, getWeeklyChallengeProgress } from "./profile";
import { generatePracticeQuestions } from "./questionGenerator";
import { getReviewPriority, isQuestionDue, updateSrsEntry } from "./srs";
import type {
  ActivityEntry,
  LearnerProfile,
  OnboardingState,
  Quest,
  QuestStatus,
  QuizAttempt,
  QuizQuestion,
  QuizRecommendation,
  StoredState,
  WeeklyChallengeProgress,
  WorldId,
} from "../types";

export const LEVEL_XP_STEP = 180;

const createInitialOnboardingState = (): OnboardingState => ({
  completed: false,
  currentStep: 0,
});

export const createInitialState = (): StoredState => ({
  startedQuestIds: [],
  completedQuestIds: [],
  completedBossIds: [],
  quizAttempts: [],
  quizSessions: [],
  questHistory: [],
  srs: {},
  generatedQuestions: [],
  questionGenerationMode: "offline",
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  dailyChallengeDate: null,
  dailyChallengeQuestId: null,
  weeklyChallenge: null,
  onboarding: createInitialOnboardingState(),
  activity: [],
  curatedContents: [],
});

export const getLevelFromXp = (xp: number): number =>
  Math.max(1, Math.floor(xp / LEVEL_XP_STEP) + 1);

export const isQuestCompleted = (state: StoredState, questId: string): boolean =>
  state.completedQuestIds.includes(questId);

const getStateLevel = (state: StoredState): number => getLevelFromXp(state.xp);

export const syncWeeklyChallenge = (state: StoredState, today: string): StoredState => {
  const nextChallenge = createWeeklyChallenge(getStateLevel(state), today);
  if (state.weeklyChallenge?.weekKey === nextChallenge.weekKey) {
    return state;
  }

  return {
    ...state,
    weeklyChallenge: nextChallenge,
  };
};

export const isWorldUnlocked = (state: StoredState, worldId: WorldId): boolean => {
  const world = worlds.find((item) => item.id === worldId);
  if (!world) {
    return false;
  }

  return getLevelFromXp(state.xp) >= world.unlockLevel;
};

export const getQuestStatus = (state: StoredState, quest: Quest): QuestStatus => {
  if (isQuestCompleted(state, quest.id)) {
    return "completed";
  }

  if (!isWorldUnlocked(state, quest.worldId)) {
    return "locked";
  }

  if (!quest.prerequisites.every((item) => isQuestCompleted(state, item))) {
    return "locked";
  }

  if (state.startedQuestIds.includes(quest.id)) {
    return "in-progress";
  }

  return "available";
};

export const getAvailableQuests = (state: StoredState): Quest[] =>
  quests.filter((quest) => {
    const status = getQuestStatus(state, quest);
    return status === "available" || status === "in-progress";
  });

export const getQuestById = (questId: string): Quest | undefined =>
  quests.find((quest) => quest.id === questId);

const withActivity = (
  state: StoredState,
  type: ActivityEntry["type"],
  title: string,
  deltaXp: number,
): StoredState => ({
  ...state,
  activity: [
    {
      id: `${type}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      type,
      title,
      deltaXp,
      timestamp: new Date().toISOString(),
    },
    ...state.activity,
  ].slice(0, 20),
});

const withWeeklyReward = (state: StoredState, today: string): StoredState => {
  const synced = syncWeeklyChallenge(state, today);
  const challenge = synced.weeklyChallenge;
  const progress = getWeeklyChallengeProgress(synced, challenge);

  if (!challenge || challenge.rewardClaimed || !progress.complete) {
    return synced;
  }

  return withActivity(
    {
      ...synced,
      xp: synced.xp + challenge.rewardXp,
      weeklyChallenge: {
        ...challenge,
        rewardClaimed: true,
        rewardClaimedAt: today,
      },
    },
    "weekly-reward",
    `达成周挑战：奖励 ${challenge.rewardXp} XP`,
    challenge.rewardXp,
  );
};

export const startQuest = (state: StoredState, questId: string): StoredState => {
  const quest = getQuestById(questId);
  if (!quest || getQuestStatus(state, quest) !== "available") {
    return state;
  }

  return withActivity(
    {
      ...state,
      startedQuestIds: [...new Set([...state.startedQuestIds, questId])],
    },
    "quest-start",
    `开始任务：${quest.title}`,
    0,
  );
};

export const computeNextStreak = (
  lastActiveDate: string | null,
  today: string,
  currentStreak: number,
): number => {
  if (!lastActiveDate) {
    return 1;
  }

  if (lastActiveDate === today) {
    return currentStreak || 1;
  }

  const yesterday = new Date(`${today}T00:00:00.000Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const previous = yesterday.toISOString().slice(0, 10);

  return lastActiveDate === previous ? currentStreak + 1 : 1;
};

export const markQuestCompleted = (
  state: StoredState,
  questId: string,
  today: string,
): StoredState => {
  const quest = getQuestById(questId);
  if (!quest) {
    return state;
  }

  const status = getQuestStatus(state, quest);
  if (status !== "available" && status !== "in-progress") {
    return state;
  }

  const streak = computeNextStreak(state.lastActiveDate, today, state.streak);
  const next = withActivity(
    {
      ...state,
      startedQuestIds: state.startedQuestIds.filter((item) => item !== questId),
      completedQuestIds: [...new Set([...state.completedQuestIds, questId])],
      completedBossIds: quest.id.startsWith("boss-")
        ? [...new Set([...state.completedBossIds, questId])]
        : state.completedBossIds,
      questHistory: [{ questId, completedAt: today, xpEarned: quest.rewardXp }, ...state.questHistory].slice(
        0,
        120,
      ),
      xp: state.xp + quest.rewardXp,
      streak,
      lastActiveDate: today,
    },
    quest.id.startsWith("boss-") ? "boss-clear" : "quest-complete",
    `完成任务：${quest.title}`,
    quest.rewardXp,
  );

  return withWeeklyReward(next, today);
};

export const getQuestionCatalog = (state: StoredState): QuizQuestion[] => [
  ...questions.map((question) => ({
    ...question,
    source: "core" as const,
  })),
  ...state.generatedQuestions,
];

export const scoreQuizAttempt = (
  state: StoredState,
  attempts: QuizAttempt[],
  today: string,
): StoredState => {
  const correctCount = attempts.filter((item) => item.correct).length;
  const xp = correctCount * 12;
  const streak = computeNextStreak(state.lastActiveDate, today, state.streak);
  const nextSrs = { ...state.srs };
  const catalog = getQuestionCatalog(state);

  attempts.forEach((attempt) => {
    nextSrs[attempt.questionId] = updateSrsEntry(nextSrs[attempt.questionId], attempt, today);
  });

  const sessionWorldId = catalog.find((item) => item.id === attempts[0]?.questionId)?.worldId;
  const next = withActivity(
    {
      ...state,
      quizAttempts: [
        ...attempts.map((attempt) => ({ ...attempt, reviewedAt: today })),
        ...state.quizAttempts,
      ].slice(0, 200),
      quizSessions: [
        {
          id: `quiz-session-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
          completedAt: today,
          correctCount,
          totalQuestions: attempts.length,
          mode: attempts[0]?.mode ?? "quick",
          worldId: sessionWorldId,
        },
        ...state.quizSessions,
      ].slice(0, 80),
      srs: nextSrs,
      xp: state.xp + xp,
      streak,
      lastActiveDate: today,
    },
    "quiz-finish",
    `完成测验：答对 ${correctCount} 题`,
    xp,
  );

  return withWeeklyReward(next, today);
};

export const getCompletionRate = (state: StoredState): number =>
  Math.round((state.completedQuestIds.length / quests.length) * 100);

export const getWorldMastery = (state: StoredState, worldId: WorldId): number => {
  const worldQuests = quests.filter((quest) => quest.worldId === worldId);
  const completed = worldQuests.filter((quest) => state.completedQuestIds.includes(quest.id)).length;
  return Math.round((completed / worldQuests.length) * 100);
};

export const getDailyChallenge = (state: StoredState, today: string): Quest | undefined => {
  if (state.dailyChallengeDate === today && state.dailyChallengeQuestId) {
    return getQuestById(state.dailyChallengeQuestId);
  }

  const pool = getAvailableQuests(state);
  if (pool.length === 0) {
    return undefined;
  }

  const seed = today
    .split("-")
    .map(Number)
    .reduce((sum, item) => sum + item, 0);
  return pool[seed % pool.length];
};

export const syncDailyChallenge = (state: StoredState, today: string): StoredState => {
  const challenge = getDailyChallenge(state, today);
  if (!challenge) {
    return state;
  }

  return {
    ...state,
    dailyChallengeDate: today,
    dailyChallengeQuestId: challenge.id,
  };
};

export const getLearnerProfile = (state: StoredState): LearnerProfile =>
  buildLearnerProfile(state, getQuestionCatalog(state));

export const getWeakAreaHints = (state: StoredState): string[] =>
  getLearnerProfile(state).weaknesses.slice(0, 2).map((metric) => {
    const worldId = worlds.find((world) => world.title === metric.label)?.id;
    const nextQuest = worldId
      ? getAvailableQuests(state).find((quest) => quest.worldId === worldId)
      : undefined;
    return `${metric.label}偏弱（${metric.accuracy}% 正确率），建议优先挑战：${nextQuest?.title ?? "回顾相关题目"}`;
  });

export const getDueQuestionCount = (state: StoredState, today: string): number =>
  getQuestionCatalog(state).filter((question) => isQuestionDue(state.srs[question.id], today)).length;

export const getReviewQueue = (
  state: StoredState,
  today: string,
  limit = 6,
): QuizQuestion[] =>
  getQuestionCatalog(state)
    .filter((question) => isQuestionDue(state.srs[question.id], today))
    .sort(
      (left, right) =>
        getReviewPriority(right, state.srs[right.id], state.quizAttempts, today) -
        getReviewPriority(left, state.srs[left.id], state.quizAttempts, today),
    )
    .slice(0, limit);

export const addGeneratedQuestions = (
  state: StoredState,
  generatedQuestions: QuizQuestion[],
): StoredState => {
  const nextGenerated = generatedQuestions.filter(
    (question) => !state.generatedQuestions.some((item) => item.id === question.id),
  );

  if (nextGenerated.length === 0) {
    return state;
  }

  const worldId = nextGenerated[0]?.worldId;

  return withActivity(
    {
      ...state,
      generatedQuestions: [...state.generatedQuestions, ...nextGenerated],
    },
    "quiz-finish",
    `生成练习题：${worlds.find((world) => world.id === worldId)?.title ?? worldId}`,
    0,
  );
};

export const generateWorldPractice = (state: StoredState, worldId: WorldId): StoredState =>
  addGeneratedQuestions(state, generatePracticeQuestions(worldId));

export const getBadgeCount = (state: StoredState): number =>
  quests
    .filter((quest) => state.completedQuestIds.includes(quest.id))
    .reduce((sum, quest) => sum + quest.badges.length, 0);

export const getRecommendedQuestIds = (state: StoredState, today: string): string[] => {
  const reviewQueue = getReviewQueue(state, today, 3);
  const dueQuestIds = reviewQueue.flatMap((question) => question.relatedQuestIds);

  if (dueQuestIds.length > 0) {
    return [...new Set(dueQuestIds)].slice(0, 3);
  }

  const available = getAvailableQuests(state);
  const weakWorlds = getLearnerProfile(state).worldMetrics
    .filter((metric) => metric.attempts > 0)
    .sort((left, right) => left.score - right.score)
    .map((metric) => metric.id as WorldId);

  const prioritized = available.filter((quest) => weakWorlds.includes(quest.worldId)).slice(0, 3);

  if (prioritized.length > 0) {
    return prioritized.map((quest) => quest.id);
  }

  return available.slice(0, 3).map((quest) => quest.id);
};

export const getNextQuizRecommendation = (
  state: StoredState,
  today: string,
): QuizRecommendation => {
  const attemptedQuestionIds = new Set(state.quizAttempts.map((attempt) => attempt.questionId));
  const reviewQueue = getReviewQueue(state, today, 3).filter((question) =>
    attemptedQuestionIds.has(question.id),
  );
  if (reviewQueue.length > 0) {
    return {
      mode: "review",
      label: "Review Queue",
      reason: `有 ${reviewQueue.length} 题到期，先清空复习队列收益最高。`,
    };
  }

  const weakestWorld = getLearnerProfile(state).worldMetrics
    .filter((metric) => metric.attempts > 0)
    .sort((left, right) => left.score - right.score)[0];

  if (weakestWorld) {
    return {
      mode: "generated",
      worldId: weakestWorld.id as WorldId,
      label: `${weakestWorld.label}专项练习`,
      reason: `当前 ${weakestWorld.label} 正确率 ${weakestWorld.accuracy}%，适合补一组定向题。`,
    };
  }

  return {
    mode: "quick",
    label: "6 题快刷",
    reason: "当前没有明显弱项或到期题，继续保持广覆盖练习。",
  };
};

export const getWeeklyChallengeSummary = (
  state: StoredState,
  today: string,
): { challenge: StoredState["weeklyChallenge"]; progress: WeeklyChallengeProgress } => {
  const synced = syncWeeklyChallenge(state, today);
  return {
    challenge: synced.weeklyChallenge,
    progress: getWeeklyChallengeProgress(synced, synced.weeklyChallenge),
  };
};

export const getWorldQuestionCount = (state: StoredState, worldId: WorldId): number =>
  getQuestionCatalog(state).filter((question) => question.worldId === worldId).length;

export const advanceOnboarding = (state: StoredState): StoredState => {
  if (state.onboarding.completed) {
    return state;
  }

  const nextStep = state.onboarding.currentStep + 1;
  const completed = nextStep >= 4;

  return {
    ...state,
    onboarding: {
      completed,
      currentStep: completed ? 4 : nextStep,
    },
  };
};

export const dismissOnboarding = (state: StoredState): StoredState => ({
  ...state,
  onboarding: {
    completed: true,
    currentStep: 4,
  },
});

export const setQuestionGenerationMode = (
  state: StoredState,
  mode: StoredState["questionGenerationMode"],
): StoredState => ({
  ...state,
  questionGenerationMode: mode,
});
