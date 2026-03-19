import { quests } from "../data/quests";
import type { QuizQuestion, Quest, WorldId } from "../types";

const promptTemplates = [
  (quest: Quest, topic: string) => `关于 ${quest.title}，哪项最能体现 ${topic} 的核心目标？`,
  (quest: Quest, topic: string) => `如果你在复盘 ${quest.title}，最应该优先检查哪种 ${topic} 相关能力？`,
  (quest: Quest, topic: string) => `${quest.title} 完成后，学习者最应该能够说明什么 ${topic} 概念？`,
  (quest: Quest, topic: string) => `为了通过 ${quest.title}，哪种做法最符合 ${topic} 的实践方向？`,
  (quest: Quest, topic: string) => `在 ${quest.title} 里，${topic} 最合理的落地方式是什么？`,
];

const distractorTemplates = [
  (quest: Quest) => `只关注 ${quest.estimatedTime}，忽略目标和评测标准`,
  () => "把 UI 颜色调整得更醒目",
  () => "删除所有约束，完全依赖模型随机发挥",
  () => "先扩大上下文输入，但不验证效果",
];

const buildCorrectAnswer = (quest: Quest, topic: string): string => {
  const tagA = quest.tags[0] ?? topic;
  const tagB = quest.tags[1] ?? "实践";
  return `围绕 ${tagA} 与 ${tagB}，完成“${quest.objective}”并满足验收标准`;
};

export const generatePracticeQuestions = (worldId: WorldId, count = 5): QuizQuestion[] => {
  const worldQuests = quests
    .filter((quest) => quest.worldId === worldId && !quest.id.startsWith("boss-"))
    .slice(0, count);

  return worldQuests.map((quest, index) => {
    const topic = quest.tags[index % quest.tags.length] ?? quest.tags[0] ?? quest.title;
    const correct = buildCorrectAnswer(quest, topic);
    const distractors = distractorTemplates.map((template) => template(quest)).slice(0, 3);
    const options = [correct, ...distractors];

    return {
      id: `generated-${worldId}-${quest.id}`,
      worldId,
      prompt: promptTemplates[index % promptTemplates.length](quest, topic),
      options,
      answerIndex: 0,
      explanation: `模板题依据 ${quest.title} 的目标、标签与完成标准生成，用于离线加练。`,
      relatedQuestIds: [quest.id],
      generatedFromQuestId: quest.id,
      source: "generated",
      generationSource: "offline",
    };
  });
};
