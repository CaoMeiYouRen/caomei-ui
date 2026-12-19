# Phase 66 M5：1.8.0 下游状态、基线处置与 verify:release 复核

- **时间**：2026-12-20
- **条目**：M5-1 1.8.0 下游状态与基线处置记录、M5-2 `verify:release` 复核与下游联动机制
- **输入**：[Phase 66 登记批次](./2026-12-20-phase66-registration.md) §2；[1.8.0 发布执行记录](./2026-12-19-release-1.8.0.md) §4；[1.8.0 发布注意登记](./2026-12-14-release-1.8.0-upgrade-notes.md)
- **边界**：只读核对下游仓库与 CI；不修改下游、不向上下游开 issue / PR（D3 默认）

## 1. 1.8.0 下游状态与基线处置（M5-1）

只读快照 2026-12-20（本地各仓 `HEAD` 与 `package.json`）：

| 下游 | 版本 / 提交 | 1.8.0 适配动作 | 视觉基线处置 | 待下游后续动作 |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | `1.8.0` @ 升级提交 `889973d7`（2026-12-20 03:51 快照 HEAD `c696aa15`） | `FormItem` 拆分钩子后用 `--caomei-form-item-message-gap: 0.25rem` 替代旧负 margin；移除选择器级 `margin-top`；`--caomei-form-item-gap: 0.5rem` 保留 | 重采 4 张 Admin 交互态基线（admin-logs / admin-sso SAML / admin-users 创建与禁用） | 保留 `--caomei-form-item-message-gap`（标签 8px 与消息 4px 不同）；将 `ThemeToggle`（1100）/ 语言切换器（1200）/ 默认布局操作区迁到 `--caomei-z-global` 后退役 `utils/web/dialog-layers.ts` 并重采相关基线（见 [Phase 66 M2](./2026-12-20-phase66-m2-overlay-layers.md)） |
| `momei` | `^1.8.0` @ `2ccc11cb` | 在 `link-governance` 字段祖先同步声明 `--caomei-multi-select-max-width: 100%` 修正根声明锁死；`:root` 新声明导致的宽度回归已缓解 | 按 CI 等价字体环境重采 3 张基线（`admin-settings-form` light / dark、`admin-taxonomy-dialog-light`） | 下一次升级（包含 Phase 66 M1 根声明移除后）可移除 `--caomei-multi-select-max-width: 100%` 冗余覆盖；本次不代改 |
| `dependfix` | `1.8.0` @ `97698919`（当前 HEAD `d9d2b4ea`） | 升级 `caomei-ui` 1.8.0；`9cade614` 重建视觉基线；`e5409d20` 登记升级实证 | 按 1.8.0 视觉变化重建视觉基线 | 无（本仓只读） |
| `caomei-todo` | `^1.8.0` @ 升级提交 `7268cd2`（当前 HEAD `dfa1404`） | `8377003` 适配 1.8.0 默认浮层与焦点：移除 5 处手动 `:z-index` 补丁与 2 行焦点 token 覆盖，新增 `tests/e2e/overlay-stack.spec.ts` 嵌套浮层 E2E | 同步更新 reminder-card 基线（`8377003` stat） | 无（本仓只读） |

**Compat run 读数（发布当日 `50448373450`）vs 当前状态**：`dependfix` success（仅 typecheck / build，无 e2e / 视觉脚本）、`caomei-auth` success（仅 typecheck / build，视觉 / 关键流未覆盖）、`momei` **仅视觉回归 3 张基线失配**（typecheck / build / 关键流 18 例通过）；该 3 张失配已由 `momei` `2ccc11cb` 重采并完成视觉回归，非上游缺陷（[1.8.0 发布记录](./2026-12-19-release-1.8.0.md) §4）。

## 2. `verify:release` 端到端复核（M5-2）

| 项 | 事实 / 结论 |
| :--- | :--- |
| 脚本链（`package.json`） | `verify:release = verify:static（lint:check / lint:css:check / lint:md:check / typecheck / typecheck:docs） && test:coverage && check:coverage && verify:build（build / check:build / check:resolver / check:nuxt / check:qrcode-treeshake / docs:build / docs:check:i18n-routing） && governance:check` |
| 发布外置门禁 | `.github/workflows/release.yml:73-87` 在 `verify:release` 之前依次执行 `check:weekly-regression`、`check:security-alerts`、`check:audit-gate`；手动 `release:manual preflight` 同样先跑安全 / 审计门禁再执行 `verify:release`（`scripts/release/manual-release.mjs:520-523`） |
| 结论 | `verify:release` 本身不包含安全告警 / 审计证据 / 周回归三项门禁（由发布工作流与 `preflight` 承担），发布的组合门禁完整；本项只读复核，不改脚本 |
| Downstream Compat 工作流只读复核 | `.github/workflows/downstream-compat.yml` 矩阵覆盖三家下游（`dependfix` / `caomei-auth` / `momei`，`:56-97`），四家下游中 `caomei-todo` 未接入受检面；与未覆盖边界注释一致，本批只读、不修改工作流 |
| 缺口 | 无新增阻断缺口；发布指南 §10.1 新增「升级反馈回流（1.8.0 实测）」条目，把下游状态 / 基线处置 / 待办动作的记录字段固化到发布文档 |

## 3. 下游联动机制写入发布指南

- `docs/guide/release.md` §10.1 与 `docs/i18n/en-US/guide/release.md` 对应节新增「1.8.0 实测反馈回流」说明：下游升级后按「下游 / 版本与提交 / 适配动作 / 视觉基线处置 / 待下游后续动作」五列写入治理记录（本记录 §1 为范式），Backlog / 待办指针随反馈更新。
- 后续发布窗口升级影响面评估沿用本记录「待下游后续动作」列：`caomei-auth` 保留 `--caomei-form-item-message-gap` 并在迁全局浮层到 `--caomei-z-global` 后退役 `dialog-layers.ts`；`momei` 在下一次升级（含 M1 根声明移除）后移除冗余 `--caomei-multi-select-max-width: 100%`；`dependfix` / `caomei-todo` 无待办动作。

## 4. 文件面

- 本记录、`docs/guide/release.md`、`docs/i18n/en-US/guide/release.md`
- `docs/design/governance/index.md`、`docs/plan/todo.md`

## 5. Review Gate

- 独立 reviewer（`code-reviewer`，`quick`）R1 **Pass**（0 blocker / 1 warning / 3 suggest）：已更新 `caomei-auth` 快照 HEAD `c696aa15`、补 `caomei-todo` 升级提交 `7268cd2`、§3 改为逐项对应「待下游后续动作」、§2 补 Downstream Compat 工作流只读复核并注明 `dependfix` / `caomei-auth` 仅 typecheck / build；R2 终态确认见报告 `artifacts/review-gate/2026-12-20-phase66-m5-review.md`。
