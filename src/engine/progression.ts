import { questions } from "../data/questions";
import { quests } from "../data/quests";
import { worlds } from "../data/worlds";
import { generatePracticeQuestions } from "./questionGenerator";
import { getReviewPriority, isQuestionDue, updateSrsEntry } from "./srs";
import type {
  ActivityEntry,
  OnboardingState,
  Quest,
  QuestStatus,
  QuizAttempt,
  QuizQuestion,
  StoredState,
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
  srs: {},
  generatedQuestions: [],
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  dailyChallengeDate: null,
  dailyChallengeQuestId: null,
  onboarding: createInitialOnboardingState(),
  activity: [],
});

export const getLevelFromXp = (xp: number): number =>
  Math.max(1, Math.floor(xp / LEVEL_XP_STEP) + 1);

export const isQuestCompleted = (state: StoredState, questId: string): boolean =>
  state.completedQuestIds.includes(questId);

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
  ].slice(0, 12),
});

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
  const baseState: StoredState = {
    ...state,
    startedQuestIds: state.startedQuestIds.filter((item) => item !== questId),
    completedQuestIds: [...new Set([...state.completedQuestIds, questId])],
    completedBossIds: quest.id.startsWith("boss-")
      ? [...new Set([...state.completedBossIds, questId])]
      : state.completedBossIds,
    xp: state.xp + quest.rewardXp,
    streak,
    lastActiveDate: today,
  };

  return withActivity(
    baseState,
    quest.id.startsWith("boss-") ? "boss-clear" : "quest-complete",
    `完成任务：${quest.title}`,
    quest.rewardXp,
  );
};

export const getQuestionCatalog = (state: StoredState): QuizQuestion[] => [
  ...questions.map((question) => ({ ...question, source: "core" as const })),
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

  attempts.forEach((attempt) => {
    nextSrs[attempt.questionId] = updateSrsEntry(nextSrs[attempt.questionId], attempt, today);
  });

  return withActivity(
    {
      ...state,
      quizAttempts: [
        ...attempts.map((attempt) => ({ ...attempt, reviewedAt: today })),
        ...state.quizAttempts,
      ].slice(0, 200),
      srs: nextSrs,
      xp: state.xp + xp,
      streak,
      lastActiveDate: today,
    },
    "quiz-finish",
    `完成测验：答对 ${correctCount} 题`,
    xp,
  );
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

export const getWeakAreaHints = (state: StoredState): string[] => {
  const missMap = new Map<WorldId, number>();
  const catalog = getQuestionCatalog(state);

  state.quizAttempts.forEach((attempt) => {
    if (attempt.correct) {
      return;
    }

    const question = catalog.find((item) => item.id === attempt.questionId);
    if (!question) {
      return;
    }

    missMap.set(question.worldId, (missMap.get(question.worldId) ?? 0) + 1);
  });

  return [...missMap.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 2)
    .map(([worldId]) => {
      const world = worlds.find((item) => item.id === worldId);
      const nextQuest = getAvailableQuests(state).find((quest) => quest.worldId === worldId);
      return world
        ? `${world.title}薄弱，建议优先挑战：${nextQuest?.title ?? "回顾已学内容"}`
        : "继续巩固错题对应主题";
    });
};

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

export const generateWorldPractice = (state: StoredState, worldId: WorldId): StoredState => {
  const nextGenerated = generatePracticeQuestions(worldId).filter(
    (question) => !state.generatedQuestions.some((item) => item.id === question.id),
  );

  if (nextGenerated.length === 0) {
    return state;
  }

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
  const weakWorlds = getWeakAreaHints(state)
    .map((hint) => worlds.find((world) => hint.includes(world.title))?.id)
    .filter(Boolean) as WorldId[];

  const prioritized = available.filter((quest) => weakWorlds.includes(quest.worldId)).slice(0, 3);

  if (prioritized.length > 0) {
    return prioritized.map((quest) => quest.id);
  }

  return available.slice(0, 3).map((quest) => quest.id);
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
