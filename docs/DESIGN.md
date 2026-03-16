# System Design

## Architecture

- `src/data`: 世界、任务、题库等静态内容。
- `src/engine`: 进度计算、世界解锁、XP、连击、推荐逻辑、持久化。
- `src/hooks`: React 状态组合层。
- `src/components`: UI 组件，按功能面板拆分。
- `src/App.tsx`: 页面编排、快捷键、产品流程入口。

## Domain Model

- `World`: 三大世界及解锁等级。
- `Quest`: 学习任务，包含目标、前置条件、奖励与资源。
- `QuizQuestion`: 题库条目，关联世界与任务。
- `StoredState`: 本地持久化的玩家进度。

## Progression Rules

- 等级规则：每 `180 XP` 提升一级。
- 世界解锁：应用篇从 `Lv.3` 开始，深入篇从 `Lv.6` 开始。
- 任务状态：`locked` / `available` / `in-progress` / `completed`。
- 完成任务可获得 XP 和徽章；Boss 任务会记录世界征服状态。
- 每日挑战按日期种子从当前可用任务池中确定。
- 薄弱项提示根据最近测验错题按世界聚合，再生成推荐任务。

## UX Notes

- 中文优先，视觉采用科幻副本风格而非通用后台模板。
- 地图、任务、Boss、测验和看板同时可见，减少跳转。
- 所有状态保存在 `localStorage`，刷新后保留学习进度。
- 移动端会切换为单列布局。
