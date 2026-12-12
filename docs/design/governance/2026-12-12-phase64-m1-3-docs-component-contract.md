# Phase 64 M1-3：组件页合同 P1

- **时间**：2026-12-12
- **条目**：Phase 64 M1-3
- **性质**：组件页 / 指南 / 文档元数据实现
- **输入**：[M1-1 提案研判](./2026-12-12-phase64-m1-1-docs-proposal.md) §4

## 1. 实现

| 项 | 变更 |
| :--- | :--- |
| `cell-group` API | `gen-component-meta` 增加二级组件登记（`cell/` 目录下的 `cell-group.vue`），生成 `cell-group` 元数据；中英文页改用 `<ComponentApi name="cell-group" />`，删除手写 props / slots 表 |
| `alert` 无障碍 | 中英文页新增 `## 无障碍`：静态档 / 关闭按钮 / 图标装饰 / 不用作异步播报通道 |
| `form` 无障碍 | 中英文页新增 `## 无障碍`：`aria-labelledby` / `aria-describedby` / `role="alert"` / 失败聚焦 / 必填星号与插槽绑定 |
| 组件总览 | 中英文页新增「常用组件」10 个 + 「按任务选型」4 行（表单 / 反馈 / 导航 / 数据展示） |
| 指南页 | 新增 `installation` / `theming` 两页（中英），作为安装依赖与主题使用入口 |
| 指南侧栏 | 由 1 组拆为 3 组：开始 / 使用 / 开发；中英同构 |

- `cell-group` 生成元数据：`title` prop、`default` / `title` slots；`<ComponentApi>` 渲染出「分组标题」等内容。
- 指南新页不移动 `design/theming` 正文，只做使用入口与链接。
- 文档站顶部导航保持 M1-2 的 5 项 + 版本。

## 2. 验证

| 项 | 结果 |
| :--- | :--- |
| `pnpm exec vitest run scripts/docs/gen-component-meta.test.mjs` | **16 passed**（新增 `cell-group` 二级组件用例） |
| `pnpm typecheck:docs` | 通过 |
| `pnpm docs:build` | 通过（177.18s；无 TypeError / 渲染错误） |
| `lint:md:check` / `docs:check:links`（966 md）/ `config-links`（293 链接）/ `i18n-parity`（123 对）/ `structure`（8 组 / 105 组件）/ `demo-registry` / `integrity` / `version` | 通过 |
| 真实浏览器（`vitepress preview` + Playwright） | 指南侧栏 3 组「开始 / 使用 / 开发」；`cell-group` 页 API 表含「分组标题」；组件总览含「常用组件 / 按任务选型」；0 pageerror / 0 console error |

> 期间修复：M1-2 记录中的 theme.version 双花括号字面量被 VitePress 当作插值，导致构建期 `TypeError`（页面仍产出但日志报错）；已改为「VitePress 的 `theme.version` 插值」并 amend 到 M1-2 提交。

## 3. 未纳入面

- `action-sheet` / `virtual-list` 非 PrimeVue 组件的迁移节：不造节，M1-4 门禁按组件登记例外。
- 英文 `docs/design/*` 未翻译；指南新页链接中文设计页（与既有口径一致）。
- 全量 105 页完整性矩阵：不做 P1 阻塞项。
- README / 首页 / 导航不再改（M1-2 已交付）。

## 4. 边界

- 不改组件源码、示例行为与视觉基线。
- 生成器改动只新增二级组件登记，不改变既有 105 个主组件元数据；主组件目录多文件时仍按原规则跳过，避免误收子部件。
