# Phase 62 M5：浮层视觉 token 与基线复核（2026-12-12）

## 1. 结论

- M5-1 已完成 Dialog / Drawer / ConfirmDialog / Popover / DropdownMenu 的组件级阴影与圆角 hook 迁移；Tooltip 原有 hook 纳入契约测试。
- M5-2 复核结论：**默认视觉未变，不需要重冻结视觉基线**。`capture:styles` 408 项 0 差异、`test:visual` 61 passed、`overlay-surface-tokens` 契约测试 6 passed。
- 覆盖方式：默认回退共享 `--caomei-shadow-*` / `--caomei-radius-*`，组件级 hook 只在消费处覆盖时生效。

## 2. 组件级 hook

| 组件 | 圆角 hook | 阴影 hook | 默认回退 |
| :--- | :--- | :--- | :--- |
| Dialog | `--caomei-dialog-radius` | `--caomei-dialog-shadow` | `--caomei-radius-lg` / `--caomei-shadow-lg` |
| Drawer | —（贴边面板无独立圆角） | `--caomei-drawer-shadow` | `--caomei-shadow-lg` |
| ConfirmDialog | `--caomei-confirm-dialog-radius` | `--caomei-confirm-dialog-shadow` | `--caomei-radius-lg` / `--caomei-shadow-lg` |
| Popover | `--caomei-popover-radius` | `--caomei-popover-shadow` | `--caomei-radius-lg` / `--caomei-shadow-md` |
| DropdownMenu | `--caomei-dropdown-menu-radius` | `--caomei-dropdown-menu-shadow` | `--caomei-radius-md` / `--caomei-shadow-md` |
| Tooltip | `--caomei-tooltip-radius` | `--caomei-tooltip-shadow` | `--caomei-radius-sm` / `--caomei-shadow-sm` |

- 契约测试：`test/contracts/overlay-surface-tokens.test.ts`（6 例）锁定消费面，并禁止 Dialog / Drawer / ConfirmDialog 回退为裸 `box-shadow: var(--caomei-shadow-lg)`。
- 边界：契约测试只锁源码消费面；真实渲染由 `capture:styles` / `test:visual` 承担。

## 3. 视觉回归与对比度

| 装置 | 结果 | 说明 |
| :--- | :--- | :--- |
| `pnpm capture:styles` | **408 项 0 差异** | 默认圆角 / 阴影未变 |
| `pnpm test:visual` | **61 passed** | 含 Dialog 打开态亮暗基线 |
| `pnpm check:design` | 通过 | token 引用、无原始色值、受检面未收窄 |
| `pnpm test:a11y` | 未单独复跑 | 本次不涉及颜色 / 对比度；对比度由 `preset-contrast` 常驻矩阵承担 |

- 未新增独立浮层视觉基线条目：Popover / DropdownMenu / Tooltip 的 hook 默认值等价已由 `capture:styles` 与契约测试覆盖；Dialog 打开态已有亮暗基线。
- 若后续调整默认阴影 / 圆角，须同批重冻结 `test:visual` 基线并更新本记录。

## 4. 证据

- M5-1 提交：`131219fb`。
- 关联记录：[Phase 62 登记批次](./2026-12-12-phase62-registration.md)、[1.7.0 发布记录](./2026-12-12-phase62-m1-release.md)。
- 复跑命令：

```bash
pnpm capture:styles
pnpm test:visual
pnpm exec vitest run test/contracts/overlay-surface-tokens.test.ts
pnpm check:design
```
