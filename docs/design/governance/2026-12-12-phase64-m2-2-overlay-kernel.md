# Phase 64 M2-2：层级内核与模态族

- **时间**：2026-12-12
- **条目**：Phase 64 M2-2
- **性质**：层级内核 + Dialog / Drawer / ConfirmDialog 接入
- **输入**：[M2-1 层级契约](./2026-12-12-phase64-m2-1-overlay-audit.md)

## 1. 内核

新增 `src/_shared/overlay-layer.ts`：

| 能力 | 实现 |
| :--- | :--- |
| 模态栈 | `overlay = 1000 + (layer - 1) × 100`，`content = overlay + 1`；层号单调递增、不复用 |
| 锚定偏移 | dropdown +49（单层 1050）、tooltip +59（1060）、tour +69（1070） |
| 顶层 | `useTopOverlayZ(base)` = `max(base, 1000 + topLayer × 100)`；Toast / Image 用 |
| 上下文 | `provide` / `inject` 逻辑树；Teleport 到 body 的锚定浮层仍能拿到所属模态 |
| 显式覆盖 | 整数 `zIndex`：content = z、overlay = z - 1，不申请自动层；锚定浮层从 z 派生 |
| SSR | 服务端不分配层（0 层基础值）；客户端挂载 / 开合时分配，避免 hydration 不一致 |

- `useModalLayer`：显式 `zIndex` 同步生效；未显式设置时在挂载 / 打开后申请层，关闭 / 卸载释放；返回 `styles.content` / `styles.overlay` 与供子级注入的 context。

## 2. 模态族接入

| 组件 | 变更 |
| :--- | :--- |
| Dialog | `useModalLayer({ open, zIndex, contentHook: '--caomei-dialog-z-index', overlayHook: '--caomei-dialog-overlay-z-index' })` |
| Drawer | 同上，hooks 为 `--caomei-drawer-*` |
| ConfirmDialog | 请求级 / Provider `zIndex` 仍优先；未设置时自动分层，hooks 为 `--caomei-confirm-dialog-*` |

- 单层模态与现状逐值一致（1000 / 1001）；第二个模态为 1100 / 1101，遮罩高于父内容，自动压暗父层。
- 显式 `zIndex` 行为不变；无 zIndex 时不再「完全不写内联变量」，而是写入自动层值（测试已更新）。

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run dialog / drawer / confirm-dialog / overlay-layer` | **104 passed** |
| Dialog 无 zIndex | 内容 > 1000、内容 = 遮罩 + 1 |
| 两个无 zIndex Dialog | 第二个内容 > 第一个内容；第二个遮罩 > 第一个内容 |
| 显式 zIndex | 1200 / 1199；zIndex 变化同步 |
| `pnpm typecheck` | 通过 |

## 4. 未纳入面

- 锚定浮层接入 = M2-3 / M2-4。
- 特殊层 Toast / Image = M2-5。
- 真实浏览器 E2E / 视觉 = M2-6。

## 5. 边界

- 服务端初始即打开且嵌套的模态按客户端挂载顺序分配层，属已知边界（交互式嵌套为主场景）。
- 显式 `zIndex` 不申请自动层；使用方手动给子层更低值仍会错层，属显式覆盖责任。
- 局部层叠件（Sticky / DataTable 固定列等）不纳入自动分层。
