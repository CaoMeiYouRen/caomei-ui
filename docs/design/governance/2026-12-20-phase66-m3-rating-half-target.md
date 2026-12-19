# Phase 66 M3-3：Rating 半星指针目标合规（单星单目标 + 指针 x 取半星）

- **时间**：2026-12-20
- **条目**：Phase 66 M3-3（`Rating` 半星指针目标合规）
- **输入**：[Phase 66 登记批次](./2026-12-20-phase66-registration.md) §2；[2026-12-15 Rating 目标尺寸记录](./2026-12-15-rating-target-size.md) §3.2（半星延后边界）；[Phase 66 M3 盘点](./2026-12-20-phase66-m3-library-gap-inventory.md) G1
- **性质**：可访问性修复 + 交互改造（破坏性边界：半星星间距默认值变化，见 §4）

## 1. 问题

`step=0.5` 时沿用 Reka 每星两个 step 指示器（每个 `role="radio"`，`md` 约 8px 宽），不满足 WCAG 2.5.8 的 24×24，且相邻半星目标不可用不可见命中区安全扩展（会重叠）。2026-12-15 记录把该问题登记 Backlog 延后。

## 2. 实现

- **指针目标**：半星模式下给每个 `RatingItem` 挂 `.caomei-hit-target`（不可见 `::after` 扩到 `--caomei-hit-target-min` 24×24），整星模式仍在步进指示器上挂 `.caomei-hit-target`（既有行为不变）。
- **指针 x 取半星**：`RatingItem` 捕获 `click` / `mousemove`：
  - 物理点击（`event.detail > 0`）按星级 box 内水平比例 `< 0.5` 取 `item - 0.5`，否则 `item`，阻止事件继续交给 primitive 的 step 选择；
  - 移动 / 悬停同样按 x 更新预览分值（`hovered`）；
  - 键盘触发的 `click`（`detail === 0`）直接放行，由 Reka `RadioGroupItem` 的 step 级 `role="radio"` 处理。
- **读屏 / 键盘语义保留**：`step=0.5` 仍渲染每星两个 `role="radio"`（共 10 个，名称如 `3.5` / `4`），方向键 / Space 仍按 0.5 步进；根 `radiogroup` 名称不变。
- **间距**：整星与半星共用命中区反推公式 `max(--caomei-space-1, 24px - icon-size + 1px)`（`sm` 14+11 / `md` 16+9 / `lg` 24+4；触摸密度 `sm` 16+9 / `md` 18+7 / `lg` 27+4），保证相邻目标中心距 ≥25px。
- **着色**：`.caomei-rating__step[data-painted]` 强制 `opacity: 1`，使悬停预览的半星在 Reka 透明状态下仍可见；仅最右一格着色规则不变。

## 3. 文件面

- `src/components/rating/rating.vue`（类名 `--half`、item 命中区、指针处理、间距与着色）
- `src/components/rating/rating.test.ts`（半星 item 命中区与 step 语义断言）
- `test/e2e/rating.e2e.ts`（整星 + 半星三档 × 触摸密度命中区几何、交互断言）
- `test/e2e/fixtures/app.vue`（`#rating-sizes` 追加 `.rating-sizes-half` 半星受检组）
- `docs/components/rating.md`、`docs/i18n/en-US/components/rating.md`（步进 / 命中区 / 样式定制 / 移动端边界）

## 4. 视觉与行为变化

- 半星间距默认从 `--caomei-space-1` 变为与整星相同的自动补足：`md` 4px → 9px（5 星宽 96 → 116px）、`sm` 4px → 11px、`lg` 4px 不变；触摸密度同步放大。
- 视觉基线 `rating-light` / `rating-dark` 对应夹具 `#ds-rating` 为整星（`model-value=3`），未出现像素差异（`playwright.visual.config.ts --grep rating` 2 passed，未重采基线）。
- 下游如需恢复原半星间距可覆盖 `--caomei-rating-gap`（与整星同一钩子）。

## 5. 验证

| 项 | 命令 / 方式 | 结果 |
| :--- | :--- | :--- |
| 定向单测 | `npx vitest run src/components/rating` | **17 passed**（含半星只读 / 禁用与 detail 判别） |
| 定向 E2E（desktop） | `npx playwright test test/e2e/rating.e2e.ts --project=desktop` | **4 passed**（含整星 + 半星 6 档命中区几何与半星左 / 右点击） |
| 定向 E2E（多项目） | `npx playwright test test/e2e/rating.e2e.ts` | **8 passed** |
| 视觉基线 | `npx playwright test --config playwright.visual.config.ts --grep rating` | **2 passed**（light / dark，0 差异） |
| 文档与治理 | `pnpm governance:check` / `pnpm docs:check` / `lint-md` | 通过 |
| 静态门禁 | `eslint` / `stylelint` / `vue-tsc --noEmit` | 通过 |

## 6. UI 验证（真实浏览器）

- `ui-audit-depth`: `quick`（单组件交互与命中区改动）。
- 被测：VitePress dev 的 `docs/components/rating.md` 与 `docs/i18n/en-US/components/rating.md`；视口 1440×900 / 390×844 × light / dark × zh / en 共 **8 组合**。
- 实测：半星实例 `gap: 9px`、`caomei-rating__item.caomei-hit-target` 5 个、`role="radio"` 10 个、页面无横向溢出、console error / pageerror 0；桌面点击第 4 颗星左 25% → `aria-checked=3.5`，右 75% → `4`（zh / en 一致）。
- 截图证据：`/tmp/opencode/rating-audit/rating-{zh,en}-{light,dark}-{desktop,mobile}.png`（临时，不提交）。
- 交互：悬停左半预览 3.5；左半点击 3.5、右半点击 4；聚焦当前 radio 后 `ArrowRight` 前进到 4.5（键盘 step 级语义保留）。
- 未覆盖边界：768 / 320 / 360 / 414 等其余视口、真机、文档站静态构建产物。

## 7. Review Gate

- 独立 reviewer R1 **Reject**（5 blocker / 4 warning / 3 suggest，含进度表预写 RG Pass、盘点计数 / 矩阵来源 / 覆盖声明、M3 入选实现数量与半星直接断言）；修正后 R2 复审见报告 `artifacts/review-gate/2026-12-20-phase66-m3-review.md`。
