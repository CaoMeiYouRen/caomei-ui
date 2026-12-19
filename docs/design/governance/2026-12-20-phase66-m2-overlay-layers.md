# Phase 66 M2：全局浮层层级取证、档位 token 与嵌套浮层契约

- **时间**：2026-12-20
- **条目**：Phase 66 M2-1（取证与档位方案）、M2-2（全局浮层档位 token 与文档）、M2-3（嵌套浮层 E2E 与退役审计记录）
- **输入**：[Phase 66 登记批次](./2026-12-20-phase66-registration.md) §2；[第五十三轮范围评估](./2026-12-19-next-stage-scope-evaluation-53.md) §1.2 F3 / F4
- **批次粒度**：三条目属同一契约（取证 → token / 文档 → E2E / 审计），按主线合并为一批以便实现、契约测试与文档同批验收；对下游只读（D3 默认），不修改下游仓库。

## 1. 取证（M2-1）

### 1.1 模态自动堆栈（现状，1.8.0 起）

`src/_shared/overlay-layer.ts`：`MODAL_BASE_Z = 1000`、`LAYER_STEP = 100`、`ANCHORED_OFFSETS = { dropdown: 49, tooltip: 59, tour: 69 }`；第 n 层模态遮罩 = `1000 + (n - 1) × 100`、内容 = 遮罩 + 1；Toast / Image 取 `max(base, 1000 + topLayer × 100)`。

| 层 | 遮罩 | 内容 | 与全局浮层的关系 |
| :-: | :-: | :-: | :--- |
| 1 | 1000 | 1001 | 低于 1100 / 1200 |
| 2 | 1100 | 1101 | 遮罩同值、内容高于 `ThemeToggle` 1100 与 `layouts/default.vue` 操作区 `.layout-default__actions` 1100 |
| 3 | 1200 | 1201 | 高于 1100，内容高于 `components/base/language-switcher.vue` 菜单 1200 |

### 1.2 下游写法（只读）

| 下游 | 事实 | 证据 |
| :--- | :--- | :--- |
| `caomei-auth` | `utils/web/dialog-layers.ts` 保留 1.7.0 时期显式层级：二级弹窗 1003 / 确认框 1005；升级 1.8.0 时评估「自动分层可替代，但自动第 2/3 层（1101 / 1201）会盖住全局浮层」，暂不退役 | `caomei-auth` `889973d7` 的 `docs/design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md` §4.2 |
| `caomei-auth` | 全局浮层为字面量：`components/theme-toggle.vue:54` 1100、`layouts/default.vue:48` 操作区 1100、`components/base/language-switcher.vue:175` 菜单 1200 | 只读检索（提交 `889973d7` / `723478d9` 工作树，`z-index: 1100 / 1200`） |
| `caomei-todo` | 已移除 5 处手动 `z-index` 补丁与焦点 token 覆盖，并新增嵌套浮层 E2E（正向反馈 F4） | 第五十三轮评估 §1.2 |

结论：冲突来自「模态自动堆栈无上界（每层 +100）」与「全局浮层按字面量固定在 1100 / 1200」之间，而非 `overlay-layer` 的自动分层算法。上游需要提供**位于模态堆栈之上的全局档位**并把档位语义写进文档，下游据此迁移全局浮层后即可退役手动 dialog 层级。

### 1.3 档位方案

- 新增 `--caomei-z-global: 2000`：位于 toast（1100）与累计层号 ≤9 的模态自动堆栈之上（层 9 内容 1801、锚定浮层最高 `tour` 1870、Toast 派生 1900；层 10 内容 1901 / Toast 2000 与 global 持平，第 11 次起超出）；不改既有 `--caomei-z-*` 数值，不改 `overlay-layer.ts` 算法。
- 组件库内不消费该档位（由下游应用级浮层消费）；`check:overlay-z-index` 把 `global` 纳入档位序校验与预留档位表（有组件消费点即报错）。
- 下游迁移（只读建议，不代改）：`caomei-auth` 将 `ThemeToggle` / 语言切换器 / 默认布局操作区的层级改为 `var(--caomei-z-global)`，重采受影响视觉基线后退役 `utils/web/dialog-layers.ts` 及对应层级单测 / 视觉用例；嵌套弹窗改用自动分层，不再传 1003 / 1005。迁移时须告知累计打开次数边界（见 §4）。

## 2. 变更（M2-2 / M2-3）

- `src/styles/theme.css`：新增 `--caomei-z-global: 2000`（浮层 token 注释补充用途及与模态堆栈的关系）。
- `scripts/governance/check-overlay-z-index.mjs`：`FLOATING_TIER_ORDER` 末尾加入 `global`；`RESERVED_TIERS` 加入 `global`；T1 档位序校验覆盖 `toast < global`，T7 预留档位校验防组件内误消费。
- `scripts/governance/check-overlay-z-index.test.mjs`：档位表测试补齐 `global`；断言 `RESERVED_TIERS` 含 `global`；新增两条反例（`global` 降到 toast 及以下触发 `[tier-order]`、`global` 被组件消费触发 `[reserved-tier-consumed]`）。
- `docs/design/design-spec.md` §2.5：档位表新增 `--caomei-z-global` 行；模态自动分层条目后补充全局浮层语义与 `dialog-layers` 退役前置。
- `docs/components/{dialog,drawer,confirm-dialog}.md` 与 `docs/i18n/en-US/components/` 对应页：嵌套与层级节补充「全局浮层不参与模态自动堆栈 + 请用 `--caomei-z-global`」。
- `test/e2e/fixtures/app.vue`：`#overlay-layers` 增加第三层嵌套 Dialog（点击既有 `#overlay-inner-content` 打开 `.overlay-inner2-dialog`，不新增可见元素）与全局档位探针 `#overlay-global-floater`（`z-index: var(--caomei-z-global)`，1px / 不可见 / 不拦截指针）。
- `test/e2e/overlay-layers.e2e.ts`：新增「三层嵌套自动模态与全局浮层档位」——三层内容按打开顺序递增，探针 z-index 等于 `--caomei-z-global` 计算值且高于第三层内容。

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `node scripts/governance/check-overlay-z-index.mjs` | 通过（档位表有序 `overlay 1000 < modal 1001 < dropdown 1050 < tooltip 1060 < toast 1100 < global 2000`，预留档位含 `global`） |
| `npx vitest run scripts/governance/check-overlay-z-index.test.mjs` | 43 passed |
| `npx playwright test test/e2e/overlay-layers.e2e.ts --project=desktop` | **6 passed**（含新增 1 例） |
| `npx playwright test --config playwright.visual.config.ts --grep "嵌套 Dialog"` | 首轮 2 failed（夹具新增可见按钮使 `.overlay-inner-dialog` 140px → 176px）；改为点击既有 `<p>` 打开第三层后 **2 passed**（light / dark，未重采基线） |
| `pnpm governance:check` / `pnpm docs:check` / `lint-md` / `eslint` / `stylelint` / `vue-tsc --noEmit` | 通过 |

## 4. 边界与后续

- 未修改 `overlay-layer.ts` 自动分层算法，既有 `--caomei-z-*` 数值不变；下游既有视觉基线不受本批影响。
- `--caomei-z-global` 为新增可选档位，组件库内无消费点；`check:overlay-z-index` 通过 `RESERVED_TIERS` 防止组件误用。
- 下游 `caomei-auth` 的 `dialog-layers.ts` 退役为下游动作（迁全局浮层 → 重采基线 → 删除补丁）；本仓只读记录，未向上下游开 issue / PR。
- `caomei-todo` 的嵌套浮层资产已按 F4 核对（`8377003`：移除 5 处 `:z-index="1003"` 与 2 行焦点 token 覆盖，新增 `tests/e2e/overlay-stack.spec.ts`）；本仓新增的三层嵌套用例覆盖同类路径。
- **已知边界**：`overlay-layer.ts` 的层号单调递增且不复用，`--caomei-z-global: 2000` 仅覆盖累计打开次数 ≤9 的会话；第 10 次起 Toast 派生值与 global 持平、第 11 次起超出。本批不改算法，已作为后续专项登记在 [Backlog](../../plan/backlog.md) §1.6（触发条件：下游退役 `dialog-layers` 或单会话累计打开接近 10 次模态）。

## 5. Review Gate

- 独立 reviewer（`code-reviewer`，`quick`）三轮复审：R1 Reject（2 blocker / 3 warning / 3 suggest，含视觉基线被夹具新按钮影响与层号算术）→ R2 Reject（1 blocker / 1 warning / 1 suggest，记录残余）→ 修正后 R3 **Pass**（0 blocker / 0 warning）；报告 `artifacts/review-gate/2026-12-20-phase66-m2-overlay-layers-review.md`。
