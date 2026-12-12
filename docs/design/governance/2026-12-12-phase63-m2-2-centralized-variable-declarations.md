# Phase 63 M2-2：已披露变量集中声明整理

- **时间**：2026-12-12
- **条目**：Phase 63 M2-2（已披露变量集中声明整理）
- **性质**：默认值集中声明 + 契约测试 + 文档；不改默认取值
- **输入**：[Phase 61 M1-1 §5.1](./2026-12-10-phase61-m1-1-downstream-visual-feedback.md)（12 个变量 / 44 行下游覆盖）

## 1. 集中声明结果

| 变量 | 处理 | 默认值 |
| :--- | :--- | :--- |
| `--caomei-card-border` | 集中声明 | `var(--caomei-color-border)` |
| `--caomei-card-radius` | 集中声明 | `var(--caomei-radius-lg)` |
| `--caomei-card-shadow` | 集中声明 | `var(--caomei-shadow-sm)` |
| `--caomei-card-bg` | **例外（变体相关）** | outlined / elevated → `bg`；filled → `bg-elevated` |
| `--caomei-data-table-border` | 集中声明 | `var(--caomei-color-border)` |
| `--caomei-data-table-head-bg` | 集中声明 | `var(--caomei-color-bg-elevated)` |
| `--caomei-data-table-pagination-justify` | 集中声明 | `flex-end` |
| `--caomei-multi-select-max-width` | 集中声明 + 密度块同层重算 | `var(--caomei-select-max-width)` |
| `--caomei-avatar-bg` | 集中声明 | `var(--caomei-color-bg-elevated)` |
| `--caomei-avatar-color` | 集中声明 | `var(--caomei-color-text-muted)` |
| `--caomei-button-wrap-line-height` | 集中声明 | `1.25` |
| `--caomei-date-picker-max-width` | **例外（尺寸档位）** | 组件内按档位 12 / 15 / 18 / 13 / 18rem |

- **10 个集中声明**位于 `src/styles/theme.css` 的 `:root, [data-preset='minimal']` 基线规则；组件内 `var(…, 回退)` 保留，二者取值一致。
- **2 个登记例外**：单一根值会改变默认渲染，故不声明（原因在下节取证）。
- **密度同层重算**：`[data-density='touch']` 同时声明 `--caomei-select-max-width: none` 与 `--caomei-multi-select-max-width: var(--caomei-select-max-width)`，保证子树上切换触摸密度仍会放开 MultiSelect 上限（根声明不会跟随子树重设）。

## 2. 例外取证

### 2.1 `--caomei-card-bg`（变体相关）

- `card.vue` 三处回退：outlined / elevated → `var(--caomei-color-bg)`，filled → `var(--caomei-color-bg-elevated)`。
- **实测**：按「单一根默认值」补 `--caomei-card-bg: var(--caomei-color-bg)` 后，`pnpm capture:styles` 报 **1 处差异**：`card.filled | background-color | rgb(247, 247, 247) → rgb(255, 255, 255)`（filled 变体被改白）。
- 结论：撤回该声明，改为登记例外；`test/contracts/disclosed-variable-declarations.test.ts` 同时锁定「根上不得声明」与「组件内两种回退」。
- 该次负向实测同时证明集中声明装置有判别力（不是只写不验）。

### 2.2 `--caomei-date-picker-max-width`（尺寸档位）

- 组件在 `.caomei-date-picker` 及各档位类上声明 `--caomei-date-picker-default-width`（12 / 15 / 18 / 13 / 18rem），再以 `max-width: var(--caomei-date-picker-max-width, var(--caomei-date-picker-default-width))` 消费。
- 根上声明单一值会把全部档位压成同一宽度（默认渲染改变），且 `var(--caomei-date-picker-default-width)` 在根上不可解析。
- 结论：不集中声明；覆盖方式仍为在组件或祖先设置该变量。契约测试锁定「根 / 密度块均不得声明」与组件内 5 个档位声明。

## 3. 默认值不变

- `pnpm capture:styles`：**0 差异（412 项）**，覆盖 Card 三变体、DataTable 表头 / 行 / 分页、MultiSelect 尺寸档、Avatar、Button 文本行等。
- 集中声明本身不新增视觉效果；唯一曾出现的差异由 `--caomei-card-bg` 引起，已按例外处置。

## 4. 文档与契约

- `docs/design/theming.md` §4.2：集中声明表、派生值「声明处求值」边界、两个例外。
- `test/contracts/disclosed-variable-declarations.test.ts`：10 个声明值、密度重算、两个例外、12 个变量集合。

## 5. 边界

- 不改变任何组件样式与默认取值；不新增运行时依赖。
- 不处理主题挂在子树时的派生 token 重设（沿用文件头既有约束，文档已写明）。
- 下游 44 行覆盖本身不修改；组件页「样式定制」表保持既有披露口径。
