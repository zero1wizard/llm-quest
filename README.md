# LLM Quest

LLM Quest 是一个基于 Vite + React + TypeScript 构建的游戏化学习产品，把大模型学习路线拆成三大世界、任务节点、测验、Boss 战、每周目标板和可沉淀的精选学习内容库。

## 当前亮点

- 可插拔题目生成层：支持 `Offline` 与 `LLM` 两种模式，LLM 路径走 OpenAI-compatible API，失败时自动 fallback 到离线模板题。
- 学习画像：根据答题历史建立世界/主题强弱项，显示趋势指标，并驱动下一任务与下一组测验推荐。
- 每周挑战板：本地优先追踪周 XP、完成任务数、最佳测验成绩，并在达成后发放奖励 XP。
- 复习与推荐联动：SRS Review Queue、弱项识别、专项加练和任务推荐组合工作。
- Curated Content Library：支持把外部 `X/Twitter` 线程、文章、帖子或手工整理内容导入为结构化学习卡，并关联到一个或多个 worlds / quests。
- 手工导入优先：即使外部链接暂时不可访问，也可以通过 UI 录入标题、摘要、详细笔记、topics、difficulty、worldMapping、questMapping、tags 等字段。
- 本地优先：localStorage 持久化、进度导入/导出、单用户每周挑战无需后端。

## 快速开始

```bash
npm install
npm run dev
```

其他脚本：

```bash
npm run lint
npm run test
npm run build
npm run check
```

## LLM 生成配置

默认模式可直接使用离线题库。若要启用 UI 中的 `LLM` 生成模式，请在本地环境中配置：

```bash
VITE_LLM_QUEST_OPENAI_API_KEY=your_key
VITE_LLM_QUEST_OPENAI_BASE_URL=https://api.openai.com/v1
VITE_LLM_QUEST_OPENAI_MODEL=gpt-4o-mini
```

说明：

- `VITE_LLM_QUEST_OPENAI_API_KEY` 必填，否则 `LLM` 模式会自动回退到离线生成。
- `VITE_LLM_QUEST_OPENAI_BASE_URL` 可替换为任意 OpenAI-compatible 网关。
- `VITE_LLM_QUEST_OPENAI_MODEL` 可替换为该网关支持的模型名。

`.gitignore` 已忽略常见 `.env` 文件，避免将密钥提交到仓库。

## Gameplay Loop

1. 查看每日挑战和每周目标板，确认本轮推进目标。
2. 在 Curated Content Library 中阅读精选内容，查看 why it matters 与 recommended next quest。
3. 在世界地图中选择可用任务并完成学习目标。
4. 标记完成后获得 XP、徽章和 streak，并更新周进度。
5. 先按推荐清理 Review Queue，再做快刷或弱项专项练习。
6. 根据学习画像继续推进推荐任务，满足条件后挑战 Boss。

## Curated Content Workflow

1. 在 `Manual Import` 面板录入外部帖子/文章/线程的结构化字段。
2. 将内容映射到一个或多个 `worldMapping` 与 `questMapping`。
3. 导入后内容会进入 `Curated Content Library`，并持久化到 localStorage。
4. 学习者在 `Study View` 中阅读摘要、详细笔记、Why It Matters 和 Recommended Next Quest。

## 键盘快捷键

- `1`：跳转入门篇首个任务
- `2`：跳转应用篇首个任务
- `3`：跳转深入篇首个任务
- `Enter`：对当前任务执行开始 / 完成

## 文档

- [docs/ROADMAP.md](/Users/helios/.openclaw/workspace/llm-quest/docs/ROADMAP.md)
- [docs/V0_2_NOTES.md](/Users/helios/.openclaw/workspace/llm-quest/docs/V0_2_NOTES.md)
- [docs/V0_3_NOTES.md](/Users/helios/.openclaw/workspace/llm-quest/docs/V0_3_NOTES.md)
- [docs/CONTENT_MAPPING.md](/Users/helios/.openclaw/workspace/llm-quest/docs/CONTENT_MAPPING.md)
- [docs/CURATED_CONTENT.md](/Users/helios/.openclaw/workspace/llm-quest/docs/CURATED_CONTENT.md)
