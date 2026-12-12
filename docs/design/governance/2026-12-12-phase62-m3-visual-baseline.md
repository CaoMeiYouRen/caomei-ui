# Phase 62 M3：视觉基线复核（2026-12-12）

## 1. 结论

- M3-1 / M3-2 / M3-3 的 Button / Select / Input 表面钩子默认值均回退到既有样式，**默认视觉未变**，不需要重冻结视觉基线。
- `capture:styles` **408 项 0 差异**；`test:visual` **61 passed**；Button 状态对比度 E2E **7 passed**；Select / Input 定向 E2E 分别 **20 / 3 passed**。

## 2. 证据

| 装置 | 结果 | 覆盖面 |
| :--- | :--- | :--- |
| `pnpm capture:styles` | **408 项 0 差异** | 声明式计算样式冻结基线（含 Button / Select / Input） |
| `pnpm test:visual` | **61 passed** | 代表组件亮暗基线（含 Button / Select / Input / Dialog 打开态） |
| `pnpm exec playwright test test/e2e/button-states.e2e.ts --project=desktop` | **7 passed** | 3 变体 × 6 语气 × 3 状态 × 亮暗的对比度与状态反馈 |
| `pnpm exec playwright test test/e2e/select-open-inert.e2e.ts --project=desktop` | **20 passed** | Select 表面钩子 + 展开 / 焦点 / 隔离 |
| `pnpm exec playwright test test/e2e/field-overflow.e2e.ts -g "Input 表面覆盖钩子"` | **3 passed** | Input 表面钩子（mobile / tablet / desktop） |

- 未重冻结任何基线：默认值未变，`capture:styles` 0 差异即证明「相对基线未漂移」。
- 对比度：`button-states` 覆盖默认 / hover / active × 亮暗；新钩子默认 fallback 保持原派生方向，未降低对比度。`preset-contrast` 未单独复跑（本次未改默认颜色 / 预设），其常驻矩阵继续由周回归承担。

## 3. 未覆盖边界

- 未为 Button / Select / Input 的 hover / active 状态新增独立视觉基线；状态反馈由常驻 E2E 计算样式断言覆盖。
- 未做真机 hover / active 与触摸反馈核验。
- `capture:styles` 的采样面不包含所有交互状态（见既有未纳入面登记）。

## 4. 证据命令

```bash
pnpm capture:styles
pnpm test:visual
pnpm exec playwright test test/e2e/button-states.e2e.ts --project=desktop
pnpm exec playwright test test/e2e/select-open-inert.e2e.ts --project=desktop
pnpm exec playwright test test/e2e/field-overflow.e2e.ts -g "Input 表面覆盖钩子"
```
