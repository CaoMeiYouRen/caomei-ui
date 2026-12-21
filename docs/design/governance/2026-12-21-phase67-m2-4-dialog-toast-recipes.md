# Phase 67 M2-4：Dialog 提交态与 Toast 去重 / 移动定位 recipe（N10 / N11 文档部分）

- **时间**：2026-12-21
- **条目**：Phase 67 M2-4（N10 / N11 文档 recipe）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[2026-12-20 下游反馈汇总](../../plan/drafts/2026-12-20-downstream-feedback-consolidated.md) U18 / U19、N10 / N11
- **边界**：仅文档 recipe；不新增 `Dialog.busy` prop、`Toast dedupeKey/update` API 或任何源码/依赖/发布配置；不改下游仓库；D3 仅文档、API 留待多仓确认

## 1. 交付面

| 文档 | 补充内容 |
| :--- | :--- |
| `docs/components/dialog.md` / `docs/i18n/en-US/components/dialog.md` | 新增「提交中防止误关闭（recipe）」：说明组件无内建 `busy`/`submitting` prop，使用自己的 `submitting` 同时绑定 `:closable="!submitting"` / `:close-on-overlay="!submitting"` / `:close-on-esc="!submitting"`，提交按钮 `loading`/`disabled` 防重复提交；给出完整 `<script setup>` + 模板示例，并注明仅需禁用遮罩/Esc 时可只绑定后两项 |
| `docs/components/toast.md` / `docs/i18n/en-US/components/toast.md` | 新增「重复提示去重（recipe）」：调用侧 Map 300ms 同文案去重返回提示 `id`、复用 `dismiss(id)` / `clear()`；说明更新同一条提示可保存 `id` 后 dismiss 再 show（无内建 `update`） |
| 同上（移动端适配节） | 新增「窄屏调整停靠位置（recipe）」：在 `CaomeiToastProvider` 上传入应用类（类落到提示视口），以断点覆盖 `--caomei-toast-offset` / `--caomei-toast-width`，将 `bottom-right` 改为左上并复用 `--caomei-safe-area-top`；说明不改变 `position` 档位语义、也可选 `top-*` 或嵌套 Provider |

## 2. 依据核实

| 事实 | 依据 |
| :--- | :--- |
| `Dialog` 具备 `closable` / `closeOnOverlay` / `closeOnEsc`，无 `busy` prop | `src/components/dialog/types.ts`、`docs/components/dialog.md`「行为选项」；N10 `busy` API 留在 Backlog §1.1 |
| `Toast` 只有 `show/info/success/warning/danger/dismiss/clear`，无 `dedupeKey/update`；Provider 类名透传到 `.caomei-toast-viewport` | `src/composables/use-toast.ts`、`src/components/toast/toast.vue`（`viewportAttrs` 落到 `ToastViewport`） |
| `--caomei-toast-offset` / `--caomei-toast-width` / `--caomei-safe-area-*` 为既有覆盖钩子 | `src/components/toast/toast.vue` 样式定制表；`docs/components/toast.md` §样式定制 |
| 下游真实 workaround 证据 | `local-super-agent` 2026-12-20 控制台请求错误提示：`app/utils/error-toast.ts` 300ms 去重、`app/composables/use-console-error-toast.ts`、`app/assets/css/main.css:95-112` ≤900px 左上定位；Dialog 由 `submitting` + 按钮 disabled/loading 约束（其工作区当前有其它任务未提交改动，仅作只读参考） |

## 3. 验证

- `lint-md` 6 个变更文件（4 个中英组件页 + 本治理记录 + 治理索引）：exit 0
- `pnpm docs:check`：exit 0（链接 / 锚点 / i18n parity / 示例引用等）
- `pnpm docs:build`：exit 0（见本轮构建日志；确认这两组 recipe 页面可正常渲染）
- 未新增运行时代码/API/依赖，E2E/单测无需变更；示例中的 API 名称与现有组件 props/composables 一致。

## 4. 未覆盖与边界

- 未新增可交互 docs demo（仅为 recipe 代码块）；未修改 `local-super-agent` 等下游仓库。
- `Dialog.busy` prop、`Toast dedupeKey/update` API 仍留 Backlog §1.1，待多仓确认后另行评估（D3）。
- 不执行发布/推送（D5）。

## 5. Review Gate

- 独立 reviewer（当前会话内 `subagent`，`quick`）：R1 **Pass**（0 blocker；3 warning：头层级、`--caomei-toast-z-index` 内联优先级、宽度变量措辞；3 suggest：横向安全区/堆叠顺序、`save()` 占位说明、验证面计数），已按建议修正并复跑门禁；Round 2 复核记录见工件 `artifacts/review-gate/2026-12-21-phase67-m2-4-docs-review.md`。

## 6. 提交与载体

- 提交：`b8b2dcbd docs(components): 补充 Dialog 提交态与 Toast 去重及移动定位 recipe`
- 同步 `docs/plan/todo.md`、`docs/design/governance/index.md`、`.session`（gitignored）
