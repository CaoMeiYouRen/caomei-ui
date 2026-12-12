# 第四十八轮范围评估（1.7.0 发布收口与下游反馈，下一阶段规划输入）

> 时间：2026-12-12
> 性质：**评估与选项，不构成阶段登记**（[规划规范 §3](../../standards/planning.md)）。阶段编号只在用户授权启动时分配，本记录不写定值。
> 用户口径（2026-12-12）：开始下阶段待办规划；**预计发布 1.7.0**，但发布前须先通过周回归、UI 审计、安全审计，并检查下游是否有新的问题反馈；授权对 `momei` / `dependfix` / `caomei-auth` / `caomei-todo` 做只读扫描。

## 1. 取证快照（2026-12-12）

### 1.1 仓库与发布面

| 项 | 读数 | 取证 |
| :--- | :--- | :--- |
| `HEAD` | `4df3dc6d`（2026-12-12） | `git log -1` |
| `latest` | `1.6.0`（2026-12-05 发布） | `package.json` / npm |
| `v1.6.0..4df3dc6d` | **125 个提交**（33 个 `feat` / `fix`） | `git rev-list --count v1.6.0..4df3dc6d` |
| 预期版本 | **`1.7.0`**（minor；含新组件 / 新 prop / 新能力） | 发布节奏与版本策略 |
| 消费方可见变化 | **breaking 0 / additive 1182 / changed 0** | `pnpm check:consumer-impact --baseline=<v1.6.0 源码树> --current=. --fail-on-breaking` |
| open issue / PR | 0 / 0 | `gh issue list` / `gh pr list` |
| Dependabot / Code Scanning | 0 / 0 | GitHub API |
| `pnpm audit`（npmjs） | 未见已知漏洞 | `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` |
| 发布窗口 | 2026-12-12 已到；距 `1.6.0` 7 天（≥ 5 天最小间隔） | 发布指南 §1 |

- `docs/release-notes/1.7.0.md` / `1.7.0-upgrade.md` **尚不存在**，发布前须补齐。
- 本版含 **`Select` `class` / `style` 落点变更**（`bd9da8ca`：从触发器移到字段外层，与 Input / Textarea / MultiSelect / AutoComplete 的 attrs 分流一致）。`check:consumer-impact` 不将 DOM 落点识别为 breaking，但下游若曾用组件类定制触发器外观，需在 1.7.0 升级说明中显式提示改为 `:deep(.caomei-select)` 或 token。本项是本轮下游反馈中唯一已在上游落地的行为变更。

### 1.2 周回归与审计

| 项 | 状态 | 取证 |
| :--- | :--- | :--- |
| 周回归（定时） | 2026-12-11 `success`（`bd9da8ca`） | run `48779932363` |
| 周回归（HEAD 复核） | 2026-12-12 手动触发（`4df3dc6d`），**进行中** | run `48924046808`；发布前置要求该 run 为 `success` |
| UI 审计 | 2026-12-12 发版前 `standard`，**Pass**；模态 zIndex 增量在 390 / 1440 × 明暗两态实测通过 | [记录](./2026-12-12-release-ui-audit.md) |
| 安全审计 | 2026-12-12 发版前 `standard` 增量，**Pass**；告警 0、依赖审计未见漏洞 | [记录](./2026-12-12-release-security-audit.md) |
| 审计门禁 | `pnpm check:audit-gate` exit 0（最近发版前 UI 审计 2026-12-12；发布阻断项 0） | 本地实测 |

- 周回归在 `bd9da8ca` 已绿；当前 HEAD 的两个提交是模态实例级 `zIndex`（`d762c377` / `4df3dc6d`），Test / Visual / E2E 在该 SHA 的常规 CI 已绿，但发布门禁要求周回归结论不早于待发布代码，故须等 `48924046808` 完成。
- 若 HEAD 周回归失败，发布条目阻塞，不降级发布；按失败面修复后重跑。

### 1.3 下游只读扫描（不修改任何下游工作区）

| 项目 | HEAD / 版本 | 近期与 caomei-ui 相关的反馈 | 处置建议 |
| :--- | :--- | :--- | :--- |
| `momei` | `4976fd23`（2026-12-10）；`^1.6.0` | ① `Select` `class` / `style` 落点：其 2026-12-10 文档仍写「上游 A 方案待实施」，但上游 `bd9da8ca`（同日 23:28）已落地，需下游更新过渡写法；② `Avatar` `xlarge` 与图片 attrs、`DataTable` `manualSorting` / `selectionColumnWidth` / 列 `minWidth` / `#header`·`#footer` 均待 1.7.0；`Avatar` 的根 attrs 透传已由上游 `avatar.test.ts`「class 与其余属性透传到根元素」证明，momei 2026-11-17 的 Fragment 结论可能针对其 `AppAvatar` 包装层，待下游核实；③ 并列弹窗错序已由实例级 `zIndex` 覆盖，待下游验证 | 发布说明中列明；1.7.0 下游只读复验时逐项核对；不修改 momei 工作区 |
| `dependfix` | `a1299a64`（2026-12-11）；`apps/platform` 精确 `1.6.0` | 已升级 1.6.0 并重建视觉基线；未发现新的上游反馈或 open issue | 1.7.0 只读 `typecheck` + `build` 复验 |
| `caomei-auth` | `92dbb629`（2026-12-10）；精确 `1.6.0` | 已升级 1.6.0 并回收 Button 行高 workaround；其 backlog 的 `manualSorting`（2 / 1，延后）在 1.7.0 后可由下游移除中性 accessor；`FormItem` 必填 / label 语义按上游有意取舍维持；17 语言对齐为下游候选 | 发布说明中列明 `manualSorting`；1.7.0 只读复验；不修改 caomei-auth 工作区 |
| `caomei-todo` | `5234369`（2026-12-11）；`^1.6.0` | 1.6.0 已覆盖 P0 移动组件；剩余为组合契约：日历事件视图、全屏 Dialog、`ActionSheet` 多档高度、分组虚拟列表、虚拟列表 + 拖拽、跨容器拖拽、真机手感。均无正式 issue | 登记 `ActionSheet` 多档与分组虚拟列表为 Backlog 条件候选；全屏 Dialog 留配方；真机维持 Backlog |

- 四仓均无未提交改动；无针对 caomei-ui 的 open issue / PR。
- 结论：**没有新的 blocker / 已确认回归**；新增的是 2 项组合能力候选（`ActionSheet` 多档、分组虚拟列表）与若干下游升级动作（`Select` 文档、`manualSorting`、`Avatar` / `DataTable` 接线、模态 `zIndex` 验证）。
- 边界：静态读码 + 文档扫描，未在真实页面复现；下游复验按发布窗口只读执行。

### 1.4 1.7.0 消费方可见面（发布说明输入）

按 `v1.6.0..HEAD` 的提交与组件文档，发布说明至少覆盖：

- **新组件**：`PageHeader` / `NotificationPanel` / `LanguageSwitcher`（Phase 59）。
- **新能力 / 行为**：`DataTable` `manualSorting`、表级 `#header` / `#footer`、`selectionColumnWidth`、列 `minWidth`；`Avatar` `xlarge` 与图片 attrs；模态实例级 `zIndex`；`Paginator` 区间文案；`Toolbar` 769–1023px 换行；`Drawer` 软键盘上移；`Image` 预览旋转 / 缩放；焦点环语义 token；`Select` `class` / `style` 落点变更。
- **工具链**：`semantic-release` 26、`commitizen` 6、`npm@11` 登录步骤等发布链变化。
- **文档 / 回归**：焦点环迁移、视觉采样面、移动端多尺寸读数、17 语与 locale 映射。

## 2. 候选

> 评分按[规划规范 §3.1](../../standards/planning.md)：重要度锚点含“发布阻断 / 已确认缺陷 = 5”“有真实下游证据的能力或体验缺口 = 4”；紧急度含“有明确时间窗 = 4”“下游正在等待 = 3”。

| 编号 | 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
| :--- | :--- | :--- | :--- | :-: | :-: | :--- |
| R1 | `1.7.0` 发布说明与升级指南 | §1.4；发布指南 §10.1 | 新增 `docs/release-notes/1.7.0.md` / `1.7.0-upgrade.md`；显式写 `Select` 落点变更、`DataTable` / `Avatar` / `zIndex` / `Paginator` / `Toolbar` / `Image` / 焦点环；发布说明不重复提交分组 | 5 | 5 | 首排 |
| R2 | 发布前门禁与版本面预检 | Phase 60 M1-2 搁置项 | HEAD 周回归 `success`；`check:security-alerts` / `check:audit-gate` / `pnpm verify` / 覆盖率 / build；`check:consumer-impact` 复核；`sync-version-statements` 预演；`changelog` 预生成 diff | 5 | 5 | 首排 |
| R3 | `1.7.0` 发布执行与发布后校验 | Phase 60 M1-3 / M1-4 搁置项 | 用户最终授权后 `workflow_dispatch` Release；registry 可解析；`verify-publish` / `check-build` / `check:nuxt` / `check:resolver` / `qrcode-treeshake`；文档版本句与 GitHub Release | 5 | 5 | 首排 |
| R4 | 下游三仓只读复验与升级指引 | Phase 60 M1-5；§1.3 | 临时副本升级 `momei` / `caomei-auth` / `dependfix/platform` 到 `1.7.0` 跑 `typecheck` + `build`（具备能力者补关键流 / 视觉）；记录 revision、失败面与未覆盖项；不修改下游工作区 | 5 | 4 | 首排 |
| R5 | 下游反馈登记与文档回写 | §1.3；Phase 61 后续 | `momei` `Select` 文档更正、`caomei-auth` `manualSorting` 后可移除 accessor、`caomei-todo` 的 `ActionSheet` 多档 / 分组虚拟列表 / 全屏 Dialog 判定；更新 Backlog §1.1 / §1.5 / §1.8 | 4 | 3 | 排期 |
| V1 | Button / Select / Input 表面一致性 | Backlog §1.1（Phase 61 M2-3 顺延） | hover / active / disabled 表面、圆角、高度、内边距、图标间距按同一套 token 收敛；汇总下游高频覆盖的可覆盖钩子；改后重冻结视觉基线并复跑对比度 | 4 | 3 | 排期 |
| V2 | DataTable 视觉外观 | Backlog §1.1 | 表头底色、行分隔、斑马纹、密度与分页对齐；`dependfix` 13 处、`caomei-auth` 表头 / 边框各 7 处覆盖 | 4 | 2 | 排期 |
| V3 | Form / FormItem 视觉节奏 | Backlog §1.1 | 标签 / 帮助 / 错误行的间距与行高统一；`caomei-auth` 7 处 FormItem 覆盖 | 3 | 2 | 延后 |
| V4 | 浮层视觉 token 化 | Backlog §1.1 | 统一 `--caomei-shadow-*` 与圆角，消除逐组件硬编码 | 3 | 2 | 延后 |
| V5 | 模态层级栈（完整方案） | Backlog §1.1 | 实例基数 + 锚定浮层派生 + Toast / Image 口径；方案 B 已覆盖 momei 当前反馈，触发条件未满足 | 4 | 2 | 延后 |
| V6 | Paginator 根样式层级 / 特异性契约 | Backlog §1.6 | 下游宿主类需 `!important`；降特异性或登记钩子 | 2 | 1 | 延后 |
| V7 | 已披露变量集中声明整理 | Backlog §1.6 | 12 个变量 / 44 行下游覆盖；只补声明与文档，不改默认值 | 2 | 1 | 延后 |
| V8 | 焦点采样面扩面 | Backlog §1.6 | 其余 57 个组件目录的 `:focus-visible` / `outline-offset` 未进入 `capture:styles` | 2 | 2 | 延后 |
| V9 | `Image` 预览视觉基线条目 | Backlog §1.6 | `test:visual` 无 Image 基线，仅行为 E2E | 2 | 2 | 延后 |
| N1 | `ActionSheet` 多档高度 | `caomei-todo` 06 §5 | 现固定 `min(90dvh, 420px)`；下游用 Drawer 自定义，不 fork；触发 = 第二个下游或页面级需求 | 3 | 2 | 延后 |
| N2 | 分组虚拟列表（分组头 / 粘性） | `caomei-todo` 06 §5 | `VirtualList` 只做平面窗口化；下游一期用 `InfiniteScroll` + 分页；触发 = 1000 条基准后或第二个下游 | 3 | 2 | 延后 |
| N3 | 全屏 Dialog 配方 | `caomei-todo` backlog B10 | 下游用页面 / Drawer；组件不自动全屏；判定为文档配方而非组件缺口 | 2 | 1 | 延后 |

> **候选覆盖声明**：本轮共 16 项（R1 ~ R5、V1 ~ V9、N1 ~ N3），逐项均有落点：R1 ~ R4 为发布收口，R5 为下游反馈回写，V1 ~ V9 为 Backlog 既有视觉 / 治理候选，N1 ~ N3 为下游组合能力候选。无静默豁免。
>
> - 与 Backlog 的关系：V1 ~ V9 均已在 `backlog.md` §1.1 / §1.6 在册（本轮只重述评分与象限，不改分）；N1 / N2 为**本轮新提名**，建议登记 Backlog §1.1；N3 建议留 Backlog §1.5 配方 / 文档，不单独立项。
> - 与 Phase 60 M1 的关系：R1 ~ R4 承接其搁置的 5 项（M1-1 审计已在本轮完成，M1-2 ~ M1-5 仍待执行）；R1 为发布说明，属 M1-2 的前置产物。

## 3. 阶段方向选项

### 方案 A：发布优先（推荐）

R1 → R2 → R3 → R4 → R5 → 收口。

- 规模：**3 条主线 / 约 8–9 条原子条目**（发布说明 + 门禁 + 发布 + 发布后校验 + 下游复验 + 反馈回写 + 收口；其中发布执行与发布后校验可按原子条目拆分）。
- 收益：1.7.0 尽快出闸，下游拿到 `Select` / `DataTable` / `Avatar` / `zIndex` 的修复；阶段短、风险可控。
- 风险：视觉一致性继续顺延；1.7.0 的 125 个提交需要在发布说明中覆盖完整。

### 方案 B：发布 + 表面一致性

A + V1（Button / Select / Input 表面一致性，3–4 条原子条目）。

- 规模：**4 条主线 / 约 11–12 条原子条目**。
- 收益：在发布后立即承接 Phase 61 M2-3 的顺延项，回应下游覆盖最集中的三个组件。
- 风险：视觉基线需重冻结；1.8.0 前会多一批未发布视觉改动。

### 方案 C：发布 + 视觉一组

A + V1 + V2（+ V3 / V4 择一）。

- 规模：**5 条主线 / 约 13–14 条原子条目**。
- 收益：视觉层一次性推进；覆盖下游五类高频摩擦中的三类。
- 风险：容量接近上限，发布后验证与视觉重冻结叠加，周期偏长。

### 方案 D：发布 + 新组件组合能力

A + N1 / N2 的评估与实现（先评估后实现，必要时拆阶段）。

- 规模：4–5 条主线，容量取决于评估结论。
- 收益：直接回应 `caomei-todo` 的组合缺口。
- 风险：两个候选都只有单一下游证据、且下游已有 workaround；按当前取向（新组件优先但需证据）不建议在发布同阶段直接实现。**不推荐**。

## 4. 待用户决策

| 编号 | 问题 | 选项 | 默认建议 |
| :--- | :--- | :--- | :--- |
| D1 | 下一阶段范围 | A 发布优先 / B 发布 + 表面一致性 / C 发布 + 视觉一组 / D 发布 + 新组件组合能力 | A（发布优先） |
| D2 | `1.7.0` 发布时机 | HEAD 周回归通过后今天窗口发布 / 明天 / 等下一周窗口 / 先只做发布说明不发布 | 周回归通过后今天窗口（须用户最终授权） |
| D3 | 下游处理边界 | 只读复验 + 升级指引 / 允许在临时副本复验（不改工作区）/ 允许修改下游仓库 | 只读 + 临时副本复验（不改工作区） |
| D4 | 下游新候选登记 | 登记 N1 + N2，N3 留配方 / 只登记 N1 / 全部不登记 | 登记 N1 + N2，N3 留配方 |
| D5 | 视觉基线重冻结（仅 B / C） | 允许重冻结并留痕 / 只新增采样不改既有基线 / 不允许 | 允许重冻结并留痕 |

**非目标**（所有方案）：不修改下游仓库；不做 RTL / 真机验收；不做破坏性 API；不新增运行时依赖；不在本阶段发布 `1.8.0`；未授权不分配阶段编号。

## 5. 风险与前置

- **周回归**：HEAD 手动 run `48924046808` 尚未完成；未 `success` 则 R2 / R3 阻塞，不降级发布。
- **`Select` 落点变更**：属非冻结面（DOM / 类名落点），不构成 SemVer 破坏，但必须在 1.7.0 升级说明中显式列出，避免下游样式静默失效。
- **`semantic-release` 26 首次真实 OIDC 发布**：Phase 60 已登记风险；保留回退 25 的处置时间，失败按发布指南留痕，不在窗口反复试错。
- **下游复验**：`momei` 具备关键流 / 视觉能力；`caomei-auth` 的视觉脚本受其 `minimumReleaseAgeExclude` 影响，`dependfix` 无 e2e；未覆盖项须在发布记录中写明风险，不得读成已覆盖。
- **发布说明完整性**：1.7.0 跨 Phase 57 ~ 61 与模态 zIndex，必须逐项覆盖 §1.4 的消费方可见面；发布说明不写实现细节与提交清单。
