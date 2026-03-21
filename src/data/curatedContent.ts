import type { CuratedContentItem } from "../types";

export const curatedContentSeed: CuratedContentItem[] = [
  {
    id: "manual-x-thread-ai-product-lessons",
    title: "示例：将 X 线程手工转写为 AI 产品学习卡",
    sourceType: "x-thread",
    sourceUrl: "https://x.com/nuannuan_share/status/2034828026639524329?s=46",
    author: "@nuannuan_share",
    summary:
      "当外部线程无法稳定抓取时，仍可由人工把核心观点、案例、方法论和行动建议整理为结构化学习卡，并映射到对应世界与任务。",
    detailedNotes: [
      "1. 先保留来源元数据：标题、作者、链接、内容类型，保证后续可追溯。",
      "2. 再把线程拆成可学习的块：核心结论、关键论据、适用场景、容易误解的点。",
      "3. 若原文围绕 AI 产品、Agent 或工作流设计，应同时记录它影响的是哪个世界、支撑哪个任务。",
      "4. 无法直接访问原帖时，允许由编辑手工录入摘要与详细笔记，重点是把知识沉淀进学习系统，而不是等待自动抓取恢复。",
      "5. 最终产物不是原帖镜像，而是可复习、可关联、可继续推进 Quest 的学习对象。",
    ].join("\n\n"),
    topics: ["内容摄取", "知识整理", "AI 产品方法论"],
    difficulty: "进阶",
    worldMapping: ["apps"],
    questMapping: ["apps-agent", "apps-guardrails"],
    tags: ["X", "线程", "人工整理", "内容分类"],
  },
  {
    id: "manual-article-rag-decision-notes",
    title: "示例：外部文章整理为 RAG 决策清单",
    sourceType: "article",
    sourceUrl: "https://example.com/curated/rag-decision-checklist",
    author: "LLM Quest 编辑部",
    summary:
      "把一篇关于 RAG 的文章提炼为学习卡后，重点不只是摘录概念，而是明确检索、切分、评测和上线约束之间的工程关系。",
    detailedNotes: [
      "1. 总结文章时优先保留决策信息：什么时候需要 RAG，什么时候更适合微调或纯 Prompt。",
      "2. 每条笔记都尽量落到工程动作，例如 chunk 策略、召回指标、失败样例与评测方式。",
      "3. 将文章与 `apps-rag-basics`、`apps-guardrails` 关联后，学习者可以从阅读直接进入对应任务。",
    ].join("\n\n"),
    topics: ["RAG", "检索增强", "评测"],
    difficulty: "进阶",
    worldMapping: ["apps", "deep"],
    questMapping: ["apps-rag-basics", "apps-guardrails", "deep-evals-observability"],
    tags: ["文章", "RAG", "工程决策"],
  },
];
