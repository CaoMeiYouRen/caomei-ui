# Phase 54 M2-2：文档示例与导航审计

> 时间：2026-12-04
> 性质：**只读抽检 + 低风险修复评估**。抽检中英各 10 页（共 20 页）的断链、过期 prop、演示与 API 一致性、移动说明缺口。
> 上游：[Phase 54 登记批次](./2026-12-04-phase54-registration.md) §2 M2-2。

## 1. 抽检面

| # | 组件 | 中文页 | 英文页 |
| :-: | :--- | :--- | :--- |
| 1 | `col` | `docs/components/col.md` | `docs/i18n/en-US/components/col.md` |
| 2 | `row` | `docs/components/row.md` | `docs/i18n/en-US/components/row.md` |
| 3 | `button` | `docs/components/button.md` | `docs/i18n/en-US/components/button.md` |
| 4 | `input` | `docs/components/input.md` | `docs/i18n/en-US/components/input.md` |
| 5 | `select` | `docs/components/select.md` | `docs/i18n/en-US/components/select.md` |
| 6 | `dialog` | `docs/components/dialog.md` | `docs/i18n/en-US/components/dialog.md` |
| 7 | `data-table` | `docs/components/data-table.md` | `docs/i18n/en-US/components/data-table.md` |
| 8 | `date-picker` | `docs/components/date-picker.md` | `docs/i18n/en-US/components/date-picker.md` |
| 9 | `tabs` | `docs/components/tabs.md` | `docs/i18n/en-US/components/tabs.md` |
| 10 | `form` | `docs/components/form.md` | `docs/i18n/en-US/components/form.md` |

> 另抽取 `swipe-action` 两页作为移动专属组件的补充核对（不计入 20 页主样本，见 §4 观察项）。

## 2. 逐项读数

| 组件 | 中 H2 | 英 H2 | 中 Demo | 英 Demo | 移动节（中/英） | 结论 |
| :--- | ---: | ---: | ---: | ---: | :---: | :--- |
| `col` | 5 | 5 | 3 | 3 | ✓ / ✓ | 通过 |
| `row` | 6 | 6 | 2 | 2 | ✓ / ✓ | 通过 |
| `button` | 14 | 14 | 10 | 10 | ✓ / ✓ | 通过 |
| `input` | 9 | 9 | 5 | 5 | ✓ / ✓ | 通过 |
| `select` | 11 | 11 | 7 | 7 | ✓ / ✓ | 通过 |
| `dialog` | 9 | 9 | 5 | 5 | ✓ / ✓ | 通过 |
| `data-table` | 23 | 23 | 18 | 18 | ✓ / ✓ | 通过 |
| `date-picker` | 12 | 12 | 7 | 7 | ✓ / ✓ | 通过 |
| `tabs` | 9 | 9 | 3 | 3 | ✓ / ✓ | 通过 |
| `form` | 12 | 12 | 3 | 3 | ✓ / ✓ | 通过 |

- 中英 H2 数量、Demo 数量逐页一致；10 对页面 H2 标题逐项对照一致，Demo 文件名集合一致。
- 所有 `<demo vue>` 引用均通过 `check-example-refs`（629 处引用 / 608 个示例文件存在）。
- 所有示例 SFC 均在 `typecheck:docs` 的 `./examples/**/*.vue` 受检面内，过期的 prop / 事件会在类型检查阶段失败。

## 3. 过期 prop 与演示 / API 一致性

用 `component-meta.json` 的 props 清单与 10 个组件页的全部 Demo 进行属性对账（kebab → camel 归一，排除 `class` / `style` / 事件 / 原生属性）：

- **0 处未知 prop**；`iconOnly` / `iconPosition` / `badgeTone` / `rowKey` / `optionLabel` / `dateFormat` / `showSeconds` 等均能命中当前 API。
- 演示与 API 的单一事实源是 `ComponentApi`（`component-meta.json`），示例类型检查 + 构建时 demo 渲染双通道通过。

**结论**：无需修复的过期 prop 或演示 / API 不一致。

## 4. 移动说明缺口

- 主样本 10 个组件的中英页均有「移动端适配 / Mobile」节，且窄屏配方与矩阵引用一致。
- `swipe-action` 中英页无独立 Mobile 节；其「交互与无障碍 / Interaction and accessibility」已覆盖触摸目标 ≥44×44、横向方向锁定、桌面点击抑制与键盘兜底，**不构成缺口**，不新增重复章节。
- `input` 等字段组件由 [移动端指南](../../guide/mobile.md) 的字段配方统一覆盖，页面级 Mobile 节存在。

## 5. 导航与链接

- `pnpm docs:check:links` → 本地链接全部有效。
- `pnpm docs:check:structure` → 页锚点与侧栏一致；`check:components-overview` / `check-i18n-parity` / `docs:check:example-refs` / `docs:check:mobile-matrix` 均通过。
- 侧栏分组与 `docs/components/index.md` 未发现缺失或重复入口。

## 6. 结论

- **低风险修复：0 文件**；未发现断链、过期 prop、演示 / API 不一致或移动说明缺口。
- 无新增 Backlog 条目；`swipe-action` 的移动说明由交互节承担，属已覆盖而非缺口。
- 抽检面 20 页覆盖响应式、基础、表单、浮层、数据展示与移动组件，结论为「无需修改」。

## 7. 复算

```bash
pnpm typecheck:docs
node scripts/docs/check-links.mjs
pnpm docs:check:example-refs
pnpm docs:check:structure
pnpm docs:check:i18n-parity
pnpm docs:check:mobile-matrix
pnpm lint:md:check
```
