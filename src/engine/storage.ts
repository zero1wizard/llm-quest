import { createInitialState } from "./progression";
import type { StoredState } from "../types";

const STORAGE_KEY = "llm-quest-state";

export const loadState = (): StoredState => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    return {
      ...createInitialState(),
      ...(JSON.parse(raw) as StoredState),
    };
  } catch {
    return createInitialState();
  }
};

export const saveState = (state: StoredState): void => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
