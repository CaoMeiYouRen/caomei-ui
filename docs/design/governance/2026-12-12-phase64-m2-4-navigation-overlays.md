# Phase 64 M2-4：导航 / 菜单 / 提示浮层接入

- **时间**：2026-12-12
- **条目**：Phase 64 M2-4
- **性质**：导航 / 菜单 / 提示类锚定浮层接入
- **输入**：[M2-1 层级契约](./2026-12-12-phase64-m2-1-overlay-audit.md)

## 1. 实现

| 组件 | 浮层根 | tier |
| :--- | :--- | :--- |
| Tooltip | `TooltipContent` | `tooltip`（+59；单层 1060） |
| Popover | `PopoverContent` | `dropdown`（+49；单层 1050） |
| DropdownMenu | `DropdownMenuContent` + 两级 `DropdownMenuSubContent` | `dropdown` |
| ContextMenu | `ContextMenuContent` | `dropdown` |
| Menubar | `MenubarContent` | `dropdown` |
| HoverCard | `HoverCardContent` | `dropdown` |
| NavigationMenu | `NavigationMenuViewport` | `dropdown` |
| NotificationPanel | `PopoverContent` | `dropdown` |
| Tour | `.caomei-tour` 根（Teleport） | `tour`（+69；单层 1070） |

- Cascader / TreeSelect 经 `CaomeiPopoverContent` 组合，随 Popover 自动覆盖。
- DropdownMenu 子菜单与主面板使用同一 tier；子菜单的先后由 Portal DOM 顺序保证。
- 无模态时 `useOverlayStyle` 返回 `undefined`，继续消费原 `--caomei-*-z-index` / token。

## 2. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run`（tooltip / popover / dropdown-menu / context-menu / menubar / hover-card / navigation-menu / notification-panel / tour） | **140 passed** |
| `pnpm typecheck` | 通过 |
| 静态核对 | 9 个浮层根均含 `:style="overlayStyle"`；dropdown 子菜单两级均接入 |

## 3. 未纳入面

- 真实浏览器层级 / 视觉 = M2-6。
- Tooltip 在 dropdown 内时仍使用 `tooltip` tier；两者均从同一模态内容层派生，tooltip 高于 dropdown。
- Tour 的单层 1070 低于 Toast 1100；多层时仍低于 Toast 顶层，符合「提示最后」口径。

## 4. 边界

- 显式 `zIndex` 模态内，所有锚定浮层从显式内容层派生。
- 未改 focus / hover / 碰撞避让 / 键盘逻辑。
- 局部层叠（Sticky / NavBar / Tabbar 等）不在本批。
