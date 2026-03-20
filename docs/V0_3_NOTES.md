# V0.3 Notes

## Architecture

v0.3 在原有的 `progression + storage + UI` 结构上新增了三块能力：

1. 题目生成层
   - [questionGeneration.ts](/Users/helios/.openclaw/workspace/llm-quest/src/engine/questionGeneration.ts) 负责按模式调用 provider，并在 `LLM` 失败时回退到离线题库。
   - [questionGenerationProviders.ts](/Users/helios/.openclaw/workspace/llm-quest/src/engine/questionGenerationProviders.ts) 提供 `offline` 和 `openai-compatible` 两个 provider。
   - UI 不直接访问 `fetch`，而是通过 [useGameState.ts](/Users/helios/.openclaw/workspace/llm-quest/src/hooks/useGameState.ts) 触发生成。

2. 学习画像与推荐
   - [profile.ts](/Users/helios/.openclaw/workspace/llm-quest/src/engine/profile.ts) 从答题历史中计算世界/主题 metric、趋势和周挑战进度。
   - [progression.ts](/Users/helios/.openclaw/workspace/llm-quest/src/engine/progression.ts) 组合画像结果，输出弱项提示、下一任务推荐和下一测验推荐。
   - UI 面板分别展示在 [ProfilePanel.tsx](/Users/helios/.openclaw/workspace/llm-quest/src/components/ProfilePanel.tsx) 和 [Dashboard.tsx](/Users/helios/.openclaw/workspace/llm-quest/src/components/Dashboard.tsx)。

3. 每周挑战板
   - 周配置保存在 `StoredState.weeklyChallenge`。
   - 周进度来自 `questHistory` 与 `quizSessions`，避免依赖短活动流做统计。
   - 达成周目标后自动发放奖励 XP，并写入活动流。

## Config

v0.3 使用以下前端环境变量：

- `VITE_LLM_QUEST_OPENAI_API_KEY`
- `VITE_LLM_QUEST_OPENAI_BASE_URL`
- `VITE_LLM_QUEST_OPENAI_MODEL`

默认行为：

- 未配置 `API_KEY` 时，切到 `LLM` 模式也不会报废功能，而是回落到 `offline`。
- `BASE_URL` 默认值是 `https://api.openai.com/v1`。
- `MODEL` 默认值是 `gpt-4o-mini`。

## Local-First Weekly Board

当前每周挑战板是单用户、本地优先实现：

- 周期键使用周起始日期 `weekKey`
- 目标值在该周初始化后保持稳定
- 进度完全由本地历史推导，不依赖后端
- 奖励领取由状态机自动完成，不需要单独按钮

这样做的好处是实现简单、状态一致性高，但也意味着暂时没有跨设备同步和排行榜。

## Future Multiplayer Board

如果要把每周板升级成多人模式，建议拆成以下层次：

- `weekly_challenge_templates`
  保存每周统一规则、奖励档位和版本号。
- `weekly_challenge_runs`
  保存用户在某一周的个人进度快照与奖励领取状态。
- `leaderboard_entries`
  保存用于排行榜的汇总字段，例如 XP、完成任务数、最佳测验分和 tie-breaker 时间。

建议演进路径：

1. 先把当前本地 `weekKey + targets + progress` 映射到服务端文档结构。
2. 再增加只读排行榜接口，不改本地写入路径。
3. 最后再把 `questHistory` / `quizSessions` 通过事件上报同步到云端。

## Quality

v0.3 新增和保留的验证点：

- provider fallback 测试
- learner profile scoring 测试
- recommendation prioritization 测试
- `npm run check` 通过
