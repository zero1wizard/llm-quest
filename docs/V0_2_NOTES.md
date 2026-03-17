# V0.2 Notes

## Feature Summary

### 1. Learning Path Visualization

- 世界卡片内新增动态路径线，表示任务主线推进顺序。
- 已完成前置任务的链路会高亮，未满足依赖的链路和节点保持锁定态。
- 提供“移动紧凑”模式，在手机宽度下更容易浏览任务节点。

### 2. Spaced Repetition System

- 每道题增加用户侧 SRS 元数据：`ease`、`interval`、`dueDate`、`reviewCount`、`lastReviewedAt`。
- `Review Queue` 会优先抽取到期题和近期错题。
- 推荐任务会优先使用到期题关联的 quest，避免主线推进与复习割裂。

### 3. Offline-safe Generated Practice

- 基于 quest 标题、目标、标签与完成标准，使用确定性模板生成额外练习题。
- 每个 world 可生成 5 题，持久化到本地进度中。
- UI 中以 `Generated` 标签区分系统内建题和模板生成题。

### 4. Product Polish

- 首次进入应用会触发 4 步引导浮层。
- 支持导出 / 导入进度 JSON，便于本地备份和设备迁移。

## Architecture Notes

- 生成题逻辑位于 [questionGenerator.ts](/Users/helios/.openclaw/workspace/llm-quest/src/engine/questionGenerator.ts)。
- SRS 调度逻辑位于 [srs.ts](/Users/helios/.openclaw/workspace/llm-quest/src/engine/srs.ts)。
- 进度层通过 [progression.ts](/Users/helios/.openclaw/workspace/llm-quest/src/engine/progression.ts) 统一驱动推荐、复习队列和本地状态。

## Upgrade Path To Real LLM Question Generation

当前实现是纯离线、纯模板、可重复的 deterministic generator，优点是：

- 无网络依赖
- 题目可复现，便于测试
- 不引入额外成本与隐私风险

未来如需升级到真实 LLM 生成，可以按以下路径演进：

1. 保留当前 `QuizQuestion` 数据结构，新增 `generationModel`, `generationPromptVersion`, `reviewStatus` 等字段。
2. 将模板生成器保留为 fallback，在联网失败或未配置 API key 时继续可用。
3. 增加题目审核层：
   - 自动校验选项唯一性、答案一致性、重复度
   - 人工审核或用户反馈按钮
4. 为生成题引入缓存与版本化，避免每次打开都生成不同题目。
5. 将未来的远端生成请求放入单独 service 层，不要把 API 调用混进组件。
