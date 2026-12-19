# Phase 66 M4：移动端软键盘 / 面板遮挡取证与触摸命中区回归

- **时间**：2026-12-20
- **条目**：M4-1 软键盘 / 面板遮挡只读取证与模拟 E2E、M4-2 触摸密度轴与 24px 命中区回归、M4-3 移动端指南与未覆盖风险记录
- **输入**：[Phase 66 登记批次](./2026-12-20-phase66-registration.md) §2；[第五十三轮范围评估](./2026-12-19-next-stage-scope-evaluation-53.md) C3
- **边界**：D4 默认真机维持 Backlog 条件项；本批只做模拟取证与回归，不新增运行时依赖

## 1. 软键盘 / 面板遮挡取证（M4-1）

| 对象 | 现有机制 / 取证 | 模拟结果（390×800 → visual viewport 收缩 400 / 300 / 250px） |
| :--- | :--- | :--- |
| 底部 `Drawer` | 订阅 `visualViewport`，写入 `--caomei-visual-viewport-height` / `--caomei-visual-viewport-bottom-inset` | 既有用例：抽屉底缘锚定收缩后的可视区（396–401px 区间），提交按钮完整可见 |
| `Input` | 不订阅；聚焦由浏览器滚动到可见区，库不手写 `scrollIntoView` | 焦点输入保持 `document.activeElement`；夹具挂载常驻 `CaomeiDrawer`，其 `onMounted(trackVisualViewportHeight)` 安装共享 tracker，使 `--caomei-visual-viewport-height` 更新为 400px / 300px（**无已挂载 Drawer 的页面不安装该 tracker，变量不会更新**） |
| `Select` 面板 | Reka popper 按布局视口定位，不订阅 `visualViewport` | 收缩前后面板 `y` / 高度一致（按布局视口定位）；**键盘遮挡适配缺口**已登记 [Backlog §1.5](../../plan/backlog.md)（触发条件 = 真机反馈或页面级证据） |
| `DatePicker` 面板 | Reka Popover 按布局视口定位，不订阅 `visualViewport` | E2E 同时打开 `.caomei-date-picker__content` 并断言收缩前后 `y` / 高度一致（按布局视口定位）；源码检索 `visualViewport` 仅见于 Drawer 与共享 tracker |
| 真机项 | iOS `dvh` / 触摸惯性 / OTP 自动填充 / 拖拽 | **维持 Backlog 条件项**（本仓无设备，D4 默认） |

- 新增模拟 E2E：`test/e2e/keyboard-occlusion.e2e.ts` 第二条用例「模拟键盘收缩：visual viewport 变量更新，焦点输入保持激活且面板按布局视口定位」；覆盖 `Input`、`Select` 与 `DatePicker`（`.caomei-date-picker__content`），锁定当前边界行为。
- **模拟限制与风险**：注入的假 `visualViewport` 不会触发真实软键盘，也不会触发 Chromium 的焦点自动滚动；`activeElement` 与变量同步只能证明组件侧订阅与定位边界，不能替代真机键盘验收（真机维持 Backlog 条件项）。
- 结论：Drawer 已有适配；输入 / 面板的 visualViewport 重定位为真实缺口，已按 M4-1 验收登记 Backlog，不硬修。

## 2. 触摸密度轴与 24px 命中区回归（M4-2）

| 检查 | 命令 | 结果 |
| :--- | :--- | :--- |
| 命中区 P0 / P1 / P2 + 字段族 | `npx playwright test test/e2e/hit-target.e2e.ts --project=desktop` | 通过（随 M4 批次 17 passed 一并执行） |
| 触摸密度轴（尺寸 / 字号 / 宽度上限 / 可逆） | `npx playwright test test/e2e/density.e2e.ts --project=desktop` | 通过（含 Phase 66 M1 新增 MultiSelect 上限跟随用例） |
| `Rating` 整星 + 半星三档 × 触摸密度命中区 | `npx playwright test test/e2e/rating.e2e.ts --project=desktop` | 4 passed（M3-3 已交付） |
| 三文件合并复跑 | `npx playwright test test/e2e/hit-target.e2e.ts test/e2e/density.e2e.ts test/e2e/rating.e2e.ts --project=desktop` | **17 passed**（30.8s） |

- 结论：P0 / P1 / P2 与 `Rating` 整星 / 半星的 24×24 命中区、触摸密度轴回归通过；未发现新增缺口，无需改组件源码。

## 3. 指南与风险记录（M4-3）

- 更新 `docs/guide/mobile.md` / `docs/i18n/en-US/guide/mobile.md`「软键盘与可见性」：补充输入 / `Select` / `DatePicker` 面板不订阅 `visualViewport` 的现状与 Backlog 指向；「触摸目标」补充 `Rating` 整星 / 半星已满足 24×24。
- 未覆盖风险：真机（iOS `dvh` / 键盘 / 惯性 / OTP / 拖拽）仍为 Backlog 条件项；320 / 360 / 414 等其余窄视口与文档站静态构建产物未在本批重跑（沿用既有矩阵与基线）。

## 4. 文件面

- `test/e2e/keyboard-occlusion.e2e.ts`（新增输入 / 面板边界用例）
- `docs/guide/mobile.md`、`docs/i18n/en-US/guide/mobile.md`
- `docs/plan/backlog.md`（新增面板软键盘重定位候选）
- 本记录 + `docs/design/governance/index.md` + `docs/plan/todo.md`

## 5. Review Gate

- 独立 reviewer（`code-reviewer`，`quick`）：R1 Reject（2 blocker / 2 warning / 1 suggest，含英文指南未补 Rating 与 tracker 安装前提未写明）→ 修正后 R2 **Pass**（0 blocker / 0 warning）；报告 `artifacts/review-gate/2026-12-20-phase66-m4-review.md`。
