# Phase 52 M5-1：`xl` 断点与 1536+ 宽屏规则评估

> 时间：2026-12-03
> 性质：**只评估不实现**。给出阈值、容器 / 栅格 / 表格密度规则、公共 API 影响面（兼容性 / semver）、成本与回退；不新增断点、不加空媒体查询、不改 `CaomeiCol`。
> 上游：[验收视口矩阵扩面评估](./2026-11-20-viewport-matrix-expansion-evaluation.md) §3 / §4（方案 C）；[响应式设计](../responsive.md) §2；[Backlog §1.6](../../plan/backlog.md)。

## 1. 现状读数

| 面 | 读数 | 取证 |
| :--- | :--- | :--- |
| 断点 | `sm` ≤640 / `md` ≤768 / 默认 ≥1024；**769–1023 无档** | [响应式设计 §2](../responsive.md) |
| 最宽档 | 默认（≥1024），无 `xl` | `src/components/col/col.vue` 的 `BREAKPOINTS = ['sm', 'md', 'lg']` |
| 栅格 | 24 栏 CSS Grid；`col` 以 `@media (width <= 1024 / 768 / 640px)` 覆盖 | `row.vue` / `col.vue` |
| 宽屏验收 | `wide-1536`（1536×960）与 `desktop-1920`（1920×1080）已存在，**只跑 `responsive.e2e.ts`** | `playwright.config.ts` 的 `MATRIX_VIEWPORTS` |
| 宽屏规则 | 无容器 `max-width` token、无宽屏密度档；`DataTable` 随容器拉伸 | `src/styles/theme.css` 仅有 `--caomei-input-number-max-width` / `--caomei-select-max-width` |
| 字面量白名单 | 宽度查询只允许 `640` / `768` / `1024`；同一组件不得用 `min-width` 表达同一条件 | [响应式设计 §2](../responsive.md)、[开发规范 §7](../../standards/development.md)、[设计规范 §2.3](../design-spec.md) |

**结论**：1536+ 本身不是「不支持」，而是**沿用桌面默认形态且无专属规则**；现有 `wide-1536` / `desktop-1920` 已承担「不回归」验证，缺的是「宽屏增强形态」的设计决策。

## 2. 阈值选择

| 候选 | 依据 | 代价 |
| :--- | :--- | :--- |
| **1536**（推荐若立项） | 1920×1080 @125% 的 CSS 视口；Tailwind `2xl` / MUI `xl` 同为 1536；StatCounter 2026-10 桌面第二分辨率 | 在 1024 与 1536 之间再留 1025–1535 空档（与现有 769–1023 空档同源） |
| 1280 | Tailwind `xl`；部分笔记本 | 与当前「默认 ≥1024」重叠过多，等于无新档 |
| 1920 | Ant Design / Element Plus 最宽档 | 只覆盖全高清，125% 缩放下实际 1536 不命中；对 2K / 4K 仍无规则 |
| 2560 | Vuetify `xxl` | 覆盖 4K@150%，但 Web 流量占比低，规则收益不足 |

- 若立项，**取 1536** 并命名 `xl`；`2560` 不设档（流式布局已覆盖）。
- 方向约定必须先解决：现有全部为**桌面优先 `max-width` 上限档**，而 1536+ 是**增强档**，只能用 `min-width`。二者不能共用「同一组件不得用 `min-width`」的规则，须显式登记「增强档例外」——否则新增 `xl` 会与 §2 的白名单直接冲突。

## 3. 规则集（立项时）

### 3.1 栅格

- `CaomeiCol` 新增 `xl?: number | { span?, offset?, order? }`，语义 = **≥1536px 的增强覆盖**；窄档仍优先（`sm` > `md` > `lg` > `xl` 的覆盖顺序），`xl` 不改变 ≤1535 的任何取值。
- 实现形态：`@media (width >= 1536px)` 写 `--caomei-col-xl-*` 变量，变量缺省回落到 `lg` / 基础值；不使用 JS `matchMedia`。
- 迁移：现有 `sm/md/lg` 语义不变；`xl` 未传时零行为变化 → **向后兼容**。

### 3.2 容器宽度

- 新增 `--caomei-container-max-width`（建议 1440 / 1600 两档，按 `xl` 档）供 `Row` / 页面容器消费；不改变 `Row` 默认 `width: 100%`。
- 页面级容器仍属使用方职责（[响应式设计 §1](../responsive.md)），库只提供 token，不强制套用。

### 3.3 表格密度

- `DataTable` 在 ≥1536 可提供 `density="comfortable"` 的宽屏行高 / 单元格内边距（建议行高 48 → 52），但**不自动切换**：密度是显式 prop，避免宽屏用户看到与 1440 不同的行高。
- 列取舍与卡片化仍归使用方；库不新增「宽屏列数」prop。

### 3.4 浮层 / 对话框

- `Dialog` 的 `size` 档位已按内容定宽；宽屏不需要新档。`breakpoints` 仍由使用方传入，不绑定 `xl`。

## 4. 公共 API 影响面

| 变更 | 兼容性 | semver |
| :--- | :--- | :--- |
| `CaomeiCol` 新增可选 `xl` | 未传时行为不变；类型增量 | **minor** |
| 新增 `--caomei-container-max-width` token | 纯增量，不覆盖既有 token | **minor**（样式 token 按现有发布口径随 minor） |
| 新增 `@media (width >= 1536px)` 白名单条目 | 影响三处规范正文（响应式 / 开发 / 设计）与守卫语料 | 文档同步，不单独计版本 |
| `DataTable` 新增密度档位（若做） | 新 prop 值，默认不变 | **minor** |

- 不做：默认容器宽度变化、默认字号 / 行高变化、把 `xl` 设为默认启用——均属破坏性视觉变更，须 major 或明确 opt-in。
- 成本（沿用上一轮估时并加入测试）：**10–15 文件 / 300–600 行 / 3–5 人日**；另加 E2E + 视觉基线 1–2 人日（视觉基线须在 CI 同环境生成）。
- 回退：`xl` 只在 ≥1536 生效，删除该媒体查询即回到当前行为；token 可单独保留。

## 5. 结论与触发

- **本阶段不实现**：无 1536+ 的真实布局需求，也没有「当前宽屏不可用」的证据；按「未定规则前不加空断点」维持现状。
- 触发条件（任一）：
  1. 用户裁定启动 `xl` / 宽屏布局规则；
  2. 出现 1536+ 的真实页面布局需求（如下游 2K 管理端要求分栏 / 容器宽度 / 表格密度）；
  3. `wide-1536` / `desktop-1920` 定向档连续出现宽屏回归。
- 立项前置：先登记「增强档 `min-width` 例外」并同步三处规范；未登记前不得只加 `@media (width >= 1536px)`。
- 替代方案（零 API）：使用方自行写页面容器 `max-width` + `margin-inline: auto`；库暂不提供 token。该方案能覆盖多数「宽屏内容太散」的问题，成本 0。

## 6. 回填

- [Backlog](../../plan/backlog.md) §1.6 `xl` 行补本记录链接、阈值结论（1536）、成本（3–5 人日 + 1–2 人日测试）与「增强档 `min-width` 例外」前置。
- 本阶段不改断点白名单、不新增 token、不改 `CaomeiCol`。

## 7. 复算

```bash
rg -n "MATRIX_VIEWPORTS|wide1536|desktop1920" playwright.config.ts
rg -n "BREAKPOINTS|@media \(width <=" src/components/col/col.vue
rg -n "640|768|1024|1536" docs/design/responsive.md docs/standards/development.md docs/design/design-spec.md
```
