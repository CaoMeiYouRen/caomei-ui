# 1.9.1 发布前检查与就绪报告（2026-12-26）

> **时间**：2026-12-26 15:4x +08（周六）；**HEAD** = `ff7324ce`（本地领先 `origin/master` `b8636179` **6** 个提交，工作区干净）；**latest** = `1.9.0`（2026-12-20 发布）。
> **性质**：发布前检查与预备（pre-release readiness）。**本轮未 push、未打 tag、未触发 Release / workflow_dispatch、未发布 / 发包、未改 AGENTS.md / 源码 / 配置 / 依赖 / 下游**。任何远端写操作与 `Release` 触发须用户另行明确人工授权。
> **发布授权更新（2026-12-26）**：用户已明确人工授权 caomei-ui 1.9.1 正式发布；推送前 git log 审计、放行结论与执行顺序见 [2026-12-26 1.9.1 发布审计](./2026-12-26-release-1.9.1-audit.md)。本文 §1「当前不可直接触发 Release」及 §8 待确认项为授权前快照，授权后由该发布审计与发布回执承接。

## 1. 结论

- **库侧检查：通过**。最新 HEAD `ff7324ce` 上 `verify:release` exit 0（静态 / 274 测试文件 4652 例 / 覆盖率 / 构建 / docs:build / governance:check）；安全告警 0 / npm audit 无漏洞 / `check:audit-gate` 通过；发版前 UI 审计（standard）Pass 并已更新 `lastReleaseUiAudit`；API 差分无破坏（355 声明 / 602 导出，36 个声明文件内容变化需人工复核）；消费方可见面差分 0 变化；目标版本 `1.9.1` 未被占用；发布窗口 / 间隔满足（周六 / 距上次约 5 天 16 小时）。
- **当前不可直接触发 Release（发布前置待办）**：
  1. **用户发布授权 + push 授权**：本地 6 个提交（`55ab6347` / `d275e7fd` / `5a69ae6d` / `e7841be0` / `9b381b1e` / `ff7324ce`）尚未推送；推送 `origin/master` 与触发 `Release`（`workflow_dispatch`）均需用户明确授权。
  2. **最终 HEAD 的官方 Weekly Regression 重跑**：`pnpm check:weekly-regression` 当前 exit 0，但最近已完成运行 `51782597769`（2026-12-25T12:07:57Z，https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/51782597769；head `8058c086` 由 `gh run list` 同 run id 核对）早于待发布 23 个文件（工作流 / 契约测试 / 发布指南 / 计划与治理文档；无 `src` / 依赖 / 视觉基线变更）。按发布指南 §1「运行早于待发布代码须在发布前重跑」的逐字要求，需在 push 后对最终 HEAD 重跑 Weekly Regression 并绿（或用户明确确认 docs/workflow-only 增量无需重跑）。
  3. **API 声明内容变化人工复核**：dry-run 报 36 个声明文件内容变化，工具判定无删除 / 重命名 / 成员删除 / required 收紧；详细内容需在正式发布 preflight 人工复核（无阻塞证据，但不写作已复核）。
  4. **发布说明落盘**：`docs/release-notes/1.9.1.md` 与 `docs/release-notes/index.md` 条目尚未创建（本轮仅报告内草案）；授权发布后创建并提交。
- **进入用户发布确认阶段**：**可以**（库侧就绪、无技术 blocker）；上述 1–4 与 §8 确认清单关闭前不得触发 Release。

## 2. 2026-12-26 审计遗留复核

| 审计遗留项 | 处理结果 | 是否发布阻断 |
| :--- | :--- | :--- |
| 周审计 `verify:release` 单次 900s 超时截断于 `docs:build` | **已关闭**：在 HEAD `ff7324ce` 重新运行 `GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release` → **exit 0**（日志 `/tmp/opencode/20261226-prerelease-verify-release.log`；含 docs:build 155.90s） | 否 |
| 周审计 `docs:build` 132.20s 单独补跑 | **已关闭**：最新 HEAD 上 `verify:release` 内 `vitepress build docs` exit 0（155.90s） | 否 |
| 周审计未执行 E2E 9 project、`test:e2e:gallery`、`capture:styles` | 仍**未本地执行**；`test:visual` 73 passed 已执行。按规范由官方 Weekly Regression 覆盖；需在最终 HEAD 的官方周回归中确认全绿 | 间接阻断（见 §1.2；官方 Weekly Regression 重跑后关闭） |
| 周审计 4 个 archive 页 H1 空 | 已核实为 H2 起始的归档页形态，非缺陷 | 否 |
| `lastReleaseUiAudit` 仍为 2026-12-20（早于 1.9.0 后未发布修复） | **已关闭**：完成 [2026-12-26 发版前 UI 审计](./2026-12-26-release-ui-audit.md)（standard，ff7324ce）并更新 `lastReleaseUiAudit`；`check:audit-gate` 通过 | 否 |
| 官方 Weekly Regression 最近运行 `8058c086` 早于当前 HEAD | `check:weekly-regression` exit 0（run `51782597769` success；head `8058c086` 由 `gh run list` 核对）但时点早于 `8058c086..ff7324ce` 的 23 个文件；需 push 后重跑 | **是（待用户 push 授权后重跑 / 或用户明确豁免）** |
| 安全审计遗留 | `check:security-alerts` exit 0（critical/high/medium/low/note 0，0 豁免）；`pnpm audit` 无已知漏洞；`gh api` open 告警 0 / 0；无阻塞 | 否 |

## 3. 版本、基线与时间窗口

- **基线**：`latest` = `1.9.0`（npm dist-tags `latest=1.9.0` / `next=1.0.0-rc.1` 历史残留）；tag `v1.9.0` 指向 `14882d56`（2026-12-20 15:24 UTC / 23:24 +08）；`package.json.version = 1.9.0`（未 bump）。
- **未发布提交**：`v1.9.0..ff7324ce` 共 **50** 个提交（无 merge 提交）：`fix` 3 / `build` 11 / `chore` 5 / `ci` 3 / `docs` 26 / `test` 2；无 `feat` / `perf` / `refactor` / 破坏性标记。
- **预期版本**：按 [发布指南 §6](../../guide/release.md) 与 `release.config.js`（commit-analyzer 预设），`fix` 驱动 **patch** → **`1.9.1`**（无 minor / major 依据）。`npm view caomei-ui@1.9.1 version` → **404**（未占用）；本地无 `v1.9.1` tag。未执行 `semantic-release --dry-run`（避免插件副作用）；正式 semantic-release 版本推断需发布时复核。
- **时间窗口**：今天 2026-12-26 **周六**（周末固定窗口），距上次发布 2026-12-20 约 **5 天 16 小时**（≥ 5 天最小间隔），本周（12-21~12-27）尚未发布；若当天发包不违反「每周最多一版 / 最小间隔」；仍须当次用户明确授权。

## 4. Git log 审计（`v1.9.0..ff7324ce`，50 提交）

- **范围 / 校验**：`git rev-list --count v1.9.0..ff7324ce` = 50；`git rev-list --merges v1.9.0..ff7324ce` = 0；`pnpm exec commitlint --from v1.9.0 --to HEAD` → **exit 0**；全部提交符合 Conventional Commits（无不合规 subject）。
- **Breaking 标记 / Breaking-Review**：`git log --format='%h %s' v1.9.0..ff7324ce | grep -E '^[0-9a-f]+ [a-z]+(\\([^)]*\\))?!:'` → 无；提交正文 `^BREAKING CHANGE:` / `^Breaking-Review:` 行 → 无。`379bd636 chore(deps): 升级 semantic-release-cmyr-config 至 1.1.2` 正文出现「BREAKING CHANGE note / major 判定」是对预设能力的描述，不是 footer 声明；其余无致命标记。无 AI 自填 / 来源不明 `Breaking-Review:`。
- **分支 / 远端 / 钩子**：当前分支 `master`；`HEAD=ff7324ce`，`origin/master=b8636179`，本地 ahead 6（未推送）；工作区干净；所有提交经 commitlint 范围校验；`.husky/commit-msg` 含 commitlint + `check-breaking-change-commit.mjs`，`.husky/pre-commit` 含 Review Gate 工件 / 暂存卫生 / lint-staged；未发现 `--no-verify` / force 提交痕迹（历史提交经钩子门禁与本地 Review Gate 工件）。
- **按类型汇总（全部 50 条 SHA 覆盖）**：
  - `fix`（3）：`9747cf5b` data-table `setPageSize` 双 `page` 修复、`beb4415e` button reduced-motion 加载指示、`8058c086` deps fontkit 3.1.1 类型适配。
  - `build`（11）：`c7b627c4` @tanstack/vue-table 9.3.4、`fb8db70d` @lucide/vue 1.94.0、`72454f4f` vue 3.5.48、`c8f10f69` vite 8.4.5、`bf836438` vue-component-meta 3.4.4、`f2377bf5` @playwright/test 1.66.1、`8ddaafd5` md-editor-v3 7.2.0、`91f61714` @vitejs/plugin-vue 6.1.2、`ff8bf3cc` eslint-plugin-vue 10.14.0、`f6df30e4` semantic-release 26.0.3、`69819183` lint-staged 17.7.1。
  - `chore`（5）：`31498912` eslint-config-cmyr 3.0.0、`369a17cb` Vitest/coverage-v8 5.1.2、`ce19cc89` domutils 4.1.2 安全 override、`be6ab1d7` Node engines/README、`379bd636` semantic-release-cmyr-config 1.1.2。
  - `ci`（3）：`c94aaea6` caomei-todo 纳入 Compat、`86e3d111` 移除 todo.yml、`55ab6347` rss-impact-next / afdian-linker 最低面 Compat 与 Phase 68 登记。
  - `test`（2）：`61e7e4e1` data-table 分页用例拆分、`ad4b4b56` M4-1 移动端 E2E 记录。
  - `docs`（26）：Phase 67/68 登记 / 交付 / 归档与规划、2026-12-25/26 周审计与 Phase 68 预评估 / 判定表、表达式覆盖与迁移文档、Compat 登记、`1f4116c8` AGENTS 引用化、`2bb2859e` 周审计状态等（详见 `git log --oneline v1.9.0..ff7324ce`）。
- **预期破坏面 / 迁移**：无 breaking API / 删除导出 / required 收紧（`consumer-impact` 0；API 差分无阻断）；消费方可见变化为 `engines.node` 收紧、@tanstack/vue-table 9.3.4 与 @lucide/vue 1.94.0 锁更新、两个行为修复（DataTable `page` 回写去重、Button reduced-motion 加载指示）及文档/Compat 更新；需要简短升级注意（见 §6）。

## 5. 门禁、产物与 API / 包检查（HEAD `ff7324ce`）

| 检查项 | 命令 / 证据 | 实测结果 | 结论 |
| :--- | :--- | :--- | :--- |
| 全链路质量门 | `GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release`（日志 `/tmp/opencode/20261226-prerelease-verify-release.log`） | **exit 0**；274 测试文件 / 4652 用例通过；覆盖率 Statements 90.88% / Branches 83.28% / Functions 93.33% / Lines 90.24%（阈值 90 / 80 / 90 / 90）；`build` / `check-build`（38 exports）/ `check-resolver` / `check-nuxt` / `check-qrcode-treeshake` / `docs:build`（155.90s）/ `docs:check:i18n-routing` / `governance:check` 全通过 | ✅ |
| 安全告警门禁 | `pnpm -s check:security-alerts` | exit 0；critical / high / medium / low / note 全 0；open 0 / dismissed 0；0 项豁免 | ✅ |
| 依赖审计 | `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` | `No known vulnerabilities found`（exit 0）；`gh api` open Dependabot / Code Scanning 0 / 0 | ✅ |
| 审计证据门禁 | `pnpm -s check:audit-gate`（更新 `lastReleaseUiAudit` 后） | 通过；最近发版前 UI 审计 2026-12-26 / standard / pass；发布阻断项 0 | ✅ |
| 周回归门禁 | `pnpm -s check:weekly-regression` | exit 0（run `51782597769` success，2026-12-25T12:07:57Z，head `8058c086`）；早于当前待发布 23 文件 | ⚠️ 待 push 后重跑（§1.2） |
| API 表面差分 | `node scripts/release/manual-release.mjs api-diff --version=1.9.1 --tag=latest --base=1.9.0 --dry-run` | 基线 `1.9.0` → 当前 `dist`；355 个声明文件 / 602 个导出（两侧相同）；**无删除 / 重命名 / 成员删除 / required 收紧**；36 个声明文件内容变化需人工复核（日志 `/tmp/opencode/20261226-apidiff-dryrun.log`） | ✅（内容复核待正式 preflight） |
| 消费方可见面差分 | `node scripts/release/diff-consumer-impact.mjs --baseline=<v1.9.0 源码树> --current=.` | `breaking 0 / additive 0 / changed 0`；components / props / events / slots / tokens / classNames 均 0 变化（`/tmp/opencode/20261226-consumer-impact2.json`） | ✅ |
| 包内容 / 版本 | `npm pack --dry-run --json`；`npm view caomei-ui@1.9.1 version` | 798 个条目 / packed 527,462 B / unpacked 2,180,638 B（当前 version `1.9.0`，发布时 bump 至 1.9.1）；`1.9.1` → 404 未占用 | ✅ |
| 发版前 UI 审计 | [2026-12-26 发版前 UI 审计](./2026-12-26-release-ui-audit.md)；真实 Chromium 7 页 × 4 组 = 28 格 | 0 溢出 / 0 console/pageerror/HTTP≥400；28 次 axe 0 违规；`test:visual` 73 passed（9b381b1e，ff7324ce 仅审计文档增量）；`lastReleaseUiAudit` 已更新 | ✅ |
| 文档 / 治理 | `pnpm docs:check`、`governance:check`（`verify:release` 内及独立复跑） | exit 0；历史规划指针 / 归档 / 链接 / 表格 / 治理索引均通过 | ✅ |

## 6. Release notes 草案（`1.9.1`，未落盘 / 不发布）

> 建议发布时写入 `docs/release-notes/1.9.1.md`（简短升级提示）并在 `docs/release-notes/index.md` 顶部补 1.9.1 条目；本版无 BREAKING、无完整迁移步骤需求，无需 `1.9.1-upgrade.md`（若 final preflight 发现迁移缺口再补）。

```markdown
## 1.9.1 主要改动

- **DataTable 分页回写修复**：非受控分页切换每页条数时，父级 `v-model:rows` 回写不再二次触发 `page` 事件；外部 `rows` / `totalRecords` 变化语义保持。
- **Button reduced-motion 加载指示**：`prefers-reduced-motion: reduce` 下改为静态虚线环 + 中心点，保留 `aria-busy` 与禁用语义；普通模式动画不变。
- **下游兼容矩阵扩面**：Downstream Compat 新增 `caomei-todo`、`rss-impact-next`、`afdian-linker`（最低 `typecheck` + `build`；关键流 / 视觉按未覆盖登记）。
- **文档与迁移契约**：样式覆盖契约、DataTable 受控 selection 重映射、Dialog 提交态、Toast 去重与窄屏定位等中英 recipe 与迁移文档补齐。
- **工具链 / 供应链**：Node engines 收紧为 `^22.13.0 || >=24`；`@tanstack/vue-table` 9.3.4、`@lucide/vue` 1.94.0、`domutils` 4.1.2（开发作用域安全 override）、`eslint-config-cmyr` 3.0.0、Vitest / coverage-v8 5.1.2；移除 TODO to Issue 工作流。

## 升级注意

- 请确认 Node.js 满足 `^22.13.0 || >=24`（Node 22.13 以下与 Node 23 不在支持范围）。
- 无公共 props / events / slots / CSS 变量 / 类名变更，无 BREAKING；行为修复与文档更新不要求下游强制改动，视觉基线未重采。
- 详见发布说明与 `docs/guide/release.md` §10；下游兼容矩阵新增条目的首次真实 run 在发布后 / 授权 dispatch 时复核。
```

## 7. 下游影响与回滚

- **下游快照（2026-12-26）**：3 家已 1.9.0（`caomei-auth` / `afdian-linker` / `rss-impact-next`）、3 家 1.8.0（`momei` / `dependfix` / `caomei-todo`）、1 家 1.7.0（`local-super-agent`，无 remote）；无新增已确认上游缺陷；可选 API N9 / N4 / N10 / N11 / N2 / N3 全留 Backlog；`Drawer` 条件项未触发。
- **Compat 矩阵**：6 条目（dependfix / caomei-auth / momei / caomei-todo / rss-impact-next / afdian-linker）；新增 3 条均仅最低 `typecheck` + `build`、关键流 / 视觉留空并按未覆盖登记；**尚未真实 run**，发布后由 Release 自动 dispatch（或授权后手动 dispatch）首跑，失败按下游 revision 归因。
- **下游消费方影响**：无 breaking / 公共 API 变更；`engines.node` 收紧与依赖锁更新需下游留意；两仓最低面首次 run + `caomei-todo` 首跑需在发布后跟踪；`local-super-agent` 不纳入 Compat。
- **回滚**：按 [发布指南 §8](../../guide/release.md)：补丁级问题优先 `npm deprecate` + 修复 patch；P0/P1 可用 `npm dist-tag add` 回退 `latest` 并记录；禁止 `unpublish` / 重写已发布 tag / 覆盖 tarball；发布后同步 README / roadmap 版本句与下游复验记录。CI Release 使用 OIDC Trusted Publishing（`id-token: write`）与 `GITHUB_TOKEN`，不依赖 `NPM_TOKEN`；本轮未触发。

## 8. 待用户确认 / 授权清单

1. **明确发布授权**：授权触发 `.github/workflows/release.yml`（`workflow_dispatch`，仅 `master`）发布 `1.9.1`；当前 HEAD 本地未 push，还需单独授权 `git push origin master`（6 个提交）。（本报告不构成授权。）
2. **发布窗口 / 间隔**：确认 2026-12-26（周六）窗口发布；距上次 `1.9.0`（2026-12-20）满足 ≥5 天；若延期到次日 / 下一窗口需重新核对。
3. **正式发布前推送后官方 Weekly Regression**：在 push 后对最终 HEAD 重跑并确认 green（或明确豁免 docs/workflow-only 增量）；本地 `verify:release` 已通过，但工作流正式 run 仍是发布前门禁。
4. **版本形态**：确认直接正式版 `1.9.1`（无 beta / rc；CI 只发 `latest`，若需预发布只能本地手动 `--tag=next`，不建议）。
5. **发布说明落盘**：授权创建 `docs/release-notes/1.9.1.md` + `docs/release-notes/index.md` 条目（草案见 §6）；确认不新增 `1.9.1-upgrade.md`。
6. **API 差分内容变化人工复核**：36 个声明文件内容变化（无破坏项）建议在正式 preflight 人工过一遍；确认可接受 dry-run 结论。
7. **发布后动作**：确认发布后监控 CI / npm 传播 / `downstream-compat` 自动 dispatch（6 条矩阵）与新增条目首跑、同步版本句 / CHANGELOG / 下游记录；是否启用 `Release` 环境 / Trusted Publisher 现有配置保持不变。
8. **未覆盖验证确认**：周回归 E2E 9 project / gallery / capture:styles 未本地执行（依赖官方 Weekly Regression）；真机 / deep UI 全矩阵 / 跨内核未执行；不将本轮结果读成这些面已覆盖。

## 9. 未覆盖边界与证据

- **未执行**：`git push`、`git tag`、`Release` / `workflow_dispatch`、npm `publish` / `npm pack` 实际落盘（仅 `--dry-run`）、`semantic-release --dry-run`、正式 `api-diff` 内容逐文件人工复核、全量 E2E / gallery / capture:styles、真机 / deep / 跨内核。
- **证据**：`/tmp/opencode/20261226-prerelease-verify-release.log`、`/tmp/opencode/20261226-apidiff-dryrun.log`、`/tmp/opencode/20261226-consumer-impact2.json`、`/tmp/opencode/20261226-pack-dryrun.json`、`/tmp/opencode/20261226-weekly-regression-check.json`、`/tmp/opencode/20261226-security-alerts.log`、`/tmp/opencode/20261226-npm-audit.log`；UI 证据 `test-results/ui-audit/2026-12-26-release/`；治理记录 [2026-12-26 发版前 UI 审计](./2026-12-26-release-ui-audit.md)、[2026-12-26 周审计](./2026-12-26-weekly-audit.md)。
- **Review Gate**：独立 docs/安全视角审查工件 `artifacts/review-gate/2026-12-26-release-readiness-review.md`（结论以工件为准）。
