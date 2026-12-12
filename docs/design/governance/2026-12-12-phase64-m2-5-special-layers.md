# Phase 64 M2-5：特殊层与文档演示

- **时间**：2026-12-12
- **条目**：Phase 64 M2-5
- **性质**：Toast / Image 顶层口径 + 嵌套场景演示
- **输入**：[M2-1 层级契约](./2026-12-12-phase64-m2-1-overlay-audit.md)

## 1. 特殊层

| 组件 | 变更 |
| :--- | :--- |
| Toast | `useTopOverlayZ(1100)` → 内联 `--caomei-toast-z-index = max(1100, 1000 + 最高层 × 100)`；无模态仍 1100 |
| Image 预览 | 同上，内联 `--caomei-image-preview-z-index`；遮罩与内容分别绑定，内容 = +1 |

- 多层模态时 Toast / Image 自动高于最高层；单层 / 无模态与现状逐值一致。

## 2. 文档演示

| 页面 | 示例 |
| :--- | :--- |
| Dialog（中 / 英） | `nested-layers.vue`：外层 Dialog 内含 Select / DropdownMenu / Tooltip / 确认框，并可再开内层 Dialog |
| Drawer（中 / 英） | `nested-dialog.vue`：抽屉内打开 Dialog，遮罩压暗抽屉 |

- 新增「嵌套与层级」节：说明自动分层、遮罩压暗父层、锚定浮层跟随、显式 `zIndex` 仍可覆盖。
- 中英示例同构；Demo registry 同步。

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run toast / image` | **52 passed** |
| `pnpm typecheck:docs` | 通过 |
| `pnpm docs:build` | 通过（129.49s；无 TypeError） |
| `docs:check` 子项（links / i18n-parity / structure / interpolation / demo-registry / example-refs / field-labels） | 通过 |
| 真实浏览器（docs preview + Playwright） | 外层 Dialog 内容 z=1001 / 遮罩 1000；内层内容 z=1101 / 遮罩 1100；内层遮罩高于外层内容，自动压暗；0 pageerror / 0 console error |

## 4. 未纳入面

- 视觉基线（嵌套 Dialog 亮暗） = M2-6。
- E2E 全矩阵（Dialog→Select / Dropdown / Tooltip、Drawer→Dialog、Dialog→Confirm） = M2-6。
- `zIndex` 显式覆盖的浏览器验证 = M2-6。

## 5. 边界

- 只改 Toast / Image 的 z-index 注入，不改动效 / 关闭 / 焦点逻辑。
- 文档示例不引入新依赖，不使用未公开 API。
