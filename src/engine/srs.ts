import type { QuizAttempt, QuizQuestion, SrsEntry } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

export const createInitialSrsEntry = (today: string): SrsEntry => ({
  ease: 2.5,
  interval: 0,
  dueDate: today,
  reviewCount: 0,
  lastReviewedAt: null,
});

const addDays = (date: string, days: number): string => {
  const next = new Date(`${date}T00:00:00.000Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

export const updateSrsEntry = (
  current: SrsEntry | undefined,
  attempt: QuizAttempt,
  today: string,
): SrsEntry => {
  const base = current ?? createInitialSrsEntry(today);

  if (!attempt.correct) {
    return {
      ease: Math.max(1.3, Number((base.ease - 0.2).toFixed(2))),
      interval: 1,
      dueDate: addDays(today, 1),
      reviewCount: base.reviewCount + 1,
      lastReviewedAt: today,
    };
  }

  const nextInterval =
    base.reviewCount === 0 ? 1 : Math.max(1, Math.round(Math.max(1, base.interval) * base.ease));

  return {
    ease: Number((base.ease + 0.15).toFixed(2)),
    interval: nextInterval,
    dueDate: addDays(today, nextInterval),
    reviewCount: base.reviewCount + 1,
    lastReviewedAt: today,
  };
};

export const isQuestionDue = (entry: SrsEntry | undefined, today: string): boolean => {
  if (!entry) {
    return true;
  }

  return entry.dueDate <= today;
};

export const getReviewPriority = (
  question: QuizQuestion,
  entry: SrsEntry | undefined,
  attempts: QuizAttempt[],
  today: string,
): number => {
  const isDue = isQuestionDue(entry, today);
  const recentAttempts = attempts.filter((attempt) => attempt.questionId === question.id).slice(0, 3);
  const missCount = recentAttempts.filter((attempt) => !attempt.correct).length;
  const daysLate =
    entry && entry.dueDate < today
      ? Math.max(
          0,
          Math.floor(
            (Date.parse(`${today}T00:00:00.000Z`) - Date.parse(`${entry.dueDate}T00:00:00.000Z`)) / DAY_MS,
          ),
        )
      : 0;

  return (isDue ? 100 : 0) + missCount * 25 + daysLate * 5 + (question.source === "generated" ? -5 : 0);
};
