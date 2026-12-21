# Backlog 历史决策与移出记录（归档）

> 时间：2026-12-09
> 性质：**历史追溯载体**。`backlog.md` 自此只保留最终候选与结论；本文件保存被精简掉的决策链、移出记录与取证轮次，供追溯用，不构成候选登记。

## 1. 移动端与响应式（§1.5）

- 2026-12-01 / 02：手势组件批次与移动端重评估批次登记 [Phase 50](./2026-12-01-phase50-registration.md) 并归档；`SwipeAction` / `PullRefresh` / `InfiniteScroll` / `DragSort` 交付，`SwipeNavigate` 只定契约。
- 2026-12-02：`PinchZoom` / `SwipeNavigate` / `Signature` / `IndexBar` 登记 [Phase 51](./2026-12-02-phase51-registration.md)；`NoticeBar` / `SearchBar` / `Grid` / `List` 走配方，`FloatingBubble` / `NumberKeyboard` 不做独立组件。
- 2026-12-03：用户裁定 `SearchBar` / `List` / `NoticeBar` 组件化并登记 [Phase 53](./2026-12-03-phase53-registration.md)。
- 2026-12-03：四项条件候选页面级取证（[Phase 52 M2-1](./2026-12-03-phase52-m2-1-mobile-page-evidence.md)）——均不满足三条标准。
- 2026-12-04：`SwipeNavigate` / `Signature` / `IndexBar` / `Calendar` 事件视图登记 [Phase 54 M5](./2026-12-04-phase54-registration.md)；同日复证（[M5-1](./2026-12-04-phase54-m5-1-mobile-evidence.md)）仍不满足，恢复候选行。
- 2026-12-06：本轮规划暂不扩充移动端组件；下一决策点 = `caomei-todo` 进入开发并产生页面级需求。
- 2026-12-09：多尺寸适配专项登记 Phase 60（M2）；原候选行移出。

## 2. 高级组件（§1.11）

- 2026-11-18：来源调研 [国际化、组件缺口与移动端调研](./2026-11-18-i18n-component-and-mobile-research.md) §4；用户裁定「组件缺口后续列入计划完善」。
- 2026-12-04：基于 Reka `ScrollAreaVirtualizer` 的通用虚拟列表候选登记；2026-12-05 登记 Phase 56 并移出。
- 2026-12-07：Phase 58 M1-1 [组件缺口盘点](./2026-12-07-phase58-m1-1-component-gap-inventory.md) 后，页面头 / 通知中心 / 语言切换器登记 Phase 59；`FileUpload` 单行变体 2026-12-09 登记 Phase 60 M3-1 做形态评估。
- 此前已登记：Carousel / Watermark / Menubar / NavigationMenu / HoverCard（[Phase 45](./2026-11-26-phase45-registration.md)）、Editable / TagGroup / TreeVirtualizer / Picker / Sticky（[Phase 46](./2026-11-27-phase46-registration.md)）、Collapsible / DatePicker 月年范围（[Phase 47](./2026-11-29-phase47-registration.md)）、Combobox（[Phase 48](./2026-11-30-phase48-registration.md)）。
- 2026-11-26 用量复核：shadcn 同名文件均无页面引用；本组评分依据是快速开发期方向与库间对齐，不是下游实测用量（见 [Phase 45 登记](./2026-11-26-phase45-registration.md) §1.2）。

## 3. 长尾 / 图标 / 动效（§1.2 / §1.9 / §1.10）

- `BackTop` / `TimePicker` 登记 [Phase 34](./2026-11-14-phase34-registration.md)；`Rating` 登记 [Phase 35](./2026-11-15-phase35-registration.md)。
- 图标体系：I1 ~ I4 登记 [Phase 29](./2026-11-08-phase29-registration.md)；I5 维持条件触发。
- 动效体系：A1 / A2 / A3 / A8 登记 [Phase 29](./2026-11-08-phase29-registration.md)；A4 / A5 / A6 登记 [Phase 30](./2026-11-10-phase30-registration.md)；A7 登记 [Phase 31](./2026-11-12-phase31-registration.md)。

## 4. 基线文档与载体

- 2026-11-25：评分口径由单轴改为重要 × 紧急双轴（[双轴评估](./2026-11-25-backlog-priority-dual-axis.md)）。
- 2026-12-09：按用户要求精简 `backlog.md`，只保留最终候选与结论；本文件承接历史决策链。
- 2026-12-20 下游迁移护航：N1（Select/AutoComplete `required`）、N5（Vuetify 迁移指南）、N12（`registerLocale` 运行期响应式）交付并移出候选池；N10 收窄为「Dialog 提交中防关闭（`busy`）」，`maximizable` 已交付。
- 2026-12-20 依赖升级：`semantic-release-cmyr-config` 1.1.2 + `conventional-changelog-cmyr-config` 3.1.3 原生识别 `type(scope)!:` 并纳入 BREAKING CHANGES / major 判定，满足 `!` 补丁撤回条件；已删除 `generate-changelog` 本地 `headerPattern` 覆盖并补回归用例，候选行移出 §1.6。
- 2026-12-21 1.9.0 发布后复核：N1（Select/AutoComplete `required`）、N5（Vuetify 迁移指南）、N12（`registerLocale` 运行期响应）与 Dialog `maximizable` 已随 1.9.0 交付并发布；全屏 Dialog 配方候选移出 §1.5；最新反馈与下一阶段方案见 [2026-12-21 下一阶段规划草案](../../plan/drafts/2026-12-21-next-stage-planning.md)。
- 2026-12-21 登记 Phase 67（方案 A，D1–D5 按推荐值执行，见 [Phase 67 登记批次](./2026-12-21-phase67-registration.md)）：N6/N7/N8/N9（文档）/N13/N14 与 N4 文档、N10/N11 文档 recipe 进入阶段并移出候选池；N9 可选 API、N4 可选 size API、N10 `busy` prop、N11 `dedupeKey`/`update` API 继续在 Backlog 收窄跟踪；N2/N3 等其余候选维持。
