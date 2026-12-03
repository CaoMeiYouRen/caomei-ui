# 长期规划与 Backlog

本文档记录**仍待用户决策**的候选与长期主线；候选准入与插队例外规则见[规划规范 §3](../standards/planning.md)，重要度 / 紧急度评分与象限口径见[规划规范 §3.1](../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)，本文档不重述。

> **文档结构**
>
> - §1 候选池：仅收录**尚未进入阶段**的候选（待决策，以及已决策但尚未登记到当前阶段的过渡态）；每行按[规划规范 §3.1](../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)给出「重要 / 紧急」双轴评分与象限建议。
> - §2 维护约定。
> - §3 已评估、不纳入（结论留档）：已判定**不进入候选池**的下游诉求与理由。
>
> 已交付与已归档条目随阶段迁入 [待办归档](./todo-archive.md)，本表不保留。

## 1. 候选池（待用户决策）

### 1.1 组件增强候选

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| Rating 半星以外的评分形态 | Phase 35 M3-1 记录 §2 非目标 | `CaomeiRating` 当前只做整星 / 半星、无自定义图标集。**触发条件** = 出现半星以外的评分形态（如十分制、心形图标集）。**表单集成已登记 Phase 37 M4** | 2 | 1 | 延后 |

### 1.2 长尾组件候选（Tier 3）

> **本组暂无在册候选。** BackTop / TimePicker 已于 2026-11-14 登记 Phase 34、Rating 已于 2026-11-15 登记 Phase 35（见[登记批次](../design/governance/2026-11-15-phase35-registration.md) §2）；Sidebar / ScrollPanel 经评估不纳入自研（结论见 §3）。本组只保留尚未登记的候选。

### 1.3 不纳入自研的能力（外购建议）

> **本组暂无在册候选。**

### 1.4 国际化候选

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| 语言矩阵 - 二期 LTR | 用户需求；[Phase 52 M4-1 评估](../design/governance/2026-12-03-phase52-m4-1-i18n-phase2-evaluation.md) | **收敛为二期语言集**：`it-IT` / `nl-NL` / `pl-PL` / `tr-TR` / `vi-VN` / `th-TH` / `id-ID`（2026-10-13 修订）。**评估完成（2026-12-03）**：机械扩容 7 文件 × 139 键，约 4.5–6.5 人日；建议按 it+nl → vi+th → id → pl → tr 五批落地；nl / vi / th 编辑器语言包与 id 图表语言包缺包回退。[调研记录](../design/governance/2026-11-18-i18n-component-and-mobile-research.md) §3.2 建议把「下限」表述为 **17 门 LTR**（现有 10 门 + 二期 7 门），`hi` 视下游补到 18。**触发条件 = 用户裁定语言集扩容** | 3 | 2 | 延后 |
| 语言矩阵 - 长期 | 用户需求 | 二期之后是否继续扩容，按下游语言需求逐项判定，不追头部 43 ~ 72 门。**触发条件 = 出现新的下游语言需求** | 2 | 1 | 延后 |
| 复数与插值能力 | [调研记录](../design/governance/2026-11-18-i18n-component-and-mobile-research.md) §3.3；[Phase 52 M4-1 评估](../design/governance/2026-12-03-phase52-m4-1-i18n-phase2-evaluation.md) | 现插值仅单键 `replace`；新增带计数文案在 `ru` / `pl` 上会出错。**方案评估（2026-12-03）**：推荐内建 `Intl.PluralRules` + 后缀词形键（零依赖），不引入 ICU 库；触发条件 = 出现第二条计数文案，或 pl / ru 计数文案进入批次。**触发条件 = 出现第一条带计数的内建文案** | 3 | 2 | 延后 |
| RTL（阿拉伯语）支持 | 用户需求；[Phase 52 M4-2 复核](../design/governance/2026-12-03-phase52-m4-2-rtl-boundary-review.md) | **2026-11-18 用户裁定**：成本大收益低，**不随二期语言批量落地**，须单独立项评估；RTL 语种不计入语言数量下限。**2026-12-03 复核**：`dir` 未贯通、物理方向属性 97 行 / 37 文件、方向图标 26 处 / 14 文件、无 RTL E2E / 视觉基线；维持延后，立项估 15–25 文件 / 5–8 人日。**触发条件 = RTL 专项立项或出现 RTL 语种下游需求** | 3 | 1 | 延后 |

### 1.5 移动端与响应式候选

> **Phase 52 M2-1 页面级取证完成（2026-12-03）**：对四项候选按 [移动端支持范围评估](../design/governance/2026-11-22-mobile-support-scope-evaluation.md) §2.1 三条标准复核三仓页面级代码（`caomei-todo` 无 GitHub 仓库与代码）。`Signature` / `IndexBar` / `SwipeNavigate` 均 0 个页面级证据；`Calendar` 事件视图仅 `momei` `/admin/calendar` 1 页（自研 416 行、无全天 / 跨天 / 时区字段、无窄屏规则）。**四项均不满足三条标准**，候选行状态与触发条件不变；取证读数和复算命令见 [Phase 52 M2-1 页面级取证](../design/governance/2026-12-03-phase52-m2-1-mobile-page-evidence.md)。

> **2026-12-01 移出 / 2026-12-02 归档回填**：手势组件批次（`SwipeAction` / `PullRefresh` / `InfiniteScroll`·`LoadMore` / `SwipeNavigate` / `DragSort`）与移动端组件重新评估批次（`PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` / `NoticeBar` / `SearchBar` / `NumberKeyboard` / `Grid` / `List` 等）已登记 [Phase 50](../design/governance/2026-12-01-phase50-registration.md) 并随阶段完成归档（`SwipeAction` / `PullRefresh` / `InfiniteScroll` / `DragSort` 已交付；`SwipeNavigate` 只定契约）。Phase 50 M1-3 判定的遗留候选中，`PinchZoom` / `SwipeNavigate` / `Signature` / `IndexBar` 已于 2026-12-02 登记 [Phase 51](../design/governance/2026-12-02-phase51-registration.md)（`PinchZoom` 为实现条目；`SwipeNavigate` 为条件实现，触发未满足只落契约；`Signature` / `IndexBar` 在 M4 取证后定），自本表移出；Phase 51 M3-1 / M4-1 判定后：`SwipeNavigate` 触发未满足，`Signature` / `IndexBar` / `Calendar` 事件视图经 M4-1 判定延后，均已回填本表；`NoticeBar` / `SearchBar` / `Grid` / `List` 走配方，`FloatingBubble` / `NumberKeyboard` 不做独立组件。
| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| 移动端交互打磨 | [第三十八轮评估](../design/governance/2026-12-03-next-stage-scope-evaluation-38.md) C5 | 触摸反馈、滚动惯性、键盘避让、手势协同；真机仍未覆盖。**触发条件 = 用户裁定或移动端体验批次** | 4 | 2 | 排期 |
| 移动端组件补全批次 | 同上 C6 | SearchBar 组件化 / List / NoticeBar / IndexBar / Signature / Calendar 事件视图 / NumberKeyboard / FloatingBubble / SwipeNavigate；先补页面级证据，再决定实现 / 配方；`NumberKeyboard` / `FloatingBubble` 须用户改判 | 4 | 2 | 排期（范围待 D3） |
| `DatePicker` 内嵌时间输入 | 同上 C2 | 12h 制 AM/PM 下拉宽 52px，「下午」约 28px + 原生箭头 16px + 内边距 8px = 零余量；`TimePicker` 同类为 60px。**D2 待定**：保留并对齐 / 移除内嵌 / 仅修遮挡 | 4 | 3 | 排期 |
| `TimePicker` 无入口宽度留白 | 同上 C3 | input / wheel 模式字段 184px、段组 166px，左右各约 9px 空白；随 `DatePicker` 时间输入一并处理 | 3 | 2 | 延后 |
| `SwipeNavigate` 页面级左右切换 | [Phase 51 M3-1 判定](../design/governance/2026-12-02-phase51-m3-1-swipe-navigate-determination.md)（判定后回填）；契约见 [SwipeNavigate 契约](../design/governance/2026-12-02-swipe-navigate-contract.md)；页面级取证见 [Phase 52 M2-1](../design/governance/2026-12-03-phase52-m2-1-mobile-page-evidence.md) | **触发未满足**：caomei-todo 无「任务分组左右切换」页面级需求，`FR-CAL-01` 日历事件视图经 M4-1 取证后视图范围与数据模型仍未定，壳层路由方案未定。**触发条件** = 出现页面级左右切换需求且壳层路由方案确定；契约边界（边缘保护 / 方向锁定 / 单层启用 / 无障碍兜底）见契约记录，本表不复写 | 3 | 2 | 延后 |
| `Signature` 电子签名 | [Phase 51 M4-1 取证](../design/governance/2026-12-02-phase51-m4-1-mobile-conditional-trigger.md)；[Phase 52 M2-1 页面级取证](../design/governance/2026-12-03-phase52-m2-1-mobile-page-evidence.md) | 组件缺口成立，但无页面级签名 / 签收需求（caomei-todo 与下游三仓均无）。**触发条件** = 出现电子签名 / 签收页面；复算 = Canvas 轨迹采样、导出（PNG / SVG）与压感成本评估 | 3 | 2 | 延后 |
| `IndexBar` 索引栏 | [Phase 51 M4-1 取证](../design/governance/2026-12-02-phase51-m4-1-mobile-conditional-trigger.md)；[Phase 52 M2-1 页面级取证](../design/governance/2026-12-03-phase52-m2-1-mobile-page-evidence.md) | 配方优先：`CellGroup` + 滚动定位 + 字母索引可覆盖基础形态；无通讯录 / 城市选择页面。**触发条件** = 长分组列表页面出现且配方无法满足吸顶与触摸滑动定位 | 2 | 1 | 延后 |
| `Calendar` 事件视图 | [Phase 51 M4-1 取证](../design/governance/2026-12-02-phase51-m4-1-mobile-conditional-trigger.md)；[Phase 52 M2-1 页面级取证](../design/governance/2026-12-03-phase52-m2-1-mobile-page-evidence.md)（`momei` `/admin/calendar` 1 页） | 与日期选择语义分离；数据模型（全天 / 跨天 / 时区）与视图范围（月 / 周 / 日 / 列表）未定，caomei-todo `FR-CAL-01` 仍为 P1 且无原型。**只读月 / 周、日期分组的配方已出**（[Phase 52 M3-1](../design/governance/2026-12-03-phase52-m3-1-calendar-events-recipe.md)，示例见[移动端与响应式](../guide/mobile.md)）。**触发条件** = `FR-CAL-01` 进入实现且确定视图范围与数据模型；或出现时刻 / 全天 / 跨天 / 拖拽改期需求 | 3 | 2 | 延后 |
| 滚动容器键盘聚焦「无条件完整可见」 | 实测发现 | Chromium 焦点滚动机制限制；触发条件：下游无障碍审计提出 | 2 | 1 | 延后 |
| Toolbar 在 769–1023px 的容器收敛档 | 实测发现 | 与 ButtonGroup 同源的 md 档空档（换行 + `max-width: 100%` 均在 `@media (width <= 768px)` 内）；该区间内容超宽时同会溢出容器，本批夹具内容可容未致溢出；触发条件：出现真实溢出用例或用户裁定同档位补齐（口径与登记方式见[响应式设计 §2](../design/responsive.md)） | 2 | 1 | 延后 |
| 软键盘遮挡 | [调研记录](../design/governance/2026-11-18-i18n-component-and-mobile-research.md) §5.4 第 4 条 | 库内 `visualViewport` 0 处；当前口径是靠布局与滚动降级，不做视口监听。**caomei-todo 文档未提出该诉求**，真机是否被遮挡未取证。触发条件 = 真机反馈或用户裁定启动评估 | 3 | 2 | 延后 |
| Stepper 横向形态极窄容器下的排版退化 | 用户缺陷报告（2026-11-24，文档站窄视口） | 横向 3 步步骤条（文档站 `basic` 示例：描述 6 / 6 / 5 字，缺省 `md` 尺寸）在内容宽 270 / 310 / 340 / 430px（视口 320 / 360 / 390 / 480）下标题均塌成单字一行（实测 14 ~ 24px 宽），示例自绘的上一步 / 下一步按钮同时折两行；640 与 768 档（内容宽 590 / 686）恢复单行，中间区间未取样。320 / 360 档列表另有 18 / 7px 内部溢出，在文档站示例的列表滚动容器内可横向滚动（≤640 档 `overflow-x: auto`），页面级仍满足 `scrollWidth === innerWidth`。机制为 item 均分压缩（`flex: 1 1 0` + `min-width: 0`），具体分配未逐层取证。**用户裁定（2026-11-24）：暂不修复**，改为在 [Stepper 组件文档](../components/stepper.md) 写明「窄屏不推荐横向步骤条」。**触发条件 = 用户改判，或出现必须在视口 ≤ 480px（内容宽约 ≤ 430px）内展示横向步骤条的用例**。**复算** = `pnpm docs:build` + `pnpm docs:preview`，页面 `components/stepper`，Chromium 按上述六档量 `.caomei-stepper__title` 高度 / 行高 | 2 | 1 | 延后 |
| 真机验收（iOS `dvh` 真实收缩 / 触摸滚动惯性 / OTP 自动填充） | Phase 42 M2 仅完成浏览器设备视口模拟（非真机），三项行为无真机执行 | **等待外部条件**：需设备或真机反馈后执行；本仓不设自研自动化 | 3 | 2 | 延后 |

### 1.6 基建与治理候选

| 候选 | 说明 | 重要 | 紧急 | 建议 |
|------|------|:-:|:-:|:-:|
| 真实用户内容压力回归 | [第三十八轮评估](../design/governance/2026-12-03-next-stage-scope-evaluation-38.md) C1：长文案 / 伪本地化 / 200% 缩放 / 边框 / 颜色 / 遮挡断言；接 E2E + a11y | 4 | 3 | 排期（首批） |
| 动效与现代化审计 | [第三十八轮评估](../design/governance/2026-12-03-next-stage-scope-evaluation-38.md) C4：motion token、状态过渡、焦点 / 悬停 / 加载 / 展开；99 个组件目录中 50 含 transition、29 含 keyframes | 4 | 2 | 排期 |
| 移动端性能基线 | [第三十八轮评估](../design/governance/2026-12-03-next-stage-scope-evaluation-38.md) C9：首屏、长列表、动画帧、包体；当前无 perf 脚本 | 4 | 2 | 排期 |
| 单 Demo 抽屉预览（P2） | [设备预览评估](../design/governance/2026-11-20-docs-device-preview-evaluation.md)：P1 整页预览已纳入 Phase 39（M6-1 / M6-2）；P2 单 Demo 抽屉未纳入本阶段，需 Demo 注册表与预览路由，约 3–4 天。**触发条件 = P1 落地后评估，或用户裁定** | 3 | 1 | 延后 |
| 文档站多版本托管 | 历史版本站点 / 版本切换器。**触发条件：同时维护 ≥2 个对外版本，或下游按版本 pin 并要求旧版文档**。**2026-09-22 用户裁定 D1-B**：因「文档站与工作区源码强绑定」的架构约束暂不启动，形态与多源核对见[形态再评估](../design/governance/2026-09-22-docs-versioning-reevaluation.md) | 2 | 1 | 延后 |
| ui-validator 资产 follow-up | agent/skill 定义优化 | 2 | 1 | 延后 |
| Tailwind preset（可选） | 为 Tailwind 用户提供 token 映射 | 2 | 1 | 延后 |
| Storybook 组件工坊 | 暂不启用 | 2 | 1 | 延后 |
| 文档站示例外链守卫漏判面扩展 | 来源：Phase 23 M5-1 follow-up（第八轮 N2）；现行守卫为**整文件 fail-closed**（`docs/**/examples/**` 出现 `http(s)://` 即判 `external-image-source` 失败），无法区分「图片源」与「合法非图片外链」。**触发条件 = 出现合法非图片外链用例**（如示例中引用外部 API / 文档链接）时需重新划面；**复算 = `pnpm docs:check:demo-external-images`**（受检面 363 个示例文件 / 下界 `MIN_SCANNED_EXAMPLES = 300`，含中英两侧示例目录覆盖断言）；取证与判定见[第八轮范围评估](../design/governance/2026-10-13-next-stage-scope-evaluation-8.md) §3.9 | 2 | 1 | 延后 |
| CI 运行器镜像迁移检测（`ubuntu-26.04`） | Phase 24 M2-1 归档后承接的**待触发检测义务**：`ubuntu-latest` 自 2026-10-19 起分批迁移 Ubuntu 26.04；检测点 = 周级 `e2e` 作业 `Set up job` 的 `Image:` 出现 `ubuntu-26.04`；命中后按重冻结 5 步执行视觉基线并留痕。**触发条件 = 该检测点命中** | 3 | 2 | 延后 |
| `typescript` 7 升级（阻塞：工具链 API） | 来源：同上评估（2026-11-13）；当前 **6.0.3**，目标 **7.0.2**。实测 npm 包根导出仅 `version` / `unstable/*`，`createProgram`、`sys` 缺失；`vue-tsc` 3.3.14 入口依赖 `ts.run` / `ts.sys`。**2026-11-27 复核**：`typescript-eslint` 8.74.0 的 peer 上限为 `<6.1.0` 且运行期显式拒绝 TS 7（上游支持见其 pinned issue）；`vue-tsc` 官方答复须改用第三方 `typescript-native-bridge`（TS 6.0.3 fork + tsgo 检查器，经 `pnpm overrides` 覆盖）方可兼容。**触发条件 = `typescript-eslint` 解除 `<6.1.0` 上限且 `vue-tsc` 原生支持 TS 7 程序化 API**（或本仓裁定采用 bridge 方案并完成全量验证）；不设时间点，不做试运行分支 | 3 | 2 | 延后 |
| dev 形态 hydration 守护 | 来源：Phase 32 M2-2（[M2-2 记录](../design/governance/2026-11-13-phase32-m2-2-home-hydration.md) §5 第 3 条）——生产构建的 Vue 静默修补使告警恒为 0，dev 真机对照为一次性流程。候选 = 把 dev 形态对照固化为命令（或常驻用例）。**触发条件 = 首页结构 / 主题层新增客户端状态，或再次出现 hydration 可疑反馈** | 3 | 2 | 延后 |
| `xl` 断点与宽屏布局规则 | [视口扩面评估](../design/governance/2026-11-20-viewport-matrix-expansion-evaluation.md) §4；[Phase 52 M5-1 评估](../design/governance/2026-12-03-phase52-m5-1-xl-breakpoint-evaluation.md) | `Col` 新增 `xl`（**阈值取 1536**）并给容器宽度 / 分栏 / 表格密度等规则；属公共 API 增量（minor），约 10–15 文件 / 3–5 人日 + 1–2 人日测试；**未定规则前不加空断点**。**前置**：先登记「增强档 `min-width` 例外」并同步三处规范；零 API 替代 = 使用方自设容器 `max-width`。**触发条件 = 用户裁定或出现 1536+ 宽屏布局需求，或 wide-1536 / desktop-1920 定向档连续回归** | 3 | 1 | 延后 |
| `semantic-release` 26 升级（阻塞：稳定版回归） | 来源：2026-11-27 12:00 巡检评估；当前 **25.0.9**，目标 **26.0.1**。v26 要求 Node ≥ 26.13，改用 npm CLI 12 与 `@semantic-release/core` beta 引擎；稳定版 26.0.1 存在影响 `extends` 配置的 open 回归（共享配置插件被默认插件覆盖，修复仅在 26.0.2-beta.1）。**触发条件 = 26.0.2 进入 stable 且经过一个 26.0.x patch 周期**，届时走分支升级并在发布窗口前用 dry-run 验证 OIDC 发布；评分依据：重要 3 = 发布链维护性收益、无功能收益；紧急 2 = 无硬时点 | 3 | 2 | 延后 |
| `conventional-changelog` `!` 补丁撤回 | 来源：issue #73 研判。**触发条件 = 升级 preset 后其 parser `headerPattern` 原生识别 `type(scope)!:`，且 `pnpm exec vitest run scripts/release/generate-changelog.test.mjs` 与 `pnpm changelog` 通过**；动作 = 删除 `generate-changelog.mjs` 的 `headerPattern` 覆盖，复跑定向测试并核对 `CHANGELOG.md` diff | 2 | 1 | 延后 |
| 跨内核取证（Firefox / Safari） | 来源：[Phase 50 归档](../design/governance/2026-12-02-phase50-archive.md) §6。Pointer Events、滚动锁几何、`DragSort` 拖拽与浮层定位未实机取证。**触发条件 = 下一轮移动端 / 浮层回归或用户裁定**；复算 = Playwright Firefox / WebKit 定向用例并记录差异 | 3 | 1 | 延后 |

### 1.7 服务层候选（composables）

> **本组暂无在册候选。**

### 1.8 下游协同候选

| 候选 | 说明 | 重要 | 紧急 | 建议 |
|------|------|:-:|:-:|:-:|
| momei 侧迁移执行与页面级反馈 | **执行主体为 momei 项目**；迁移已执行，**页面级反馈仍待补**（本仓等待外部输入） | 3 | 2 | 延后 |

### 1.9 图标体系候选

> 来源：用户 2026-11-07 指令「图标是无穷无尽的，本项目无法也不应提供所有图标；需要预留接口让第三方图标更好引入，同时预设样式以兼容本项目样式」。**Phase 28 M4-1 已完成调研（2026-11-07，零实现 / 零依赖）**，结论与接口草案见[图标体系调研](../design/governance/2026-11-07-phase28-m4-1-icon-system-research.md)；**I1 ~ I4 已于 2026-11-08 登记 Phase 29**（见[Phase 29 登记批次记录](../design/governance/2026-11-08-phase29-registration.md) §2），本表只保留条件触发项。

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| I5 可选运行时 `@iconify/vue` peer | M4-1 调研 §5 | **条件触发**：仅当出现「必须运行时按字符串加载」的真实下游用例；须同时给出 CSP / 离线 / SSR 指引；默认不引入 | 2 | 1 | 延后 |

### 1.10 动效体系候选

> 来源：用户 2026-11-08 需求「增强组件动画效果，新增以动画优先的动效模式；极简仍只保留必要动画；按反馈与浮层 → 导航与操作 → 表单输入 → 基础与布局 → 选择器 → 数据展示推进；截图不足须设计测试与人工复核」。**评估记录已落盘（2026-11-08，零实现），已通过 Review Gate（R3，仅评估记录）**；结论、现状盘点与候选映射见[动效体系与新动效轴评估](../design/governance/2026-11-08-motion-system-evaluation.md) §1 / §2 / §3 / §8；**A1 / A2 / A3 / A8 已于 2026-11-08 登记 Phase 29**（见[Phase 29 登记批次记录](../design/governance/2026-11-08-phase29-registration.md) §2）；**A4 / A5 / A6 已于 2026-11-10 登记 Phase 30**（见[Phase 30 登记批次记录](../design/governance/2026-11-10-phase30-registration.md) §2）；**A7 已于 2026-11-12 登记 Phase 31**（见[Phase 31 登记批次记录](../design/governance/2026-11-12-phase31-registration.md) §2）。**本组暂无在册候选。**

### 1.11 高级组件候选（管理端与效率向）

> 来源：[国际化、组件缺口与移动端调研](../design/governance/2026-11-18-i18n-component-and-mobile-research.md) §4（2026-11-18）。用户裁定「组件缺口后续列入计划完善」——本组只登记候选，**不立即启动、不分配阶段编号**。Reka 2.11.0 实测已导出对应 primitive（§4.1），封装成本主要在样式与文档。

> **象限提示（快速开发期）**：本组是本仓「新组件 / 新功能」主入口。已登记到当前阶段的组件以 [`todo.md`](./todo.md) 为准，本表只保留未进入阶段的候选。各条「记录 P2」为来源记录（2026-11-18 调研）的单轴分级，非现行排序；排序以本表「重要 / 紧急」为准。

> **本组暂无在册候选**：`Calendar` 事件视图经 [Phase 51 M4-1](../design/governance/2026-12-02-phase51-m4-1-mobile-conditional-trigger.md) 判定延后并回填 §1.5；Carousel / Watermark / Menubar / NavigationMenu / HoverCard 已于 2026-11-26 登记 Phase 45、Editable / TagGroup / TreeVirtualizer / Picker / Sticky 已于 2026-11-27 登记 Phase 46（见[登记批次](../design/governance/2026-11-26-phase45-registration.md) / [Phase 46 登记批次](../design/governance/2026-11-27-phase46-registration.md) §2）；`Collapsible` 与 `DatePicker` 月 / 年范围已于 2026-11-29 登记 Phase 47；`Combobox` 已于 2026-11-30 登记 Phase 48（见[Phase 48 登记批次](../design/governance/2026-11-30-phase48-registration.md) §2）。

- **不建议纳入**：App Shell（`container` / `aside` / `header`）与 `Overlay` / `Fab`（结论见 §3）；业务件（`address-*` / `coupon-*` / `contact-*`）与 `TreeTable` / `Knob` / `OrganizationChart`（见 [组件设计 §6](../design/components.md)）。**`List` 已按 2026-12-01 用户裁定移入 §1.5 重新评估**，不在本句的不建议清单内。
- **Sticky / SafeArea**：`Sticky` 已于 2026-11-27 登记 Phase 46 M7（按组件实现）；`SafeArea` 已于 2026-11-20 登记 Phase 38 M1-1 / M1-2，均不在本表重复。
- **2026-11-26 用量复核**：`gh search code` 显示 csv-token-analytics 存在 shadcn `carousel` / `menubar` / `navigation-menu` / `hover-card` 同名文件（carousel 依赖 `embla-carousel-react@^8.6.0`），但均**无页面引用**；momei 检索到的 `watermark` 均为 AI 提示词文本。故本组「重要 4 / 紧急 2」的依据是**快速开发期方向与库间对齐**，不是下游实测用量；该口径已随 2026-11-26 登记写入 [Phase 45 登记批次](../design/governance/2026-11-26-phase45-registration.md) §1.2。
- **文档同步项**：已同批修正 [组件设计 §5](../design/components.md) 的 primitive 清单（补 `FormRoot` / `Field*`、`MonthPicker` / `YearPicker`、`Splitter`、`TreeVirtualizer`、`TagGroup`、`Listbox`），并把候选决策回链本表。

## 2. 维护约定

- 新增候选时注明来源，并按[规划规范 §3.1](../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)给出**重要度 / 紧急度**（各 1–5）与象限建议（首排 / 排期 / 快速评估 / 延后）。
- 被否决的候选记录结论与理由（见 §3）。
- 候选状态流转：§1 候选池 → 用户决策后登记到待办事项当前阶段 → 阶段完成后随待办归档迁移；**已交付 / 已归档条目不在本表保留任何内容**。
- **已裁定行的转述边界**：只记载用户裁定原文要点与其可验证语义，不引入未讨论的形态推断（如具体实现分层）或定性升格（如把行为要求升格为契约）；形态边界与兼容语义留待实施批次论证。
- 重复发生或需按期重复执行的治理动作，按规划规范 §8 升级到[长期任务台账](./recurring.md)。

## 3. 已评估、不纳入（结论留档）

> 本节记录**已评估但判定不进入候选池**的下游诉求结论与理由（维护约定「被否决的候选记录结论与理由」的落点）；条目为判定记录，非待决策候选。

| 诉求 | 来源 | 结论与理由 |
|------|------|------------|
| 上游 standards 骨架接入（`cmyr-skills-agents` 提案草案） | 2026-11-02 提案（草案，未正式发起） | **不采纳**：草案未发起正式提案（dependfix 试点未出结论）；项目 `AGENTS.md` §2 / §8.2 已有等价正文，且 `check:standards-redundant:strict` 禁止规范重复表述，搬运上游正文会直接触发本仓门禁。optOut 已提交上游 §7（commit `3ba71e0`）。复查条件：试点结论出来后只考虑「规范来源可追溯」标注，不搬正文。 |
| Select 选项 `null` 值支持（以独立哨兵区分「未选择」） | momei 迁移反馈 2026-09-25 §1.2 | **不纳入**：`optionValue` 收窄为 `string \| number` 属有意契约（对齐 Reka 可稳定比较子集），非字符串 / 数字选项不渲染已在[设计规范 §7](../design/design-spec.md) 与 Select 组件页声明；支持 `null` 会改变「未选择」语义，须另立契约。开发期告警已于 2026-11-17 纳入 Phase 36 M4-1（插队）；`''` 的 opt-in 形态见 §1.1，与 `null` 支持属不同值域、同样须另立契约，评估见[上游反馈评估](../design/governance/2026-09-25-momei-upstream-feedback-evaluation.md) |
| App Shell / `Overlay` / `Fab`（应用外壳与组合件） | 三仓实测（2026-10-13，[范围扩展评估](../design/governance/2026-10-13-phase24-scope-extension-evaluation.md) §3.1 / §3.2） | **不纳入**：`v-app` / `v-main` / `v-toolbar` 属**应用层外壳**（本库以组件为单位提供，`Toolbar` 已覆盖工具栏语义）；`v-overlay` 与既有 Dialog / Drawer / Popover 的遮罩机制重复；`v-fab-transition`（悬浮按钮）可由固定定位 `Button` 承接。触发条件 = 出现既有能力无法覆盖的真实用例时再评估。**`List` 已按 2026-12-01 用户裁定移入 §1.5 重新评估，不在本行结论内。** |
| 全量 E2E 矩阵宽屏化（1536 / 1920 进入全量档） | [视口扩面评估](../design/governance/2026-11-20-viewport-matrix-expansion-evaluation.md) §4 | **不纳入**：新增两个全量档会使用例实例接近翻倍，周回归时长与 flaky 风险显著上升；定向档已能覆盖宽屏形态。触发条件 = 定向档连续漏检宽屏回归 |
| `Sidebar`（侧边导航容器） | momei / dependfix 使用面（2026-09-22 取证） | **不纳入自研**：dependfix `apps/platform` 的单处用法可由 `CaomeiDrawer` 机械承接（`v-model:open` + `title` / `#header` + `position="right"`）；触发条件 = 出现 Drawer 语义不适配的用例 |
| `ScrollPanel` 型滚动面板 | dependfix 迁移反馈（2026-09-22 取证） | **不纳入自研**：下游两处均为固定高度日志区，原生滚动容器 + CSS 即可覆盖；触发条件 = 出现视口检测 / 滚动条定制 / 虚拟滚动等原生无法覆盖的用例 |
| 通用对话框服务 `useDialog` | 用户需求（历史候选） | **暂不实现**：触发条件 = 出现非组件上下文的命令式弹窗用例 |

- **webpack 消费方兼容与补测**（用户 2026-12-01 裁定）：**不再考虑兼容 webpack**；esbuild-only 与 Vite 两条构建链已证，Phase 48 M3-1 的 webpack 侧不再补测、不引入 `webpack` devDependency，其补测触发条件自 2026-12-01 起失效。将来若有 webpack 下游强制需求，作为新条目重新评估。

