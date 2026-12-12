# Phase 64 M2-6：层级回归门禁

- **时间**：2026-12-12
- **条目**：Phase 64 M2-6
- **性质**：契约测试 + E2E + 视觉基线 + 计算样式基线重冻结
- **输入**：[M2-1 层级契约](./2026-12-12-phase64-m2-1-overlay-audit.md) ~ [M2-5](./2026-12-12-phase64-m2-5-special-layers.md)

## 1. 门禁

| 装置 | 内容 |
| :--- | :--- |
| 契约测试 `test/contracts/overlay-layer-consumption.test.ts` | 3 个模态文件必须 `useModalLayer`；17 个锚定浮层文件必须 `useOverlayStyle` + `:style="overlayStyle"`；Toast / Image 必须 `useTopOverlayZ`；负向 fixture 证明漏接会失败 |
| E2E `test/e2e/overlay-layers.e2e.ts` | 4 个场景：嵌套 Dialog / Dialog 内 Select·Dropdown·Tooltip / Dialog 内 ConfirmDialog / Drawer 内 Dialog；只断言相对层级 |
| 视觉基线 `overlay-nested-dialog-{light,dark}.png` | 内层 Dialog 360×140；`MIN_FORM_AXIS` 12 → 13；负向对照 2 张均失败 |
| `capture:styles` | 模态 / 锚定浮层 z-index 采样随自动分层更新；重冻结后 0 差异 |

## 2. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run test/contracts/overlay-layer-consumption.test.ts` | **3 passed**（含负向 fixture） |
| `playwright test test/e2e/overlay-layers.e2e.ts --project=desktop` | **4 passed** |
| 既有 `overlay-collaboration.e2e.ts` + `overlay-stacking.e2e.ts` | **18 passed**（焦点 / 滚动锁 / 嵌套 / 面板层级未回归） |
| `playwright test --config playwright.visual.config.ts -g "嵌套 Dialog"` | **2 passed** |
| `VISUAL_NEGATIVE_CONTROL=1` 同过滤 | **2 failed** |
| `pnpm capture:styles`（旧基线） | **6 处差异**：`dialog.sm/md/lg` 1301/1401/1501、`drawer.md/lg` 1101/1201、`dialog.overlay` 1300；均为自动分层的预期变化 |
| `pnpm capture:styles:freeze` → `pnpm capture:styles` | **420 项** 重冻结 → **0 差异** |
| `pnpm typecheck` | 通过 |

## 3. 负向对照

- 契约测试：把某个锚定浮层文件替换为未接层级源码，返回「未接 `useOverlayStyle` / 未绑定 `:style`」。
- 视觉基线：`VISUAL_NEGATIVE_CONTROL=1` 注入 `.caomei-dialog__content { padding: 0 !important; }`，两张基线均失败。
- `capture:styles`：M2-2 前基线在自动分层后报 6 处 z-index 差异，证明采样对层级变化有判别力。

## 4. 未纳入面

- 全量 `test:e2e` / `test:visual` 未在本项单次复跑；M3-2 收口统一跑。
- 服务端初始即开且嵌套的模态仍按客户端挂载顺序分层（M2-2 已知边界）。
- 显式 `zIndex` 的浏览器 E2E 未单独加用例；单元测试覆盖 1200/1199，既有 overlay-collaboration 覆盖实例级 1003/1002。

## 5. 边界

- 视觉基线只冻结内层 Dialog；外层内容与遮罩由 E2E 层级断言覆盖。
- `capture:styles` 的 z-index 采样值随打开顺序确定；重冻结后保持稳定。
