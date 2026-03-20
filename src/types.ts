export type WorldId = "intro" | "apps" | "deep";

export type Difficulty = "新手" | "进阶" | "挑战";

export type CuratedSourceType = "x-thread" | "article" | "post" | "manual";

export type QuestStatus = "locked" | "available" | "in-progress" | "completed";

export type QuestionGenerationMode = "offline" | "llm";

export type QuestionGenerationProviderId = "offline" | "openai-compatible";

export type TrendDirection = "up" | "down" | "stable";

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
  generationSource?: QuestionGenerationProviderId;
}

export interface ActivityEntry {
  id: string;
  type: "quest-start" | "quest-complete" | "quiz-finish" | "boss-clear" | "weekly-reward";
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

export interface QuestHistoryEntry {
  questId: string;
  completedAt: string;
  xpEarned: number;
}

export interface QuizSession {
  id: string;
  completedAt: string;
  correctCount: number;
  totalQuestions: number;
  mode: "quick" | "review" | "generated";
  worldId?: WorldId;
}

export interface WeeklyChallenge {
  weekKey: string;
  xpTarget: number;
  questTarget: number;
  quizScoreTarget: number;
  rewardXp: number;
  rewardClaimed: boolean;
  rewardClaimedAt: string | null;
}

export interface ProfileMetric {
  id: string;
  label: string;
  attempts: number;
  accuracy: number;
  score: number;
  trend: TrendDirection;
}

export interface LearnerProfile {
  strengths: ProfileMetric[];
  weaknesses: ProfileMetric[];
  worldMetrics: ProfileMetric[];
  topicMetrics: ProfileMetric[];
}

export interface QuizRecommendation {
  mode: "quick" | "review" | "generated";
  worldId?: WorldId;
  label: string;
  reason: string;
}

export interface CuratedContentItem {
  id: string;
  title: string;
  sourceType: CuratedSourceType;
  sourceUrl: string;
  author: string;
  summary: string;
  detailedNotes: string;
  topics: string[];
  difficulty: Difficulty;
  worldMapping: WorldId[];
  questMapping: string[];
  tags: string[];
}

export interface CuratedContentDraft {
  title: string;
  sourceType: CuratedSourceType;
  sourceUrl: string;
  author: string;
  summary: string;
  detailedNotes: string;
  topics: string;
  difficulty: Difficulty;
  worldMapping: string;
  questMapping: string;
  tags: string;
}

export interface WeeklyChallengeProgress {
  xp: number;
  quests: number;
  bestQuizScore: number;
  xpPct: number;
  questPct: number;
  quizPct: number;
  complete: boolean;
}

export interface StoredState {
  startedQuestIds: string[];
  completedQuestIds: string[];
  completedBossIds: string[];
  quizAttempts: QuizAttempt[];
  quizSessions: QuizSession[];
  questHistory: QuestHistoryEntry[];
  srs: Record<string, SrsEntry>;
  generatedQuestions: QuizQuestion[];
  questionGenerationMode: QuestionGenerationMode;
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  dailyChallengeDate: string | null;
  dailyChallengeQuestId: string | null;
  weeklyChallenge: WeeklyChallenge | null;
  onboarding: OnboardingState;
  activity: ActivityEntry[];
  curatedContents: CuratedContentItem[];
}
