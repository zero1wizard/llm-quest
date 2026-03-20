# Curated Content

## Goal

LLM Quest 现在支持把外部帖子、文章、线程和手工整理笔记沉淀成结构化学习内容。重点不是复制原文，而是把可学习的信息转成可分类、可关联、可继续推进 Quest 的学习对象。

## Schema

每条 curated content 使用以下字段：

- `title`: 学习卡标题
- `sourceType`: `x-thread` | `article` | `post` | `manual`
- `sourceUrl`: 原始来源链接
- `author`: 作者或整理者
- `summary`: 适合快速浏览的摘要
- `detailedNotes`: 详细学习笔记，支持多段内容
- `topics`: 主题列表
- `difficulty`: `新手` | `进阶` | `挑战`
- `worldMapping`: 关联的世界数组
- `questMapping`: 关联的任务数组
- `tags`: 标签列表

## Ingestion Workflow

### 1. Seed Data

仓库内置 `src/data/curatedContent.ts`，用于放置示例内容或运营精选内容。适合：

- 演示产品能力
- 提供默认学习库
- 放置编辑团队整理好的基准卡片

### 2. Manual Import

当外部内容无法稳定访问或不适合自动抓取时，优先使用 UI 中的 `Manual Import` 面板：

1. 录入来源基础信息：标题、类型、链接、作者。
2. 手工写入 `summary` 与 `detailedNotes`。
3. 填写 `topics`、`tags`。
4. 指定 `worldMapping` 与 `questMapping`。
5. 导入后保存到 localStorage，并显示在 `Curated Content Library`。

校验规则：

- 标题、来源、作者、摘要、详细笔记必填
- 至少有一个 `topic`
- 至少关联一个 `world` 或 `quest`
- 非法的 world / quest ID 会被过滤

## How X / Posts / Articles Become Learning Content

### X / Twitter Thread

对于线程内容，不要求系统必须在线抓取成功。推荐流程：

1. 保存原始链接与作者。
2. 手工阅读并提炼线程中的核心主张。
3. 把连续发帖内容重组成 `summary` + `detailedNotes`。
4. 标记它服务于哪个学习世界，以及最相关的 quests。
5. 在详情页里给出 `Why It Matters` 和 `Recommended Next Quest`，把阅读与主线学习连接起来。

### Article / Post

文章或帖子同样采用相同结构。区别只在于 `sourceType`，其余都以学习沉淀为中心，而不是来源格式。

## Mapping Logic

内容详情页中的推荐逻辑遵循以下顺序：

1. 优先推荐已映射且当前可做的 quest。
2. 若映射 quest 暂时未解锁，则返回第一个尚未完成的映射 quest。
3. 若未映射具体 quest，则从映射 world 中选择当前可做的 quest。

`Why It Matters` 会根据 world 与 quest 映射自动生成说明，帮助学习者理解这条内容为什么值得阅读。

## Files

- `src/data/curatedContent.ts`: Seed 数据
- `src/engine/curatedContent.ts`: 解析、校验、映射与推荐逻辑
- `src/components/CuratedContentLibrary.tsx`: 内容库列表
- `src/components/CuratedContentDetail.tsx`: 学习阅读视图
- `src/components/CuratedContentImportPanel.tsx`: 手工导入表单
