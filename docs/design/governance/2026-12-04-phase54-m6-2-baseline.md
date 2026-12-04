# Phase 54 M6-2：视觉基线复核与中文文档

> 时间：2026-12-04
> 性质：**基线复核 + 中文文档收口**。M6-1 已将 8 处必需面改用 `control-border`；本记录核对视觉基线是否变化，并同步 4 个中文组件页的默认值。
> 上游：[Phase 54 归档批次 §1](./2026-12-05-phase54-archive.md)（`b52fe1b4`）；[M3-2 基线成本](./2026-12-04-phase54-m3-2-visual-baseline-cost.md)。

## 1. 基线复核

| 项 | 结果 |
| :--- | :--- |
| 命令 | `pnpm test:visual` / `pnpm test:visual:update` 均全量通过（54 张基线截图 / 59 个用例） |
| 基线文件变化 | **0 张 PNG**（`git status --porcelain test/visual/__screenshots__` 为空） |
| 预期受影响面 | `rating`（`ds-rating`）与 `back-top`（`ds-back-top-button`）各亮暗 2 张，共 4 张 |
| 实际结论 | 4 张均未越过双轴容差（`threshold: 0.1` + `maxDiffPixels: 100`），未触发重冻结 |

**归因**：两处变化的可见面积都很小（评分空星为细线条、返回顶部为 1px 边框），未越过 `threshold 0.1` + `maxDiffPixels 100` 的双轴容差；记录**不声称**具体差异像素数（未实测）。视觉基线对此类细线换色**不敏感**，不能作为该改动的唯一回归证据。

**补足证据**：M6-1 的 Chromium 计算样式探针（当次临时产物 `/tmp/opencode/border-probe.json`，不入库）实测 picker / rating / carousel / back-top / pinch-zoom / drag-sort / splitter 亮色 3.41:1、暗色 3.49:1；transfer 由契约测试覆盖同一 token。可复算的入库证据是 `test/contracts/border-contrast.test.ts` 对 8 处声明的断言。

**处置**：本阶段不重冻结、不调低容差；本记录修订 M3-2 的「4 张需重冻结」预估为「0 张触发」。若后续需要像素级守卫，另立「细线控件专用高对比采样面」候选，不改现有 54 张基线。

## 2. 中文文档

同步 4 个中文组件页的变量默认值：

| 文件 | 变量 | 新默认值 |
| :--- | :--- | :--- |
| `docs/components/picker.md` | `--caomei-picker-border` | `--caomei-color-control-border` |
| `docs/components/back-top.md` | `--caomei-back-top-border` | `--caomei-color-control-border` |
| `docs/components/rating.md` | `--caomei-rating-empty-color` | `--caomei-color-control-border` |
| `docs/components/splitter.md` | `--caomei-splitter-handle-bg` | `--caomei-color-control-border` |

英文 4 页与主题说明由 M6-3 提交（同期改动），保持中英同步。

## 3. 验证

- `pnpm test:visual` → 59 passed（5.0m）
- `pnpm test:visual:update` → 59 passed（5.0m），0 张 PNG 变化
- `pnpm exec lint-md`（4 页 + 本记录）→ 通过

## 4. 结论

- 视觉基线**无需重冻结**；4 张预期面因差异低于容差未变化，已在记录中显式登记，不写成「已重冻结」。
- 中文文档默认值与实现一致；M6-3 补齐英文与主题说明。
- 该改动的回归主证据是契约测试 + 计算样式，不是像素基线。

## 5. 复算

```bash
pnpm test:visual
git status --porcelain test/visual/__screenshots__
rg -n "color-control-border" docs/components/{picker,back-top,rating,splitter}.md
```
