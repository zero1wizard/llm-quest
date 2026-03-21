import { useState } from "react";
import { createCuratedContentDraft } from "../engine/curatedContent";
import type { CuratedContentDraft } from "../types";

interface CuratedContentImportPanelProps {
  onImport: (draft: CuratedContentDraft) => { errors: string[] };
}

const seedDraft: CuratedContentDraft = {
  title: "手工导入示例：不可直连的外部线程",
  sourceType: "x-thread",
  sourceUrl: "https://x.com/example/status/1234567890",
  author: "@example_author",
  summary: "手工整理线程的核心结论，并把它映射到学习任务。",
  detailedNotes:
    "1. 记录线程主张。\n2. 提炼关键论据。\n3. 标记适合推进的 quest。\n4. 补充为什么值得学习。",
  topics: "Agent, 工作流, 任务拆解",
  difficulty: "进阶",
  worldMapping: "apps",
  questMapping: "apps-agent, apps-guardrails",
  tags: "X, 手工导入, 内容沉淀",
};

export const CuratedContentImportPanel = ({ onImport }: CuratedContentImportPanelProps) => {
  const [draft, setDraft] = useState<CuratedContentDraft>(createCuratedContentDraft());
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState("");

  const updateField = <K extends keyof CuratedContentDraft>(key: K, value: CuratedContentDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const handleImport = () => {
    const result = onImport(draft);
    setErrors(result.errors);

    if (result.errors.length === 0) {
      setDraft(createCuratedContentDraft());
      setSuccessMessage("内容已导入到 Curated Content Library。");
      return;
    }

    setSuccessMessage("");
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Manual Import</p>
          <h2>手工导入 / Seed Flow</h2>
        </div>
        <button type="button" className="secondary" onClick={() => setDraft(seedDraft)}>
          加载示例
        </button>
      </div>
      <div className="content-form-grid">
        <label>
          标题
          <input value={draft.title} onChange={(event) => updateField("title", event.target.value)} />
        </label>
        <label>
          来源类型
          <select
            value={draft.sourceType}
            onChange={(event) => updateField("sourceType", event.target.value as CuratedContentDraft["sourceType"])}
          >
            <option value="manual">手工整理</option>
            <option value="x-thread">X 线程</option>
            <option value="article">文章</option>
            <option value="post">帖子</option>
          </select>
        </label>
        <label>
          来源链接
          <input value={draft.sourceUrl} onChange={(event) => updateField("sourceUrl", event.target.value)} />
        </label>
        <label>
          作者
          <input value={draft.author} onChange={(event) => updateField("author", event.target.value)} />
        </label>
        <label className="content-form-full">
          摘要
          <textarea value={draft.summary} onChange={(event) => updateField("summary", event.target.value)} rows={3} />
        </label>
        <label className="content-form-full">
          详细笔记
          <textarea
            value={draft.detailedNotes}
            onChange={(event) => updateField("detailedNotes", event.target.value)}
            rows={7}
          />
        </label>
        <label>
          Topics
          <input value={draft.topics} onChange={(event) => updateField("topics", event.target.value)} />
        </label>
        <label>
          难度
          <select
            value={draft.difficulty}
            onChange={(event) => updateField("difficulty", event.target.value as CuratedContentDraft["difficulty"])}
          >
            <option value="新手">新手</option>
            <option value="进阶">进阶</option>
            <option value="挑战">挑战</option>
          </select>
        </label>
        <label>
          World Mapping
          <input value={draft.worldMapping} onChange={(event) => updateField("worldMapping", event.target.value)} />
        </label>
        <label>
          Quest Mapping
          <input value={draft.questMapping} onChange={(event) => updateField("questMapping", event.target.value)} />
        </label>
        <label className="content-form-full">
          Tags
          <input value={draft.tags} onChange={(event) => updateField("tags", event.target.value)} />
        </label>
      </div>
      {errors.length > 0 && (
        <ul className="form-feedback form-error">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      {successMessage && <p className="form-feedback form-success">{successMessage}</p>}
      <div className="cta-row">
        <button type="button" onClick={handleImport}>
          导入内容
        </button>
      </div>
    </section>
  );
};
