# Phase 66 M1：1.8.0 样式钩子覆盖契约取证与修正

- **时间**：2026-12-20
- **条目**：Phase 66 M1-1（只读取证与复现）、M1-2（派生钩子覆盖契约修正与测试）、M1-3（覆盖文档与升级说明）
- **输入**：[Phase 66 登记批次](./2026-12-20-phase66-registration.md) §2；[第五十三轮范围评估](./2026-12-19-next-stage-scope-evaluation-53.md) §1.2 F1 / F2
- **下游边界**：对 `caomei-auth`（`889973d7`）与 `momei`（`2ccc11cb`）只读取证，不修改下游仓库（D3 默认）
- **批次粒度**：M1-1 / M1-2 / M1-3 属同一契约（取证 → 修正与测试 → 文档），按主线合并为一批（11 个交付文件 + `docs/plan/todo.md` 规划同步 1 = 12 个受检文件；单文件面均 ≤10，总行数 ≪800）以便修复、测试与文档同批验收

## 1. 取证（M1-1）

### 1.1 F1：`FormItem` 纵向节奏钩子与 message gap 覆盖

| 层 | 事实 | 证据 |
| :--- | :--- | :--- |
| 上游声明层 | `FormItem` 不集中声明任何 `--caomei-form-item-*`；标签间距消费 `--caomei-form-item-label-gap`，消息间距消费 `--caomei-form-item-message-gap`，两者都回退历史钩子 `--caomei-form-item-gap` 再回退 `--caomei-space-1` | `src/components/form/form-item.vue`（`.caomei-form-item__label` / `__hint, __error` 规则） |
| 上游消费层 | 1.8.0（Phase 63）把容器 `gap` 拆为分段落 `margin`：标签 `margin-block-end`、消息 `margin: var(--caomei-form-item-message-gap, …) 0 0`；分组钩子在组件元素处求值，子树覆盖可生效 | 同上；`test/contracts/form-rhythm.test.ts` |
| 下游写法 | `caomei-auth` 的 `.auth-card, .sso-login, .oauth-consent` 设 `--caomei-form-item-gap: 0.5rem`，并在 `.caomei-form-item__error, .caomei-form-item__hint` 上写 `margin-top: -0.25rem` 把 8px 回拉为 4px | `caomei-auth/styles/_form.scss`（1.8.0 升级前） |
| 复现与根因 | 1.8.0 后消息间距由组件 `margin` 的简写声明控制，下游选择器级 `margin-top: -0.25rem` 直接覆盖该长写属性（同优先级下后声明 / 更高优先级胜出），消息间距变成 -4px 而非 4px，校验错误态字段比迁移前矮 8px | `caomei-auth` 升级记录 `docs/design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md` §4.1 |
| 下游临时处置 | 在 `.auth-card, …` 同步声明 `--caomei-form-item-message-gap: 0.25rem` 并移除旧 `margin-top`；修复后 6 张错误态截图直接通过 | 同上 |

结论：F1 不是上游缺失钩子（分组钩子与回退链均已存在），而是**旧的选择器级负 margin 覆盖与新分组钩子冲突**。上游动作 = 锁定子树覆盖契约测试 + 组件页写明 1.8.0+ 覆盖写法；不改默认值、不改钩子语义。

### 1.2 F2：`MultiSelect` 宽度覆盖失效

| 层 | 事实 | 证据 |
| :--- | :--- | :--- |
| 上游声明层（修正前） | `src/styles/theme.css` 的 `:root` 声明 `--caomei-multi-select-max-width: var(--caomei-select-max-width)`，在根处求值为 `20rem` 并向下继承；`[data-density='touch']` 块为跟随密度另声明一次 | `git show 917453a7:src/styles/theme.css` |
| 上游消费层 | `.caomei-multi-select` 的 `max-width: var(--caomei-multi-select-max-width, var(--caomei-select-max-width))`（回退链本身正确） | `src/components/multi-select/multi-select.vue` |
| 下游写法 | `momei` 在 `&__field, &__filters` 上只覆盖 `--caomei-select-max-width: 100%`，期望 `Select` 与 `MultiSelect` 一并铺满；根声明已解析为 20rem 并继承，覆盖不生效 | `momei/pages/admin/migrations/link-governance.scss` 注释与声明 |
| 下游临时处置 | 在祖先同步声明 `--caomei-multi-select-max-width: 100%` | 同上 |

根因：派生钩子集中声明在 `:root` 会在**声明处**求值并锁死，祖先覆盖基础 token 无法再带动（`docs/design/theming.md` §4.2 已记录该边界，但当时把 `multi-select` 作为集中声明项）。

## 2. 修正（M1-2）

- `src/styles/theme.css`：移除 `:root` 与 `[data-density='touch']` 中的 `--caomei-multi-select-max-width` 派生声明；保留组件内回退链 `var(--caomei-multi-select-max-width, var(--caomei-select-max-width))`，在消费处求值。默认渲染不变（根值仍为 20rem 继承自 `--caomei-select-max-width`；触摸密度下 `--caomei-select-max-width: none` 直接生效）。例外清单注释更新为三个钩子（`card-bg` / `date-picker-max-width` / `multi-select-max-width`）。
- `test/contracts/disclosed-variable-declarations.test.ts`：集中声明面 10 → 9；新增「`--caomei-multi-select-max-width` 不得在根 / 触摸密度块声明 + 组件保留回退链」断言；12 个已披露变量集合不变。
- `test/e2e/form.e2e.ts`：新增「纵向节奏覆盖契约」用例——祖先设置 `--caomei-form-item-gap: 10px` 同时带动标签与消息；再设 `--caomei-form-item-message-gap: 3px` 仅消息变化；再设 `--caomei-form-item-label-gap: 2px` 仅标签变化；移除后回到 4px。锁定 F1 涉及的子树覆盖与回退语义。
- `test/e2e/density.e2e.ts`：新增「`MultiSelect` 上限跟随祖先 `--caomei-select-max-width`（含触摸密度轴）」用例——默认 320px；祖先覆盖 `100%` 后字段宽度等于容器宽；直接设置 `--caomei-multi-select-max-width: 12rem` 得 192px（优先级更高）；祖先 `data-density="touch"` 时跟随 `none`。修正前该用例在第二步失败（字段仍为 320px）。

## 3. 文档（M1-3）

- `docs/design/theming.md` §4.2：集中声明 10 → 9，`--caomei-multi-select-max-width` 移入「有意不集中声明」例外（含原因与覆盖写法），「两个例外」改「三个例外」。
- `docs/components/form.md` / `docs/i18n/en-US/components/form.md`：样式定制节补充 1.8.0+ 覆盖注意——选择器级负 `margin-top` 会覆盖新的 `margin` 声明，请改用 `--caomei-form-item-message-gap`；分组钩子与历史钩子在组件元素处求值，可挂任意祖先。
- `docs/components/multi-select.md` / `docs/i18n/en-US/components/multi-select.md`：样式定制节补充上限覆盖说明（`--caomei-select-max-width` 联动、`--caomei-multi-select-max-width` 优先）。

## 4. 验证

| 项 | 结果 |
| :--- | :--- |
| `npx vitest run test/contracts/disclosed-variable-declarations.test.ts test/contracts/form-rhythm.test.ts` | 2 文件 / 9 例通过 |
| `npx playwright test test/e2e/form.e2e.ts test/e2e/density.e2e.ts --project=desktop` | **8 passed**（含新增 2 例） |
| F2 负向对照（临时恢复 `HEAD:src/styles/theme.css` 根声明，实跑 `density.e2e.ts -g MultiSelect`） | 失败：`Expected "100%" / Received "320px"`；恢复修正后主题通过（判别力实证） |
| `pnpm governance:check` / `pnpm docs:check` / `lint-md` | 通过 |
| `pnpm check:design` / `pnpm check:overlay-z-index` | 通过（在 `governance:check` 内） |

## 5. 边界与后续

- 未修改下游仓库。`momei` 在下一次升级后可移除冗余的 `--caomei-multi-select-max-width: 100%`（祖先 `--caomei-select-max-width` 已可直接带动）；`caomei-auth` 的 `--caomei-form-item-message-gap: 0.25rem` **需保留**（标签 8px 与消息 4px 不同，移除会回退为 8px），旧选择器级负 margin 已在 `889973d7` 移除，无需再动。
- 其余集中声明钩子（`--caomei-card-border` 等）同样在根处求值；不在 F2 范围内，未改动，后续如出现下游反馈再逐项评估。
- **发布扫描归因**：`diff-consumer-impact` 以声明面扫描，会把 `--caomei-multi-select-max-width` 的根声明移除报为 `tokens.removed` / `breaking: 1`；该钩子仍在组件内消费且回退链不变，不构成破坏性变更，已在本记录登记，下一次发布前复核时按非破坏性归因。

## 6. Review Gate

- 独立 reviewer（`code-reviewer`，`quick`）R1 **Pass**（0 blocker / 3 warning / 5 suggest）；warning（下游 workaround 处置措辞、进度同步、`diff-consumer-impact` 归因）与 suggest 已按建议修正，R2 终态复核见报告 `artifacts/review-gate/2026-12-20-phase66-m1-style-hooks-review.md`。
