# Phase 47 M4-2：三家下游 `1.5.0` 复验读数与 1.4.0 临时写法回收清单

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M4-2**。
> 性质：**复验与回收清单**。只读取下游仓库与 CI 结果，**不修改下游代码**；回收动作由各下游自行执行。
> 口径：本记录的「复验读数」取 `1.5.0` 发布触发的 Downstream Compat run；「临时写法」是下游为适配 `1.4.0` 写入的代码，回收建议针对 `1.5.0` 复核。

## 1. 三仓复验读数

- CI run：`46225224941`（2026-11-29，`Downstream Compat`；读取命令 `gh run view 46225224941 --json jobs`）。
- 下游快照（2026-11-30 只读读取默认分支）：

| 下游 | 仓库 revision | `caomei-ui` 版本 | 关键流 | 视觉回归 | 结论 |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `dependfix` | `731f438` | `apps/platform` = `1.4.0` | 未覆盖（仓库只有 vitest；`inert` 手势在本地手工复核） | 未覆盖（本工作流矩阵留空） | `typecheck` / `build` **success**；两项回归未覆盖 |
| `caomei-auth` | `39e048a` | `1.4.0` | 未覆盖（无 e2e 脚本） | **未覆盖 + 风险**：`test:visual` 内部重新安装，受 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 未含 `1.5.0` 影响，报 `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` | `typecheck` / `build` **success**；视觉回归 **failure（未覆盖）** |
| `momei` | `62edc1b` | `^1.4.0` | `test:e2e:critical` **success** | `test:visual` **success** | 两项均覆盖并 success |

- **结论**：`1.5.0` 未造成三仓构建回归；`momei` 的关键流与视觉回归已实测通过；`caomei-auth` 的视觉回归失败是下游发布年龄门槛导致的**未覆盖**，不是兼容性回归。
- **不可读成已覆盖**：`dependfix` 两项、`caomei-auth` 关键流与视觉均属未覆盖，须在发布记录 §10.1 按风险登记。

## 2. `1.4.0` 临时写法回收清单（交各下游执行）

> 建议动作分三档：**可回收**（`1.5.0` 已具备替代能力，验证后删除）、**应保留**（`1.5.0` 未改变根因）、**待复核**（需下游按自身视觉基线判断）。

### 2.1 `caomei-auth`（`39e048a`）

| 路径 | 1.4.0 写法 | 建议 |
| :--- | :--- | :--- |
| `styles/_form.scss` | `.caomei-button.social-btn { border: … !important; display: flex !important; }` | **待复核**：1.4.0 的双类特异性问题未在 1.5.0 改变；若改用 `:deep()` 或组件钩子能保持视觉，可移除 `!important`，否则保留 |
| `pages/login.vue` | `.login-btn/.social-login :deep(.caomei-button__content) { white-space: normal; }` | **待复核**：1.5.0 未改变 Button 内容 `nowrap`；若长语言视觉基线仍需要换行，保留 |
| `pages/login.vue` | `:deep(.social-btn)` 等祖先命中 | **应保留**：Button 根节点包装层未变，scoped id 仍被截断 |
| `components/theme-toggle.vue` | `:deep(.caomei-button)` 祖先命中 | **应保留**：同上 |
| `components/send-code-button-v2.vue` | 全局选择器承接根类样式 | **应保留**：同上 |
| `pnpm-workspace.yaml` | `minimumReleaseAgeExclude: caomei-ui@1.4.0` | **升级时同步**：升 `1.5.0` 时替换为 `caomei-ui@1.5.0`，否则其 `test:visual` 内部重装仍会被拒 |

### 2.2 `momei`（`62edc1b`）

| 路径 | 1.4.0 写法 | 建议 |
| :--- | :--- | :--- |
| `styles/main.scss` | `.caomei-tooltip-text { vertical-align: top; }` | **待复核**：1.4.0 的包装行盒下行空间若在 1.5.0 仍存在则保留；用 `test:visual` 表头行高读数判定 |
| `pages/admin/comments/index.vue`、`pages/admin/snippets/capture.vue`、`pages/register.vue`、`pages/submit.vue`、`pages/login.vue`、`styles/components/_settings-shared.scss`、`components/admin/admin-floating-actions.vue`、`pages/posts/post-detail.scss` | Button fragment root 的 `:deep()` 父级命中 | **应保留**：1.5.0 未改变 fragment root 形态 |
| `pages/posts/post-detail.scss` | `white-space: normal`（窄屏作者元信息） | **可回收（若与组件无关）**：该规则作用于页面自有文本，不依赖组件库版本；确认后删除或保留均可 |
| `pnpm-workspace.yaml` | `minimumReleaseAge: 60` | **无需改动**：本仓 1.5.0 复验已通过；升级时无需 exclude |

### 2.3 `dependfix`（`731f438`）

| 路径 | 1.4.0 写法 | 建议 |
| :--- | :--- | :--- |
| `apps/platform/tests/e2e/repos-crud.e2e.test.ts` | 展开态给面板外兄弟补 `inert`，改为点击字段内触发器收合面板 | **待复核**：在 `1.5.0` 下重跑该用例；若 `inert` 行为已改变（不再拦截标题点击），恢复点击标题的原路径 |
| `apps/platform/pages/*.vue` 的 `:deep(.caomei-data-table__…)` / `:deep(.caomei-tag__content)` | 表格与标签内容穿透 | **应保留**：1.5.0 未改变内部结构 |

## 3. 回收执行边界

- 本记录**不修改下游仓库**；回收由各下游在自己的仓库内执行并跑各自回归。
- 每项回收前必须先跑该下游的视觉 / 关键流基线；没有基线的下游（`dependfix`）以手工复核为准。
- 回收完成后，下游应在自身治理记录中登记「1.5.0 已回收项」，本仓只保留本清单作为来源。

## 4. 复验缺口

- `caomei-auth` 视觉回归在 CI 内不可覆盖（下游脚本内部重装）；本仓已在发布指南 §10.1 与本节按风险登记，不视为本版已验证。
- 三仓 `package.json` 仍为 `1.4.0` / `^1.4.0`；实际复验由 Downstream Compat 的 override 完成，不表示下游已升级。
