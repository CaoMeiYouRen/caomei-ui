# Phase 57 M4-1：UI 审计复验（2026-12-06）

## 1. 结论

- 以 `HEAD = 36b7c802` 对（审计后 HEAD 前进至 `b8e6b824`，仅测试 / 文档改动） [2026-12-05 UI 设计审计](./2026-12-05-ui-design-audit.md) 的 5 项 releaseBlocking / 必修 findings 做复验：**全部 verified**，结论 **Pass**。
- `audit-state.json`：`lastUiAudit` / `lastReleaseUiAudit` 更新为 `standard` / `pass`；`UI-B01` / `UI-B02` / `UI-W01` / `UI-W02` / `UI-W03` 由 `fixed` 转 `verified`。
- 复验方式：按 finding 的修复点做**真实浏览器 E2E 实跑**（`HEAD = 36b7c802`，2026-12-06 23:37 Asia/Shanghai），不重跑完整 40 组件矩阵；完整矩阵沿用 2026-12-05 deep 审计基线，本轮只验「修复是否生效且未回归」。

## 2. 逐项复验

| ID | 修复点 | 复验证据（本轮实跑） | 结论 |
| :--- | :--- | :--- | :--- |
| UI-B01 | DataTable 分组展开 / 行展开按钮命中区 | `hit-target.e2e.ts` P2：「分组与行展开按钮的命中区 ≥24×24，且不压到选择框」通过（3 视口 45 例批次内） | verified |
| UI-B02 | Password 显隐按钮命中区 + 方案 A 间距 | `password-hit-target.e2e.ts`：「clear 与 toggle 中心距 ≥24，且非 Password Input 的 gap 不变」通过（三档 + 垂直居中） | verified |
| UI-W01 | Button 内容层 1px 纵向裁字 | `button-line-height.e2e.ts` 通过（内容层 line-height ≥ 1.25，12/14/16px 定向断言）；批次 45 passed | verified |
| UI-W02 | Password 示例缺可访问名 | `states.vue:13/19/25/30` 四例均有 `label`；`password.test.ts:95-97` 覆盖 label → `aria-label` 映射（示例使用同一实现） | verified |
| UI-W03 | Stepper 窄屏标题塌成竖排 | `stepper-narrow.e2e.ts`：「300px 内容宽下标题与描述保持 ≥3em，不塌成单字列」通过 | verified |

## 3. 覆盖矩阵

| 面 | 视口 | 主题 | 证据 |
| :--- | :--- | :--- | :--- |
| DataTable 命中区（UI-B01） | 390 / 768 / 1280（`hit-target.e2e.ts` 三 project） | light / dark（E2E 不改主题，命中区与主题无关） | 本轮 45 例通过 |
| Password 命中区（UI-B02） | 同上 | 同上 | 本轮 45 例通过 |
| Button 行高（UI-W01） | 同上 | 同上 | 本轮 45 例通过 |
| Password 示例 a11y（UI-W02） | N/A（无浏览器 a11y 核验） | N/A | 四例 `label` 存在 + `password.test.ts:95-97` 的 label → `aria-label` 映射 |
| Stepper 窄屏（UI-W03） | 300px 内容宽 | light（E2E 固定亮色，尺寸与主题无关） | 本轮 45 例通过 |

> 本轮 E2E：`npx playwright test test/e2e/hit-target.e2e.ts test/e2e/password-hit-target.e2e.ts test/e2e/button-line-height.e2e.ts test/e2e/stepper-narrow.e2e.ts` → **45 passed (1.9m)**，exit 0。

### 发版 diff 覆盖声明（lastReleaseUiAudit 语义）

Phase 57 的 UI 侧改动按「默认渲染是否变化」分类，各自载体如下：

- **新增 / 变更视觉形态（需浏览器核验）**：M1-2 表级 slots → `artifacts/ui-validation/2026-12-06-phase57-m1-2.md`（375/768/1280 亮 + 375 暗）；M2-4 label 聚焦 → `artifacts/ui-validation/2026-12-06-phase57-m2-4.md`（cursor / 点击聚焦）；M2-1 `xlarge` → 本轮浏览器实测 **64×64 / 字号 20px**（1280 与 390 两档，无页面溢出；截图 `/tmp/opencode/ui-m2-1-avatar-xlarge.png` 与 `-390.png`）；M3-4 → `virtual-list-{light,dark}.png` + 全量视觉 61 例。
- **默认渲染不变的 API 透传（prop-level）**：M1-1 `manualSorting`、M2-2 图片 attrs、M2-3 `required` / `aria-required` slot props —— 未提供新 prop 时 DOM / 样式不变，由单测锁定；不单独主张浏览器审计。
- **仅在显式传参时改变渲染的 API**：M1-3 `selectionColumnWidth`、M1-4 `column.minWidth` —— 单测断言内联 style（数字归一 px、冻结偏移、截断上限），未新增浏览器核验；下游启用时按组件页说明自行验证。

`lastReleaseUiAudit` 仅代表「本轮复验的 5 项 findings 已生效且无回归」+「上述浏览器核验项已实测」，不重复承担 2026-12-05 full matrix。

## 4. 门禁

```bash
pnpm check:audit-gate
pnpm check:security-alerts
```

- `check:audit-gate`：见本批提交前实际运行结果（findings 无未 verified 的发布阻断项；发版前 UI 审计为 `pass` 且未逾期）。
- `check:security-alerts`：critical 0 / high 0（M3-1 / M3-2 后仅余 medium / low 待刷新项，不阻断）。

## 5. 边界

- 本轮为**复验**，未重新生成 3 视口 × 2 主题的 full matrix 截图；2026-12-05 deep 审计报告仍是全量矩阵的事实源，本轮只补 5 项 findings 的实测与覆盖矩阵。
- `UI-W03` 的修复细节在 Phase 55 落地，本轮只核对窄屏 E2E 与组件现状；若后续 Stepper 布局再改，需重跑 `stepper-narrow.e2e.ts`。
- UI-W02 依据为代码核验 + 组件单测，未做浏览器 a11y 核验。
- 未做浏览器核验的 prop-level 项（M1-1 / M1-3 / M1-4 / M2-2 / M2-3）以单测与内联 style 断言为边界；视觉回归只证明既有基线未漂移，不当作 UI 审计证据（`docs/standards/audit.md` §30）。
- `lastDeepAudit` 保持 `2026-12-05`（本轮为 `standard` 复验）。
