import { createInitialState } from "./progression";
import type { StoredState } from "../types";

const STORAGE_KEY = "llm-quest-state";

export const sanitizeState = (input: unknown): StoredState => ({
  ...createInitialState(),
  ...((input as Partial<StoredState>) ?? {}),
  curatedContents: Array.isArray((input as Partial<StoredState>)?.curatedContents)
    ? (input as Partial<StoredState>).curatedContents ?? []
    : [],
  srs: { ...createInitialState().srs, ...((input as Partial<StoredState>)?.srs ?? {}) },
  quizSessions: Array.isArray((input as Partial<StoredState>)?.quizSessions)
    ? (input as Partial<StoredState>).quizSessions ?? []
    : [],
  questHistory: Array.isArray((input as Partial<StoredState>)?.questHistory)
    ? (input as Partial<StoredState>).questHistory ?? []
    : [],
  generatedQuestions: Array.isArray((input as Partial<StoredState>)?.generatedQuestions)
    ? (input as Partial<StoredState>).generatedQuestions ?? []
    : [],
  onboarding: {
    ...createInitialState().onboarding,
    ...((input as Partial<StoredState>)?.onboarding ?? {}),
  },
  weeklyChallenge: (input as Partial<StoredState>)?.weeklyChallenge ?? null,
});

export const loadState = (): StoredState => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    return sanitizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
};

export const saveState = (state: StoredState): void => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const exportState = (state: StoredState): string => JSON.stringify(state, null, 2);

export const importState = (raw: string): StoredState => sanitizeState(JSON.parse(raw));
