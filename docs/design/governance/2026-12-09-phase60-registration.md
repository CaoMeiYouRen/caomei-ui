# Phase 60 登记批次（2026-12-09）

- 授权：用户 2026-12-09 就[第四十四轮范围评估](./2026-12-09-next-stage-scope-evaluation-44.md) 决策 **D1 = B（发布 + 移动端多尺寸补测）并备注「B + C」**、**D2 = `1.7.0` 窗口 2026-12-12**、下游复验选择**只读（不修改下游仓库）**；另备注「基于实际使用问题，建议与主流组件库做一次细节处理横向对比，表格也可用于选型对比」。**C 的落地口径**：同时承接表单选项 C 的「单行上传形态评估」与评估方案 C 的治理小项（RG-PS13 / RG-PS14、beta 插件跟踪），二者各占独立条目，避免触发点空转。
- 阶段名：**1.7.0 发布收口、移动端补测与组件库横向对比**；阶段编号 **Phase 60**（上一阶段 Phase 59 已归档，编号 + 1，经用户授权启动）。
- 前置：Phase 59 已归档（13 / 13）；`latest` = `1.6.0`；`v1.6.0..db1ae3f4` 82 个未发布提交（17 feat / 8 fix）；`1.7.0` 窗口 2026-12-12。

## 1. 范围

发布收口为主干（M1），叠加用户选择的移动端多尺寸补测（M2）、`FileUpload` 单行形态评估与治理小项（M3），以及用户新点名的主流组件库细节处理横向对比（M4）；M5 收口。**本阶段只发布 `1.7.0` 一次**，下游仅只读复验。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 发版前审计复核与回写 | 5 / 4 | 2026-12-11 UI 审计（weekly + release 前）完成且 Pass；`audit-state.json` 的 `lastUiAudit` / `lastReleaseUiAudit` 指向新记录（日期 + 发布 HEAD 祖先 revision）；`check:audit-gate` exit 0 | `docs/design/governance/**`、`docs/design/governance/audit-state.json` | 无 |
| M1-2 发布前门禁与版本面预检 | 5 / 4 | `check:security-alerts` / `check:weekly-regression` / `check:audit-gate` / `pnpm verify` 全绿；`sync-version-statements` 预演（`--version` 指向临时副本或 diff 审查）与 `generate-changelog` 预生成无意外 diff；README / roadmap 版本句一致 | 发布脚本只读、`README*`、`docs/plan/roadmap.md`（如需） | M1-1 |
| M1-3 `1.7.0` 发布执行 | 5 / 4 | 用户触发 `workflow_dispatch` Release；publish / 回推 / tag 成功；`semantic-release` 26 OIDC 首次真实发布通过，失败按指南回退并留痕 | `.github/workflows/release.yml`（只读）、`package.json` / `CHANGELOG.md`（发布产物） | M1-1、M1-2 |
| M1-4 发布后校验与文档版本句 | 5 / 4 | registry 可解析 `1.7.0`；`verify-publish` / `check-build` / `check:nuxt` / `check:resolver` / `qrcode-treeshake` 通过；文档站与 README 版本句更新 | `docs/**`、`README*`（如需） | M1-3 |
| M1-5 下游三仓只读复验 | 5 / 4 | 在临时副本 / 独立 checkout 将 `momei` / `caomei-auth` / `dependfix/platform` 升级到 `1.7.0` 后跑 build / test / typecheck；记录版本、差异与阻塞；**不修改下游工作区（不在其工作区落盘或提交）** | `docs/design/governance/**`（记录） | M1-4 |
| M2-1 移动端多尺寸补测 | 4 / 3 | 9 个移动组件 + 相关桌面优先组件在 360 / 375 / 414 与桌面（≥1024）逐页核对溢出 / 裁切 / 命中区 / 内容折行；具名目标：9 成员无宽度断点、`NavBar` 标题 60% + 尾部操作、`Tabbar` 多条目均分、`NoticeBar` 长文本 + 操作区；产出偏差清单与三档（320 / 390 / 768）之外的新读数 | `docs/guide/mobile-readiness.md`、`scripts/audit/mobile-matrix.mjs`、相关组件 | 无 |
| M2-2 偏差修复与矩阵回填 | 4 / 3 | 必修项在本条目内修复并回归；矩阵对应行补 360 / 375 / 414 读数；未修复项新建 / 回填 Backlog §1.5 跟踪行 | `docs/guide/mobile-readiness.md`、相关组件、`docs/plan/backlog.md` | M2-1 |
| M3-1 `FileUpload` 单行变体形态评估 | 3 / 2 | 对照 `momei/components/app-uploader.vue`（`InputGroup` + `Input` + `Button` + 原生 file）与库内 `FileUpload`，给出「变体 / 组合件 / 留下游」结论与理由；不直接实现 | `docs/design/governance/**` | 无 |
| M3-2 治理小项回写 | 2 / 2（取 RG-PS13 1/1、RG-PS14 2/1、beta 2/2 之最高） | RG-PS13 登记文件面默认注记落到登记模板 / 说明；RG-PS14 采样锚点与交付记录补齐；beta 插件转正跟踪行补复算命令并复核；beta 跟踪行回填（RG 两行已移出候选池） | `docs/plan/backlog.md`、`docs/design/governance/**`、`test/capture/**`（如需） | 无 |
| M4-1 主流组件库细节处理对比矩阵 | 3 / 3 | 覆盖 Element Plus / Ant Design Vue / PrimeVue / Naive UI / shadcn-vue 的细节处理（焦点环、禁用 / 加载、空态、表单校验、键盘与 a11y、密度、暗色 token、动效、边界文案）；钉版本与取证来源（3/3 依据：用户点名 + 可用于选型对比，属方向性需求而非缺陷）；产出可复用的选型对比表 | `docs/design/governance/**` | 无 |
| M4-2 差异清单与行动分流 | 3 / 3 | 按「必修 / 记录 / 不采纳」分流；必修项统一登记 Backlog（不直接跨阶段启动）；表格补充选型对比说明 | `docs/design/**`、`docs/plan/backlog.md` | M4-1 |
| M5-1 阶段收口与归档 | 3 / 2 | todo / roadmap / 归档载体 / `.session` 同步；第 65 轮长期任务门槛复核；全部治理门禁通过；不启动下一阶段 | `docs/plan/**`、`.session` | M1 ~ M4 |

**构成对账**：5 条主线 / **12 条原子条目**（5 + 2 + 2 + 2 + 1 = 12；C 拆为单行上传形态评估与治理小项两项）。

## 2.1 主线范围与最小验收

- **M1 发布收口**：只做 `1.7.0` 一次发布；审计、门禁、发布、发布后校验。最小验收 = 发布成功 + registry 冒烟 + 文档版本句。
- **M2 移动端补测**：只补 360 / 375 / 414 与桌面可用性；真机仍留 Backlog。最小验收 = 新读数 + 必修修复 + 矩阵回填。
- **M3 单行上传形态评估与治理小项**：M3-1 只出结论、不实现；M3-2 为治理回写（可能触及 `test/capture/**` 与 `backlog.md`）。最小验收 = 对照表 + 决策建议 + 三项治理回写。
- **M4 横向对比**：只做细节处理对比与分流，不直接改组件；最小验收 = 可复算表格 + 差异清单。
- **M5 收口**：只做载体同步与门槛复核；不发布下一阶段。

## 3. 非目标

- 不新增组件（M3 只评估）、不做 RTL、不做真机验收（Backlog 等待设备）、不修改下游仓库（只读复验）、不做破坏性 API、不发布 `1.8.0`、不预分配下一阶段编号。

## 4. 容量与批次

- 12 条原子条目，单条 ≤10 文件 / ≤800 行；M1-1 / M2-1 / M4-1 若超阈值按「取证 / 修复 / 文档」拆批并说明。
- 建议顺序：M2-1 → M2-2 → M1-1 → M1-2 → M1-3 → M1-4 → M1-5 → M3-1 → M3-2 → M4-1 → M4-2 → M5-1（先修移动端，让修复随 `1.7.0` 一起发布）。

## 5. 下游影响

- `1.7.0` 将包含 Phase 57 ~ 59 的 82 个提交（PageHeader / NotificationPanel / LanguageSwitcher、Paginator 区间、DataTable 排序、Toolbar 收敛档、软键盘、采样面、semantic-release 26 等）。
- 下游三仓仅只读复验：`momei` / `caomei-auth` / `dependfix/platform` 升级后 build / test / typecheck；不改动其工作区。

## 6. 载体同步

- `docs/plan/todo.md`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`（移出已登记候选：`1.7.0` 发布行、`FileUpload`、多尺寸专项、RG-PS13 / RG-PS14 两行；beta 跟踪行保留并注明 M3-2 仅补复算命令）、`docs/design/governance/index.md`、`.session`（含 `current-task.yaml` 的 `active_plan`）同批更新。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 发布窗口 2026-12-12 与审计 2026-12-11 相邻 | 审计当日回写 `audit-state.json`，发布前复跑 `check:audit-gate`；未回写则只按 7 天窗口放行，需在报告中声明 |
| `semantic-release` 26 首次真实 OIDC 发布未验证 | 保留回退 25 的处置时间；`dry-run` 已过，失败按发布指南留痕，不在窗口反复试错 |
| 横向对比范围膨胀 | 只对比细节处理维度，钉版本与来源；产出表格与分流清单即收口，不直接改组件 |
| 多尺寸补测发现大量必修 | 必修项在同条目修复；跨组件 / 超阈值项登记 Backlog，不扩阶段 |
| 下游仓库属工作区外 | 只读复验；不修改、不推送 |
