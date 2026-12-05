# 发布前检查：1.6.0 就绪度评估

> 创建时间：2026-12-05
> 触发：Phase 56 M1-1「发布前门槛、长期任务第 60 轮复核与 1.5.0 → 1.6.0 API 差分」。
> 快照：`HEAD` = `dc67e7ba`（M2 / M3 全部条目已提交）；`package.json` version `1.5.0`；registry `latest = 1.5.0`。
> 发布说明：[`docs/release-notes/1.6.0.md`](../../release-notes/1.6.0.md) 随本批落盘。
> 发布前门槛复核：[长期任务](../../plan/recurring.md) §3 **第 60 轮**（同日执行并留痕）。
> 口径：**本轮只做检查与发布前准备**——不 bump 版本、不生成 `CHANGELOG`、不打 tag、不 publish、不推送；发布需用户当次明确授权。

---

## 1. 结论

- **库侧就绪**：`verify`、覆盖率、a11y、定向 E2E、视觉基线、计算样式等价、API 差分、许可与安全告警门禁全部通过（§3）。
- **目标版本**：按 [发布指南 §6](../../guide/release.md) 推断为 **`1.6.0`**（`v1.5.0..HEAD` 含 **22** 条 `feat`、0 条破坏性提交 → minor）；registry 尚无 `1.6.0`（`npm view` 404），`latest = 1.5.0` / `next = 1.0.0-rc.1`。
- **技术阻断 1 项**：`Weekly Regression` 最近一次完成运行结论为 **cancelled**（run `47331662877`，2026-12-04），不满足发布前「最近一次周回归为 success」门禁。须先重跑该 workflow 至绿，才可触发 `Release`。
- **发布范围需用户确认**：原登记计划「`1.6.0` 覆盖 Phase 47 ~ 55，虚拟列表与一致性小项留待下一版本」；本批按用户指令「M1 发布收口最后执行」，Phase 56 的 M2 / M3 已先提交，因此从当前 `master` 发布时 `1.6.0` 将**同时包含** `VirtualList`、Combobox 命中区、文档站 `<main>`、动效 token 与示例守卫。发布说明已按实际范围编写并标注该差异。
- **发布节奏**：距 `1.5.0`（2026-11-29）已 6 天，处于 D2 选定的本周末窗口（2026-12-05/06）；任何发包前仍须用户最终授权。
- **安全告警**：critical 0 / high 0 / medium 0 / low 0（open 0 / dismissed 0），无豁免条目。

## 2. 发布面取证（版本推断）

- 范围 `v1.5.0..HEAD` = **206** 提交；按类型：`docs` 107 / `fix` 27 / `test` 25 / `feat` 22 / `chore` 18 / `ci` 4 / `refactor` 1 / `build` 1 / merge 1。
- 破坏性变更检索（两条口径均 0 命中）：标题不含 `!:`；提交正文不含 `BREAKING CHANGE`。
- 发布面覆盖 **Phase 47 ~ 56**（Phase 49 / 52 为文档与评估，消费方可见面以其他阶段为主）：
  - 新增组件（11）：`Collapsible`、`Combobox`、`SwipeAction`、`PullRefresh`、`InfiniteScroll`、`DragSort`、`PinchZoom`、`SearchBar`、`List`、`NoticeBar`、`VirtualList`。
  - 能力：可选 peer 内核注入（Chart / RichTextEditor）、`DatePicker` 月 / 年粒度、国际化二期 7 语、移动端手势层。
  - 可见外观变化：8 处默认边框对比度、`Password` 间距与命中区、`Combobox` 命中区间距、`Button` 单行行高、`Stepper` 窄屏。
  - 文档站：组件画廊、跨内核定向 CI、首页 `<main>` landmark、示例 placeholder 守卫。

## 3. 就绪检查表

| # | 检查项 | 命令 / 口径 | 实测 | 结论 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 工作区状态 | `git status --short`（检查前） | 空 | ✅ |
| 2 | 全链路质量门 | `pnpm verify` | **exit 0**：242 文件 / **4319** 例；lint / lint:css / lint:md / typecheck / typecheck:docs / test / build / check:build / check:resolver / check:nuxt / check:qrcode-treeshake / docs:build / docs:check:i18n-routing / governance:check 全绿 | ✅ |
| 3 | 覆盖率 | `pnpm test:coverage` + `pnpm check:coverage` | Statements **91.06%** / Branches **83.32%** / Functions **93.44%** / Lines **90.43%**（阈值 90 / 80 / 90 / 90） | ✅ |
| 4 | 无障碍 | `pnpm test:a11y` | **115 passed**（夹具预算 108） | ✅ |
| 5 | 浏览器回归 | `playwright --project=desktop`；定向 mobile / tablet | 全量 desktop **486 passed / 6 skipped**；2 个 Combobox 命中区用例因 M2-4 / M3-1 分提交时夹具被临时摘除而失败，恢复后定向复跑 **2/2**；`VirtualList` mobile + tablet **10/10**；Combobox 常驻 **5/5** | ✅（见 §4 说明） |
| 6 | 视觉基线 | `pnpm test:visual` | **59 passed**；`VirtualList` 不在采样面，不重冻结 | ✅ |
| 7 | 计算样式等价 | `pnpm capture:styles` | **398 项 0 差异** | ✅ |
| 8 | 安全告警门禁 | `pnpm check:security-alerts` | critical **0** / high **0** / medium **0** / low **0**；open 0 / dismissed 0 | ✅ |
| 9 | API 表面差分 | `pnpm release:manual api-diff --version=1.6.0 --tag=latest` | 基线 `1.5.0`；声明文件 **319 → 350**、导出 **550 → 591**；**无删除 / 重命名 / 成员删除 / required 收紧**（详见 §3.1） | ✅ |
| 10 | 包形态 | `npm pack --dry-run`；`check:build`；`check:licenses` | **783** 文件 / **496.5 kB** packed / 2.1 MB unpacked；`exports` 38 个产物齐全；许可声明覆盖全部运行时依赖 | ✅ |
| 11 | 目标版本占用 | `npm view caomei-ui@1.6.0 version`；`npm view caomei-ui dist-tags` | `1.6.0` → 404（未占用）；`latest = 1.5.0` / `next = 1.0.0-rc.1` | ✅ |
| 12 | 版本句一致性 | `pnpm docs:check:version` | 5 个展示面派生自 `package.json`（`1.5.0`）；README 中英与 roadmap 当前版本句一致；发布时由 `prepareCmd` 同步到 `1.6.0` | ✅ |
| 13 | 发布说明 | `docs/release-notes/1.6.0.md` | 本批已创建：里程碑、新增能力、消费方可见变化、新增导出、已知限制；`generateNotesCmd` 会在提交分组后追加 | ✅（范围差异已标注） |
| 14 | 发布工作流 | `.github/workflows/release.yml` | 仅 `workflow_dispatch`、仅 `master`；顺序 = 安全门禁 → `verify` → 覆盖率 → `pnpm release`；OIDC `id-token: write` | ✅ |
| 15 | 周回归门禁 | `pnpm check:weekly-regression` | 最近一次完成运行 **cancelled**（`47331662877`，2026-12-04） | ❌ **阻断** |
| 16 | 长周期门槛 | [长期任务](../../plan/recurring.md) §3 第 60 轮 | 待执行批次 0；条件触发 1 项维持；`capture:styles` 398 项 0 差异 | ✅ |
| 17 | 发布前置记录 | Phase 56 登记记录 §2 / `todo.md` | M2 / M3 全部条目经 Review Gate 放行；M1-1 为本条 | ✅ |

### 3.1 API 差分人工复核

- **声明面**：基线 `1.5.0` 319 个 `.d.ts` / 550 个导出 → 当前 350 / 591；**31 个新增声明文件**、**67 个声明文件内容变化**。
- **新增导出（42 条声明 / 41 个唯一名，`ChartKernel` 同时从 `components/chart/index.d.ts` 与根 `index.d.ts` 导出）**：11 个组件、`ChartKernel` / `EditorKernel`，以及 `CollapsibleProps`、`ComboboxOption` / `ComboboxProps`、`DragSort*` 3 个、`InfiniteScroll*` 3 个、`ListProps`、`NoticeBar*` 2 个、`PinchZoom*` 2 个、`PullRefresh*` 3 个、`SearchBar*` 2 个、`SwipeAction*` 4 个、`VirtualList*` 5 个。
- **无删除 / 重命名 / 成员删除 / required 收紧**；内容变化为新增组件、新增可选成员与 Vue SFC 代码生成脚手架变化（`__VLS_*` 形态），非公共类型收紧。
- 已知边界：`export * from` 不静态展开，差分报告提示人工复核；本次新增组件全部为增量导出，无同名覆盖。

## 4. 阻断与待决

| # | 项 | 现状 | 解除条件 |
| :--- | :--- | :--- | :--- |
| B1 | 周回归为 cancelled | run `47331662877` 结论 cancelled；本地缺少 `GITHUB_TOKEN`（已用 `SECURITY_ALERTS_TOKEN` 只读核对） | 由维护者重跑 `Weekly Regression` 至 success，且该 run 不早于待发布代码 |
| D1 | 发布范围 | 当前 `master` 已包含 Phase 56；从 HEAD 发布则 `1.6.0` 含 `VirtualList` 等，与原登记「虚拟列表留给下一版本」不一致 | 用户确认「按实际范围发布 1.6.0」，或另行决定回退 / 拆分版本 |
| D2 | 发布授权 | 未触发 `Release`、未推送、未 bump / tag / publish | 用户明确授权推送 `master` 并触发 `Release` |

## 5. 授权后的发布步骤（供执行）

1. 确认 B1 已绿、D1 / D2 已确认；工作区干净且 `master` 已推送。
2. `.github/workflows/release.yml` → `Run workflow`（`master`），等待 `verify` → 覆盖率 → `semantic-release` 全绿。
3. 发布后校验：`npm view caomei-ui@1.6.0 version`、registry tarball 与 `exports`、GitHub Release / tag、临时目录安装冒烟。
4. 回收 `downstream-compat` 的 `dependfix` / `caomei-auth` / `momei` run 结果，记录 follow-up（M1-4）。
5. 同步版本句 / CHANGELOG / 文档站部署结果（M1-3）。

## 6. 本轮未覆盖边界

- 未执行 `pnpm release` / `Release` workflow / `git push`（需授权）。
- 真机验收（iOS `dvh`、触摸惯性、OTP 自动填充、拖拽 / 捏合手感）仍无设备；已登记在 `todo.md`「未完成项汇总」。
- 新增 7 语文案未做母语审校；`nl` / `vi` / `th` 编辑器与 `id` 图表为缺包回落。
- 跨内核覆盖为定向 spec，不宣称整站一致。
