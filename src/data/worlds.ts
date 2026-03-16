import type { World } from "../types";

export const worlds: World[] = [
  {
    id: "intro",
    title: "入门篇",
    subtitle: "开局刷经验，建立基础地图",
    description: "从 API、Transformer 直觉、提示词基本功开始，把大模型基础打牢。",
    color: "#7dd3fc",
    unlockLevel: 1,
    bossQuestId: "boss-intro",
  },
  {
    id: "apps",
    title: "应用篇",
    subtitle: "组装工作流，打造可用产品",
    description: "把 Prompt、LangChain、Dify、RAG 和 Agent 变成真正可交付的能力。",
    color: "#f9a8d4",
    unlockLevel: 3,
    bossQuestId: "boss-apps",
  },
  {
    id: "deep",
    title: "深入篇",
    subtitle: "进入高阶副本，理解训练与优化",
    description: "微调、数据工程、推理优化与评测，进入工程化与系统优化阶段。",
    color: "#fcd34d",
    unlockLevel: 6,
    bossQuestId: "boss-deep",
  },
];
