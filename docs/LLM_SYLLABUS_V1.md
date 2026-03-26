# LLM Quest Syllabus v1

这份文档把 GitHub 学习资源整理成可接入 `LLM Quest` 的阶段化学习路线。它不是当前三世界主线的直接替换，而是一份 **候选扩展 syllabus**，可逐步映射到现有 worlds / quests / curated content 体系。

## 设计原则

1. **按能力层学，不按平台名学**
   - 基础编程 → ML → LLM 原理 → 应用开发 → RAG → Agent → 多模态 → 工程化
2. **每个 Quest 都必须可完成**
   - 要有 learn goals、tasks、completion criteria
3. **资源不是收藏夹**
   - 每个 repo 都要能转成学习任务、可交付产物或认知跃迁
4. **现有 MVP 不硬改**
   - 先以 `src/data/syllabus.ts` 形式落草案，再逐步映射到游戏内数据层

## 阶段概览

### Stage 1｜AI 基础底盘
- Python 100 Days
- Python Data Science Handbook
- ML for Beginners

目标：补齐 Python、数据处理与机器学习基础。

### Stage 2｜LLM 核心认知
- LLMs from Scratch
- LLM Course

目标：理解 Transformer、Attention、token、预训练与推理。

### Stage 3｜LLM 应用开发
- Generative AI for Beginners
- OpenAI Cookbook
- LLM App Templates

目标：从理解模型走向做产品。

### Stage 4｜AI Coding 实战（源自 aitutor）
- AI Coding Assistant 基础（aitutor L1-L4）
- 项目级 AI 指令与执行模式（aitutor L5-L8）
- MCP、Subagent、Git Worktree 高级模式（aitutor L9-L17）

来源：https://github.com/naorpeled/aitutor  
目标：掌握与 AI coding agent 协作的真实工作流。

### Stage 5｜RAG 与知识系统
- Awesome LLM Apps
- Dify / Langflow

目标：把聊天升级成“有知识、有上下文”的系统。

### Stage 6｜Agent 系统
- AI Agents for Beginners
- OpenClaw
- AutoGPT（历史案例）

目标：掌握 tool use、memory、planning、workflow 与 agent failure modes。

### Stage 7｜多模态与视觉
- Stable Diffusion
- Segment Anything

目标：补齐图像与视觉基础模型认知。

### Stage 8｜本地模型与交付工程
- Ollama
- awesome-mcp-servers
- Crawl4AI

目标：从 demo 走向本地部署、工具接入与知识摄取。

## 数据落点

已新增：

- `src/data/syllabus.ts`

包含：

- `syllabusStages`
- `syllabusQuestDrafts`

这些数据可以用于：

1. 生成新的 syllabus 页面
2. 批量映射到现有 `quests.ts`
3. 衍生出 curated content / quest chain / recommended next quest

## 推荐接入方式

### 方案 A｜先做只读 Syllabus 页面
优点：
- 风险最低
- 不会打乱现有三世界进度系统
- 用户能先看到系统化路线

### 方案 B｜逐步映射到现有 worlds / quests
建议映射：
- Foundations / LLM Core → `intro`
- LLM Apps / AI Coding → `apps`
- RAG / Agents → `apps`（续）
- Multimodal / Deployment → `deep`

### 方案 C｜同时作为 Curated Content 的“课程骨架”
- 每个 Quest Draft 自动生成一条可学习内容卡
- 再从内容卡反推真实任务节点

## 下一步建议

1. 给 `syllabus.ts` 增加：
   - XP
   - recommended artifact
   - boss checkpoint
2. 增加一个 `SyllabusPanel` 组件展示阶段与任务链
3. 选择其中一条快速实战线，正式映射到当前 `quests.ts`
4. 把 X 抓到的 GitHub 资源帖作为 `CuratedContentItem` 输入，而不是直接覆盖主线
