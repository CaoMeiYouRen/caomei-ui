# 长期规划与 Backlog

本文档记录**仍待用户决策**的候选与长期主线；准入、评分与流转规则见[规划规范 §3](../standards/planning.md) 与 [§3.1](../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)，本文档不重述。

> **结构**：§1 候选池（仅尚未进入阶段）；§2 维护约定；§3 已评估不纳入（最终结论）。历史决策链、移出记录与逐轮取证已归档到 [Backlog 历史决策归档](../design/governance/2026-12-09-backlog-history-archive.md)；已交付 / 已归档条目不在本表保留。

## 1. 候选池（待用户决策）

### 1.1 组件增强候选

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| Rating 半星以外的评分形态 | Phase 35 M3-1 记录 §2 | 当前只做整星 / 半星、无自定义图标集。**触发条件** = 出现半星以外形态（十分制 / 心形图标集）；表单集成已登记 Phase 37 M4 | 2 | 1 | 延后 |
| DataTable 视觉外观 | [第四十七轮评估](../design/governance/2026-12-10-next-stage-scope-evaluation-47.md) V5 | 表头底色、行分隔、斑马纹、密度与分页对齐的视觉一致性；`dependfix` 覆盖 13 处、`caomei-auth` 表头 / 边框覆盖各 7 处。**触发条件 = 视觉层阶段有余量或下游再次提出**；Phase 61 已按用户「12-12 前收口」顺延（分数保持 4 / 2，锚点 = 用户点名视觉层 + 下游覆盖证据） | 4 | 2 | 排期 |
| Form / FormItem 视觉节奏 | [第四十七轮评估](../design/governance/2026-12-10-next-stage-scope-evaluation-47.md) V6 | 标签 / 帮助 / 错误行的间距与行高节奏统一；`caomei-auth` 有 7 处 FormItem 覆盖。**触发条件 = 下一轮视觉打磨** | 3 | 2 | 延后 |
| 浮层视觉 token 化 | [第四十七轮评估](../design/governance/2026-12-10-next-stage-scope-evaluation-47.md) V7 | 统一 `--caomei-shadow-*` 与圆角使用，消除逐组件硬编码。**触发条件 = 下一轮视觉打磨** | 3 | 2 | 延后 |
| 组件表面一致性（Button / Select / Input） | [Phase 61 归档批次](../design/governance/2026-12-10-phase61-archive.md) | hover / active / disabled 表面、圆角、高度、内边距与图标间距按同一套 token 收敛；汇总下游高频覆盖点的「可覆盖钩子」清单。**顺延自 Phase 61 M2-3**（登记预授权口径），验收口径沿用 [Phase 61 登记批次](../design/governance/2026-12-10-phase61-registration.md) §2 M2-3；改后需重冻结视觉基线并复跑对比度装置 | 4 | 3 | 延后 |
| 模态层级栈（实例基数 + 浮层派生） | [嵌套遮罩层级评估](../design/governance/2026-11-15-phase34-m2-1-nested-overlay-layering.md)；2026-12-12 momei 并列弹窗错序反馈 | 默认固定档位（overlay 1000 / modal 1001）下，并列弹窗的层叠退化为 Portal 挂载顺序，后打开者可能落到先打开者下方；实例级 `zIndex`（方案 B，2026-12-12 已交付）提供显式抬升，但需使用方自管顺序且遮罩不会自动压暗父层。完整方案 B2 = 模态基数 + 8 个锚定浮层派生 + Toast / Image 口径，估 24–26 文件。**触发条件 = 方案 B 无法覆盖（嵌套深度 ≥2、需自动压暗父层，或下游不愿自管顺序）** | 4 | 2 | 延后 |

### 1.2 长尾组件候选（Tier 3）

> 暂无在册候选；已登记组件见[待办归档](./todo-archive.md)与 [Backlog 历史归档](../design/governance/2026-12-09-backlog-history-archive.md) §3。

### 1.3 不纳入自研的能力（外购建议）

> 暂无在册候选。

### 1.4 国际化候选

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| 语言矩阵 - 长期 | 用户需求 | 二期后是否继续扩容，按下游语言需求逐项判定，不追头部 43 ~ 72 门。**触发条件 = 出现新的下游语言需求** | 2 | 1 | 延后 |
| RTL（阿拉伯语）支持 | 用户需求；[Phase 52 复核](../design/governance/2026-12-03-phase52-m4-2-rtl-boundary-review.md) | 2026-11-18 裁定不随二期批量落地，须单独立项；`dir` 未贯通、物理方向属性 97 行 / 37 文件、无 RTL E2E / 视觉基线，立项估 15–25 文件。**触发条件 = RTL 专项立项或 RTL 语种下游需求** | 3 | 1 | 延后 |

### 1.5 移动端与响应式候选

> 四项条件候选（`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate`）均维持「三仓无页面级证据」判定，复证见 [Phase 54 M5-1](../design/governance/2026-12-04-phase54-m5-1-mobile-evidence.md)；移出与登记历史见 [Backlog 历史归档](../design/governance/2026-12-09-backlog-history-archive.md) §1。

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| `Signature`（电子签名） | [Phase 54 M5-1](../design/governance/2026-12-04-phase54-m5-1-mobile-evidence.md) | 库内无签名组件，`Canvas` 轨迹与导出需自建；三仓无签名页面。**触发条件 = 出现电子签名 / 签收页面需求** | 3 | 2 | 延后 |
| `IndexBar`（索引栏） | 同上 | 库内无索引栏；`CellGroup` + 滚动定位可组合，但吸顶 / 触摸滑动定位 / 字母高亮需业务重复实现。**触发条件 = 长分组列表且配方无法满足** | 2 | 1 | 延后 |
| `Calendar` 事件视图 | 同上；[只读配方](../design/governance/2026-12-03-phase52-m3-1-calendar-events-recipe.md) | 现有 `Calendar` 是日期选择；仅 `momei` 1 页自研、无窄屏规则。**触发条件 = `FR-CAL-01` 进入实现或出现全天 / 跨天 / 拖拽改期需求** | 3 | 2 | 延后 |
| `SwipeNavigate`（跨页滑动） | 同上 | 只保留契约，三仓无页面级用法。**触发条件 = 跨页左右切换且 `Tabs` / 路由无法满足手势连续性** | 3 | 2 | 延后 |
| `NumberKeyboard` / `FloatingBubble` 重新评估 | [第三十八轮评估](../design/governance/2026-12-03-next-stage-scope-evaluation-38.md) C6 | 可由 `InputNumber` + 系统键盘、固定定位 `Button` 承接。**触发条件 = 用户改判或明确页面需求** | 2 | 1 | 延后 |
| 滚动容器键盘聚焦「无条件完整可见」 | 实测发现 | Chromium 焦点滚动机制限制；**触发条件 = 下游无障碍审计提出** | 2 | 1 | 延后 |
| 软键盘遮挡的输入 / 选择器 / 日期面板取证 | Phase 59 M3-2 交付面 | 最小验收已覆盖底部 Drawer；输入 / Select / DatePicker 面板未单独取证，真机未执行。**触发条件 = 真机反馈或页面级证据**；依据见 Phase 59 M3-2 R1 与 RG-PS12 | 2 | 2 | 延后 |
| 真机验收（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 触摸拖拽） | Phase 42 M2 仅模拟 | **等待外部条件**：需设备或真机反馈；本仓不设自研自动化 | 3 | 2 | 延后 |

### 1.6 基建与治理候选

| 候选 | 说明 | 重要 | 紧急 | 建议 |
|------|------|:-:|:-:|:-:|
| 文档站多版本托管 | 历史版本站点 / 切换器。**触发条件 = 同时维护 ≥2 个对外版本，或下游 pin 旧版文档**；2026-09-22 裁定暂不启动（[形态再评估](../design/governance/2026-09-22-docs-versioning-reevaluation.md)） | 2 | 1 | 延后 |
| Tailwind preset（可选） | 为 Tailwind 用户提供 token 映射 | 2 | 1 | 延后 |
| Storybook 组件工坊 | 暂不启用 | 2 | 1 | 延后 |
| 文档站示例外链守卫漏判面扩展 | 现行守卫整文件 fail-closed，无法区分图片源与合法外链。**触发条件 = 出现合法非图片外链用例**；复算 `pnpm docs:check:demo-external-images` | 2 | 1 | 延后 |
| `semantic-release` 26 beta 插件转正跟踪 | 实际生效 `commit-analyzer` 14-beta / `release-notes-generator` 15-beta（发布插件已钉 13.2.0）。**触发条件 = 两插件 stable 或发布窗口要求去 beta**；复算主判据 `npm view @semantic-release/commit-analyzer dist-tags --json` 与 `npm view @semantic-release/release-notes-generator dist-tags --json`（辅证 `semantic-release --dry-run`）。**2026-12-09 复核**：`commit-analyzer` beta `14.0.0-beta.5` / `latest` 13.0.1，`release-notes-generator` beta `15.0.0-beta.4` / `latest` 14.1.1，仍无 stable → 维持延后（[M3-2 记录](../design/governance/2026-12-09-phase60-m3-2-governance-writeback.md) §3） | 2 | 2 | 延后 |
| CI 运行器镜像迁移检测（`ubuntu-26.04`） | 检测点 = 周级 e2e `Set up job` 的 `Image:` 出现 `ubuntu-26.04`；命中后重冻结视觉基线并留痕 | 3 | 2 | 延后 |
| `typescript` 7 升级 | 当前 6.0.3；TS 7 无程序化 API，`vue-tsc` / `typescript-eslint` 未支持。**触发条件 = 两者解除限制或裁定 bridge 方案并全量验证** | 3 | 2 | 延后 |
| dev 形态 hydration 守护 | 生产构建静默修补使告警恒 0；候选 = 固化为命令 / 常驻用例。**触发条件 = 首页结构或主题层新增客户端状态，或再次出现可疑反馈** | 3 | 2 | 延后 |
| `conventional-changelog` `!` 补丁撤回 | **触发条件 = preset parser 原生识别 `type(scope)!:`**；动作 = 删除 `headerPattern` 覆盖并复跑定向测试与 CHANGELOG diff | 2 | 1 | 延后 |
| SEC-B03 / B04 / B05 low 豁免复核 | 已留痕「豁免 + 理由 + 复核条件」（[决策留痕](../design/governance/2026-12-07-phase58-m2-1-security-decisions.md)）；**触发条件 = 下一轮安全审计按复核条件对照** | 2 | 2 | 延后 |
| 文档表格列数一致性机检 | [Phase 60 归档批次](../design/governance/2026-12-09-phase60-archive.md)：空单元格 / 丢列对 `lint-md`、链接与治理检查全透明（GFM 静默丢弃超出表头的单元格）；候选 = 在 `scripts/docs/` 增加「表头列数 ↔ 数据行列数」检查并接入 `docs:check`，附失败路径用例与负向验证。**触发条件 = 下一次治理批次** | 2 | 2 | 延后 |
| `1.7.0` 发布收口（Phase 60 M1 搁置 5 项） | [Phase 60 归档批次](../design/governance/2026-12-09-phase60-archive.md)：2026-12-09 用户指令：`1.7.0` 不早于 2026-12-12 发布，M1-1 发版前审计复核 / M1-2 门禁与版本面预检 / M1-3 发布执行 / M1-4 发布后校验 / M1-5 下游三仓只读复验整体搁置。**触发条件 = 窗口到期（≥ 2026-12-12）且用户裁定发布**；执行时按原登记验收口径（审计 Pass → 门禁全绿 → `workflow_dispatch` 发布 → registry 冒烟与文档版本句 → 三仓只读复验） | 5 | 4 | 延后 |
| 桌面紧凑密度轴 | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D2：现只有尺寸档与 `data-density="touch"`；暂无桌面高密度需求。**触发条件 = 管理端下游提出高密度表格 / 表单需求**（对齐 AntD `compactAlgorithm` 的能力，不照搬算法） | 2 | 1 | 延后 |
| 异步态 `aria-busy` 统一 | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D3：`aria-busy` 已见于 Button / DataTable / DataView / List / SearchBar / Statistic（源码判读集合）；Chart / Image 等仍用占位层，标注面未完全统一。**触发条件 = 下游无障碍审计提出状态播报需求** | 2 | 1 | 延后 |
| 焦点采样面扩面（`capture:styles`） | [Phase 61 M3-1](../design/governance/2026-12-10-phase61-m3-1-visual-baseline.md) §4：焦点采样只覆盖 Button 54 项与输入族的非描边反馈；其余 57 个组件目录的 `:focus-visible` 与 `outline-offset` 未纳入。动作 = fixture 新增 `data-cap` 与采样定义，按批次抽样；**触发条件 = 下一次视觉回归批次** | 2 | 2 | 延后 |
| `Image` 预览视觉基线条目 | [Phase 61 M3-1](../design/governance/2026-12-10-phase61-m3-1-visual-baseline.md) §1：`test:visual` 无 Image 基线（仅 `test:e2e:gallery` 行为覆盖）。**触发条件 = 下一次视觉回归批次** | 2 | 2 | 延后 |
| 已披露变量的集中声明整理 | [Phase 61 M1-1](../design/governance/2026-12-10-phase61-m1-1-downstream-visual-feedback.md) §5.1：12 个变量（44 行下游覆盖）已在组件页「样式定制」表披露、组件内以 `var()` 回退消费，但未在 `theme.css` 集中声明。动作 = 只补声明与文档，不改默认取值。**触发条件 = 用户裁定** | 2 | 1 | 延后 |
| Paginator 根样式层级 / 特异性契约 | [Phase 61 M1-1](../design/governance/2026-12-10-phase61-m1-1-downstream-visual-feedback.md) §5.4：下游在组件根上挂宿主类需 `!important` 才压过库样式。可选方向 = 降特异性或提供登记钩子；**触发条件 = 用户裁定** | 2 | 1 | 延后 |

### 1.7 服务层候选（composables）

> 暂无在册候选。

### 1.8 下游协同候选

| 候选 | 说明 | 重要 | 紧急 | 建议 |
|------|------|:-:|:-:|:-:|
| `momei` 页面级反馈与可选 peer `kernel` | 执行主体在 momei；迁移已执行，页面级反馈与 peer 补齐待外部输入。Phase 60 M1-5 只做只读复验 | 3 | 2 | 延后 |
| `caomei-todo` 文档口径 | 文档仍写「手势上游非目标」，待下游更新；本仓不代改 | 2 | 1 | 延后 |

### 1.9 图标体系候选

> I1 ~ I4 已登记 [Phase 29](../design/governance/2026-11-08-phase29-registration.md)；历史见 [Backlog 历史归档](../design/governance/2026-12-09-backlog-history-archive.md) §3。

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| I5 可选运行时 `@iconify/vue` peer | [图标体系调研](../design/governance/2026-11-07-phase28-m4-1-icon-system-research.md) §5 | **条件触发**：仅当出现「必须运行时按字符串加载」的真实用例；须同时给出 CSP / 离线 / SSR 指引 | 2 | 1 | 延后 |

### 1.10 动效体系候选

> A1 ~ A3 / A8 登记 [Phase 29](../design/governance/2026-11-08-phase29-registration.md)，A4 ~ A6 登记 [Phase 30](../design/governance/2026-11-10-phase30-registration.md)，A7 登记 [Phase 31](../design/governance/2026-11-12-phase31-registration.md)；本组暂无在册候选。

### 1.11 高级组件候选（管理端与效率向）

> 来源与历史见 [Backlog 历史归档](../design/governance/2026-12-09-backlog-history-archive.md) §2；本组只登记未进入阶段的候选。

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
| :--- | :--- | :--- | :-: | :-: | :--- |
| `CommandMenu` 命令面板（⌘K） | [Phase 58 M1-1](../design/governance/2026-12-07-phase58-m1-1-component-gap-inventory.md) §3.2 | 纯库间对齐，三仓零引用，库内无等价交互；无用量或方向授权 | 1 | 1 | 延后 |

> 其余缺口（布局原语 / 字段附加件 / 提及 / 字段集）无下游证据；`ScrollPanel` 维持 §3 的不自研结论；`TreeTable` / `Knob` / `OrgChart` 维持[组件设计 §6](../design/components.md) 的不自研结论。`FileUpload` 单行变体评估结论 = **留下游**（见 §3）。

## 2. 维护约定

- 新增候选注明来源，并按[规划规范 §3.1](../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)给出重要 / 紧急与象限建议。
- 被否决候选的结论与理由见 §3；历史决策链归档到[Backlog 历史归档](../design/governance/2026-12-09-backlog-history-archive.md)。
- 候选流转：§1 → 用户决策后登记当前阶段 → 阶段完成后随待办归档迁移；已交付 / 已归档不在本表保留。
- 已裁定行只记用户裁定原文要点与可验证语义，不引入未讨论的形态推断或定性升格。
- 重复执行的治理动作按规划规范 §8 升级到[长期任务台账](./recurring.md)。

## 3. 已评估、不纳入

| 诉求 | 来源 | 结论与理由 |
|------|------|------------|
| 上游 standards 骨架接入 | 2026-11-02 提案草案 | **不采纳**：草案未正式发起；本仓 `AGENTS.md` §2 / §8.2 已有等价正文，搬运会触发 `check:standards-redundant:strict`。复查条件：试点结论出来后只考虑来源标注 |
| Select 选项 `null` 值支持 | momei 迁移反馈 2026-09-25 | **不纳入**：`optionValue` 收窄为 `string \| number` 属有意契约；支持 `null` 会改变「未选择」语义，须另立契约 |
| App Shell / `Overlay` / `Fab` | 三仓实测 2026-10-13 | **不纳入**：应用层外壳与既有 Dialog / Drawer / Popover 遮罩重复；`Fab` 可由固定定位 `Button` 承接。**触发条件 = 出现既有能力无法覆盖的真实用例** |
| 全量 E2E 矩阵宽屏化 | 视口扩面评估 2026-11-20 | **不纳入**：实例接近翻倍、周回归与 flaky 风险上升；定向档已覆盖宽屏形态。**触发条件 = 定向档连续漏检宽屏回归** |
| `Sidebar` | momei / dependfix 取证 2026-09-22 | **不纳入自研**：dependfix 单处用法可由 `CaomeiDrawer` 承接。**触发条件 = 出现 Drawer 语义不适配的用例** |
| `ScrollPanel` 型滚动面板 | dependfix 迁移反馈 2026-09-22 | **不纳入自研**：下游两处为固定高度日志区，原生滚动容器 + CSS 可覆盖。**触发条件 = 出现视口检测 / 滚动条定制 / 虚拟滚动等原生无法覆盖的用例** |
| 通用对话框服务 `useDialog` | 用户需求（历史候选） | **暂不实现**：**触发条件 = 出现非组件上下文的命令式弹窗用例** |
| webpack 消费方兼容与补测 | 用户 2026-12-01 裁定 | **不再考虑**：esbuild-only 与 Vite 两链已证；将来若有 webpack 下游强制需求，作为新条目重新评估 |
| `FileUpload` 单行上传变体 | [Phase 60 M3-1](../design/governance/2026-12-09-phase60-m3-1-file-upload-single-line.md) | **留下游**：单行上传的 `v-model` 是 URL 字符串、带上传三态与直传编排，与 `FileUpload` 的 `File[]` 值语义和状态机不同；做成变体会让模型类型随 `mode` 分叉，抽成组件则把业务上传契约带入库。结构（`InputGroup` + `Input` + 图标 `Button` + 隐藏原生 file + `#extra`）已在结论记录中登记。**重新评估条件 = 第二个下游需要同一字段且上传编排高度一致**（届时作为独立组件评估，不是 `FileUpload` 变体） |
| 禁用态改颜色派生（token 化禁用前景 / 背景 / 边框） | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D4 | **不采纳**：现用 `--caomei-disabled-opacity` 整元素透明度，语义直观且逐组件零接线；颜色派生需维护三套 token，收益低于维护成本。**复查条件 = 出现「禁用态需保留对比度」的具体反馈** |
| `rules` schema 校验层（对齐 Element Plus 的 rules 式校验） | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D5 | **不采纳**：本仓为函数式 `validate`，与 VeeValidate / Zod 直接组合；再提供 rules 会形成两套校验来源（对齐对象仅 Element Plus / shadcn-vue 已取证，其余库该维度未逐条取证，不参与对比）。**复查条件 = 出现要求以 rules schema 直接迁移的下游** |
| 算法派生暗色主题（对齐 AntD `darkAlgorithm`） | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D6 | **不采纳**：组件库需同时承载 caomei / momei / minimal 预设，算法派生会把预设压平为单一种子；变量层更适配合集。**复查条件 = 预设收敛为单一 seed 体系** |
| 工具类密度 / 间距体系 | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D7 | **不采纳**：项目明确不引入 Tailwind / UnoCSS，间距与尺寸由 token 承载；§1.6 的 `Tailwind preset（可选）` 候选仅提供对外 token 映射，与本行的「库内工具类密度体系」不冲突。**复查条件 = 项目裁定引入工具类（当前明确不引入）** |
