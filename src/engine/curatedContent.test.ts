import { describe, expect, it } from "vitest";
import {
  createCuratedContentDraft,
  getCuratedContentWhyItMatters,
  getRecommendedNextQuestForContent,
  parseCuratedContentDraft,
} from "./curatedContent";
import { createInitialState, markQuestCompleted } from "./progression";
import type { CuratedContentItem } from "../types";

describe("curated content engine", () => {
  it("normalizes a manual draft into a structured content item", () => {
    const draft = {
      ...createCuratedContentDraft(),
      title: "RAG 文章精读",
      sourceType: "article" as const,
      sourceUrl: "https://example.com/rag",
      author: "Editor",
      summary: "文章摘要",
      detailedNotes: "详细笔记",
      topics: "RAG, 检索\n评测",
      difficulty: "进阶" as const,
      worldMapping: "apps, deep, invalid-world",
      questMapping: "apps-rag-basics, invalid-quest",
      tags: "文章, RAG, RAG",
    };

    const result = parseCuratedContentDraft(draft);

    expect(result.errors).toEqual([]);
    expect(result.item).toMatchObject({
      title: "RAG 文章精读",
      worldMapping: ["apps", "deep"],
      questMapping: ["apps-rag-basics"],
      topics: ["RAG", "检索", "评测"],
      tags: ["文章", "RAG"],
    });
  });

  it("rejects drafts that have no learning mappings", () => {
    const result = parseCuratedContentDraft({
      ...createCuratedContentDraft(),
      title: "Unmapped",
      sourceUrl: "https://example.com/post",
      author: "Editor",
      summary: "摘要",
      detailedNotes: "笔记",
      topics: "Agent",
    });

    expect(result.item).toBeUndefined();
    expect(result.errors).toContain("至少关联一个 world 或 quest");
  });

  it("explains why mapped content matters", () => {
    const item: CuratedContentItem = {
      id: "intro-context-card",
      title: "上下文窗口学习卡",
      sourceType: "manual",
      sourceUrl: "https://example.com/context",
      author: "Editor",
      summary: "摘要",
      detailedNotes: "笔记",
      topics: ["Token"],
      difficulty: "新手",
      worldMapping: ["intro"],
      questMapping: ["intro-token-context"],
      tags: ["上下文"],
    };

    expect(getCuratedContentWhyItMatters(item)).toContain("Token 与上下文窗口");
  });

  it("recommends an available mapped quest first", () => {
    const item: CuratedContentItem = {
      id: "intro-openai-card",
      title: "Quickstart 学习卡",
      sourceType: "manual",
      sourceUrl: "https://example.com/quickstart",
      author: "Editor",
      summary: "摘要",
      detailedNotes: "笔记",
      topics: ["API"],
      difficulty: "新手",
      worldMapping: ["intro"],
      questMapping: ["intro-openai-quickstart"],
      tags: ["OpenAI"],
    };

    expect(getRecommendedNextQuestForContent(createInitialState(), item)?.id).toBe(
      "intro-openai-quickstart",
    );
  });

  it("falls back to an incomplete mapped quest before unrelated world quests", () => {
    const item: CuratedContentItem = {
      id: "prompt-card",
      title: "Prompt 学习卡",
      sourceType: "manual",
      sourceUrl: "https://example.com/prompt",
      author: "Editor",
      summary: "摘要",
      detailedNotes: "笔记",
      topics: ["Prompt"],
      difficulty: "新手",
      worldMapping: ["intro"],
      questMapping: ["intro-prompt-basics"],
      tags: ["Prompt"],
    };

    expect(getRecommendedNextQuestForContent(createInitialState(), item)?.id).toBe(
      "intro-prompt-basics",
    );
  });

  it("falls back to the first available quest in the mapped world", () => {
    const item: CuratedContentItem = {
      id: "intro-world-card",
      title: "入门篇总览",
      sourceType: "manual",
      sourceUrl: "https://example.com/intro",
      author: "Editor",
      summary: "摘要",
      detailedNotes: "笔记",
      topics: ["基础"],
      difficulty: "新手",
      worldMapping: ["intro"],
      questMapping: [],
      tags: ["地图"],
    };

    const state = markQuestCompleted(createInitialState(), "intro-openai-quickstart", "2026-03-16");

    expect(getRecommendedNextQuestForContent(state, item)?.id).toBe("intro-karpathy-intro");
  });
});
