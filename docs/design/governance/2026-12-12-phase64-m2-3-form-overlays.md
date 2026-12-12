# Phase 64 M2-3：表单类锚定浮层接入

- **时间**：2026-12-12
- **条目**：Phase 64 M2-3
- **性质**：锚定浮层接入层级内核
- **输入**：[M2-1 层级契约](./2026-12-12-phase64-m2-1-overlay-audit.md)

## 1. 实现

| 组件 | 浮层根 | 变更 |
| :--- | :--- | :--- |
| Select | `SelectContent` | `useOverlayStyle('dropdown')` + `:style` |
| MultiSelect | `ComboboxContent` | 同上 |
| AutoComplete | `ComboboxContent` | 同上 |
| Combobox | `ComboboxContent` | 同上 |
| DatePicker | `PopoverContent` | 同上 |
| TimePicker | `PopoverContent` | 同上 |
| ColorPicker | `PopoverContent` | 同上 |

- 统一调用 `src/_shared/overlay-layer.ts` 的 `useOverlayStyle('dropdown')`：有模态上下文时返回 `{ zIndex: 模态内容 + 49 }`（单层即 1050，与 token 一致），无上下文时返回 `undefined`，继续消费组件原有 `--caomei-*-z-index` / `--caomei-z-dropdown` 回退。
- Cascader / TreeSelect 经 `CaomeiPopoverContent` 组合，不直接改；由 M2-4 的 Popover 接入统一覆盖。
- 未改任何默认 z-index token；单层场景与现状逐值一致。

## 2. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run`（select / multi-select / auto-complete / combobox / date-picker / time-picker / color-picker） | **280 passed** |
| `pnpm typecheck` | 通过 |
| 静态检查 | 7 个组件均含 `useOverlayStyle` 与 `:style="overlayStyle"`；无重复插入 |

## 3. 未纳入面

- 真实浏览器层级断言 = M2-6（E2E / 视觉）。
- 组件内部子面板（如 DatePicker 的月 / 年面板）不单独抬层，仍属于同一锚定面板 DOM。
- Cascader / TreeSelect 通过 Popover 间接受益，M2-4 记录中复核。

## 4. 边界

- 显式 `zIndex` 模态内，锚定浮层从显式内容层派生（+49），保持可覆盖。
- 无模态时仍用固定 token；不改滚动锁 / 焦点 / 碰撞避让逻辑。
