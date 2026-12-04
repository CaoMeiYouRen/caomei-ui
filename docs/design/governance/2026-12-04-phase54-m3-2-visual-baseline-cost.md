# Phase 54 M3-2：视觉基线重冻结成本

> 时间：2026-12-04
> 性质：**只评估不执行**。依赖 [M3-1 边框 3:1 方案](./2026-12-04-phase54-m3-1-border-contrast.md) 的结论：已识别 8 处必需面低于 3:1，推荐逐点改用 `control-border`（方案 C），不改全局 `color-border`。
> 上游：[Phase 54 登记批次](./2026-12-04-phase54-registration.md) §2 M3-2；[测试规范 §5](../../standards/testing.md) 视觉回归段。

## 1. 受影响视觉面

现有视觉基线 **54 张**（`test/visual/__screenshots__/components.visual.ts/`）：

| 段 | 张数 | 构成 |
| :--- | ---: | :--- |
| 代表组件 × 亮暗 | 32 | 16 个受检面 × 2 主题 |
| 形态轴 × 亮暗 | 14 | 7 条形态轴 × 2 主题 |
| 宽屏档 × 亮暗 | 8 | 2 个受检面 × 2 档视口 × 2 主题 |

按推荐方案 C（逐点替换 8 处必需面）：

| 方案 | 实际变化的基线 | 张数 |
| :--- | :--- | ---: |
| **C 逐点替换 8 处必需面** | 8 处中 `rating`（`ds-rating`）与 `back-top`（`ds-back-top-button`）在受检面内，各亮暗两张；其余 6 处未被基线覆盖 | **4** |
| B 新增 strong token（alias `control-border`）并替换 §3.1 的 8 处必需面 | 视觉结果与 C 等价，`rating` / `back-top` 亮暗 4 张 | **4** |
| A 全局替换 `color-border` | 16 张受检面全变 + 追加 `button` / `tag` / `paginator` / `dialog` / 宽屏 `DataTable` 等，至少 28 张 | **28–54**（取决于范围） |

**结论**：推荐方案 C 需重冻结 **4 张**（rating / back-top 亮暗）；其余 6 处用定向计算样式断言补足。B 为 strong token alias，视觉结果与 C 相同、同样 4 张；A 为全局替换，需按「每批 ≤8 张」拆 4–7 批（28–54 张）。

## 2. 重冻结步骤（仅在基线实际变化时执行）

1. **锁定环境**：与 CI 相同的 Playwright 版本（1.65.1）与 Chromium revision（1255）、`ubuntu-24.04` runner、DPR 1、`zh-CN`、`Asia/Shanghai`、`reducedMotion: reduce`；字体用仓库内 `CaomeiTestLatin` / `CaomeiTestCJK` 子集。
2. **先跑差异**：`pnpm test:visual`，逐张确认差异**只来自目标边框**（不是字体、间距、亚像素漂移）。
3. **检查夹具顺序**：若新增 / 移动 section，按测试规范追加到 `<main>` 末尾，避免整体偏移造成非目标基线变化。
4. **重生成**：`pnpm test:visual:update`。
5. **复跑稳定**：连续跑两次 `pnpm test:visual`，两次均 0 差异。
6. **判别力自证**：`VISUAL_NEGATIVE_CONTROL=1 pnpm test:visual` 应使受检面全部报差异；随后**先移除对照规则**再重生成，避免把对照态固化成基线。
7. **提交**：只提交实际变化的 PNG 与对应装置 / 文档改动；在提案中列出「变化文件清单 + 每张差异归因」。

## 3. CI 与环境要求

- 视觉基线在 Test 工作流的 `Visual` job 与周级回归承载，且是 dependabot 自动合并条件；重冻结必须在该 job 通过。
- **不在 `pnpm verify` 常驻链**；本地验证不能替代 CI 环境结论。
- 环境迁移触发：`Runner Image` 出现 `ubuntu-26.04`（现行 `ubuntu-24.04`）时，须按既有治理口径重冻结；Playwright 升级（含 minor）同样须同批重冻结。
- 字体子集外的字符会使字体守卫失败；新增受检面若引入新字符，先按 `test/e2e/fixtures/fonts/README.md` 重新生成子集。

## 4. 成本

| 情形 | 差异归因 | 重冻结 + 复跑 | CI 等待 | 文档 | 合计 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| C / B（4 张） | 0.2–0.3 | 0.2 | 0.2 | 0.2 | **0.8–0.9 人日** |
| A（28–54 张，拆 4–7 批） | 0.5–1 | 0.5 | 0.5 | 0.25 | **1.75–2.25 人日** |

## 5. 风险

| 风险 | 影响 | 处置 |
| :--- | :--- | :--- |
| 6 处必需面未被视觉基线覆盖（picker / carousel / pinch-zoom / drag-sort / transfer / splitter） | 颜色变化无像素级回归 | 用定向计算样式断言（亮 / 暗）逐处补足；如需像素证据，单独立项新增受检面 |
| 把非目标差异一起冻结 | 掩盖真实回归 | 逐张归因；差异像素数本地与 CI 逐项一致才接受 |
| 负向对照未移除就 update | 对照态被固化，后续「全绿」失真 | 严格按「移除 → 生成 → 复跑 → 注入 → 移除」次序 |
| Runner 镜像 / Playwright 版本漂移 | 基线整体红 | 先对齐环境再重冻结；版本升级与重冻结同批 |
| 走全局替换方案 | 基线从 4 扩到 28–54 张 | 坚持按声明点分类，不做全局替换；若必须全局，按 ≤8 张拆批 |

## 6. 结论

- 推荐方案 C 的基线成本为 **4 张 / 0.8–0.9 人日**（含定向断言）；其余 6 处用计算样式覆盖。B 同 C；A 为 28–54 张 / 1.75–2.25 人日。真正成本在 **M3-1 的 8 处代码改动与核验**。
- 重冻结通用纪律（CI 同环境、负向对照次序、夹具顺序、字体子集）以 [测试规范 §5](../../standards/testing.md) 为单一事实源，本文只保留本任务特有步骤；若用户改选 B / A，按该规范执行并与代码改动分两条提交。
- 未获发布 / 视觉变更授权前不执行重冻结。

## 7. 复算

```bash
ls test/visual/__screenshots__/components.visual.ts | wc -l
rg -n "SAMPLE_SECTIONS|FORM_AXIS_CASES|WIDE_VIEWPORT_CASES|MIN_.*SNAPSHOTS" test/visual/components.visual.ts
rg -n "Visual|test:visual" .github/workflows/test.yml
rg -n "重冻结|ubuntu-26.04|负向对照" docs/standards/testing.md
```
