export type WorldId = "intro" | "apps" | "deep";

export type Difficulty = "新手" | "进阶" | "挑战";

export type QuestStatus = "locked" | "available" | "in-progress" | "completed";

export interface ResourceLink {
  label: string;
  url: string;
}

export interface Quest {
  id: string;
  worldId: WorldId;
  title: string;
  objective: string;
  summary: string;
  estimatedTime: string;
  difficulty: Difficulty;
  prerequisites: string[];
  resourceLinks: ResourceLink[];
  completionCriteria: string[];
  rewardXp: number;
  badges: string[];
  tags: string[];
}

export interface World {
  id: WorldId;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  unlockLevel: number;
  bossQuestId: string;
}

export interface QuizQuestion {
  id: string;
  worldId: WorldId;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  relatedQuestIds: string[];
  generatedFromQuestId?: string;
  source?: "core" | "generated";
}

export interface ActivityEntry {
  id: string;
  type: "quest-start" | "quest-complete" | "quiz-finish" | "boss-clear";
  title: string;
  timestamp: string;
  deltaXp: number;
}

export interface QuizAttempt {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
  reviewedAt?: string;
  mode?: "quick" | "review" | "generated";
}

export interface SrsEntry {
  ease: number;
  interval: number;
  dueDate: string;
  reviewCount: number;
  lastReviewedAt: string | null;
}

export interface OnboardingState {
  completed: boolean;
  currentStep: number;
}

export interface StoredState {
  startedQuestIds: string[];
  completedQuestIds: string[];
  completedBossIds: string[];
  quizAttempts: QuizAttempt[];
  srs: Record<string, SrsEntry>;
  generatedQuestions: QuizQuestion[];
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  dailyChallengeDate: string | null;
  dailyChallengeQuestId: string | null;
  onboarding: OnboardingState;
  activity: ActivityEntry[];
}
