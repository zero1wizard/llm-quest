import { quests } from "../data/quests";
import { worlds } from "../data/worlds";
import type {
  LearnerProfile,
  ProfileMetric,
  QuizQuestion,
  StoredState,
  TrendDirection,
  WeeklyChallenge,
  WeeklyChallengeProgress,
  WorldId,
} from "../types";

const toPercent = (value: number): number => Math.round(value * 100);

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export const getWeekKey = (date: string): string => {
  const current = new Date(`${date}T00:00:00.000Z`);
  const day = current.getUTCDay() || 7;
  current.setUTCDate(current.getUTCDate() - day + 1);
  return current.toISOString().slice(0, 10);
};

const isSameWeek = (date: string, weekKey: string): boolean => getWeekKey(date) === weekKey;

export const createWeeklyChallenge = (level: number, today: string): WeeklyChallenge => ({
  weekKey: getWeekKey(today),
  xpTarget: 160 + level * 35,
  questTarget: Math.max(2, Math.min(5, Math.ceil(level / 2))),
  quizScoreTarget: Math.min(92, 60 + level * 4),
  rewardXp: 50 + level * 10,
  rewardClaimed: false,
  rewardClaimedAt: null,
});

export const getWeeklyChallengeProgress = (
  state: StoredState,
  challenge: WeeklyChallenge | null,
): WeeklyChallengeProgress => {
  if (!challenge) {
    return {
      xp: 0,
      quests: 0,
      bestQuizScore: 0,
      xpPct: 0,
      questPct: 0,
      quizPct: 0,
      complete: false,
    };
  }

  const xp = state.questHistory
    .filter((entry) => isSameWeek(entry.completedAt, challenge.weekKey))
    .reduce((sum, entry) => sum + entry.xpEarned, 0) +
    state.quizSessions
      .filter((session) => isSameWeek(session.completedAt, challenge.weekKey))
      .reduce((sum, session) => sum + session.correctCount * 12, 0);

  const questsCompleted = state.questHistory.filter((entry) =>
    isSameWeek(entry.completedAt, challenge.weekKey),
  ).length;

  const bestQuizScore = state.quizSessions
    .filter((session) => isSameWeek(session.completedAt, challenge.weekKey) && session.totalQuestions > 0)
    .reduce(
      (best, session) => Math.max(best, Math.round((session.correctCount / session.totalQuestions) * 100)),
      0,
    );

  const xpPct = clamp(Math.round((xp / challenge.xpTarget) * 100), 0, 100);
  const questPct = clamp(Math.round((questsCompleted / challenge.questTarget) * 100), 0, 100);
  const quizPct = clamp(Math.round((bestQuizScore / challenge.quizScoreTarget) * 100), 0, 100);
  const complete = xp >= challenge.xpTarget &&
    questsCompleted >= challenge.questTarget &&
    bestQuizScore >= challenge.quizScoreTarget;

  return {
    xp,
    quests: questsCompleted,
    bestQuizScore,
    xpPct,
    questPct,
    quizPct,
    complete,
  };
};

const getTrend = (values: boolean[]): TrendDirection => {
  if (values.length < 4) {
    return "stable";
  }

  const midpoint = Math.floor(values.length / 2);
  const previous = values.slice(midpoint);
  const recent = values.slice(0, midpoint);
  const recentAccuracy = recent.filter(Boolean).length / recent.length;
  const previousAccuracy = previous.filter(Boolean).length / previous.length;

  if (recentAccuracy - previousAccuracy > 0.15) {
    return "up";
  }
  if (previousAccuracy - recentAccuracy > 0.15) {
    return "down";
  }
  return "stable";
};

const buildMetric = (
  id: string,
  label: string,
  values: boolean[],
  masteryBonus = 0,
): ProfileMetric => {
  const attempts = values.length;
  const accuracy = attempts === 0 ? 0 : toPercent(values.filter(Boolean).length / attempts);
  const confidence = Math.min(20, attempts * 4);
  const score = clamp(Math.round(accuracy * 0.75 + confidence + masteryBonus), 0, 100);

  return {
    id,
    label,
    attempts,
    accuracy,
    score,
    trend: getTrend(values),
  };
};

const getQuestionTopics = (question: QuizQuestion): string[] => {
  const tags = question.relatedQuestIds.flatMap(
    (questId) => quests.find((quest) => quest.id === questId)?.tags ?? [],
  );
  return [...new Set(tags)].slice(0, 3);
};

export const buildLearnerProfile = (state: StoredState, catalog: QuizQuestion[]): LearnerProfile => {
  const worldMap = new Map<WorldId, boolean[]>();
  const topicMap = new Map<string, boolean[]>();

  state.quizAttempts.forEach((attempt) => {
    const question = catalog.find((item) => item.id === attempt.questionId);
    if (!question) {
      return;
    }

    const worldValues = worldMap.get(question.worldId) ?? [];
    worldValues.unshift(attempt.correct);
    worldMap.set(question.worldId, worldValues.slice(0, 8));

    getQuestionTopics(question).forEach((topic) => {
      const topicValues = topicMap.get(topic) ?? [];
      topicValues.unshift(attempt.correct);
      topicMap.set(topic, topicValues.slice(0, 8));
    });
  });

  const worldMetrics = worlds.map((world) => {
    const completed = quests.filter(
      (quest) => quest.worldId === world.id && state.completedQuestIds.includes(quest.id),
    ).length;
    const total = quests.filter((quest) => quest.worldId === world.id).length;
    const masteryBonus = total === 0 ? 0 : Math.round((completed / total) * 20);
    return buildMetric(world.id, world.title, worldMap.get(world.id) ?? [], masteryBonus);
  });

  const topicMetrics = [...topicMap.entries()]
    .map(([topic, values]) => buildMetric(topic, topic, values))
    .sort((left, right) => right.score - left.score);

  const ranked = [...worldMetrics, ...topicMetrics].filter((metric) => metric.attempts > 0);

  return {
    strengths: [...ranked].sort((left, right) => right.score - left.score).slice(0, 3),
    weaknesses: [...ranked].sort((left, right) => left.score - right.score).slice(0, 3),
    worldMetrics,
    topicMetrics,
  };
};

