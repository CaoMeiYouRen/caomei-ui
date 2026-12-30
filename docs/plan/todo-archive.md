# 待办归档

本文档归档已完成阶段的原子条目与验收结论。当前阶段完成后，从 [todo.md](./todo.md) 迁入此处。

> **载体口径（2026-12-09 起）**：本文件**只保留归档索引**（Phase 0 ~ Phase 69，逐阶段摘要 + 深度归档链接）与归档格式说明；所有阶段的完整归档块统一存放于[深度归档](./archive/)，主窗口不再承载正文。迁移与压缩日志见[深度归档索引](./archive/index.md)。阶段交付的权威记录仍是各阶段治理记录（见[治理索引](../design/governance/index.md)），深度归档只保存迁出的原始正文。

## 归档格式

**2026-11-20 起新归档块按 6 项必填；既有归档块不追溯**（前向统一，避免重写点时记录与破坏 `check:archive-rg-counts` 的计数基线）：

- 阶段名称与时间；
- 交付内容与提交记录（含主线 / 原子条目清单与状态）；
- 质量门结果（lint / typecheck / test / build）；
- Review Gate 结论与轮次（Pass / Reject、轮次、问题计数与修复情况）；
- 未覆盖边界；
- 遗留问题与后续候选。

深度归档文件沿用同一格式（只做链接深度 `../` → `../../` 与同目录 `./` → `../` 的机械调整，正文不改写）。

**归档索引**：索引表固定 4 列（本仓为 `阶段 / 时间 / 交付摘要 / 深度归档`），须覆盖 `archive/` 的全部分片、无重复、不承载正文；**覆盖 / 无重复仅约束索引表行**，不约束「迁出时点」段对同一分片的二次引用。本仓维持阶段号正序（不采用上游模板的倒序，理由见[规划文档模型 v1 研判](../design/governance/2026-11-20-planning-doc-model-v1-evaluation.md) §3.5）。新分片一律按 `todo-archive-phases-<起>[-<止>].md` 命名；`phase-*.md` 旧命名已于 `0f07c91a` 整批改完，不再保留存量豁免。

---

## 归档索引（Phase 0 ~ Phase 69）

> 完整归档块见「深度归档」列；阶段交付摘要如下（每行一行，细节以深度归档与治理记录为准）。

| 阶段 | 时间 | 交付摘要 | 深度归档 |
|:---|:---|:---|:---|
| Phase 0 | 2026-09-11 ~ 09-12 | 立项与 POC：命名 / 关键决策冻结、tsdown 构建与子路径导出、`--caomei-*` token 草案与暗色方案、AI / 文档基建、`src/` 骨架 | [phase-00-06](./archive/todo-archive-phases-00-06.md) |
| Phase 1 | 2026-09-12 | Tier 0 组件：Button / Input 家族 / Tag·Badge / Select / Dialog / Toast / Card / Checkbox / DataTable（列定义） | [phase-00-06](./archive/todo-archive-phases-00-06.md) |
| Phase 2 | 2026-09-13 | Tier 1 组件：Avatar / Paginator / Message / ProgressSpinner / ConfirmDialog（`useConfirm`）/ Password / MultiSelect | [phase-00-06](./archive/todo-archive-phases-00-06.md) |
| Phase 3 | 2026-09-13 | Tier 2 组件：Tabs / Accordion / DropdownMenu（10 件）/ SelectButton / Image / FileUpload | [phase-00-06](./archive/todo-archive-phases-00-06.md) |
| Phase 4 | 2026-09-13 | Tier 3 稳定批：RadioGroup / Slider / ToggleButton / Toolbar / Skeleton / ProgressBar / Popover | [phase-00-06](./archive/todo-archive-phases-00-06.md) |
| Phase 5 第一阶段 | 2026-09-13 ~ 09-14 | 文档站增强：docs `vue-tsc` 类型检查、站内搜索（中文分词）、站点 i18n 骨架 | [phase-00-06](./archive/todo-archive-phases-00-06.md) |
| Phase 6 | 2026-09-14 | 组件库补全与规范化：momei 使用复核台账、设计规范与主题预设、Divider / InputGroup / FloatLabel / ButtonGroup / AutoComplete / Stepper 补全 | [phase-00-06](./archive/todo-archive-phases-00-06.md) |
| Phase 7 第一阶段 | 2026-09-14 ~ 09-16 | 迁移就绪：消费路径与 Nuxt 接入（本地 link 先行）、组件 i18n 注入机制、DataTable 能力增强、DatePicker / Calendar / Drawer / SplitButton / ColorPicker / DataView | [phase-07-12](./archive/todo-archive-phases-07-12.md) |
| Phase 9 | 2026-09-16 | 发布前收口：文档站信息架构（6 分组 + 组内字母序）、代码质量门与守卫、发布清单 | [phase-07-12](./archive/todo-archive-phases-07-12.md) |
| Phase 10 | 2026-09-16 ~ 09-17 | 国际化与移动端适配：内建 5 语种、locale 键集合守卫、移动端与响应式适配 | [phase-07-12](./archive/todo-archive-phases-07-12.md) |
| Phase 7 第二阶段 | 2026-09-17 ~ 09-19 | 库侧迁移就绪与交接计划：迁移计划与验收标准、B0a 交接资产、6 主线 / 33 条原子条目 | [phase-07-12](./archive/todo-archive-phases-07-12.md) |
| Phase 5 第二阶段 | 2026-09-19 | 首版发布：本地手动 0.x 首发（0.1.0）、发布指南 runbook、annotated 基线 tag | [phase-07-12](./archive/todo-archive-phases-07-12.md) |
| Phase 11 | 2026-09-20 | 组件样式按需化与能力增强：`unbundle + css.inject`、`theme.css` 入口、4 主线 / 15 条原子条目 | [phase-07-12](./archive/todo-archive-phases-07-12.md) |
| Phase 12 | 2026-09-21 ~ 09-23 | 发布就绪、文档对外与一致性收官：0.2.0 发布、文档对外可用性、样式一致性收官、a11y 基线、治理守卫精选 | [phase-07-12](./archive/todo-archive-phases-07-12.md) |
| Phase 13 | 2026-09-23 ~ 09-24 | 组件能力补齐与 dependfix 迁移解阻：DataTable 行分组 / 可折叠分组 / 行展开 / 多列排序与降序优先、TagsInput 补齐、0.3.0 发布、文档站双花括号插值守卫 | [phase-13-17](./archive/todo-archive-phases-13-17.md) |
| Phase 14 | 2026-09-25 ~ 09-27 | 质量与一致性收口：a11y 例外处置与受检面扩面、样式 token 一致性、对比度与配对、跨根链接守卫、测试回归、switch 滑块前景判定、组件能力长尾判定 | [phase-13-17](./archive/todo-archive-phases-13-17.md) |
| Phase 15 | 2026-09-27 ~ 09-28 | 治理收口深化 + 组件能力补齐 + 下游迁移护航：字段 shell 样式层共享、引用型属性回归规则、Button `iconOnly`、Select `#value`、对比度盘点、迁移陷阱文档、条件候选判定表 | [phase-13-17](./archive/todo-archive-phases-13-17.md) |
| Phase 16 | 2026-09-28 ~ 09-29 | 质量收口与治理装置落地：治理守卫精选落地、0.4.0 发布收口 | [phase-13-17](./archive/todo-archive-phases-13-17.md) |
| Phase 17 | 2026-09-30 | 极简主题预设与富文本封装 + 治理补口：极简具名预设 `minimal` 成为缺省、`CaomeiRichTextEditor` 轻量封装、类名前缀守卫、取证命令 revision 钉定守卫、模态内浮层档位修复与门禁 | [phase-13-17](./archive/todo-archive-phases-13-17.md) |
| Phase 18 | 2026-09-30 ~ 10-01 | 发布收口、测试稳定性与一致性治理：0.5.0 发布后校验与版本句同步、并行负载 flaky 类根因修复与并发上限兜底、计算样式采样面扩至 Toast / Switch、设计规范 §6 可机检性分级评估、治理台账漂移消缺 | [phase-18](./archive/todo-archive-phases-18.md) |
| Phase 19 | 2026-10-02 ~ 10-07 | 设计一致性口径落地、组件文档去重与观感缺陷处置：设计规范 §6 七项口径裁定与 P1 ~ P3 装置、迁移映射去重 3 批、Tab 指示条 / 富文本下拉 / `iconOnly` 示例修复、`.session` 与 `todo` 约束 | [phase-19](./archive/todo-archive-phases-19.md) |
| Phase 20 | 2026-10-07 ~ 10-09 | 测试装置扩面、治理守卫补口与发布收口：Tabs 采样 / 焦点与禁用态扩面、文档站主题 CSS lint、直连 Reka 守卫、浮层交互 E2E、0.6.0 发布、视觉基线立项评估 | [phase-20](./archive/todo-archive-phases-20.md) |
| Phase 21 | 2026-10-10 | 下游回归机制启动、发布流统一与视觉基线落地：上游触发的下游兼容检查、`release:manual` 脚本编排、Playwright 视觉基线装置与 CI 非阻断接入 | [phase-21](./archive/todo-archive-phases-21.md) |
| Phase 22 | 2026-10-10 ~ 10-12 | 机制真实贯通、依赖安全与升级治理、治理与测试收口：下游兼容检查首次真实触发、视觉基线首跑转阻断、`source-map-js` 修复、`simple-git` 4 升级、治理守卫与文档站遗留项 | [phase-22](./archive/todo-archive-phases-22.md) |
| Phase 23 | 2026-10-12 ~ 10-13 | 机制收口与回归判别力、依赖与 CI 环境治理、治理与测试收口：视觉基线受检面扩至 30 张、下游兼容检查判别力、CI 运行器镜像检测点、归档载体二次压缩、示例外链守卫 | [phase-23](./archive/todo-archive-phases-23.md) |
| Phase 24 | 2026-10-13 ~ 11-03 | 机制远端生效与判别力收口、CI 环境治理、治理装置与规划载体补口、组件缺口补齐、图表能力：视觉基线阻断远端复核、下游兼容检查负向判别力、暂存区卫生 / 归档 RG 计数 / 取证命令守卫扩面、Row · Col / Tooltip / Menu · Breadcrumb / Alert、图表封装与主题联动 | [phase-24](./archive/todo-archive-phases-24.md) |
| Phase 25 | 2026-10-16 ~ 10-21 | 归档载体收口、移动端与响应式优化、国际化一期（5 语）、0.7.0 发布收口 | [phase-25](./archive/todo-archive-phases-25.md) |
| Phase 26 | 2026-10-22 ~ 11-03 | 1.0 发布前收尾：冻结面终审与 1.x 承诺、行为收口与准破坏性变更、发布链路就绪与 `1.0.0` 交付、下游复验、UI 可用性与示例可访问名 | [phase-26](./archive/todo-archive-phases-26.md) |
| Phase 27 | 2026-11-03 ~ 11-06 | 移动端密度轴、`Form` 组合层、迁移护航、机制收口与 CI 发布：0.7 → 1.1.0 的发布链路统一与下游复验 | [phase-27](./archive/todo-archive-phases-27.md) |
| Phase 28 | 2026-11-07 ~ 11-08 | caomei-auth 迁移反馈收口与图标体系调研：DatePicker `range`、Toast 逐语气 token、DataTable 密度 / 选择列宽度 token、图标体系调研（零实现）、`1.2.0` 发布 | [phase-28](./archive/todo-archive-phases-28.md) |
| Phase 29 | 2026-11-08 ~ 11-09 | 动效体系与图标体系落地：motion tokens 与 `data-motion`、反馈 / 浮层 / 导航动效、`CaomeiIcon` 三态与映射、Paginator 尺寸（不发布） | [phase-29](./archive/todo-archive-phases-29.md) |
| Phase 30 | 2026-11-10 ~ 11-11 | 表单 / 布局 / 选择器动效、触摸目标 P1（17 个控件 ≥24×24 命中区）、`check-stage-counts` 无阶段交叉校验（不发布） | [phase-30](./archive/todo-archive-phases-30.md) |
| Phase 31 | 2026-11-12 | 下游兼容扩容、实际安装版本断言、数据展示动效 A7、触摸目标 P2、依赖 PR 卫生（不发布） | [phase-31](./archive/todo-archive-phases-31.md) |
| Phase 32 | 2026-11-12 ~ 11-13 | 质量收口与文档站回归：`reka-ui` 2.11 适配、`with-select` 可访问名、首页 hydration 定性、demo 过渡（不发布） | [phase-32](./archive/todo-archive-phases-32.md) |
| Phase 33 | 2026-11-13 ~ 11-14 | 依赖与工具链升级、下游适配、组件增强与质量守卫；ColorPicker 色板 radiogroup、Paginator `#report`、协作测试 P0；发布 `1.3.0` | [phase-33](./archive/todo-archive-phases-33.md) |
| Phase 34 | 2026-11-14 ~ 11-15 | Tooltip 方案 C、协作测试 T3、质量门禁、DataTable `scrollable` / 全选范围、BackTop / TimePicker / Rating 等长尾组件（不发布） | [phase-34](./archive/todo-archive-phases-34.md) |
| Phase 35 | 2026-11-15 ~ 11-16 | 质量与无障碍收口、DataTable 列可见性 / 列宽、长尾 Rating（不发布） | [phase-35](./archive/todo-archive-phases-35.md) |
| Phase 36 | 2026-11-17 ~ 11-18 | 浮层隔离扩面、DataTable 列宽拖拽与虚拟滚动评估、质量治理、选择器空值诊断（不发布） | [phase-36-37](./archive/todo-archive-phases-36-37.md) |
| Phase 37 | 2026-11-18 ~ 11-19 | 质量收口与回归补齐、选择器空值 opt-in、迁移口径、Rating 表单集成（不发布） | [phase-36-37](./archive/todo-archive-phases-36-37.md) |
| Phase 38 | 2026-11-20 | 移动端体验：安全区 token、移动壳（Cell / Tabbar）、操作与空态（ActionSheet / Empty）、适配指南与验收视口扩面（不发布） | [phase-38](./archive/todo-archive-phases-38.md) |
| Phase 39 | 2026-11-21 | P0 组件缺口（InputOtp / Popconfirm / Result / Descriptions）、治理收口、文档站设备预览与 E2E 质量收口（不发布） | [phase-39](./archive/todo-archive-phases-39.md) |
| Phase 40 | 2026-11-21 | 国际化收口、P1 组件广度与 `1.4.0` 发布、规划载体收口 | [phase-40](./archive/todo-archive-phases-40.md) |
| Phase 41 | 2026-11-23 | 表单校验、日期形态扩展、移动端能力补齐与治理收尾（不发布） | [phase-41](./archive/todo-archive-phases-41.md) |
| Phase 42 | 2026-11-24 | 发布收口、浏览器模拟移动验收、治理收尾与 P2 / 宽屏基线（不发布） | [phase-42](./archive/todo-archive-phases-42.md) |
| Phase 43 | 2026-11-24 ~ 11-25 | 下游覆盖兼容、语义收口与 Tree / TreeSelect；3 条主线 / 10 条原子条目（发布收口移出，不发布） | [phase-43](./archive/todo-archive-phases-43.md) |
| Phase 44 | 2026-11-25 ~ 11-26 | 新组件批次：Tour 引导、QRCode 二维码、ContextMenu 右键菜单、Splitter 分栏、Anchor 锚点导航 | [phase-44](./archive/todo-archive-phases-44.md) |
| Phase 45 | 2026-11-26 ~ 11-27 | 新组件第二批：Carousel 轮播、Watermark 水印、Menubar 菜单栏、NavigationMenu 导航菜单、HoverCard 悬停卡片 | [phase-45](./archive/todo-archive-phases-45.md) |
| Phase 46 | 2026-11-27 ~ 11-29 | 依赖治理与新组件第三批：M2 许可证策略门禁 / M3 版本升级影响面 / M4 浮层与文档收口 / M5 Editable·TagGroup / M6 TreeVirtualizer·Picker / M7 Sticky；`1.5.0` 发布收口于归档后 | [phase-46](./archive/todo-archive-phases-46.md) |
| Phase 47 | 2026-11-29 ~ 11-30 | 门禁收口与可选 peer 内核注入：PR 门禁纳入交互 E2E、Phase 46 新组件移动 / 平板档 E2E、`kernel` 注入、下游 `1.5.0` 复验、`Collapsible` 与 `DatePicker` 月 / 年范围（不发布） | [phase-47](./archive/todo-archive-phases-47.md) |
| Phase 48 | 2026-11-30 ~ 12-01 | 门禁红点清理、`Combobox` 与可选 peer 构建链补证（不发布） | [phase-48](./archive/todo-archive-phases-48.md) |
| Phase 49 | 2026-12-01 | 移动端组件文档补全（批次 1–12）、指南交叉与 `both` 模式重叠修复（不发布） | [phase-49](./archive/todo-archive-phases-49.md) |
| Phase 50 | 2026-12-02 | 移动端手势组件基础、`SwipeAction` / `PullRefresh` / `InfiniteScroll` / `DragSort`、移动端核验与 `reka-ui` 2.12.0 适配（不发布） | [phase-50](./archive/todo-archive-phases-50.md) |
| Phase 51 | 2026-12-02 ~ 12-03 | 移动端第二批：`PinchZoom`、`SwipeNavigate` 契约、安全收口与移动文档债（不发布） | [phase-51](./archive/todo-archive-phases-51.md) |
| Phase 52 | 2026-12-03 | 移动端第三批取证、国际化与宽屏评估、测试稳定与文档收口（不发布） | [phase-52](./archive/todo-archive-phases-52.md) |
| Phase 53 | 2026-12-03 ~ 12-04 | 体验现代化、移动端补全与国际化二期：真实内容压力回归、日期时间体验收口、动效审计、7 语落地、`SearchBar` / `List` / `NoticeBar`、移动端流畅度；17 条原子条目 | [phase-53](./archive/todo-archive-phases-53.md) |
| Phase 54 | 2026-12-04 ~ 12-05 | 宽屏与文档体验、对比度方案、跨内核与移动取复证：`xl` 全链、文档站体验、默认边框 3:1、Firefox / WebKit 回归、移动四候选取复证、单 Demo 抽屉；18 条原子条目（不发布） | [phase-54](./archive/todo-archive-phases-54.md) |
| Phase 55 | 2026-12-05 | UI 设计审计必修项：Tab 指示条、浮层、表单等 10 条原子条目（不发布） | [phase-55](./archive/todo-archive-phases-55.md) |
| Phase 56 | 2026-12-05 | `1.6.0` 发布收口、通用虚拟列表与 UI 一致性：13 条原子条目（发布 `1.6.0`） | [phase-56](./archive/todo-archive-phases-56.md) |
| Phase 57 | 2026-12-07 | 下游反馈增强、质量基建与审计复验：15 条原子条目（不发布） | [phase-57](./archive/todo-archive-phases-57.md) |
| Phase 58 | 2026-12-07 | 安全质量收尾与组件能力规划：9 条原子条目（不发布） | [phase-58](./archive/todo-archive-phases-58.md) |
| Phase 59 | 2026-12-07 ~ 12-09 | 组件批次、移动端专项与 1.7.0 发布（移出发布）：13 条原子条目（不发布） | [phase-59](./archive/todo-archive-phases-59.md) |
| Phase 60 | 2026-12-09 | `1.7.0` 发布收口（M1 搁置）、移动端多尺寸补测、单行上传形态评估与治理回写、主流组件库细节处理横向对比；交付 7 / 12（M1 5 条搁置） | [phase-60](./archive/todo-archive-phases-60.md) |
| Phase 61 | 2026-12-10 | 视觉层打磨：下游视觉反馈归类、跨库视觉对照、焦点环语义 token 与逐组件迁移（67 组件 / 86 处）、视觉回归与收口；交付 7 / 8（`M2-3` 顺延转 Backlog） | [phase-61](./archive/todo-archive-phases-61.md) |
| Phase 62 | 2026-12-12 | `1.7.0` 发布收口与视觉表面一致性：发布 `1.7.0`、下游只读复验、Button / Select / Input 表面钩子、DataTable 视觉 token、浮层视觉 token、周回归 E2E 并发与分片；交付 15 / 15 | [phase-62](./archive/todo-archive-phases-62.md) |
| Phase 63 | 2026-12-12 | 视觉收口与组件能力（`1.8.0` 预备）：Form / FormItem 节奏钩子、Paginator 根样式钩子与变量集中声明、焦点采样与 Image 预览基线、`ActionSheet` 多档高度、分组虚拟列表；交付 14 / 14，不发布 | [phase-63](./archive/todo-archive-phases-63.md) |
| Phase 64 | 2026-12-13 | 文档前门与浮层层级专项：README / 首页 / getting-started / 导航、组件页合同与文档门禁、浮层自动分层（模态 / 锚定 / 特殊层）、嵌套演示与回归门禁；交付 12 / 12，不发布 | [phase-64](./archive/todo-archive-phases-64.md) |
| Phase 65 | 2026-12-13 | 组件能力补强与收口：单行上传评估（维持留下游）、Card filled 独立钩子、浮层注释纠偏、Release 单测去重、E2E CI 登记守卫、issue #123 关闭；交付 7 / 7，不发布 | [phase-65](./archive/todo-archive-phases-65.md) |
| Phase 66 | 2026-12-20 | 下游反馈收口、组件查漏与移动端巩固（C1 + C2 + C3 + C4）：1.8.0 样式钩子覆盖契约、全局浮层档位 `--caomei-z-global`、11 行 × 8 库盘点与 `Rating` 半星合规 / `DataTable` `tableStyle`、移动端软键盘面板取证与命中区回归、1.8.0 四家下游状态与 `verify:release` 复核；交付 15 / 15，不发布 | [phase-66](./archive/todo-archive-phases-66.md) |
| Phase 67 | 2026-12-21 ~ 12-22 | 下游反馈收口、样式契约与移动体验巩固：N7 DataTable `setPageSize` 修复、N13 Button 减动效加载指示、N8 样式覆盖契约、N14/N4 迁移与组件文档、N9/N10/N11 recipe、Downstream Compat 纳入 `caomei-todo`、1.9.0 七家下游反馈回收、移动端真实浏览器 / axe 回归；交付 9 / 9，不发布 | [phase-67](./archive/todo-archive-phases-67.md) |
| Phase 68 | 2026-12-25 ~ 12-26 | 下游兼容扩面与可选 API 判定：Downstream Compat 扩至 rss-impact-next / afdian-linker 最低 typecheck+build、7 家下游 2026-12-26 反馈回收、local-super-agent 身份与升级只读确认、可选 API 判定表（6 项留 Backlog）与 D2 条件记录；交付 4 / 4，不发布 | [phase-68](./archive/todo-archive-phases-68.md) |
| Phase 69 | 2026-12-30 | 下游 1.9.1 联动与 Compat 能力评估：7 家下游反馈回收（无新阻塞缺陷、2 处冗余覆盖移除）、Compat run 51958375593 复盘、local-super-agent 无 remote 观察、可选 API 六项复核全留 Backlog、Compat 关键流/视觉逐仓评估（M2-2 条件不满足未激活）、3 个未发布依赖 override 与 Dependabot failure 核查及 2027-01-01 审计安排；交付 5 / 5，不发布 | [phase-69](./archive/todo-archive-phases-69.md) |

---
