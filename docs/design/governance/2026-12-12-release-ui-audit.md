# 发版前 UI 审计（1.7.0 窗口）：2026-12-12

## 1. 结论

- 本轮为 **1.7.0 发版前 UI 审计**（`standard` 深度），结论 **Pass**。覆盖面内未发现 blocker / warning。
- 覆盖构成：**2026-12-06 发版前审计**（`36b7c802`，1.6.0 发布面）→ **2026-12-11 周审计**（`bd9da8ca`，2026-12-06 以来 102 个提交）→ **本轮增量审计**（`bd9da8ca..4df3dc6d`，模态实例级 zIndex 2 个提交）。三段合并覆盖 `v1.6.0..4df3dc6d` 的 1.7.0 发布 diff。
- 本轮增量只涉及 Dialog / Drawer / ConfirmDialog 的实例级 `zIndex` 与文档；未改基础 token、排版、主题、i18n 或响应式断点。`deep` 全矩阵、真机与下游集成回归仍为未覆盖边界（§5）。

## 2. 范围与基线

- 基线：`bd9da8ca`（2026-12-11 周审计 revision）→ 当前 `HEAD` `4df3dc6d`。
- 增量提交：`d762c377`（feat：模态实例级 zIndex）、`4df3dc6d`（docs：说明与 Backlog 登记）。
- 增量文件：`src/_shared/modal-z-index.ts`、三个模态组件的 `.vue` / `types.ts` / 单测、`use-confirm.ts`、E2E 夹具与 `overlay-collaboration.e2e.ts`，以及中英文 Dialog / Drawer / ConfirmDialog 文档、设计规范、Backlog。
- 不涉及：`package.json` / `pnpm-lock.yaml` / 主题 token / 断点 / 字体 / 图标体系 / 全局样式。

## 3. 覆盖矩阵与实测

矩阵：视口 390×844 / 1440×900；主题 light / dark；真实 Chromium（源码夹具，`reducedMotion: 'reduce'`）。每格采集整页截图、关键计算样式、`elementFromPoint` 命中与 console / pageerror。

| 用例 | 390 light | 390 dark | 1440 light | 1440 dark | 期望 |
| :--- | :-: | :-: | :-: | :-: | :--- |
| 默认 Drawer 内容 / 遮罩 z-index | 1001 / 1000 | 1001 / 1000 | 1001 / 1000 | 1001 / 1000 | 固定档位不变 |
| 抽屉内 Dialog（`zIndex=1003`）内容 / 遮罩 | 1003 / 1002 | 1003 / 1002 | 1003 / 1002 | 1003 / 1002 | 内容取实例值、遮罩减 1 |
| 父层 Drawer 内容 z-index | 1001 | 1001 | 1001 | 1001 | 父层不被整体抬高 |
| 对话框中心命中 | 命中自身 | 命中自身 | 命中自身 | 命中自身 | 上层可交互 |
| 父层抽屉内点命中 | 对话框遮罩 | 对话框遮罩 | 对话框遮罩 | 对话框遮罩 | 上层遮罩压暗父层 |
| Esc 第一下 | 只关上层 | 只关上层 | 只关上层 | 只关上层 | 保留父层 |
| 默认 Dialog 内容 / 遮罩 | 1001 / 1000 | 1001 / 1000 | 1001 / 1000 | 1001 / 1000 | 默认行为不变 |
| 嵌套 ConfirmDialog 内容 / 遮罩 | 1001 / 1000 | 1001 / 1000 | 1001 / 1000 | 1001 / 1000 | 默认档位不抬高 |
| 几何 | 内容 358×140、遮罩 390×844、抽屉 351×844 | 同左 | 内容 480×140、遮罩 1440×900、抽屉 560×900 | 同左 | 均在视口内，无横向溢出 |
| console / pageerror | 0 | 0 | 0 | 0 | 无错误 |

- 遮罩覆盖整视口（390×844 / 1440×900），内容完整落在视口内；父层抽屉保持可见但被上层遮罩压暗，符合“遮罩取 `zIndex - 1`”的契约。
- 关闭路径：第一次 Esc 仅关闭上层对话框，父层抽屉仍可见；第二次 Esc 关闭抽屉。未出现焦点或滚动锁残留（E2E `C6` 同时覆盖锁栈释放与焦点归还）。

## 4. 静态审查

- `resolveModalZIndexStyles` 对 `undefined` 与非整数一律不写内联属性，回退固定档位；单测覆盖默认、正常整数、非整数与两层换算。
- Dialog / Drawer / ConfirmDialog 共用同一换算，组件只传各自命名空间；ConfirmDialog 增加“请求级优先、Provider 默认其次”的取数，未改变默认档位。
- 样式层把固定 `var(--caomei-z-*)` 改为带实例钩子的 fallback，未引入字面量 z-index；文档声明了整数约束、默认档位与并列挂载顺序边界。
- 文档同步：中英文 Dialog / Drawer / ConfirmDialog 页与设计规范；迁移提示无新增破坏性 API（新增可选 prop）。

## 5. 未覆盖边界

- 未执行 `deep` 全矩阵：320 / 360 / 768 / 1024 / 1920 视口、RTL、全部交互状态、全组件逐项截图与 `prefers-reduced-motion` 双上下文。
- 未重跑全量视觉基线；本轮以定向截图、计算样式与命中测试为证据，全量视觉由 1.7.0 发布前周回归承担。
- 未做真机核验（iOS `dvh`、触摸惯性、读屏）与下游页面集成回归（`momei` / `caomei-auth` / `dependfix` 的 1.7.0 升级复验按发布窗口另行只读执行）。
- 未对非整数 `zIndex` 提供开发态告警（当前为静默回退，已由单测锁定；作为无阻断建议保留）。

## 6. 证据

- 原始证据（gitignored）：`test-results/ui-audit/2026-12-12/`，含 `report.json`、`modal-zindex-audit.mjs` 与 16 张截图（drawer / drawer-inner-dialog / dialog-default / confirm-nested × 390·1440 × light·dark）。
- 复跑命令：

```bash
pnpm exec vite --config test/e2e/fixtures/vite.config.ts
node test-results/ui-audit/2026-12-12/modal-zindex-audit.mjs
```

- 关联证据：[2026-12-11 周审计](./2026-12-11-weekly-audit.md)（2026-12-06 以来 102 个提交的 UI standard 矩阵）、[2026-12-06 UI 复验](./2026-12-06-phase57-m4-1-ui-reverification.md)（1.6.0 发布面 findings 复核）。
- 机读状态：`lastUiAudit` / `lastReleaseUiAudit` 更新为 `2026-12-12` / `standard` / `pass` / `4df3dc6d`。
