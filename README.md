# LLM Quest

LLM Quest 是一个基于 Vite + React + TypeScript 构建的可玩式学习产品，把大模型学习路线拆成三大世界、任务节点、每日挑战、测验与 Boss 战，帮助学习者以游戏化方式推进 LLM 能力成长。

## 产品亮点

- 三大世界：入门篇、应用篇、深入篇，对应从 API 与 Prompt 到 RAG / Agent，再到微调与推理优化。
- 任务系统：每个任务包含目标、时长、难度、前置条件、资源、完成标准、XP 与徽章。
- 成长机制：等级、XP、连续学习 streak、世界解锁、Boss 挑战。
- 互动玩法：每日挑战、30 题题库、即时反馈、综合 Boss。
- 数据看板：完成率、章节掌握度、活动流、薄弱项提示和推荐任务。
- 工程质量：模块化领域层、localStorage 持久化、Vitest 进度规则测试。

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

## Gameplay Loop

1. 查看每日挑战或学习地图，选择当前可用任务。
2. 开始任务并按完成标准学习对应资料。
3. 标记完成，获取 XP、徽章和连击。
4. 刷 6 题测验，定位薄弱章节。
5. 满足前置条件后挑战每个世界的 Boss。

## 键盘快捷键

- `1`：跳转入门篇首个任务
- `2`：跳转应用篇首个任务
- `3`：跳转深入篇首个任务
- `Enter`：对当前任务执行开始 / 完成

## 内容来源

学习路线主题映射自 GitHub issue: `ninehills/blog#97`，并被重新组织为产品化任务结构，详见 [docs/CONTENT_MAPPING.md](/Users/helios/.openclaw/workspace/llm-quest/docs/CONTENT_MAPPING.md)。
