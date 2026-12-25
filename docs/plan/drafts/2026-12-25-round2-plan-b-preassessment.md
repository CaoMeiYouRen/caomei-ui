# 2026-12-25 方案 B 预评估：Compat 扩面、下游状态、可选 API 判定与 N4 Drawer

> **性质**：只读评估与决策材料（`docs/plan/drafts/`）；**2026-12-25 后续**：用户通过收件箱决策卡（`dig_963799ec` / `dec_80c0f3fd`）选择**「方案 B + 两仓最低面扩面（推荐）」**，已登记 [Phase 68 登记批次](../../design/governance/2026-12-25-phase68-registration.md)；本文保留预评估证据与规划期基线，N1–N4 裁定结果以登记批次为准（N1 方案 B、N2 两仓最低面扩面、N3 可选 API 全留、N4 条件项未触发）。
> **初稿边界**：初稿为只读评估与决策材料，未登记阶段、未改 `docs/plan/todo.md` 当前阶段、未改 Backlog 裁决状态、未改 Downstream Compat 工作流 / 矩阵 / 契约测试、未改公共 API / 组件 / 样式、未改下游仓库、未触发 workflow_dispatch、未发布。
> **基线**：本地 `master @ 2bb2859e`（`origin/master @ 8058c086`，本地领先 1 个未推送提交 `2bb2859e`＝2026-12-25 周审计记录，来自上午审计会话；工作区干净）；`latest = 1.9.0`（2026-12-20 发布，tag `v1.9.0`）；`v1.9.0..HEAD` 共 **43** 个未发布提交（origin 42 + 本地 1；无 `feat` / breaking，按 semantic-release 口径为 patch 候选）；**当前无进行中阶段**；open issue / PR = 0 / 0；open Dependabot / Code Scanning 告警 0；2026-12-25 周回归 run `51782597769` success（`8058c086`）；2026-12-25 周审计 `standard` Pass（`lastUiAudit` / `lastSecurityAudit` = 2026-12-25 / pass / `8058c086`，`nextAudit` = 2027-01-01，`lastReleaseUiAudit` = 2026-12-20 pass）。
> **输入**：[2026-12-24 下一阶段规划草案](./2026-12-24-next-stage-planning.md)、[2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md)、[Backlog](../backlog.md)、`.github/workflows/downstream-compat.yml`、`test/contracts/downstream-compat-matrix.test.ts`、[发布指南 §10](../../guide/release.md)、7 家下游只读快照（2026-12-25 20:30–20:33 +08）与既有 2026-12-20 / 12-24 回收记录。
> **边界**：不实现、不立项、不发布；方案 B 中涉及发布的动作仍按[发布指南 §1](../../guide/release.md) 不预排（当前为工作日，且距上次发布未满 5 天，仍需用户另行特别授权）。

## 1. 方案 B 可行性 / 范围复核

### 1.1 未发布与门禁现状（只读）

- **未发布**：`latest = 1.9.0`；`v1.9.0..HEAD` 43 个提交（较 2026-12-24 记录的 28 个新增 15 个，主要为 Dependabot 依赖升级、`fix(deps)` fontkit 3.1.1 类型适配、`2bb2859e` 周审计记录）；分类为 20 docs / 11 build / 5 chore / 3 fix / 2 ci / 2 test，无 `feat` 与 breaking。Phase 67 修复（`9747cf5b` / `beb4415e`）与文档 recipe 仍全部未发布。
- **上游状态**：open issue / PR 0 / 0；open 安全告警 0；2026-12-25 周回归 success（`8058c086`）；周审计 2026-12-25 Pass（`standard` 定向，`deep` 全矩阵与真机仍见其记录 §6）；`lastReleaseUiAudit` 仍为 2026-12-20。
- **发布**：不在本轮规划/评估范围；任何发布动作须用户另行特别授权且满足窗口日与 ≥5 天最小间隔后再单独评估；本评估不预排 1.9.1 或任何发布说明。
- **无新增上游缺陷**：本轮 7 家下游只读回收未发现新的组件库缺陷；`Drawer` 视觉盒 21.3px 仍为单仓观察（见 §5）。

### 1.2 方案 B 原子条目复核

| 条目 | 2026-12-24 定义 | 2026-12-25 复核 | 结论 / 调整建议 |
| :--- | :--- | :--- | :--- |
| **M1-1**（固定）Compat 扩面只读确认 | 只读确认 `rss-impact-next` / `afdian-linker` 公开可检入、默认分支、包管理器/Node、`typecheck` / `build` 与关键流/视觉能力，按能力矩阵条件接入或登记未覆盖 | 预检已完成（§2）：两仓 PUBLIC、默认 `master`、pnpm 11、`typecheck` + `build` 可直接接入；关键流/视觉受工作流缺少浏览器安装与固定字体环境约束，需另判 | **仍成立，细化**：若 N2 批准扩面，M1-1 剩余实施仅为按用户裁定做矩阵登记 + 同步工作流头注释/契约测试/发布指南 §10 中英（最低 `typecheck` + `build`）；关键流/视觉若接入须另立「Compat 浏览器/字体能力」切片，不并入 M1-1 |
| **M1-2**（固定）下游升级反馈回收与 Backlog/草案同步 | 只读回收 7 家最新 HEAD / 版本 / 升级状态 / workaround 残留并同步 | 本轮已刷新 7 家快照（§3）；3 家 1.9.0、3 家 1.8.0、1 家 1.7.0；无新增上游缺陷；`afdian-linker` T4 完成、`rss-impact-next` 阶段 3 完成、`caomei-todo` M8 / M9 归档（仍 1.8.0） | **仍成立**；快照需按后续时点继续刷新，不能把未升级写成已解决 |
| **M1-3**（固定）`local-super-agent` 身份与升级只读确认 | 确认正式下游身份 / remote / 升级到 1.8/1.9 阻碍与 workaround 迁移 | 仍 `^1.7.0`、无 git remote、工作区 6 项在途（2026-12-25 20:32）；Toast 300ms 去重、≤900px CSS、4 个 Dialog 本地 `submitting` 约束未迁；`docs/plan/backlog.md:161` 的「caomei-ui 会话卡住」是 Gateway 看门狗缺陷、不是组件库缺陷 | **仍成立**；无 remote 使其无法进入上游 Compat；升级阻碍为身份待确认 + 缺 remote + 1.7→1.9 回归与 workaround 迁移排期；不改变 Backlog 观察状态 |
| **M2-1**（固定）可选 API 多仓判定表 | 对 N9 / N4 / N10 / N11 / N2 / N3 汇总 7 家证据、≥2 家需求、workaround、最小 API 与风险，输出升/留/弃判定表 | 本评估 §4 已产出草稿判定表：**6 项全部建议「留」**，无一项达到「≥2 家明确请求新 API」；D2 维持条件项 | **仍成立**；若立项，可直接以本表为输入并补「用户裁定」列；本轮不实现任何 API、不改 Backlog 裁决 |
| **M1-4**（可选）下游候选池同步 | 若 `momei` 候选 H、`caomei-todo` / `dependfix` 启动 1.9 升级则只读回收 | 当前触发点：`momei` 候选 H 仍待用户选定；`caomei-todo` M9 归档后 C4–C7 未授权；`dependfix` 仍 1.8.0；`afdian-linker` T4 收尾在途；`rss-impact-next` 阶段 3 完成待发布授权 | **仍成立（可选/条件）**；依赖下游阶段决定，不主动推进 |
| **M2-2**（条件）`Drawer` 关闭按钮视觉盒评估 | 仅在用户解除 Backlog §1.5 触发条件时纳入 | 触发条件未命中（§5）：仅 `caomei-todo` 单仓、下游 `deferred`、已有 `caomei-hit-target`（命中区口径 ≥24px）；无严格视觉盒审计或第二家反馈 | **默认不触发、不计入固定原子**；若 N4 解除条件，最小评估 0.5–1 人日 |

### 1.3 与 2026-12-24 草案的事实差异 / 调整依据

- **未发布提交**：28 → 43（仍无 feat / breaking；patch 候选），不影响「不发布」边界，但若未来授权发布，升级说明需覆盖依赖/工具链与 `fontkit` 适配提交。
- **发布前门禁读数已更新**：周回归由 2026-12-20 变为 2026-12-25 success（`8058c086`）；周审计 2026-12-25 Pass、`nextAudit` 为 2027-01-01；仅作现状记录，不构成发布提议。
- **下游推进**：`afdian-linker` T4（T4a–T4d）已完成，但工作区有 28 项未提交（认证页组件/样式、对比度单测、视觉基线与审计截图在途）；`rss-impact-next` 阶段 3 已正式立项并完成 3S-A ~ 3D（2026-12-25，发布授权待用户）；`caomei-todo` M8（12/12）与 M9（10/10，2026-12-25）均已归档、无进行中阶段，仍 1.8.0；`local-super-agent` HEAD 更新为 `32b92e1`，仍 1.7.0、无 remote、工作区 6 项在途。
- **Compat 预检新事实**（影响 M1-1 范围）：`afdian-linker` 的 `tests/e2e/*.ts` 实为 vitest 单测（3 个 node 环境 + 1 个 happy-dom，随 `pnpm test` 运行），没有浏览器关键流脚本；`rss-impact-next` 无独立 `test:visual` 脚本，其视觉证据在 `test:e2e` 内（截图 + 无溢出断言，不做像素基线比对）；`momei` 能跑关键流/视觉是因为其 wrapper 脚本内部执行 `playwright install`，而两仓脚本不自动安装浏览器——这是工作流能力问题，不是下游缺陷。
- **方案 B 结论**：仍成立且无需改变结构；建议实施时把 M1-1 的口径改为「预检已完成，按 N2 裁定做最低条件登记；关键流/视觉接入另立切片」；M2-1 以本评估 §4 为输入。固定原子仍为 **M1-1、M1-2、M1-3、M2-1（4 个）**，可选/条件仍为 **M1-4、M2-2（2 个）**。

## 2. M1-1 Compat 扩面只读预检（重点）

> 依据：`.github/workflows/downstream-compat.yml`、`test/contracts/downstream-compat-matrix.test.ts`、[发布指南 §10](../../guide/release.md)，以及对 `/root/projects/rss-impact-next`、`/root/projects/afdian-linker` 的只读读取（2026-12-25 20:30–20:33 +08）。**未修改下游、未改工作流/矩阵/契约测试、未触发 workflow_dispatch、未运行两仓测试/构建**。

### 2.1 两仓条件与当前矩阵契约对照

| 检查项 | `rss-impact-next` | `afdian-linker` | 判定 |
| :--- | :--- | :--- | :--- |
| 仓库公开 / 默认分支 | `CaoMeiYouRen/rss-impact-next`，PUBLIC，默认 `master`（`gh repo view` 只读确认） | `CaoMeiYouRen/afdian-linker`，PUBLIC，默认 `master` | **满足**上游 checkout（公开仓库无需额外凭据） |
| 包结构 / 包名 | 根包 `rss-impact-next`（`private: true`，单包，无 workspace 子包），`packageManager: pnpm@11.28.5`，lockfile 9.0 | 根包 `afdian-linker`（`private: true`，单包），未声明 `packageManager`，lockfile 9.0 | 两仓均为根包，可作为 `--filter <target-package>` 目标；上游工作流 pnpm 版本取自 caomei-ui 的 `packageManager`（`pnpm@11.17.0`），与两仓 pnpm 11 / lockfile 9.0 兼容性需真实 run 验证 |
| Node `engines` | `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0` | 当前工作流用 `node-version: 'lts/*'`；预计 24.x LTS 满足两仓范围，**需真实 run 确认**（若 `lts/*` 落到不满足的版本将直接在 typecheck/build 失败） |
| `caomei-ui` 版本 | `1.9.0`（精确，lock `1.9.0`） | `^1.9.0`（lock `1.9.0`） | 均满足工作流 override（`pnpm --filter <pkg> add caomei-ui@$VERSION --config.minimumReleaseAge=0`）；rss 的 `minimumReleaseAgeExclude` 含 `caomei-ui@1.9.0`，与工作流 `pnpm_config_minimum_release_age=0` 不冲突 |
| setup | `postinstall: nuxt prepare`；建议 `setup-command: pnpm exec nuxt prepare` | `postinstall: nuxt prepare`；建议 `setup-command: pnpm exec nuxt prepare` | 与 `caomei-auth` / `caomei-todo` 同形态 |
| `typecheck` | `nuxt typecheck` | `nuxt typecheck --noEmit` | 可直接登记为 `typecheck-command` |
| `build` | `nuxt build` | `nuxt build` | 可直接登记为 `build-command`；两仓产物均含 `.output/server/index.mjs`（E2E/视觉脚本依赖） |
| 关键流（Browser E2E） | `test:e2e` = `playwright test`：`playwright.config.ts` 3 个 project（desktop-1440 / tablet-768 / mobile-390），webServer 为 `pnpm run build && node .output/server/index.mjs`；37 个源测试、84 passed 记录（含 a11y/视觉截图）；`test:a11y` = `playwright test --grep @a11y` | **无浏览器关键流脚本**：`tests/e2e/*.ts` 共 4 个文件为 vitest 单测（3 个 `@vitest-environment node` + 1 个 `@vitest-environment happy-dom`，随 `pnpm test` 运行，不驱动真实浏览器） | rss 具备关键流能力但**需 Chromium 安装**；afdian 关键流未覆盖（无该命令） |
| 视觉回归 | **无 `test:visual` 脚本**；`tests/e2e/*-visual.spec.ts` 只做全页截图工件 + 无横向溢出断言，不做像素基线比对 | `test:visual` = `pnpm build && node scripts/testing/visual-baseline.mjs`：`playwright-core` 启动真实 Chromium + 本地 `.output/server/index.mjs` + 浏览器 API mock；72 张基线（18 页 × zh/en × light/dark）；每次调用只跑一个主题/语言矩阵，默认 zh/light 18 张；`test:a11y` = `node scripts/testing/a11y-audit.mjs`（68 次 axe 扫描 + 对比度/响应式） | 两仓视觉能力形态不同：rss 无像素基线；afdian 视觉可用但有环境/矩阵约束；`test:a11y` 不是关键流也不是视觉像素回归，当前矩阵无对应字段 |
| 依赖 / 浏览器 / 字体 / 夹具 / 凭据阻塞 | **Chromium**：脚本不自动安装（其自身 CI `test.yml` 显式执行 `pnpm exec playwright install --with-deps chromium`）；当前 Compat 工作流无该步骤 → 直接 `pnpm test:e2e` 会因缺浏览器失败。**数据/凭据**：临时 SQLite（`test/.tmp/e2e.db`）、本地 fixture HTTP 服务、固定测试密钥/`ensureDatabase`，无外部凭据。**字体**：不依赖像素基线，仅截图工件与溢出断言，字体阻塞低。**耗时**：其 CI（含 install/check/lint/typecheck/build/test/e2e）约 8 分钟；E2E 3 视口需预留时间 | **Chromium**：`resolveBrowserExecutable()` 按 env / bundled / `~/.cache/ms-playwright` 查找，不自动安装 → 当前工作流缺浏览器安装步骤。**字体**：`tests/visual/README.md` 明确基线在含 `Noto Sans CJK` 与 `DejaVu` 的构建容器采集，其他机器需固定同等字体环境（或同一容器镜像），否则易出现字体回退像素差；上游 ubuntu-latest 不保证。**矩阵**：完整 72 张需 4 次调用（zh/en × light/dark），默认单次仅 zh/light。**重复构建**：`test:visual` 自带 `pnpm build`。**工作区基线**：当前 HEAD `8cc1a57` 工作区 28 项未提交（认证页组件/样式、`tests/unit/contrast.spec.ts`、20 张视觉基线 PNG、`layouts/blank.vue` 与未跟踪审计截图在途）→ 以当前默认分支跑视觉基线可能因下游自身在途改动失败，需按 revision 归因。**凭据**：视觉/axe 全部浏览器 API mock，无外部凭据 | rss：需在 workflow 增加 Chromium 安装步骤（或把安装写进命令，见 §2.2）；afdian 视觉：缺浏览器 + 固定字体 + 完整矩阵调用，当前不建议接入；工作区在途改动属时点风险 |
| 与当前矩阵契约的关系 | 矩阵条目要求 `critical-command` / `visual-command` 字段存在（允许空串）；`test/contracts/downstream-compat-matrix.test.ts` 的已知下游断言用 `arrayContaining(['dependfix','caomei-auth','momei','caomei-todo'])`，新增条目需同步测试/文件头「未覆盖 + 风险」/发布指南 §10 中英 | 同左 | 本轮不修改任何矩阵/契约；若 N2 批准扩面，按 §2.2 落地 |

### 2.2 条件接入建议（待 N2 裁定；本轮不改矩阵）

1. **最低接入（建议，当前契约可直接表达）**：
   - `rss-impact-next`：`repository: CaoMeiYouRen/rss-impact-next`、`target-package: rss-impact-next`、`setup-command: pnpm exec nuxt prepare`、`typecheck-command: pnpm typecheck`、`build-command: pnpm build`。
   - `afdian-linker`：`repository: CaoMeiYouRen/afdian-linker`、`target-package: afdian-linker`、`setup-command: pnpm exec nuxt prepare`、`typecheck-command: pnpm typecheck`、`build-command: pnpm build`。
   - 若按最低面接入，`critical-command` / `visual-command` 需留空，并在工作流文件头「未覆盖 + 风险」、发布指南 §10 中英与（必要时）契约测试中**逐条登记未覆盖原因与风险**（参照 `caomei-todo` 口径）：rss「有 `test:e2e` / `test:a11y` 能力但工作流未安装 Playwright Chromium；E2E 不依赖外部凭据」；afdian「无浏览器关键流脚本；`test:visual` / `test:a11y` 需 Chromium 与固定 CJK 字体环境，且完整 72 张需 4 次矩阵调用、当前下游工作区有未提交基线」。
   - 真实 run 不在本轮执行；首次真实 run 留至用户授权 `workflow_dispatch` 或未来发布自动触发，并按下游 revision（SHA）归因。
2. **条件接入（需要用户另行裁定并立 workflow 能力增强切片，不应塞入 M1-1）**：
   - **通用浏览器准备**：为矩阵增加显式 `playwright install --with-deps chromium` 步骤（或按仓声明安装命令）后，`rss-impact-next` 的 `critical-command` 可考虑 `E2E_SKIP_BUILD=1 pnpm test:e2e`（复用上游 build；超时建议 ≥30–45 分钟，覆盖 3 视口 84 个执行）；`test:a11y`（`playwright test --grep @a11y`）可作为附加项但当前矩阵字段不表达。
   - **afdian 视觉**：若未来要覆盖，需固定字体环境（如统一容器镜像或安装 `Noto Sans CJK`/`DejaVu`）、Chromium 安装、并按 `--theme`/`--locale` 完整调用四个矩阵（或明确登记只覆盖 zh-light 18 张的降级口径，且不得读成已全覆盖）；同时需等待下游把工作区改动提交、基线稳定。**当前不建议纳入**。
   - **afdian `test:a11y`**：属于无障碍审计，若要纳入需扩展矩阵契约（当前仅有 `critical-command` / `visual-command` 两字段）与契约测试；本轮不纳入。
3. **预检结论**：两仓均满足「公开 + 默认 `master` + pnpm 11 + 最低 `typecheck` + `build`」条件；**可条件接入最低面**。关键流/视觉要真覆盖存在工作流能力缺口（浏览器安装、固定字体、矩阵调用形态），按「未覆盖 + 风险」登记或另立切片，**不能把本次预检读成已覆盖**。

## 3. 下游状态（2026-12-25 20:30–20:33 +08 只读快照）

> 各仓为逐仓只读时点读取，采集期间有下游继续推进（`caomei-todo` 20:31 新提交并变干净；`local-super-agent` 在途项增至 6 项）；本表为末次读取记录。工作区脏仅作时点观察，不构成验收证据；下游引用路径为外部仓相对路径。

| 下游 | HEAD（时间）/ 工作区 | `caomei-ui` 版本（lock） | 升级 / 推进状态 | workaround 与上游相关项 |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | `8671b098`（12-23 17:23）；工作区干净 | `1.9.0`（lock `1.9.0`） | 已在 1.9.0；550 条视觉基线全部通过、UI-03 真实浏览器复测通过；本轮无新增上游缺陷 | `components/admin/oauth/create-application-dialog.vue:412-413` 的 `--caomei-multi-select-max-width: none` 仍可移除；`dialog-layers.ts` 显式 1003/1005 按既有契约保留 |
| `momei` | `764fb9e1`（12-24 18:05）；工作区干净 | `^1.8.0`（lock `1.8.0`） | 仍 1.8.0；下一阶段候选 H（1.9.0 升级与 1.8.0 绕过收敛）仍待用户选定；`eslint-config-cmyr` 已 3.0.0；无新增上游缺陷 | `pages/admin/migrations/link-governance.scss` 的 `--caomei-multi-select-max-width: 100%` 与深选择器等仍待升级后收敛；`components/installation/step-health-check.vue:148` 使用 `--caomei-progress-spinner-size: 50px`（现有 CSS 变量） |
| `dependfix` | `cc09e178`（12-25 18:32）；工作区 12 项未提交（治理/规划归档文档在途） | `1.8.0`（lock `1.8.0`；`apps/platform`） | 仍 1.8.0，无 1.9.0 升级排期；无新增上游缺陷 | `_caomei-tokens.scss` 双 max-width、`pr-checks.vue:644-645` / `alerts.vue:638-654` 深选择器仍在；`apps/platform/app/pages/index.vue:58` 使用 `--caomei-progress-spinner-size: 40px`；`pages/repos/index.vue:100` 有 `remapSelectionById` 本地重映射 |
| `caomei-todo` | `ef9fb554`（12-25 20:31）；工作区干净（采集早期曾有在途文档/脚本，已提交） | `^1.8.0`（lock `1.8.0`） | 仍 1.8.0；M8（12/12，12-24）与 M9（10/10，12-25）均已验收归档，**当前无进行中阶段**；下阶段候选 C4–C7 未授权；Drawer 观察仍 `deferred`；无新增上游缺陷 | 升级 1.9.0 后 B10 全屏 Dialog 可用 `maximizable`；`components/task-detail-view.vue:1341` 的 `--caomei-select-max-width: none` 可按需复核；B41 hydration 属下游、`deferred`；B03 真机未验 |
| `afdian-linker` | `8cc1a57`（12-24 22:29）；工作区 28 项未提交（认证页组件/样式、对比度单测、20 张视觉基线 PNG、`layouts/blank.vue` 与未跟踪审计截图在途） | `^1.9.0`（lock `1.9.0`） | 已在 1.9.0；T1–T4 全部完成（T4a–T4d 收口；生产 DB 变更窗口/真实演练、CI 浏览器/axe 资源等人工项保留）；无新增上游缺陷 | `pages/admin/plans.vue:109-121` Switch 用 disabled + 同格 `CaomeiProgressSpinner size="sm"` 绕行；`pages/checkout.vue:102-112` Textarea `maxlength=200` + 手动 `remark.length/200` 计数；`progress-spinner-size` CSS 变量 7 处（128/64/16px）；`pages/admin/plans.vue:780` select 宽度覆盖 |
| `rss-impact-next` | `c73788f4`（12-25 02:35）；工作区干净 | `1.9.0`（lock `1.9.0`） | 已在 1.9.0；**阶段 3 已正式立项并完成**（2026-12-24 授权，3S-A、3S-B、3A、3B、3C 与 3D 全部完成，2026-12-25；发布授权待用户确认）；无新增上游缺陷、无上游 workaround | `test:e2e` 84 passed（3 视口，含 a11y/视觉）；`components/…` 仅业务性 `--caomei-select-max-width` 覆盖；数据迁移到 caomei-ui 1.9.0 无遗留上游项 |
| `local-super-agent` | `32b92e1`（12-25 20:06）；工作区 6 项未提交（`src/` 在途）；**无 git remote** | `^1.7.0`（lock `1.7.0`） | 仍 1.7.0；未做 1.8 / 1.9 升级评估；正式下游身份未确认（无 remote，无法进入上游 Compat）；近期推进 Phase F（F0/F2 完成，F1 待维护窗口）与 P1 运行时基线；无新增上游缺陷 | Toast 300ms 本地去重（`app/utils/error-toast.ts:26`）+ ≤900px 左上定位 CSS（`app/assets/css/main.css:94-115`）仍在；4 个 Dialog（`project-publish-dialog.vue` / `github-import-dialog.vue` / `batch-preview-dialog.vue` / `project-create-dialog.vue`）仍用本地 `submitting` 约束；`docs/plan/backlog.md:161` 的 caomei-ui 会话看门狗条目属 Gateway 缺陷，不是组件库缺陷 |

**分类摘要**：已升级 1.9.0 = 3 家（`caomei-auth` / `afdian-linker` / `rss-impact-next`）；仍 1.8.0 = 3 家（`momei` / `dependfix` / `caomei-todo`）——**下游未升级，不是上游真实缺口**；仍 1.7.0 = 1 家（`local-super-agent`，身份/remote 待确认）。本轮无新增已确认上游缺陷；`caomei-todo` / `dependfix` / `afdian-linker` / `local-super-agent` 的工作区在途改动只作时点观察，后续需按最新 SHA 复核。

## 4. M2-1 可选 API 多仓判定表（只读，不实现）

> 判定标准：需求面（≥2 家明确需求 / 多仓复写 / 单仓）＋现有 workaround 或文档 recipe 覆盖度＋最小 API 设计与风险。7 家为 §3 所列下游；不修改公共 API、不修改 Backlog 裁决状态。

| 候选 | 7 家下游证据（2026-12-25 只读） | 现有 workaround / 可收敛点 | 是否 ≥2 家或明确需求 | 最小 API 设计 / 风险 | 建议 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **N9** `DataTable` 受控 selection 可选 API（`selectionKey` / helper） | 4 家在 1.8/1.9 使用受控 selection：`dependfix`（`apps/platform/app/pages/repos/index.vue:52,100,429-439`，`remapSelectionById` 按 id 重映射）；`caomei-auth`（`pages/admin/users.vue:118-132,350-368`，`mergePageSelection` + `visibleSelection` 按 id 过滤）；`rss-impact-next`（`pages/articles.vue:53,81,119,319,329`，`selectedIds` 按 id 计算，`loadArticles()` 重置 `selected=[]` 并接受刷新后清空）；`momei`（`components/admin/ai/task-list.vue:58,68,220`，本地 `v-model:selection`，无跨页重映射需求）；其余 3 家未用受控 selection | 2 家（dependfix / caomei-auth）已各自写父级 id 重映射 helper；rss 选择重置可接受；Phase 67 M2-3 已交付文档 recipe（按 `rowKey` 重映射） | **无下游提出新 API**；有 2 家本地复写，但均未要求 props/helper | 最小设计：`selectionKey?: keyof T \| ((row: T) => PropertyKey)` 或导出 `remapSelectionByKey` helper；风险：会改 `DataTable` 受控选择核心匹配语义（当前按对象身份，`data-table.vue:416-430`），涉及单选/多选/全选、自定义 rowKey、SSR、类型与既有测试面，设计与回归成本明显高于 helper 表面 | **留**（保持 Backlog；不实现；若后续出现第 3 家复写或用户明确要求，再单独做 API 设计与验收） |
| **N4** `ProgressSpinner` 任意数值 / CSS 长度 `size` | `afdian-linker` 7 处 CSS 变量覆盖（`--caomei-progress-spinner-size`：128px×2、64px×4、16px×1）；`momei` 2 处（`step-health-check.vue:148` 50px、`link-governance.scss:143` 2.5rem）+ 内置 `size="sm"` 用法；`dependfix` 1 处（`pages/index.vue:58` 40px）；其余 4 家无需求 | 现有 `--caomei-progress-spinner-size` / `-stroke` 与 `size` 档位已覆盖 3 家实际用法；Phase 67 M2-2 已交付根作用域文档示例 | 只有 `afdian-linker` 有 64/128 历史需求，且已被 CSS 变量覆盖；**无 ≥2 家请求新 API** | 最小设计：放宽 `size` 为 `number \| CSS length`（保持内置档位）；风险：props 类型/默认值、`stroke` 比例、文档与视觉基线、与 CSS 变量优先级；收益低（3 家已用 CSS 变量） | **留**（不新增 API；CSS 变量与文档已覆盖） |
| **N10** `Dialog` `busy` prop | `local-super-agent` 4 个对话框（`project-publish-dialog.vue:11,126`、`github-import-dialog.vue:13,91`、`batch-preview-dialog.vue:13,115`、`project-create-dialog.vue:10,100`）以本地 `submitting` + 按钮 disabled/loading 防提交中误操作；其余 6 家未提出（虽有 2–39 个 Dialog 使用，无 `busy` 请求） | Phase 67 M2-4 已交付 `submitting` 绑定 recipe（`:closable` / `:close-on-overlay` / `:close-on-esc` + 按钮禁用）；local-super-agent 仍 1.7.0 未迁 | 仅 1 家、无新增请求 | 最小设计：`busy?: boolean` 统一阻止关闭/Esc/遮罩并暴露 `aria-busy`；风险：与既有 `closable` / `closeOnOverlay` / `closeOnEsc` 优先级、受控关闭事件语义、焦点管理及多仓默认行为变化 | **留**（保持 Backlog；recipe 已覆盖；无新增请求方） |
| **N11** `Toast` `dedupeKey` / `update` API | 仅 `local-super-agent`：`app/utils/error-toast.ts:26` `ERROR_TOAST_DEDUPE_WINDOW_MS = 300` + `app/composables/use-console-error-toast.ts:12` 300ms 去重；`app/assets/css/main.css:94-115` ≤900px 左上定位覆盖；其余 6 家仅常规 `useToast`，无去重/更新需求 | Phase 67 M2-4 已交付 300ms 本地去重与 ≤900px 定位 recipe；TOAST 现有 `show/info/success/warning/danger/dismiss/clear` 可继续使用 | 仅 1 家、无新增请求 | 最小设计：`ToastOptions.dedupeKey?: string`、`toast.update(id, patch)`；风险：去重时机/同 key 不同 tone、自动关闭计时重置、`dismiss` 幂等、SSR/多 Provider 实例与现有 `id` 语义 | **留**（保持 Backlog；recipe 已覆盖） |
| **N2** `Switch` `loading` | 仅 `afdian-linker`：`pages/admin/plans.vue:109-121` 启用开关用 `:disabled="Boolean(row._enabling)"` + 同格 `CaomeiProgressSpinner size="sm"`（16px）绕行；其余 6 家无需求 | 组合 `disabled` + 同格 spinner 可行；文档未专门示例 | 仅 1 家、无新增请求 | 最小设计：`loading?: boolean` 时禁用交互、`aria-busy`、显示指示器且不触发 `change`；风险：与 `aria-checked`/可访问名、`change` 抑制、触控尺寸与视觉密度 | **留**（保持 Backlog 观察；单仓、低价值） |
| **N3** `Textarea` / `Input` `showCount` | 仅 `afdian-linker`：`pages/checkout.vue:102-112` 用 `maxlength="200"` + 手动 `.remark-count` 显示 `remark.length/200`；`pages/admin/plans.vue:375-382` 描述文本域未设上限；其余 6 家无需求 | 原生 `maxlength` 已透传，手动计数可行；a11y 播报策略（`aria-live`/`aria-describedby`）未定 | 仅 1 家、无新增请求 | 最小设计：`showCount?: boolean` + `maxlength` 显示计数；风险：超限输入策略、计数字样与布局/i18n、disabled/readonly/无上限形态、屏幕阅读器播报 | **留**（保持 Backlog 观察；单仓、低价值） |

- **汇总**：6 项中 **0 项达到「≥2 家明确请求新 API」**；N9 有 2 家本地 id 重映射实现、N4 有 3 家使用 CSS 变量但均无新 API 请求；N10 / N11 / N2 / N3 均仅 1 家且已有本地绕行或文档 recipe。**全部建议「留」**，本轮不实现任何 API；若用户希望升某项（尤其 N9），需另列 API 设计、兼容性评审与独立验收，不能以本预评估替代。
- **D2 面板 `visualViewport`**：属条件项而非可选 API；本轮 7 家只读快照未发现新的页面级/真机证据，维持[Backlog](../backlog.md) 条件项、不纳入方案 B。

## 5. N4 `Drawer` 条件项复核

- **触发条件**（[Backlog](../backlog.md) §1.5）：`Drawer` 关闭按钮视觉盒 21.3px；**触发条件 = 严格视觉盒审计或第二家下游反馈**，默认维持升级时复核、不单独修复。
- **当前事实（只读）**：仅 `caomei-todo` 一家记录 `docs/audits/2026-12-24-ui-sidebar-layout.md:41,56`：关闭按钮视觉盒 **21.3×21.3px**，组件自带 `caomei-hit-target` 不可见扩展（实际命中区口径 ≥24px），**非本轮回归**，下游记 `deferred`（载体：后续升级 caomei-ui 或登记上游候选时复核）；其余 6 家无同类反馈；未发现新的严格视觉盒审计证据。`caomei-todo` 当前仍 1.8.0（M9 归档后未升级）。
- **判定**：触发条件**仍未命中**；默认不纳入方案 B 固定原子、不单独评估。
- **若用户解除条件（N4=解除）**：最小评估 0.5–1 人日——复核命中区与视觉盒来源（`getBoundingClientRect` / `elementFromPoint` / 现有 hit-target 契约）、必要时最小样式调整（不改其他组件、不扩大 44px 默认控件）、Drawer 视觉基线/E2E 逐张归因与文档；仅 Chromium 证据，真机另列。本轮未做任何组件/样式/基线修改。

## 6. N1–N4 待用户裁定摘要

> 依规划规范 §3.10，关键提问仍为 4 项（≤5）；本表只汇总证据、推荐与残余风险，**N1–N4 均未裁定**。

| 编号 | 问题 | 证据摘要 | 推荐 | 备选 | 残余风险 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **N1** | 下一阶段是否立项、采用哪个方案与容量？ | 方案 B 的 4 个固定原子（M1-1 / M1-2 / M1-3 / M2-1）仍成立；M1-1 预检已完成（§2）、M2-1 判定表已在本评估产出（§4）；4 个固定 + 2 个可选（M1-4 可选同步、M2-2 条件项默认不触发）；固定约 2–3 人日、含可选约 3–4 人日 | **方案 B**（下游兼容扩面与可选 API 判定，不发布；2 主线 / 4 固定原子 + 2 可选） | A（仅下游反馈回收）/ C（含可选 API 实现）/ D（不登记、仅阶段外跟踪） | 若后续把 Compat 关键流/视觉或 N9 等 API 纳入，工作量会显著上升，需要另行设计/验收；下游仓库持续移动，需按 revision 归因 |
| **N2** | Downstream Compat 是否扩面到 `rss-impact-next` / `afdian-linker`？是否允许对 `caomei-todo` 做一次 `workflow_dispatch` 首跑？ | 两仓 PUBLIC、默认 `master`、pnpm 11、Node engines 与 `lts/*` 预计兼容、`typecheck` + `build` 可直接接入；rss `test:e2e` 需 Chromium（当前 workflow 未安装）但无外部凭据/字体基线；afdian `test:visual` 需 Chromium + 固定 CJK 字体 + 4 矩阵调用且工作区基线在途；`caomei-todo` 自 Phase 67 M3-1 登记后仍未真实运行 | 先按**最低 `typecheck` + `build`** 条件登记（需 N2 批准），关键流/视觉按「未覆盖 + 风险」逐条登记或另立 workflow 能力切片；`caomei-todo` 首跑待用户授权单次 dispatch（或随未来发布自动触发） | 维持四家矩阵不动；或仅扩面其中一仓；或授权单次 dispatch 验证最低面 | `lts/*` 与两仓 engines 的匹配、首次真实 run 的失败归因、afdian 视觉/字体环境成本、下游工作区漂移、`workflow_dispatch` 需用户明确授权 |
| **N3** | 可选 API（N9 / N4 / N10 / N11 / N2 / N3）与 D2 面板 `visualViewport` 本阶段处理方式？ | §4 判定表：6 项全部建议「留」，0 项 ≥2 家明确 API 需求；N9 有 dependfix / caomei-auth 2 家本地 id 重映射复写但无 API 请求；N4 有 3 家使用 CSS 变量；N10 / N11 / N2 / N3 各 1 家且有 recipe/绕行；D2 无新页面级/真机证据 | 可选 API 仅保留 Backlog 与已有 recipe，本轮不实现；D2 维持条件项不纳入 | 挑选部分 API 进入实现（尤其 N9，需另列 API 设计/回归/验收） | N9 若实现会触及 `DataTable` 受控选择核心语义，成本/回归面易低估；单仓 API 易被过度泛化 |
| **N4** | 是否解除 `Drawer` 关闭按钮视觉盒观察项（Backlog §1.5）的触发条件并作 M2-2 条件评估？ | 仅 `caomei-todo` 单仓、下游 `deferred`、视觉盒 21.3px 且已有 `caomei-hit-target`（命中区口径 ≥24px）；无严格视觉盒审计或第二家反馈 | 默认维持条件项与升级时复核（不占固定原子、不单独评估） | 解除触发条件并纳入 0.5–1 人日条件小切片，按实测决定最小修复或记录不修 | 解除后若改样式需视觉基线逐张归因；21.3px 为既有形态、非回归 |

**默认落定（不单独提问）**：不发布；不自动立项/登记阶段；下游仓库只读；本评估只作为 N1–N4 决策材料与 M1-1 / M1-2 / M2-1 的预检输入。

## 7. 残余风险与证据边界

- **只读边界**：未运行两仓或本仓的测试/构建/视觉（`docs:build` 仅验证本评估文档）；未改下游仓库、未改 `.github/workflows/downstream-compat.yml` 或矩阵、未改 `test/contracts/downstream-compat-matrix.test.ts`、未改 API/组件/样式/Backlog 裁决、未触发 `workflow_dispatch`、未发布。
- **时点性**：下游 HEAD / 工作区为 2026-12-25 20:30–20:33 +08 的逐仓读取，采集期间已有下游提交（`caomei-todo` 由 dirty 变 clean、`local-super-agent` 在途项增加），后续会继续变化；工作区脏仅作时点观察，不作为验收证据。
- **未验证项**：两仓在真实上游 runner 上的 `pnpm i --frozen-lockfile`、Node `lts/*` 与 engines 匹配、`typecheck` + `build`、Chromium/字体环境与真实 E2E/视觉结果均未运行；`rss-impact-next` 阶段 3 完成、`afdian-linker` T4 完成等来自其仓库文档记录，本评估未独立复跑。
- **未覆盖边界**：Compat 新条目首次真实 run 仍待用户授权或未来发布；`afdian-linker` 完整 72 张视觉矩阵的 CI 字体方案未定；`test:a11y` 与关键流不在当前矩阵字段表达内；`local-super-agent` 无 remote/身份待用户确认。
- **本评估不标裁定**：N1–N4 等待用户裁定；`docs/plan/todo.md` 当前阶段与 `docs/plan/backlog.md` 裁决状态保持不变；任何立项、矩阵登记、workflow 能力变更、API 实现或发布动作均需用户后续明确授权。
