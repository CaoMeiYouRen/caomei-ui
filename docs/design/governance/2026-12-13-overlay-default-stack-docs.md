# 浮层默认堆栈语义与文档纠偏（用户反馈）

- **时间**：2026-12-13
- **触发**：用户反馈下游排查结论「弹窗嵌套需手动传 `zIndex`，否则同层按 Portal DOM 顺序」反直觉；默认应由后打开的弹窗覆盖先打开的，手动层级只作高级特性。
- **性质**：文档 / 类型注释纠偏 + 并列弹窗回归用例（运行时自动分层已在 Phase 64 落地）
- **范围**：`Dialog` / `Drawer` / `ConfirmDialog` 的层级说明与类型注释；不改变运行时层级算法

## 1. 问题定位

Phase 64 M2-2 已落地模态自动分层（`useModalLayer`：打开时申请层、关闭释放；后打开者更高）。但以下载体仍保留 1.7.0 的「手动 `zIndex` / Portal DOM 顺序」口径，导致下游按旧文档得出结论：

| 载体 | 旧口径 |
| :--- | :--- |
| `docs/components/dialog.md` | 「已知取舍（嵌套模态）：子层遮罩 1000 在父层内容 1001 之下」「`zIndex` 不按打开顺序自动分配」 |
| `docs/components/drawer.md` | 同上 |
| `docs/components/confirm-dialog.md` | 「用请求级 `zIndex` 显式抬升……嵌套层级由使用方显式管理」 |
| 英文对应页 | 同旧口径 |
| `src/components/{dialog,drawer}/types.ts` | 「同层顺序由 Portal 的 DOM 顺序决定，不保证与打开顺序一致」 |
| `src/components/confirm-dialog/types.ts` / `use-confirm.ts` | 「用于显式抬到父层之上」 |
| `docs/design/design-spec.md` | 「不自动分配打开顺序——完整层级栈仍是候选」 |

## 2. 变更

- **文档**（中英）：改为「默认按打开顺序自动分层，后打开的模态高于先打开的，与模板声明顺序无关；锚定浮层跟随父层但低于新层遮罩；`zIndex` 是高级覆盖，仅在需要固定层级 / 跨出自动顺序时使用；首屏 / SSR 同时打开时按客户端挂载顺序」。
- **类型注释**：`Dialog` / `Drawer` / `ConfirmDialog` / `useConfirm` 的 `zIndex` 说明同步为「默认不需要设置」。
- **设计规范 §7**：模态层级条目改为自动分层 + 高级覆盖；Drawer 迁移映射同步。
- **E2E**：`overlay-layers.e2e.ts` 新增「并列 Dialog 按打开顺序分层，与模板声明顺序无关」；夹具 `#overlay-siblings` 中预览弹窗声明在主弹窗之前，主弹窗先开、预览后开，断言预览内容与遮罩均高于主弹窗内容。

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `playwright test test/e2e/overlay-layers.e2e.ts --project=desktop` | **5 passed**（新增并列用例） |
| `pnpm typecheck` | 通过 |
| `pnpm docs:check` | 通过 |
| `pnpm check:component-pages` / `check:planning-numbers` / `lint:md:check` | 通过 |

## 4. 边界

- **1.7.0（`latest`）仍是旧行为**：下游在升级到 `1.8.0` 前仍需显式 `zIndex`；本记录不改变已发布版本。
- 首屏 / SSR 同时打开多个模态时，层序按客户端挂载顺序分配；这是自动分层未覆盖的边界。
- 未改变 `zIndex` 的整数约束、遮罩 `zIndex - 1` 换算与释放 / 重开逻辑。
- 未修改下游仓库；下游排查结论中的手动修复可保留到 `1.8.0` 发布后退役。

## 5. 后续

- `1.8.0` 发布说明 / 升级指南应写明「默认堆栈；`zIndex` 降为高级覆盖」，并提示下游可移除 1.7.0 时期的手动层级（如 `caomei-auth` 的 `dialog-layers.ts`）。
- 若后续出现「子层先于父层打开」的真实页面，再评估是否让子层从注入的父层上下文派生层级。
