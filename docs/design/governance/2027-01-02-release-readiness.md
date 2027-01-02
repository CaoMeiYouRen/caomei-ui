# 1.9.2 发布预备检查（2027-01-02）

> **时间**：2027-01-02 约 15:40 +08（周六）；**HEAD** = `6b44abe3`（= `origin/master`；基线时工作区干净，本批 4 个文档 / 状态改动见 §7.3）；**latest** = `1.9.1`（2026-12-26 22:03 +08 发布）；**性质**：需求 / 缺口盘点 + 发布前预备检查（pre-release readiness）。**本轮未打 tag、未触发 Release / `pnpm release` / `npm publish`、未改源码 / 依赖 / 配置 / 下游、未 push 本次新文档提交**。发布动作仍须用户明确授权。
> **阶段口径冲突提示**：Phase 70 登记声明「不发布、不预排 1.9.2」，而用户 2027-01-02 指示为 caomei-ui 做发布预备；按[发布指南](../../guide/release.md) §1「阶段决策优先」，是否发布及是否覆盖 Phase 70「不发布」条款须用户明确决定（见 §7）。另：Phase 70 登记的阶段非目标还含「不修改 `audit-state.json`」；本轮发布预备按发版前 UI 审计口径**仅**更新 `lastReleaseUiAudit`（其余字段未动，合规性见 [2027-01-02 发版前 UI 审计](./2027-01-02-release-ui-audit.md) §6），该项覆盖亦请用户一并追认。

## 1. 结论

- **需求 / 缺口盘点**：**无 P0 / 发布阻塞级未实现需求**。Phase 70 方案 A 的 5 条主线（B1 / C1 / C2 / D1 / E1）已全部交付并落档；多年积累的较高优先级未实现项均为**条件项或长期项**（B2 面板软键盘重定位、C2 优化候选、D1 逐行归类、C3 / C5、可选 API、真机 / RTL 等），**本次 release 均不建议纳入**（§2）。
- **发布预备**：预期版本 **`1.9.2`（patch）**；`v1.9.1..6b44abe3` 共 **27** 提交（`fix` 3 / `build` 8 / `chore` 5 / `docs` 11；无 `feat`、无 `!` / `BREAKING` / `Breaking-Review`）；`commitlint` exit 0。
- **门禁**：质量门（`verify:static`）、单测（276 文件 / 4658 例）、覆盖率（Statements 90.88% / Branches 83.25% / Functions 93.30% / Lines 90.24%）、构建与产物（`verify:build`）、治理（`governance:check`）、安全告警（critical 0 / high 0）、审计门禁、API 差分（无破坏）、消费方可见面差分（0 变化）均通过；发版前 UI 审计（`standard`）已完成并更新 `lastReleaseUiAudit`（[2027-01-02 发版前 UI 审计](./2027-01-02-release-ui-audit.md)）；**最终 HEAD 的官方 Weekly Regression 已手动触发并全绿**（run `53263348473`，`6b44abe3`）；发布窗口 / 最小间隔满足（周六、距 1.9.1 约 6 天 17 小时、本周末窗口未发版）；目标版本 `1.9.2` 未被占用。
- **发布条件**：**技术侧具备发布条件**（详见 §4）；**尚需用户拍板 / 授权**：① 是否发布（含是否覆盖 Phase 70「不发布」声明）与 `Release`（`workflow_dispatch`）授权；② 发布窗口 2027-01-02（周六）确认；③ 发布说明落盘 `docs/release-notes/1.9.2.md` + `index.md` 条目；④ API 差分 74 个声明文件内容变化的复核确认；⑤ 本次新增文档提交的 push 与发布后跟踪安排（§7）。

## 2. 需求与缺口盘点（高优先级未实现项与建议）

> 依据：[Backlog](../../plan/backlog.md)（2027-01-02 现状）、[todo](../../plan/todo.md) / [roadmap](../../plan/roadmap.md)、[2027-01-01 规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md)、[2027-01-01 周审计](./2027-01-01-weekly-audit.md)、Phase 69 归档与 Phase 70 各交付记录、7 家下游 2027-01-02 只读快照。重要 / 紧急沿用规划规范 §3.1 双轴（1–5）；估算为人日。

| # | 未实现需求 / 缺口 | 来源与证据 | 重要 / 紧急 | 影响 | 估算 | 本次 release 判断 |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | **B2 `Select` / `DatePicker` 面板软键盘可视视口重定位**（条件项） | 2027-01-01 草案 §3.1；`Select` 144 文件 / 6 家、`DatePicker` 14 文件 / 5 家；Phase 66 M4 记录面板不订阅 `visualViewport`，触发条件「真机反馈或页面级证据」**未满足** | 4 / 3 | 真机软键盘收缩时面板可能越出可视视口；高使用组件 | 证据 0.5–1；条件实施 2–4 | **不纳入本次**（先补页面级 / 真机证据，是否立项待用户拍板；属下一阶段高优先候选） |
| 2 | **C2 优化候选**：根入口 barrel、`@lucide/vue` 31 个图标不可摇树、`data-table.js` 14.5 KB gz、`@vavt/cm-extension` 依赖归位；关联未实施项 **C3**（组件级运行时性能回归，依赖 C1 探针升级）与 **C5**（性能 CI 门禁接入，需改 `.github/workflows/*` 并单独授权） | [C2 记录](./2027-01-02-phase70-m3-1-bundle-audit.md) §3 / §4；整库 gzip JS 411.1 / 430 KB（余 4.4%）、CSS 149.3 / 160 KB（余 6.7%）；独立 Vite 单组件构建仍保留全部 31 图标 | 4 / 3 | 消费方首屏包体（图标映射全量进包）；当前仍在预算内 | 图标按需 1–2 + 兼容评估；其余 2–4 | **不纳入本次**（改动涉导出 / 依赖面，须另批 + 兼容评估；建议列为下一阶段优先候选） |
| 3 | **D1 残余**：7 家下游逐行 B / D / G / N / C 归类与 X 类不可覆盖排序清单；关联未启动项 **D2**（极简模式分级 / 可关视觉层设计，待 D1 + 用户裁定）与 **D3**（样式覆盖出口收敛，D1 逐行归类的后续） | [D1 记录](./2027-01-02-phase70-m4-1-d1-minimal-style-audit.md) §5.4 / §6；已交付静态 F / V / H / X 粗分 + 7 家原始计数（`:deep` `momei` 61、`caomei-todo` 25 行） | 3 / 2 | 覆盖阻力收敛（D3 前置）缺逐行依据 | 0.5–1（只读） | **不纳入本次**（另批只读，非发布依赖） |
| 4 | **可选 API 六项**（N9 `DataTable` selection / N4 `ProgressSpinner` size / N10 `Dialog busy` / N11 `Toast dedupe` / N2 `Switch loading` / N3 `Input showCount`） | Backlog §1.1；Phase 69 M1-4 复核仍 **0 项 ≥2 家明确 API 请求**；均可用文档 recipe / 本地 workaround | 3 / 2（N9）~ 2 / 1 | 少量下游需本地绕行，无阻塞 | 每项 1–3 | **不纳入**（维持延后；新增 API 须多仓需求驱动） |
| 5 | **M2-2 Compat 关键流 / 视觉实施**（Phase 69 条件项） | Phase 69 M2-1 评估：低风险可验证条件不满足、需改 `.github/workflows/downstream-compat.yml` 并单独授权真实 run | 3 / 2 | 下游关键流 / 视觉回归覆盖不足（6 仓仅最低 `typecheck` + `build`，`momei` 另含两项） | 1–3 + 真实 run | **不纳入**（条件不满足 + 依授权边界） |
| 6 | **B3 移动端真机 / 条件项**：真机验收（iOS `dvh` / 触摸惯性 / OTP / 拖拽）、`Drawer` 关闭按钮视觉盒 21.3px（命中区已 ≥24px） | Backlog §1.5；需设备或第二家下游反馈，触发条件未命中 | 3 / 2（真机）、2 / 1（Drawer） | 真机细粒度行为未被自动化覆盖；`Drawer` 为单家 `deferred` | 条件触发另估 | **不纳入**（维持条件项；不伪造真机读数） |
| 7 | 其他条件 / 长尾项：`DatePicker.disabledDates`、Rating 非半星、`CommandMenu`、RTL、`NumberKeyboard` / `FloatingBubble`、滚动容器键盘聚焦、桌面紧凑密度、`aria-busy` 统一、分组虚拟列表动态测量、Image 预览交互态基线、文档站多版本；**零下游使用组件纯对齐组**（`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` / `ContextMenu` / `Menubar` / `Picker` / `Calendar` 等） | Backlog §1.4 ~ §1.11；均无下游页面证据或触发条件未命中 | 1–3 / 1–2 | 无当前下游证据 | 按项另估 | **不纳入**（维持条件项） |
| 8 | **月度 `deep` UI 审计逾期**：`lastDeepAudit` 仍 `2026-12-05`；2027-01-01 月审计日未执行（OpenChamber 月度任务 `enabled: false`） | 2027-01-01 周审计 §6 / §7；`audit-state.json` | 3 / 2（治理债务） | 全视口 / 全组件 / 跨内核 / 真机等 deep 面未覆盖；**不阻断本次发布门禁**（`check:audit-gate` 通过） | 0.5–1 + 启用调度 | **不纳入本次 release**；建议用户拍板尽快补跑并恢复调度 |
| 9 | **SEC-W01**：开发作用域 `glob@14.0.9` 的 2 条 Dependabot 告警（#100 medium `GHSA-ph72-6qx5-m2gq`、#103 low `GHSA-w4g8-mp59-hhc3`） | 2027-01-01 周审计 §5 / §6；三条传递链均为 dev（`@lint-md/cli` / `@vue/test-utils→js-beautify` / `nuxt→nitropack→@vercel/nft`） | 2 / 2 | medium / low，仅开发作用域；按安全规范仅 critical / high 阻断 | 升级 `glob@^15` 跨大版本 0.5–1 | **不纳入本次**（非阻断；随后续 dependfix / 依赖升级批次处理） |
| 10 | **下游侧待响应项**：`caomei-auth` UI-OBS-01 复验（上游修复 `c5116bc1` 在本次 1.9.2 中）；`momei` 页面级反馈与可选 peer `kernel`；`afdian-linker` 性能脚本空闲复测；`rss-impact-next` 无独立像素视觉基线；`local-super-agent` 无 remote / 正式身份未确认；`caomei-todo` B10 / Firefox / Docker 基础镜像 | Backlog §1.8；7 家均已在 1.9.1（2027-01-02 只读快照：`caomei-auth` `863ec8ec`、`momei` `c9c10216`、`dependfix` `8db78cc4`、`caomei-todo` `b8dcabb6`、`afdian-linker` `87699e15`、`rss-impact-next` `871ee440`、`local-super-agent` `0a0056eb`） | 2–3 / 1–2 | 下游侧验证 / 清理，不阻塞本仓发布；UI-OBS-01 将是 1.9.2 下游升级价值点 | 只读复验 0.5–1 | **不纳入代码实现**；发布后跟踪（1.9.2 发布 → Compat 自动 dispatch → 下游升级回归） |

- **Phase 70 交付与发布阻塞**：B1（窄屏边界）、C1（性能基线 / 探针）、C2（包体审计）、D1（极简样式审计）、E1（对标刷新）均已交付；其中 C1 探针**不是**阻断门禁（`check:mobile-perf` 仅本地 / 手动，C5 未授权），C2 / D1 / E1 为只读记录，均不阻塞发布；**无未修复的发布阻塞缺陷**。
- **7 家下游近期动态（只读）**：无新上报的本仓缺陷；`dependfix` 仍有自身引擎开发提交（`8db78cc4`）、`caomei-auth` 有本地领先 1 提交（`863ec8ec` 未推），均不影响本仓发布；`local-super-agent` 仍无 git remote。

## 3. 版本、基线与变更分类

- **基线**：`v1.9.1` tag → `e21a866a chore(release): 1.9.1 [skip ci]`；npm `1.9.1` 发布于 `2026-12-26T14:03:29Z`（22:03 +08）；`dist-tags`：`latest=1.9.1`、`next=1.0.0-rc.1`（历史残留）；`package.json.version = 1.9.1`（未 bump）。
- **未发布提交**：`git rev-list --count v1.9.1..6b44abe3` = **27**；merge 提交 0；`commitlint --from v1.9.1 --to 6b44abe3` exit 0；无 `!` / `BREAKING CHANGE` / `Breaking-Review`。
- **预期版本**：按[发布指南 §6](../../guide/release.md) 与 `release.config.js`（conventional-changelog-cmyr-config 预设），仅 `fix` 驱动 patch → **`1.9.2`**（无 `feat` / breaking 依据）。`npm view caomei-ui@1.9.2 version` → **404**（未占用）；本地无 `v1.9.2` tag。
- **按类型汇总（全部 27 条）**：
  - `fix`（3）：`c5116bc1` FormItem 标签点击跳过隐藏控件聚焦可见控件；`37da3be8` 移动端窄屏边界（SelectButton 长标签 / Slider 极窄容器）；`05ed0cb9` 校准性能基线并加固移动端探针（仅 `scripts/release` / `test/e2e` / `docs`，不进入 npm 包产物）。
  - `build`（8，均为开发 / 传递依赖升级）：`5ad9afc5` @lucide/vue 1.96.0（lockfile，manifest `^1.48.0` 未变）、`218fe755` @tanstack/vue-table 9.3.8、`c1d25cb4` stylelint-config-cmyr 1.1.1、`530412a9` vite 8.4.6、`ec47f49a` vue-component-meta 3.4.5、`09989aae` commitizen 6.1.1、`6881cdab` stylelint 18.3.0、`cce1fece` unplugin-vue 8.1.0。
  - `chore`（5，依赖与安全 override）：`4e48e782` reka-ui 2.12.0 → **2.13.1**（运行时依赖）、`bd7a401f` `ws` ^8.23.4 / `js-yaml` 4.3.3、`695d0a16` `minimatch` ^11.0.25、`a408a9ec` `tar` ^8.2.2、`f394aa6b` `node-forge` ^1.5.0。
  - `docs`（11）：Phase 69 登记 / 评估 / 归档 4 条（`007b6819` / `e16563a5` / `2962697d` 与 `5169eb85` 12-30 规划草案）、2027-01-01 周审计与规划草案（`f60826e6` / `7bf9cad3`）、Phase 70 登记（`b37d99de`）与 B1 / E1 / C2 / D1 交付记录（`24e8629e` / `5adef723` / `24d258d8` / `6b44abe3`）。
- **消费方可见变化（`v1.9.1..6b44abe3`）**：
  1. `FormItem` 标签点击聚焦可见控件（行为修复；影响 `Select` 必填等隐藏原生控件的表单场景，对应 `caomei-auth` UI-OBS-01）；
  2. `SelectButton` ≤768 长选项标签折行不撑宽根盒子、`Slider` 极窄容器轨道最小宽 `min(120px, 100%)`（仅窄屏 / 极窄容器；桌面 >768 保持原样）；
  3. 运行时依赖 `reka-ui` 2.13.1、`@tanstack/vue-table` 9.3.8、`@lucide/vue` 1.96.0（lockfile）；安全 override 上修（`ws` / `js-yaml` / `minimatch` / `tar` / `node-forge`）；开发依赖小幅升级；
  4. `docs/**` 组件页 / 响应式 / 移动端就绪 / 迁移文档 / 治理记录更新；**无** props / events / slots / CSS 变量 / 类名增删（`consumer-impact` 0 变化）。
- **预期破坏面 / 迁移**：无 breaking；`1.9.2` 预计**无需** `docs/release-notes/1.9.2-upgrade.md`；发布说明仅需简短升级注意（§5）。

## 4. 发布前置门禁核对（HEAD `6b44abe3`）

| 检查项 | 命令 / 证据 | 实测结果 | 结论 |
| :--- | :--- | :--- | :--- |
| 质量门（静态） | `pnpm -s verify:static` | exit 0（`lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs`） | ✅ |
| 单测 | `pnpm -s test`（`/tmp/opencode/20270102-p70-final-gates.log`） | **276 文件 / 4658 passed**，exit 0 | ✅ |
| 覆盖率 | `pnpm -s test:coverage` + `pnpm -s check:coverage` | Statements **90.88%**（≥90）/ Branches **83.25%**（≥80）/ Functions **93.30%**（≥90）/ Lines **90.24%**（≥90）→ 通过 | ✅ |
| 构建 / 产物 / 文档站 | `pnpm -s verify:build` | exit 0：`build`、`check:build`（38 exports 产物齐全）、`check:resolver`、`check:nuxt`、`check:qrcode-treeshake`、`docs:build`、`docs:check:i18n-routing` | ✅ |
| 治理 / 文档门禁 | `pnpm -s governance:check`、`pnpm -s docs:check` | exit 0（归档 / 索引 / 链接 / 表格 / 字符串守卫 / 行数 / demo 注册表等） | ✅ |
| 安全告警门禁 | `pnpm -s check:security-alerts`；`gh api` | exit 0：`critical 0 / high 0 / medium 1 / low 1 / note 0`（open 2 / dismissed 0，**0 项豁免**）；open 2 = Dependabot #100 medium / #103 low `glob`（开发作用域）；Code Scanning open **0**；`pnpm audit --prod` 无已知漏洞；`pnpm audit --audit-level moderate` exit 1（2 项 dev `glob@14.0.9`，可暂缓） | ✅（仅 critical / high 阻断） |
| 审计证据门禁 | `pnpm -s check:audit-gate`（更新 `lastReleaseUiAudit` 后） | 通过：最近发版前 UI 审计 **2027-01-02** / `standard` / pass（`6b44abe3`）；发布阻断项 0（`UI-B01` / `UI-B02` / `UI-W01`~`UI-W05` 均 `verified`） | ✅ |
| 发版前 UI 审计 | [2027-01-02 发版前 UI 审计](./2027-01-02-release-ui-audit.md) | `standard`；真实 Chromium 6 页 × 4 组 = **24 格**，0 横向溢出 / 0 console·pageerror·HTTP≥400，**24 次 axe 0 违规**；`test:visual` **73 passed**（无基线漂移）；`form.e2e.ts --project=desktop` 7 passed | ✅ |
| 周回归门禁 | `pnpm -s check:weekly-regression`（`GITHUB_TOKEN` 取自本机 `gh auth`）；run `53263348473` | exit 0；**手动触发 run `53263348473` 在最终 HEAD `6b44abe3` 全绿**（created `2027-01-02T06:59:46Z` / completed `07:23:43Z`；Core Regression、E2E Test desktop / tablet / mobile、E2E Visual & Gallery、Security Audit **6/6 success**）；替代早于待发布代码的 `53136276080`（`4e48e782`） | ✅ |
| API 表面差分 | `node scripts/release/manual-release.mjs api-diff --version=1.9.2 --tag=latest --base=1.9.1 --dry-run` | 基线 `1.9.1` → 当前 `dist`；355 个声明文件 / 602 个导出（两侧一致）；**无删除 / 重命名 / 成员删除 / required 收紧**；74 个声明文件内容变化需人工复核（dry-run 使用现有 `dist`，正式 preflight 复核） | ✅（内容变化待人工复核） |
| 消费方可见面差分 | `node scripts/release/diff-consumer-impact.mjs`（基线 `v1.9.1` 源码树） | `breaking 0 / additive 0 / changed 0`；components / props / events / slots / tokens / classNames 均 0 变化 | ✅ |
| 目标版本 / 包形态 | `npm view caomei-ui@1.9.2 version`；`npm pack --dry-run --json` | `1.9.2` → 404 未占用；798 个条目 / packed 527,845 B / unpacked 2,181,653 B（当前 `version=1.9.1`，发布时由 semantic-release bump） | ✅ |
| 许可合规 | `pnpm -s check:licenses` | 通过；告警：`@lucide/vue` 1.94.0、`@tanstack/vue-table` 9.3.4、`reka-ui` 2.12.0 条目标题版本落后，由发布链 `prepare`（`sync-license-titles.mjs`）同步；`embla-carousel-vue` 无随包 LICENSE 为既有登记提示 | ✅ |
| 发布窗口 / 间隔 | 2027-01-02（周六）；上次 `1.9.1` 于 2026-12-26 22:03 +08 | 距上次约 **6 天 17 小时**（≥ 5 天最小间隔）；2027-01-02 属新周末窗口且该窗口尚未发版；**Phase 70 仍声明不发布（见文首冲突提示）** | ✅（需用户确认窗口与覆盖） |
| CHANGELOG / release notes 习惯 | [发布指南 §3.3 / §5](../../guide/release.md)、`docs/release-notes/`、`release.config.js` | CI 发布由 semantic-release 自动生成 `CHANGELOG.md`、同步 README / roadmap 版本句与许可证标题、创建 GitHub Release；自定义发布说明来自 `docs/release-notes/<version>.md`（当前 `1.9.2.md` **未创建**，§5 为草案） | ⚠️ 授权后落盘 |

- **说明**：本轮按 `verify:release` 的组成分项执行（`verify:static`、`test:coverage` + `check:coverage`、`verify:build`、`governance:check`），未单独以单条 `pnpm verify:release` 命令重跑；各项在 HEAD `6b44abe3` 均 exit 0。

## 5. Release notes 草案（`1.9.2`，未落盘 / 不发布）

> 授权发布后写入 `docs/release-notes/1.9.2.md` 并在 `docs/release-notes/index.md` 顶部补 `1.9.2` 条目；本版无 BREAKING、无需 `1.9.2-upgrade.md`（若正式 preflight 发现迁移缺口再补）。

```markdown
## 1.9.2 主要改动

- **FormItem 标签点击聚焦可见控件**：点击标签时跳过 `aria-hidden` / `hidden` / `inert` 的隐藏控件（如 `Select` 必填场景的隐藏原生 `select`），聚焦实际可见控件并同步焦点可见样式（对应 `caomei-auth` UI-OBS-01）。
- **移动端窄屏边界修复**：`SelectButton` 在 ≤768 档超长选项标签改在段内折行，不再撑宽根盒子或引起页面横向溢出；`Slider` 在极窄容器下轨道最小宽收敛为 `min(120px, 100%)`，消除 320 档横向溢出；桌面 >768 保持原样。
- **依赖与供应链**：运行时 `reka-ui` 2.13.1、`@tanstack/vue-table` 9.3.8、`@lucide/vue` 1.96.0（lockfile 解析）；安全 override 上修 `ws` ^8.23.4、`js-yaml` 4.3.3、`minimatch` ^11.0.25、`tar` ^8.2.2、`node-forge` ^1.5.0；开发依赖小幅升级。
- **文档与治理**：移动端就绪 / 响应式 / `SelectButton`·`Slider`·`Form`·`Tree` 组件页与英文同步；Phase 69 归档、2027-01-01 周审计与 Phase 70 交付记录（B1 窄屏边界、C1 性能基线、C2 包体审计、D1 极简样式审计、E1 一线库对标刷新）。

## 升级注意

- 无公共 props / events / slots / CSS 变量 / 类名变更，无 BREAKING；`FormItem` 标签聚焦为行为修复，`SelectButton` / `Slider` 改动仅作用于窄屏 / 极窄容器，桌面视觉基线未重采。
- 运行时依赖 `reka-ui` 2.13.1、`@tanstack/vue-table` 9.3.8 与 `@lucide/vue` 1.96.0 随本版上版，请重新安装依赖并复核下游 `typecheck` / `build`（发布后由 Downstream Compat 自动 dispatch 复验）。
- 完整口径与升级说明见发布指南：https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/guide/release.md §10
```

## 6. 下游影响与回滚

- **下游快照（2027-01-02 只读）**：7 家均使用 `caomei-ui` 1.9.1（`caomei-auth` 精确 `1.9.1`；`momei` / `dependfix` / `caomei-todo` / `afdian-linker` / `rss-impact-next` / `local-super-agent` `^1.9.1` 或 `1.9.1`）；无新上报的本仓缺陷；`local-super-agent` 仍无 remote 不纳入 Compat。
- **受检矩阵**：6 条（`dependfix` / `caomei-auth` / `momei` / `caomei-todo` / `rss-impact-next` / `afdian-linker`）；`momei` 含关键流 + 视觉回归，其余仅最低 `typecheck` + `build`（关键流 / 视觉按未覆盖登记，见[发布指南 §10](../../guide/release.md)）。
- **升级影响面**：无 breaking / 公共 API 变更；消费方可见变化见 §3（两项行为 / 窄屏修复 + 运行时依赖上版）；`caomei-todo` / `rss-impact-next` / `afdian-linker` 的 Compat 条目已有真实 run 记录（`51958375593` success，Phase 69 记录），发布后由 Release 自动 dispatch 复验 1.9.2；`caomei-auth` UI-OBS-01 需下游升级 1.9.2 后按既有探针复验。
- **回滚**：按[发布指南 §8](../../guide/release.md)：补丁级问题优先 `npm deprecate` + 修复 patch；P0/P1 可用 `npm dist-tag add` 回退 `latest` 并留痕；禁止 `unpublish` / 重写已发布 tag / 覆盖 tarball；发布后同步 README / roadmap 版本句与下游复验记录。CI 发布使用 OIDC Trusted Publishing（`id-token: write`）与 `GITHUB_TOKEN`，不依赖 `NPM_TOKEN`；本轮未触发。

## 7. 待用户确认 / 授权清单

1. **发布与阶段口径**：是否授权触发 `.github/workflows/release.yml`（`workflow_dispatch`，仅 `master`）发布 `1.9.2`；若发布，须明确**覆盖 Phase 70 登记的「不发布、不预排 1.9.2」条款**（或先由用户裁定 Phase 70 收口方式）。
2. **发布窗口 / 间隔**：确认 2027-01-02（周六）窗口发布（距 `1.9.1` 约 6 天 17 小时，满足 ≥5 天、本周末窗口未发版）；若延期到次日或下一窗口需重新核对。
3. **本次新增文档提交的 push 授权**：本准备批次将新增 1 个本地提交（发版前 UI 审计 + 发布预备记录 + `audit-state.json` + 索引）；发布前如需同步到 `origin/master`，需单独授权 push（不 force）。同时请追认 Phase 70 非目标中「不修改 `audit-state.json`」的例外（仅 `lastReleaseUiAudit` 更新）。
4. **发布说明落盘**：授权创建 `docs/release-notes/1.9.2.md` + `docs/release-notes/index.md` 条目（草案见 §5）；确认不新增 `1.9.2-upgrade.md`。
5. **API 差分内容变化复核**：74 个声明文件内容变化（无破坏项）建议在正式 preflight 人工复核；确认可接受 dry-run 结论。
6. **发布后动作**：确认发布后监控 CI / npm 传播（历史实测约 3 分钟）/ `downstream-compat` 自动 dispatch（6 条矩阵）与 `1.9.2` 首跑、同步版本句 / CHANGELOG / 下游记录、`caomei-auth` UI-OBS-01 升级复验。
7. **治理待拍板（非本次发布阻断）**：是否补跑一次月度 `deep` UI 审计并恢复月度调度（`lastDeepAudit` 2026-12-05）；是否在本阶段处理 `SEC-W01`（`glob` 开发作用域 medium / low，升级 `glob@^15` 跨大版本）。

## 8. 未覆盖边界与证据

- **未执行**：`git tag`、`Release` / `pnpm release` / `npm publish`、`npm pack` 实际落盘（仅 `--dry-run`）、`semantic-release --dry-run`、正式 `api-diff` 内容逐文件人工复核、`deep` 全矩阵 / 真机 / Firefox·WebKit 本轮复核；未改源码 / 依赖 / 配置 / 下游；未 push 本次新文档提交。
- **未重跑**：`capture:styles`（源码自 `37da3be8` 起未改，B1 记录已取证 420 项 0 差异）与 responsive 全量 E2E（B1 记录 9 project 213 passed；官方 Weekly Regression 本轮已在 `6b44abe3` 全绿覆盖 E2E / Visual & Gallery）。
- **证据**：`/tmp/opencode/p70-release/`（`ui-audit.log`、`test-visual.log`、`e2e-form2.log`、`consumer-impact2.json`、`apidiff-dryrun.log`、`coverage.log`、`pack-dryrun.json`）；`/tmp/opencode/20270102-p70-final-gates.log`（`verify:static` / `test` / `verify:build` / `governance:check`）；`test-results/ui-audit/2027-01-02-release/`（UI 审计原始证据，gitignored）；Weekly Regression run `53263348473`（https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/53263348473）；治理记录 [2027-01-02 发版前 UI 审计](./2027-01-02-release-ui-audit.md)、[2027-01-01 周审计](./2027-01-01-weekly-audit.md)、[C2 记录](./2027-01-02-phase70-m3-1-bundle-audit.md)、[D1 记录](./2027-01-02-phase70-m4-1-d1-minimal-style-audit.md)。
- **Review Gate**：独立审查工件 `artifacts/review-gate/2027-01-02-release-readiness-review.md`（结论以工件为准）。
