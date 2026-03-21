import { curatedContentSeed } from "../data/curatedContent";
import { quests } from "../data/quests";
import { worlds } from "../data/worlds";
import { getAvailableQuests, getQuestById, isQuestCompleted } from "./progression";
import type {
  CuratedContentDraft,
  CuratedContentItem,
  CuratedSourceType,
  Difficulty,
  Quest,
  StoredState,
  World,
  WorldId,
} from "../types";

const splitTokens = (value: string): string[] =>
  value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);

const unique = <T,>(items: T[]): T[] => [...new Set(items)];

const isWorldId = (value: string): value is WorldId =>
  worlds.some((world) => world.id === value);

const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);

const fallbackSourceType = (value: string): CuratedSourceType => {
  const allowed: CuratedSourceType[] = ["x-thread", "article", "post", "manual"];
  return allowed.includes(value as CuratedSourceType) ? (value as CuratedSourceType) : "manual";
};

const fallbackDifficulty = (value: string): Difficulty => {
  const allowed: Difficulty[] = ["新手", "进阶", "挑战"];
  return allowed.includes(value as Difficulty) ? (value as Difficulty) : "进阶";
};

export const createCuratedContentDraft = (): CuratedContentDraft => ({
  title: "",
  sourceType: "manual",
  sourceUrl: "",
  author: "",
  summary: "",
  detailedNotes: "",
  topics: "",
  difficulty: "进阶",
  worldMapping: "",
  questMapping: "",
  tags: "",
});

export const getCuratedContentCatalog = (state: StoredState): CuratedContentItem[] =>
  [...curatedContentSeed, ...state.curatedContents].filter(
    (item, index, all) => all.findIndex((candidate) => candidate.id === item.id) === index,
  );

export const parseCuratedContentDraft = (
  draft: CuratedContentDraft,
  existingIds: string[] = [],
): { item?: CuratedContentItem; errors: string[] } => {
  const errors: string[] = [];
  const title = draft.title.trim();
  const summary = draft.summary.trim();
  const detailedNotes = draft.detailedNotes.trim();
  const author = draft.author.trim();
  const sourceUrl = draft.sourceUrl.trim();

  if (!title) {
    errors.push("标题不能为空");
  }
  if (!summary) {
    errors.push("摘要不能为空");
  }
  if (!detailedNotes) {
    errors.push("详细笔记不能为空");
  }
  if (!author) {
    errors.push("作者不能为空");
  }
  if (!sourceUrl) {
    errors.push("来源链接不能为空");
  }

  const topics = unique(splitTokens(draft.topics));
  const tags = unique(splitTokens(draft.tags));
  const worldMapping = unique(splitTokens(draft.worldMapping).filter(isWorldId));
  const questMapping = unique(
    splitTokens(draft.questMapping).filter((questId) => quests.some((quest) => quest.id === questId)),
  );

  if (topics.length === 0) {
    errors.push("至少填写一个 topic");
  }
  if (worldMapping.length === 0 && questMapping.length === 0) {
    errors.push("至少关联一个 world 或 quest");
  }

  if (errors.length > 0) {
    return { errors };
  }

  const baseId = toSlug(title) || `curated-${Date.now()}`;
  let id = baseId;
  let counter = 1;
  while (existingIds.includes(id)) {
    id = `${baseId}-${counter}`;
    counter += 1;
  }

  return {
    errors,
    item: {
      id,
      title,
      sourceType: fallbackSourceType(draft.sourceType),
      sourceUrl,
      author,
      summary,
      detailedNotes,
      topics,
      difficulty: fallbackDifficulty(draft.difficulty),
      worldMapping,
      questMapping,
      tags,
    },
  };
};

export const addCuratedContent = (
  state: StoredState,
  item: CuratedContentItem,
): StoredState => {
  if (state.curatedContents.some((current) => current.id === item.id)) {
    return state;
  }

  return {
    ...state,
    curatedContents: [item, ...state.curatedContents],
  };
};

export const getCuratedContentWorlds = (item: CuratedContentItem): World[] =>
  worlds.filter((world) => item.worldMapping.includes(world.id));

export const getCuratedContentQuests = (item: CuratedContentItem): Quest[] =>
  item.questMapping
    .map((questId) => getQuestById(questId))
    .filter((quest): quest is Quest => Boolean(quest));

export const getCuratedContentWhyItMatters = (item: CuratedContentItem): string => {
  const worldLabels = getCuratedContentWorlds(item).map((world) => world.title);
  const questLabels = getCuratedContentQuests(item).map((quest) => quest.title);

  if (worldLabels.length > 0 && questLabels.length > 0) {
    return `这条内容把 ${worldLabels.join(" / ")} 的概念直接落到 ${questLabels.join("、")} 等任务中，适合先读后做。`;
  }

  if (worldLabels.length > 0) {
    return `这条内容补强 ${worldLabels.join(" / ")} 的知识地图，适合在推进对应世界前后阅读。`;
  }

  return "这条内容为当前学习主线提供额外背景和可执行细节，可作为任务前的上下文补充。";
};

export const getRecommendedNextQuestForContent = (
  state: StoredState,
  item: CuratedContentItem,
): Quest | undefined => {
  const mappedQuests = getCuratedContentQuests(item);
  const availableMapped = mappedQuests.find((quest) => getAvailableQuests(state).some((item) => item.id === quest.id));

  if (availableMapped) {
    return availableMapped;
  }

  const incompleteMapped = mappedQuests.find((quest) => !isQuestCompleted(state, quest.id));
  if (incompleteMapped) {
    return incompleteMapped;
  }

  const availableWorldQuest = getAvailableQuests(state).find((quest) =>
    item.worldMapping.includes(quest.worldId),
  );
  if (availableWorldQuest) {
    return availableWorldQuest;
  }

  return mappedQuests[0];
};
