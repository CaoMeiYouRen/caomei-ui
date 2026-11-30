# 待办归档

本文档归档已完成阶段的原子条目与验收结论。当前阶段完成后，从 [todo.md](./todo.md) 迁入此处。

> **主窗口口径（2026-11-29 更新）**：主窗口只保留**归档索引**（Phase 0 ~ Phase 42，逐阶段一行摘要 + 深度归档链接）与**近线阶段窗口**（**当前为 Phase 43 ~ Phase 47 共 5 块**，目标窗口 5 个；`docs:check:line-count` 读数见本页校验输出，须 ≤ warn 400）；更早阶段的完整归档块迁入**深度归档**目录 [`archive/`](./archive/)，收录范围分别为 [phase-00-06.md](./archive/todo-archive-phases-00-06.md)（Phase 0 ~ 6）、[phase-07-12.md](./archive/todo-archive-phases-07-12.md)（Phase 7 第一阶段 ~ Phase 12）、[phase-13-17.md](./archive/todo-archive-phases-13-17.md)（Phase 13 ~ 17）、[phase-18.md](./archive/todo-archive-phases-18.md)（Phase 18）、[phase-19.md](./archive/todo-archive-phases-19.md)（Phase 19）、[phase-20.md](./archive/todo-archive-phases-20.md)（Phase 20）、[phase-21.md](./archive/todo-archive-phases-21.md)（Phase 21）、[phase-22.md](./archive/todo-archive-phases-22.md)（Phase 22）、[phase-23.md](./archive/todo-archive-phases-23.md)（Phase 23）、[phase-24.md](./archive/todo-archive-phases-24.md)（Phase 24）、[phase-25.md](./archive/todo-archive-phases-25.md)（Phase 25）、[phase-26.md](./archive/todo-archive-phases-26.md)（Phase 26）、[phase-27.md](./archive/todo-archive-phases-27.md)（Phase 27）、[phase-28.md](./archive/todo-archive-phases-28.md)（Phase 28）、[phase-29.md](./archive/todo-archive-phases-29.md)（Phase 29）、[phase-30.md](./archive/todo-archive-phases-30.md)（Phase 30）、[phase-31.md](./archive/todo-archive-phases-31.md)（Phase 31）、[phase-32.md](./archive/todo-archive-phases-32.md)（Phase 32）、[phase-33.md](./archive/todo-archive-phases-33.md)（Phase 33）、[phase-34.md](./archive/todo-archive-phases-34.md)（Phase 34）、[phase-35.md](./archive/todo-archive-phases-35.md)（Phase 35）、[phase-36-37.md](./archive/todo-archive-phases-36-37.md)（Phase 36 ~ 37）、[phase-38.md](./archive/todo-archive-phases-38.md)（Phase 38）、[phase-39.md](./archive/todo-archive-phases-39.md)（Phase 39）、[phase-40.md](./archive/todo-archive-phases-40.md)（Phase 40）、[phase-41.md](./archive/todo-archive-phases-41.md)（Phase 41）、[phase-42.md](./archive/todo-archive-phases-42.md)（Phase 42）。**主窗口累计超过 `docs:check:line-count` 的 warn 阈值（400 行）时，把最早的阶段块迁入深度归档（链接深度机械调整，另含同目录 `./` → `../` 修正，正文不改写）**；该阈值由 `docs:check:line-count` 驱动——2026-11-15 Phase 34 入窗后 **397 行**；2026-11-16 Phase 35 入窗并迁出 Phase 28 ~ Phase 30 后 **311 行**；2026-11-19 Phase 37 入窗并迁出 Phase 31 后 **363 行**；2026-11-20 Phase 38 入窗并迁出 Phase 32 后 **374 行**（同日规则段 +3 行后检查器读数 **377 行**）；2026-11-21 Phase 39 入窗并迁出 Phase 33 后 **384 行**；2026-11-21 Phase 40 入窗并迁出 Phase 34 后 **378 行**；**2026-11-23 Phase 41 入窗并迁出 Phase 35 后 400 行**（`docs:check:line-count` 值，恰在 warn 400 边界内）；**2026-11-24 Phase 42 入窗并迁出 Phase 36 / Phase 37 后 371 行**（`docs:check:line-count` 值，迁出前 419 行，越过 warn 400）；**2026-11-25 Phase 43 入窗并迁出 Phase 38 后 379 行**；**2026-11-26 Phase 44 入窗并迁出 Phase 39 后 375 行**（`docs:check:line-count` 值；主窗口回到 Phase 40 ~ Phase 44 五块）；**2026-11-27 Phase 45 入窗并迁出 Phase 40 后 389 行**（`docs:check:line-count` 值；主窗口回到 Phase 41 ~ Phase 45 五块）；**2026-11-29 Phase 46 入窗并迁出 Phase 41 后见本轮读数**；**2026-11-30 Phase 47 入窗并迁出 Phase 42 后 373 行**（主窗口为 Phase 43 ~ Phase 47 五块）。**深度归档不改变权威**：阶段交付的权威记录仍是各阶段治理记录（见[治理索引](../design/governance/index.md)），深度归档只保存主窗口迁出的原始正文。

## 归档格式

**2026-11-20 起新归档块按 6 项必填；既有归档块不追溯**（前向统一，避免重写点时记录与破坏 `check:archive-rg-counts` 的计数基线）：

- 阶段名称与时间；
- 交付内容与提交记录（含主线 / 原子条目清单与状态）；
- 质量门结果（lint / typecheck / test / build）；
- Review Gate 结论与轮次（Pass / Reject、轮次、问题计数与修复情况）；
- 未覆盖边界；
- 遗留问题与后续候选。

深度归档文件沿用同一格式（只做链接深度 `../` → `../../` 与同目录 `./` → `../` 的机械调整，正文不改写）。

**归档索引**：索引表固定 4 列（本仓为 `阶段 / 时间 / 交付摘要 / 深度归档`），须覆盖 `archive/` 的全部分片、无重复、不承载正文；**覆盖 / 无重复仅约束索引表行**，不约束「迁出时点」段对同一分片的二次引用。本仓维持阶段号正序（与近线主窗口 Phase 34 起的阅读顺序一致，不采用上游模板的倒序，理由见[规划文档模型 v1 研判](../design/governance/2026-11-20-planning-doc-model-v1-evaluation.md) §3.5）。新分片一律按 `todo-archive-phases-<起>[-<止>].md` 命名；`phase-*.md` 旧命名已于 `0f07c91a` 整批改完，不再保留存量豁免。

---

## 归档索引（Phase 0 ~ Phase 41）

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

---

## Phase 43：下游覆盖兼容、语义收口与 Tree / TreeSelect（**2026-11-25 完成并归档；`1.5.0` 发布收口按用户裁定移出至 Backlog，本阶段不发布**）

- 时间：2026-11-24 用户就[第二十八轮范围评估](../design/governance/2026-11-24-next-stage-scope-evaluation-28.md)裁定 D0 ④ / D1 ① 后登记；2026-11-25 用户指令「M1-1 / M1-2 / M1-3 直接移除，11-29 之前不列入规划」并「开始归档」，同日交付 **3 条主线 / 10 条原子条目**并完成阶段归档。
- 范围与授权：**下游覆盖兼容 4 / 语义收口 1 / Tree · TreeSelect 5**，构成对账 **4 + 1 + 5 = 10**（登记时点为 4 条主线 / 13 条，含发布收口 3 条；归档前按用户裁定移出发布收口，见 [Phase 43 登记批次](../design/governance/2026-11-24-phase43-registration.md) §1 的范围变更）；本阶段**不发布**，`latest` 维持 `1.4.0`。
- 非目标：国际化二期 7 语与 RTL、`xl` 断点与宽屏布局规则、其余 P2 组件、通用 Picker、单 Demo 抽屉、依赖与工具链升级、破坏性 API、新增运行时依赖；Tree 虚拟滚动（`TreeVirtualizer` 仅说明不启用）、Tree 拖拽排序、懒加载之外的异步数据源抽象。

### M2 下游覆盖兼容（4 条）

- **M2-1 `CaomeiButton` 未启用提示时恢复单元素根**（`45b9a762` + `78e7cb95`；记录见[根形态修复](../design/governance/2026-11-24-phase43-m2-1-single-root.md)）：修共享 `Passthrough`（过滤注释后仅剩一个可见子节点时直接交出该 vnode），父级 scoped 属性与 `v-show` 恢复命中；连带恢复 `CaomeiTooltipText` 根形态、使 `as-child` 复用按钮的 Popover / Popconfirm 触发器成为隔离保留根；新增 axe 待复核例外（带 `aria-haspopup` 的 `aria-controls` 无条件 needsReview，源码级不可消除）。RG R1 `standard` `Pass`。
- **M2-2 内容换行开关**（`9a5dcec4`）：`wrap` 可选 prop（默认单行截断不变），折行时 `height: auto` + `min-height` 保底、`overflow-wrap: anywhere` 兜长英文 / URL；`iconOnly` 经 `:not()` 排除；中英页面与示例、真实 Chromium 几何用例（默认截断 / 折行增高 / 宽容器不折行 / 方形图标 / `block` 与 `loading`）。RG R1 `standard` `Reject`（stylelint）→ R2 `quick` `Pass`。
- **M2-3 `@layer` 策略评估**（`bc668b95`；记录见[评估记录](../design/governance/2026-11-24-phase43-m2-3-layer-strategy.md)）：**结论不落地**——收益只覆盖「下游覆盖库样式」单一路径，代价是下游全局 reset 反压与层顺序跨来源配置，opt-in 变体需两套产物或下游构建期包裹；给出按档特异性矩阵（(0,2,0) ~ (0,5,0)）与复评条件。RG R1 `quick` `Reject`（resolver `sideEffects` 事实、状态档特异性）→ R2 `quick` `Pass`。
- **M2-4 下游覆盖指引**（`489e1800`）：中英指南（覆盖顺序 / token 两级作用域 / 特异性矩阵 / 可执行示例 / 内部类边界 / 反例），并在指南侧栏登记、与 `1.5.0` 升级注意互链。RG R1 `quick` `Reject`（类名契约与版本策略冲突、token 作用域、单根限定）→ R2 `quick` `Pass`。

### M3 语义收口（1 条）

- **M3-1 `label` 语义收口（登记例外）**（`b2325d4a`；记录见[例外记录](../design/governance/2026-11-24-phase43-m3-1-label-semantics.md)）：`Statistic` / `DescriptionsItem` 的 `label` 是可见标签，与「`label` 即不可见可访问名」相反；两者均为展示型组件、改名无下游收益，按开发规范 §6 第二分支登记例外（含撤回条件与「新增同类用法须逐条复核」闸口），设计规范 §7 绝对表述改为链 §6。RG R1 `quick` `Pass`。

### M4 Tree · TreeSelect（5 条）

- **M4-1 `CaomeiTree`**（`6c9d23e8`）：封装 `reka-ui@2.11.0` 的 `TreeRoot` / `TreeItem`（Alpha）；扁平渲染 + 按层注入 `aria-level` / `setsize` / `posinset`；单选向 primitive 传单节点（数组会让 `aria-selected` 恒 false）；`itemKey` / `labelKey` / `childrenKey` 改名、缺键开发期告警、空 `children` 归一；单测 16 例 + 真实 Chromium E2E（角色 / 层级 / 点击展开选中 / 方向键 / `Home` / `End`）。RG R1 `standard` `Pass`（4 warning 同批修）。
- **M4-2 `CaomeiTreeSelect`**（`1b07a672`）：Popover + Tree 组合；字段为原生 `button`、面板 portal；单选 / 多选、回显、清空、禁用、打开态隔离复用 `useOpenStateIsolation`、320 / 390 窄屏碰撞收敛；面板规则落非 scoped 块（portal 面板的 `data-v` 落在 popper 包裹层）。RG R1 `standard` `Reject`（面板 scoped 死规则、非受控清空）→ R2 `standard` `Pass`（残留文本让位同批修）。
- **M4-3 Tree 文档与示例**（`2e5993a6`）：中英组件页（键位语义、多选与 `propagateSelect` / `bubbleSelect`、不输出半选态、数据量与虚拟滚动边界、无障碍、主题变量）+ 中英示例各 2 个。RG R1 `quick` `Reject`（示例 lint、半选虚构）→ R2 `quick` `Pass`（同批修复后复审）。
- **M4-4 TreeSelect 文档与示例**（`26b7828c`）：中英组件页（打开与键盘、单选 / 多选、清空、窄屏、浮层与层级、无障碍）+ 中英示例各 2 个。RG R1 `quick` `Reject`（层级口径与 `--caomei-z-*` 表相反）→ R2 `quick` `Pass`。
- **M4-5 两组件共用登记面**（`4980d843`）：侧栏（中英）/ 总览 / 画廊登记 / 设计清单 §5 / 文档与演示站 §11 同批；`check:components-overview` / `check:design-catalog`（§5 41 行 ↔ §11 76 成员）/ `governance:check` 复绿。RG R1 `quick` `Pass`。

### 阶段总结

- **3 条主线 / 10 条原子条目全部交付**；发布收口 3 条按用户裁定移出至 [Backlog](./backlog.md)（已决策待窗口，2026-11-29 之前不列入规划）；本阶段不发布，`latest` 维持 `1.4.0`。
- **提交对账**：窗口 `git log --oneline --no-merges 206329e5..4980d843` → **11**（10 条交付 + M2-1 状态同步 `78e7cb95`）；`d5fca0d5`（十项交付同步）在窗口右端之外，故 `..d5fca0d5` 为 **12**；收口期的 `b0234fc9`（规划载体去掉条目编号）与 `ee8516a9`（1.4.0 反馈指针更新）同属窗口外提交。
- **质量门**：`pnpm verify` exit 0（全量单测 **3810 例**、`build`、`check:build` / `check:resolver` / `check:nuxt`、`docs:build`、`docs:check` 全链与 `governance:check`）；`pnpm test:visual` **59 项 0 基线差异**；定向 E2E（tree / tree-select / button-wrap / popconfirm）**12 项**；推送后 master CI（Test / Deploy VitePress / Security Alerts / CodeQL / Run TODO to Issue）全部 **success**（head `ee8516a9`）。
- **Review Gate**：10 条逐项过闸；其中 **6 条**经历 Reject（M2-2 / M2-3 / M2-4 / M4-2 / M4-3 / M4-4 各 1 轮，后者 3 条为本轮同批修复或 R2 复审判定），其余 4 条 R1 `Pass`；无条目触及 3 轮上限。
- **长期任务**：本阶段未执行发布，周级门槛复核留给发布窗口（归档前一次 `pnpm verify` 全量已覆盖阶段质量门）。
- **wisdom 蒸馏**：`pnpm distill:wisdom --check` → **4 条活跃**（< 阈值 20，不蒸馏）。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:archive-rg-counts` / `check:governance-counts` / `check:design` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句与条目表）/ `roadmap.md`（§1 当前态、Phase 43 行与 §5）/ `todo-archive.md`（本块入窗与主窗口口径句）/ `archive/index.md`（phase-38 行与迁出时点）/ `backlog.md`（发布收口回流行）/ `governance/index.md`（归档记录行与登记摘要的范围变更注记）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **发布与下游复验**：本阶段不发布；`1.5.0` 的门槛复核、升级注意补写（Button 根形态 / `CaomeiTooltipText` 根形态 / Popover·Popconfirm 打开态 `inert` 面收窄）、发布执行与三仓复验均未执行，整体待发布窗口与用户授权。
- **真机验收**：真机仍未执行（iOS `dvh` 真实收缩、触摸惯性滚动、系统 OTP 填充与安全区让位），既有记录为浏览器设备视口模拟。
- **Tree / TreeSelect 能力边界**：`TreeVirtualizer` 未启用（大数据仅文档说明 + 懒加载建议）；`propagateSelect` / `bubbleSelect` 只透传 primitive 能力、无专项断言；`ArrowDown` 未用于打开树选择器面板（已在组件页写明键位）。
- **存量缺陷（本批外）**：`cascader.vue` 的面板样式与 TreeSelect R1 同因（写在 scoped 块中，portal 下为死规则），未在本批修复。
- **文档面存量**：英文总览「Chinese documentation」镜像列表与已翻译列表有 12 项不一致（本批补 Tree / TreeSelect 两项）；Phase 39 归档块缺 `未覆盖边界` 小节（6 项必填生效期内的存量）。

### 遗留与后续候选

- **`1.5.0` 发布收口**：门槛复核与升级注意、发布与发布后校验、下游兼容复验与适配回收；已回流 [Backlog §1.6](./backlog.md)（**已决策待窗口，2026-11-29 之前不列入规划**，触发条件 = 到达发布窗口且用户明确授权发布）。
- **`cascader` 面板样式死规则**：建议评估后入 Backlog（与 TreeSelect R1 同因，属可比照修复的存量项）。
- **英文总览镜像列表对齐**：建议单列清理（存量 12 项）。
- **momei 页面级反馈**：等待外部反馈。

## Phase 44：新组件批次（引导、二维码与布局交互）（**2026-11-26 完成并归档；本阶段不发布**）

- 时间：2026-11-25 用户就[第二十九轮范围评估](../design/governance/2026-11-25-next-stage-scope-evaluation-29.md)后裁定「开始规划下阶段待办、本阶段不发布、时间估算不可靠」并登记；2026-11-25 ~ 11-26 交付 **5 条主线 / 10 条原子条目**并完成阶段归档（用户指令「完成所有条目后归档并推送，然后检查 CI 状态，修复问题」）。
- 范围与授权：**Tour 2 / QRCode 2 / ContextMenu 2 / Splitter 2 / Anchor 2**，构成对账 **2 + 2 + 2 + 2 + 2 = 10**；本阶段**不发布**（`latest` 维持 `1.4.0`，`1.5.0` 发布收口留在 [Backlog](./backlog.md) §1.6「已决策待窗口」，2026-11-29 之前不列入规划）。范围与验收口径的唯一载体见 [Phase 44 登记批次](../design/governance/2026-11-25-phase44-registration.md) §1 / §2；归档对账见 [Phase 44 归档批次](../design/governance/2026-11-26-phase44-archive.md)。
- 非目标：不发布、不做 Carousel / Watermark / Menubar / NavigationMenu / HoverCard、不做国际化二期 / RTL / `xl` 断点与宽屏基线 / 真机验收、不处理质量与治理存量（只登记 Backlog）、不做破坏性 API 与自动发布、除 `qrcode` 可选 peer 外不新增运行时依赖。

### M1 Tour 引导（2 条）

- **M1-1 核心与定位**（`e1ab4a65`，经 PR #74 合入）：自研全视口遮罩挖空 + 贴目标卡片；`steps` 驱动、`v-model:current` 受控、上一步 / 下一步 / 跳过 / 完成事件；滚动 / resize 重算、Escape 关闭并按「关闭瞬间焦点归属」归还；新增共享滚动锁（先测宽后隐藏滚动条 + `body` padding 补偿）。RG R1 `deep` Reject → R2 `standard` Reject → R3 `quick` Pass。
- **M1-2 文档 / locale 与回归**（`65057520`）：中英组件页 + 4 组双语示例、§11 / 侧栏 / 总览 / 组件设计 §5 登记面、`tour.e2e.ts`（遮罩覆盖、经典 15px 滚动条补偿、挖空对齐、滚动跟随、Esc 归焦、缺失降级）。RG R1 `standard` Reject → R2 `quick` Pass → R3 `quick` Pass。

### M2 QRCode 二维码（2 条）

- **M2-1 实现与可选 peer**（`22e49857`）：`CaomeiQRCode`（尺寸 / 容错 / 静区 / 前后景色 / 图标 / 插槽）；`qrcode` 可选 peer（peer + optional + devDependency + external + 许可）；异步编码请求序号防乱序、失败清空旧图并 `role="alert"`；新增消费方 fixture 实测四路径并据此改写可选 peer 口径。RG R1 `deep` Reject → R2 `standard` Reject → R3 `quick` Pass。
- **M2-2 文档 / peer 说明**（`f3655364`）：中英组件页 + 3 组双语示例、peer 安装说明，并统一 README / Chart / RichTextEditor / 架构文档的既有错误口径；`9636f7fa` 修正示例外链守卫漏检。RG R1 `standard` Reject → R2 `quick` Pass。

### M3 ContextMenu 右键菜单（2 条）

- **M3-1 实现与浮层接线**（`e5ecb6bb`）：封装 Reka ContextMenu（右键 / 触屏长按），数据条目支持图标 / 快捷键 / 危险 / 禁用 / command，另提供 Group / Label / Item / Separator；复用浮层隔离与受控开合；面板档位登记 E2E 清单（10 → 11）。RG R1 `standard` Pass。
- **M3-2 文档 / 回归**（`e90e232e`）：中英组件页 + 3 组双语示例；焦点归还改为组件自持（pointerdown 捕获 + 中性判定重试，消费方已接管则不抢回）；E2E 覆盖左键不打开、禁用项、触屏长按、Esc 归焦与背景隔离。RG R1 `standard` Reject → R2 `quick` Pass → R3 `quick` Pass。

### M4 Splitter 分栏（2 条）

- **M4-1 实现**（`9e525e0d`）：封装 Reka SplitterGroup / Panel / ResizeHandle；水平 / 垂直、min / max、collapsible、键盘 10% 调整；`v-model:layout` 受控（初值应用、外部写入应用、钳制回写），对 Reka 不发布局事件的 Enter 折叠按 `data-panel-size` 回读兜底。RG R1 `standard` Reject → R2 `standard` Reject → R3 `standard` Pass。
- **M4-2 文档 / 回归**（`caefa7db`）：中英组件页 + 4 组双语示例；E2E 覆盖 3px 分隔线与 13px 命中区、拖拽总和不变、键盘 10%、Enter 折叠回写、禁用无效与无横向溢出。RG R1 `standard` Pass → R2 `quick` Pass。

### M5 Anchor 锚点导航（2 条）

- **M5-1 实现**（`6287b52d`）：自研 scroll-spy；容器 / 窗口两种滚动源、`v-model:active` 受控、层级缩进、点击对齐判定线（容器只滚容器）、`pushState` 与 `hashchange` 同步、异常与畸形 hash 兜底、目标缺失保留原生锚点。RG R1 `standard` Reject → R2 `quick` Pass。
- **M5-2 文档 / 回归**（`0365c0a8`）：中英组件页 + 3 组双语示例；E2E 覆盖容器判定线与边界、点击只滚容器、落点双侧对齐（10–14px）与后退回上一节；补「外部写入不滚动」「修饰键放行」单测。RG R1 `standard` Reject → R2 `quick` Pass。

### 阶段总结

- **5 条主线 / 10 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.4.0`。
- **提交对账**：执行窗口 `git log --oneline --no-merges d7cddd66..0365c0a8` → **20**（10 条交付 + 9 条 `docs(plan)` 状态同步 + 1 条示例外链修复）；归档提交另计。
- **质量门**：`pnpm test` **209 文件 / 3901 例**；`typecheck` / `typecheck:docs` / `lint:css:check` / `lint:md:check` / `docs:check` / `docs:build` / `governance:check` / `build` / `check:build` / `check:resolver` / `check:nuxt` / `check:optional-peer` 全绿；定向 E2E：tour 9/9、overlay-stacking 2/2、context-menu 8 passed / 1 skipped、splitter 9/9、anchor 6/6。
- **长期任务**：本阶段不发布，周级门槛复核留给发布窗口。
- **wisdom 蒸馏**：`.session/wisdom.md` 活跃 10 条（< 阈值 20，不蒸馏）。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-rg-counts` / `check:governance-counts` / `check:archive-index` / `check:design` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 条目表 / 进度表）/ `roadmap.md`（§1 当前态、Phase 44 行与 §5）/ `todo-archive.md`（本块入窗、Phase 39 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-39 行、文件表与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **发布**：本阶段不发布，`1.5.0` 发布收口（门槛复核 / 发布 / 发布后校验 / 下游回收）未执行。
- **可选 peer 结构边界**：未安装 peer 时无论是否使用都会构建期失败（chart / editor / qrcode 同构），组件内降级只覆盖运行期加载失败。
- **真机验收**：触摸长按 / 拖拽 / OTP 自动填充仅浏览器设备视口模拟，无真机执行。
- **测试密度**：Splitter 指针拖拽仅有 E2E 像素断言；Tour 多实例并存、Anchor 多实例 hashchange 互扰未单列用例。

### 遗留与后续候选

- **`1.5.0` 发布收口**：留在 Backlog「已决策待窗口」，2026-11-29 之前不列入规划，等待窗口与用户授权。
- **可选 peer 改进**：让「未安装且未使用」也能构建（拆子路径 / 运行期说明符 / 提依赖三选一）已登记 Backlog 排期象限，需用户裁定。
- 其余条件触发候选见 [Backlog](./backlog.md)；启动需用户明确授权。

## Phase 45：新组件第二批（轮播、水印与菜单交互）（**2026-11-27 完成并归档；本阶段不发布**）

- 时间：2026-11-26 用户就[第三十轮范围评估](../design/governance/2026-11-26-next-stage-scope-evaluation-30.md) D1–D5 裁定后登记；2026-11-26 ~ 11-27 交付 **6 条主线 / 15 条原子条目**并完成阶段归档（用户指令「开始归档」）。
- 范围与授权：**Carousel 3 / Watermark 2 / Menubar 3 / NavigationMenu 3 / HoverCard 3 / 导出与 a11y 1**，构成对账 **3 + 2 + 3 + 3 + 3 + 1 = 15**；本阶段**不发布**（`latest` 维持 `1.4.0`，`1.5.0` 发布收口留在 [Backlog](./backlog.md) §1.6「已决策待窗口」，2026-11-29 之前不列入规划）。范围与验收口径的唯一载体见 [Phase 45 登记批次](../design/governance/2026-11-26-phase45-registration.md) §1 / §2；归档对账见 [Phase 45 归档批次](../design/governance/2026-11-27-phase45-archive.md)。
- 非目标：不发布、可选 peer 结构改进、`glob` 跨 major、真机验收、国际化二期 / RTL、`xl` 断点、质量与治理存量、破坏性 API、除 `embla-carousel-vue` 外的新增运行时依赖、自动发布。

### M1 Carousel 轮播（3 条）

- **M1-1 依赖与 locale 基础**（`5d42b9ad`）：`embla-carousel-vue@8.6.0` 进运行时依赖（5 → 6）、tsdown external、lockfile、第三方许可三包（上游不随包提供 LICENSE，正文取自固定 commit）；新增 `carousel.prev` / `next` / `slide` 三键（10 语 + 中英台账），命名空间 41 → 42、键 120 → 123，台账「键覆盖」列接入机检。RG R1 `deep` Reject（1 blocker / 3 warning / 5 suggest）→ R2 `quick` Pass。
- **M1-2 组件实现与测试**（`20abf94a`，经 PR #76 合入）：水平 / 垂直、`loop`、`slidesPerView` / `gap`、`v-model:index`（按页）、上一页 / 下一页 / 指示点、键盘与拖拽；受控索引在挂载与 `reInit` 先按外部模型定位、越界钳位 / 取模并回写，退化测量（容器未布局）不覆盖外部值；`role="region"` / `aria-roledescription` 与每页「第 n 张 / 共 m 张」。RG R1 `standard` Reject（1 blocker / 8 warning / 3 suggest）→ R2 `quick` Reject（1 blocker / 1 warning）→ R3 `quick` Pass。
- **M1-3 文档、示例与回归**（`9bd3ff99`）：中英组件页 + 基础 / 多图双语示例、侧栏 / 总览 / §11 / §5 登记面、`carousel.e2e.ts` 5 例（等宽分页、按钮与指示点、键盘 Home·End、拖拽、循环回绕、纵向整页吸附）。RG R1 `standard` Reject（1 blocker / 4 warning / 3 suggest）→ R2 `quick` Pass。

### M2 Watermark 水印（2 条）

- **M2-1 实现与测试**（`60c22ce7`）：离屏 canvas 平铺水印（文本 / 图片、旋转、透明度、间距、偏移、层级）；平铺尺寸按旋转包围盒、字号在画布尺寸重置后重设；`MutationObserver` / `ResizeObserver` 变更合并到下一任务重建、卸载断开；遮罩 `aria-hidden`，根与插槽保持可访问。RG R1 `standard` Reject（2 blocker / 3 warning / 3 suggest）→ R2 `quick` Pass。
- **M2-2 文档与回归**（`327513b9` / `cb5e16b9`；`ad7c5dee` 修正示例资源）：中英组件页 + 文本 / 图片双语示例、侧栏 / 总览 / §11 / §5 登记面、`watermark.e2e.ts` 4 例（遮罩语义与正文可读、删除后重建、卸载离开 DOM、主题切换重绘）；组件补主题观察（含 `prefers-color-scheme`）与遮罩删除恢复。RG R1 `standard` Reject（1 blocker / 3 warning（+1 附随）/ 5 suggest）→ R2 `quick` Pass。

### M3 Menubar 菜单栏（3 条）

- **M3-1 组件实现与测试**（`d87ed8d9`）：封装 Reka Menubar 五层（菜单栏 / 菜单 / 触发器 / 内容 / 条目）、受控 `modelValue` 与 `loop`；面板经 portal 渲染（命名空间化非 scoped 样式），条目支持禁用与快捷键提示；键盘方向键 / Home / End / Esc 与焦点归还。RG R1 `standard` Reject（2 blocker / 4 warning / 2 suggest）→ R2 `quick` Pass。
- **M3-2 浮层档位与 E2E 清单**（`75b82755`）：`--caomei-menubar-z-index`（默认 dropdown）落 viewport、`overlay-panels` 清单 11 → 12 / 守卫计数 15 → 16；明确非模态语义（不接入整页隔离）并补契约用例。RG R1 `standard` Reject（1 blocker / 3 warning / 1 suggest）→ 非模态澄清 → R2 `quick` Pass。
- **M3-3 文档、示例与回归**（`5d15fee1`）：中英组件页（含非模态语义与 16 个样式变量）+ 基础 / 分组双语示例、侧栏 / 总览 / §11 / §5 登记面、`menubar.e2e.ts` 4 例（点击开 / 外部关、打开态切换、键盘与 Esc 回焦、禁用条目）。RG R1 `standard` Reject（1 blocker / 3 warning / 5 suggest）→ R2 `quick` Pass。

### M4 NavigationMenu 导航菜单（3 条）

- **M4-1 组件实现与测试**（`0bc9f921`）：封装 Reka NavigationMenu（根 / 触发器 / 内容 / 链接）、共享内容视口、受控 `modelValue`；触发器以 `#content` 插槽承载面板、面板默认 `role="group"` 并可覆盖；视口消费 Reka 尺寸变量，键盘 `ArrowDown` / `Esc` 与悬停展开。RG R1 `standard` Reject（1 blocker / 5 warning / 5 suggest）→ R2 `quick` Reject（1 blocker / 1 warning）→ R3 `quick` Pass。
- **M4-2 浮层档位与 E2E 清单**（`41b7f9e3`）：视口补 `--caomei-navigation-menu-z-index`（默认 dropdown）、清单 12 → 13 / 守卫计数 16 → 17，模态内夹具两个触发器；panel 选择器按容器限定。RG R1 `standard` Pass（1 warning / 3 suggest）。
- **M4-3 文档、示例与回归**（`4f96af64`）：中英组件页（`#content` 契约、非模态、16 个样式变量）+ 基础 / 内容面板双语示例、侧栏 / 总览 / §11 / §5 登记面、`navigation-menu.e2e.ts` 5 例（点击 / 悬停开合、切换、ArrowDown 与 Esc、面板落在视口内含阴影与描边）。RG R1 `standard` Pass（4 warning / 3 suggest）。

### M5 HoverCard 悬停卡片（3 条）

- **M5-1 组件实现与测试**（`8e9fef8a`）：封装 Reka HoverCard（触发器 / 内容 / 箭头）、`openDelay` / `closeDelay`、方位与偏移；禁用触发器渲染纯按钮（原生 disabled 不拦指针事件，故不接 Reka 触发器），悬停不展开；单测覆盖延迟、聚焦 / Esc、portal 位置与受控 `open`。RG R1 `standard` Reject（1 blocker / 3 warning / 5 suggest）→ R2 `quick` Pass（1 warning / 2 suggest）。
- **M5-2 浮层档位与 E2E 清单**（`1c7a4fdd`）：内容补 `--caomei-hover-card-z-index`（默认 dropdown）、`overlay-panels` 支持 `hover` 打开方式，清单 13 → 14 / 守卫计数 17 → 18；面板断言加唯一性守卫。RG R1 `standard` Pass（1 warning / 3 suggest）。
- **M5-3 文档、示例与回归**（`ed20357a`）：中英组件页（延迟、非模态、禁用语义、`as` 固定为按钮）+ 基础 / 延迟双语示例、侧栏 / 总览 / §11 / §5 登记面、`hover-card.e2e.ts` 5 例（悬停开合、聚焦与 Esc、延迟、禁用不展开、层级 1050）；`check-design-catalog` 新增「已实现组件不得出现在未纳入句」不变式。RG R1 `standard` Pass（2 warning / 4 suggest）。

### M6 导出与 a11y 登记（1 条）

- **M6-1 包根导出与 a11y 受检面**（`8028c513`）：五个组件的包根导出 / Nuxt 清单 / a11y 夹具（预算 92）随各自条目落地；本条补 Nuxt 冒烟（`playground/nuxt` 渲染五组件 + HTML / CSS 标记锚定 `class` 属性形态）并复核 `test` / `check:resolver` / `check:nuxt`。RG R1 `standard` Pass（2 warning / 3 suggest）。

### 阶段总结

- **6 条主线 / 15 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.4.0`。
- **提交对账**：执行窗口 `git log --oneline --no-merges 4eaa10bc..44acd006` → **21**（16 条条目交付 + 1 条示例资源修复 + 3 条 `docs(plan)` 状态同步 + 1 条前序遗留文档提交）；归档提交另计。推送：M1-1 / M1-2 经 PR #76（`84c83105`，3 提交）、M1-3 与状态同步直推 master（`9bd3ff99` / `0a6851a2`，2 个提交）、M2 ~ M6 经 PR #77（`44acd006`，15 提交含 1 条状态同步），CI 全绿。
- **质量门**：`pnpm test` **214 文件 / 3976 例**；`typecheck` / `typecheck:docs` / `lint:check` / `lint:css` / `lint:md` / `docs:check` / `docs:build` / `governance:check` / `build` / `check:build` / `check:resolver` / `check:nuxt` 全绿；定向 E2E：carousel 5、watermark 4、menubar 4、navigation-menu 5、hover-card 5。
- **长期任务**：第 49 轮（Phase 45 收口门槛复核）已于 2026-11-27 执行（见 [`recurring.md`](./recurring.md) §3），并修复 1 处 Carousel 绕过共享 label 契约的回归；本阶段不发布，发布前复核仍留给发布窗口。
- **wisdom 蒸馏**：`.session/wisdom.md` 活跃 14 条（< 阈值 20，不蒸馏）。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-rg-counts` / `check:governance-counts` / `check:archive-index` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 条目表 / 进度表）/ `roadmap.md`（§1 当前态、Phase 45 行与 §5）/ `todo-archive.md`（本块入窗、Phase 40 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-40 行、文件表与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **发布**：本阶段不发布，`1.5.0` 发布收口（门槛复核 / 发布 / 发布后校验 / 下游回收）未执行。
- **视觉基线**：五个新组件尚未进入 `capture:styles` 采样面，暗色与响应式的像素级回归由 E2E 与后续冻结批次承接。
- **真机验收**：轮播拖拽、水印真实设备像素表现、菜单触屏长按仅浏览器设备视口模拟，无真机执行。
- **E2E 环境**：本机全量 `pnpm test:e2e` 存在 320 视口溢出等既有环境差异（已在 `84c83105` 基线复现，非本阶段引入），以 CI 视觉与质量门为准。

### 遗留与后续候选

- **`1.5.0` 发布收口**：留在 Backlog「已决策待窗口」，2026-11-29 之前不列入规划，等待窗口与用户授权。
- **可选 peer 结构改进**：让「未安装且未使用」也能构建，已登记 Backlog 排期象限，需用户裁定。
- 其余条件触发候选见 [Backlog](./backlog.md)；启动需用户明确授权。

## Phase 46：依赖治理与新组件第三批（**2026-11-29 完成并归档；`1.5.0` 发布收口于归档后按用户授权执行**）

- 时间：2026-11-27 用户就[第三十一轮范围评估](../design/governance/2026-11-27-next-stage-scope-evaluation-31.md) 裁定 D1 = B 且备注「A + B」、D2 / D4 / D5 同批后登记；2026-11-29 完成并归档。登记时点 **7 条主线 / 20 条原子条目**，执行期 M1（可选 peer 结构改进 2 条）按用户 2026-11-29 裁定移出至 [Backlog](./backlog.md) §1.6，**归档口径 6 条主线 / 18 条原子条目**（构成对账 2 + 2 + 4 + 4 + 4 + 2 = 18）。
- 范围与授权：许可证策略门禁 2 / 版本升级影响面 2 / 浮层与文档收口 4 / Editable·TagGroup 4 / TreeVirtualizer·Picker 4 / Sticky 2；本阶段登记为不发布，`1.5.0` 发布收口在归档后按用户授权单独执行。范围与验收口径的唯一载体见 [Phase 46 登记批次](../design/governance/2026-11-27-phase46-registration.md) §2。
- 非目标：发布（登记时点）、RTL / 国际化二期、真机验收、`xl` 断点、DataTable 虚拟滚动、Form rules、破坏性 API、自动发布。

### M2 许可证策略门禁（2 条）

- **M2-1 SPDX 判定与测试**（`4daad4aa`）：新增 `scripts/governance/license-policy.mjs`（tokenize / 解析 / 阻断-告警-通过三档、`OR` 最宽松 `AND` 最严格、未识别 fail-closed、`EXTRA_ALLOWED_LICENSES` 优先放行），`check-licenses` 接入策略层并把「缺 `license` 字段」由 warning 收紧为 error；36 + 4 例测试。RG `standard` `Pass`。
- **M2-2 规范与发布口径**（`4daad4aa`）：安全规范 §6 改写为可执行门禁入口，发布指南中英同步分档与放行清单路径。

### M3 版本升级影响面评估（2 条）

- **M3-1 消费方可见变化清单**（`29535173`）：新增 `scripts/release/diff-consumer-impact.mjs`（复用 `gen-component-meta` 的 SFC 抽取，含 props 默认值；输出组件 / props / events / slots、`--caomei-*` 变量与类名增删），以 1.3.0 → 1.4.0 历史差分回放断言；裁定 `check:api-surface` 不并入自动门禁。RG `standard` `Pass`。
- **M3-2 下游回归接入与文档**（`9467a2fe`）：`Downstream Compat` 矩阵增补 `critical-command` / `visual-command` 与两个条件步骤（momei 全覆盖、caomei-auth 仅视觉、dependfix 均未覆盖并登记风险），发布指南 §10 / §10.1 中英改为「清单 + 回归」流程，新增矩阵结构契约测试（4 例）。RG `standard` `Pass`。

### M4 浮层与文档收口（4 条）

- **M4-1 Cascader 面板改 TreeSelect 口径**（`1d8921ec`）：面板规则迁入命名空间化非 scoped 块，新增 `cascader-panel.e2e.ts` 几何守卫（修复前 padding 12px → 修复后 4px，成对证据）。RG `standard` `Pass`。
- **M4-2 浮层 `inert` 首击语义**（`d7ce032b`）：共享模块在 `pointerdown` 的 `window` 捕获阶段取真实目标并补派一次 `click`，非模态浮层一次点击即激活、模态浮层保持「只关闭不激活」；a11y 与 4 个浮层 E2E 回归绿。RG `standard` `Pass`。
- **M4-3 英文总览镜像列表对齐**（`53782fed`）：英文「Chinese documentation」列表按中文总览重建（64 → 86 项），`check-components-overview` 扩展为两侧镜像对账。RG `standard` `Pass`。
- **M4-4 Phase 39 归档块补节与守卫**（`252fde87`）：新增 `check-archive-sections.mjs`（6 项必填、17 例单测）并接入 `governance:check`，Phase 39 归档块补「未覆盖边界」。RG `standard` `Pass`。

### M5 Editable 与 TagGroup（4 条）

- **M5-1 Editable 实现与测试**（`016ce826`）：`CaomeiEditable` 及 Area / Preview / Input / 三个触发器共 7 个部件，`defineModel` 受控值、根节点 `data-disabled`，10 例单测。RG `standard` `Pass`。
- **M5-2 Editable 文档与 E2E**（`d34e5107`）：中英组件页 + 双语示例 4 + 5 个登记面 + 导出 / Nuxt / a11y 夹具，`editable.e2e.ts` 6 例。RG `standard` `Pass`。
- **M5-3 TagGroup 实现与测试**（`e4c367ae`）：`CaomeiTagGroup` 及 Item / ItemText / ItemDelete，`remove` 由根节点接住并逐值派发，删除触发器两档可访问名；8 例单测。RG `standard` `Pass`。
- **M5-4 TagGroup 文档与 E2E**（`d0b7b6d0`）：中英组件页 + 双语示例 4 + 5 个登记面 + 夹具，`tag-group.e2e.ts` 5 例。RG `standard` `Pass`。

### M6 TreeVirtualizer 与 Picker（4 条）

- **M6-1 TreeVirtualizer 实现与测试**（`433178b7`）：根节点即固定高度滚动容器 + Reka `TreeVirtualizer`，5 例单测（渲染窗口上界、虚拟层高度随展开折叠）。RG `standard` `Pass`。
- **M6-2 TreeVirtualizer 文档与 E2E**（`55103619`）：中英组件页 + 双语示例 4 + 5 个登记面，`tree-virtualizer.e2e.ts` 5 例。RG `standard` `Pass`。
- **M6-3 Picker 实现与测试**（`24f2b71f`）：抽出 `use-wheel-column`（吸附 / 动量收敛 / 程序化对齐忽略窗口 / 键盘）供时间轮与新组件复用，`CaomeiPicker` + `PickerColumn`，11 例单测。RG `standard` `Pass`。
- **M6-4 Picker 文档与 E2E**（`1de4270a`）：中英组件页 + 双语示例 4 + 5 个登记面，`picker.e2e.ts` 5 例。RG `standard` `Pass`。

### M7 Sticky（2 条）

- **M7-1 实现与测试**（`4beb3dcd`）：原生 `position: sticky`，以滚动容器内容区顶边为判定基准，`data-stuck` / `data-constrained` + `change` 事件；7 例单测。RG `standard` `Pass`。
- **M7-2 文档与 E2E**（`8a04c4a2`）：中英组件页 + 双语示例 4 + 5 个登记面，`sticky.e2e.ts` 4 例。RG `standard` `Pass`。

### 阶段总结

- **6 条主线 / 18 条原子条目全部交付**；M1 按用户裁定移出至 Backlog。质量门：`pnpm test` 223 文件 / 4096 例；`typecheck` / `typecheck:docs` / `lint:check`（`--max-warnings 0`）/ `lint:css:check` / `lint:md:check` / `build` / `check:build`（24 exports）/ `check:resolver` / `check:nuxt` / `governance:check` / `docs:check` 全绿；目标 E2E（desktop）cascader 3 / first-click 3 / editable 6 / tag-group 5 / tree-virtualizer 5 / picker 5 / sticky 4 全通过；PR #80 CI 全绿后以 merge commit `bfe0f884` 合入。
- **Review Gate**：登记 R1~R3 `Pass`（见登记批次 §6）；逐条 RG 见各条目的 `artifacts/review-gate/2026-11-2*-phase46-*.md`，本次归档批次另见 [Phase 46 归档批次](../design/governance/2026-11-29-phase46-archive.md) §5。
- **发布**：本阶段登记为不发布；归档后按用户 2026-11-29 授权执行 `1.5.0` 发布收口（`release.yml`）。

### 未覆盖边界

- **可选 peer（chart / editor）未改造**：`qrcode` 一族已随 `1.5.0` 改为直接依赖并机检摇树（`check:qrcode-treeshake`）；`vue-echarts` + `echarts`、`md-editor-v3` 两族仍在 Backlog 等裁定。
- **`1.5.0` 产物不含发布后修正**：若发布后发现缺陷，按下一 patch 处理，不回改 tag。
- **E2E 仅 desktop 档**：本阶段新增 5 个组件的触屏语义（拖拽 / 惯性滚动 / 长按）未在 mobile / tablet 档取证。
- **真实设备**：iOS `dvh`、触摸滚动惯性、OTP 自动填充维持既有「未执行」状态。
- **虚拟化的静态审计缺口**：`TreeVirtualizer` 在无布局引擎环境下不渲染行，axe 的 `aria-required-children` 以环境限制例外登记，仅由真实浏览器 E2E 覆盖。

### 遗留与后续候选

- **M1 可选 peer 结构改进（chart / editor）**：见 [Backlog](./backlog.md) §1.6，含 A / B / C 三案与「建议 C」。
- **体积优化**：`qrcode` 可直接依赖后仍有体积优化空间（`uqr` 约 −55% gzip），属独立候选。
- **PR #80 分批复核**：27 个提交 / 6 条主线体量较大，建议按主线复核（已合并，供追溯）。
- 其余条件触发候选见 [Backlog](./backlog.md)；启动需用户明确授权。

## Phase 47：门禁收口、可选 peer 内核注入与两个新功能（**2026-11-30 完成并归档；本阶段不发布**）

- 时间：2026-11-29 用户就[第三十二轮范围评估](../design/governance/2026-11-29-next-stage-scope-evaluation-32.md) §5 裁定 **D1 = C（混合案）**、**D2 = D2-C（内核注入）**、**D3 = `Collapsible` + `DatePicker` 月 / 年范围**、**D4 = PR 门禁只纳入交互族 spec**；D5 默认落定（本阶段不发布）。2026-11-30 完成并归档（用户指令「开始归档」）。
- 范围与授权：**6 条主线 / 13 条原子条目**（构成对账 2 + 2 + 3 + 2 + 2 + 2 = 13）；范围与验收口径的唯一载体见 [Phase 47 登记批次](../design/governance/2026-11-29-phase47-registration.md) §1 / §2；归档批次见 [Phase 47 归档批次](../design/governance/2026-11-30-phase47-archive.md)。
- 非目标：发布、`Combobox`、RTL / 国际化二期、真机验收、`xl` 断点、DataTable 虚拟滚动、Form rules、破坏性 API（不采用子路径入口）、Tailwind / UnoCSS、自动发布、修改下游仓库、新增运行时依赖。

### M1 PR 门禁纳入交互 E2E（2 条）

- **M1-1 门禁划面与时长预算**（`f759138c`）：81 个 E2E spec 按浮层 / 表单 / 数据展示 / 布局与视觉四族划分（22 + 13 + 17 + 29 = 81），产出三并行 job 矩阵与 25 min 预算；三族 desktop 实测 198 s / 101 s / 104 s。RG `quick` `Pass`。
- **M1-2 接线与负向对照**（`049c1031`）：`test.yml` 新增 `Interactive E2E (overlay / form / data-display)` 三个 desktop 档 job，`mergify.yml` 同步三条 check-success；修复 `shell-fixture` 宽度、内联 ColorPicker 视口与 HoverCard 聚焦偶发；负向对照 2 failed 留痕后恢复，交互族全量 233 passed / 1 skipped。RG `standard` `Pass`。

### M2 Phase 46 新组件移动 / 平板档 E2E（2 条）

- **M2-1 新组件触屏语义用例**（`ced94c8e`）：新增 `touchDrag` 帮助函数（CDP 触摸序列）；Editable / TagGroup / TreeVirtualizer / Picker / Sticky 各 1 条移动与平板档用例，按 `hasTouch` 跳过桌面档。RG `quick` `Pass`。
- **M2-2 跨档矩阵与时长复核**（`c33e6dfa`）：全量 1428 例 / 1395 passed / 15 failed / 18 skipped / **47.6 min**（60 min 上限的 79%）；逐项归属既有红点与负载偶发，给出拆作业 / 分片 / 降档 / 调超时四级分流方案。RG `quick` `Pass`。

### M3 可选 peer 内核注入（3 条）

- **M3-1 内核注入契约与三路径取证**（`3499a716`）：`CaomeiChart` / `CaomeiRichTextEditor` 新增 additive `kernel`，注入优先、缺省回退运行期说明符；错误文案含安装命令；`check:optional-peer` 五路径全部构建成功，浏览器以注入内核与未注入失败占位双向取证。RG `standard` `Pass`。
- **M3-2 chart 族改造与文档**（`3499a716` / `d28d593e`）：图表注入 `VChart` 后画布实际绘制；消费方引入 `vue-echarts/style.css` 与语言包；中英文档、夹具与示例同步，未注入面渲染 `role="alert"` 占位。RG `quick` `Pass`。
- **M3-3 editor 族改造与文档**（`3499a716` / `27e054ac`）：编辑器注入 `MdEditor` + `config`；扩展语言包仍按需加载；中英文档、夹具与示例同步。RG `quick` `Pass`。

### M4 下游 `1.5.0` 复验与回收（2 条）

- **M4-1 下游兼容时窗适配**（`a12fc6f3`）：复核 `--config.minimumReleaseAge=0` + `pnpm_config_minimum_release_age=0` + 两条断言接线；run `46225224941` 三仓 override / 断言均 success。RG `quick` `Pass`。
- **M4-2 三仓复验与回收清单**（`ccf2b530`）：`momei` 关键流 + 视觉 success；`dependfix` / `caomei-auth` typecheck + build success；`caomei-auth` 视觉回归按未覆盖 + 风险登记；逐仓列出 `!important` / `white-space` / `vertical-align` / `:deep()` / `inert` 回收建议（不改下游）。RG `quick` `Pass`。

### M5 `Collapsible`（2 条）

- **M5-1 实现与测试**（`22f6365c`）：封装 Reka `CollapsibleRoot / Trigger / Content`，受控 / 非受控、禁用、卸载、根 `label` 语义；触发器省略不可靠 `aria-controls`，内容 `role="region"` + `aria-labelledby`；11 例单测。RG `standard` `Pass`。
- **M5-2 文档与 E2E**（`82319704`）：中英组件页 + 4 对示例 + 侧栏 / 总览 / 设计 §5 / 画廊登记；`collapsible.e2e.ts` 5 例三档全绿。无新增 locale 键。RG `quick` `Pass`。

### M6 `DatePicker` 月 / 年范围（2 条）

- **M6-1 实现与测试**（`19f10d08`）：`selectionMode` 新增 `month-range` / `year-range`，模型 `[Date, Date]` 按粒度归一化并排序；半开起点、第二次点击完成、同一周期清空；`showTime` 告警；67 例单测。RG `standard` `Pass`。
- **M6-2 文档与 E2E**（`d8870ea4`）：中英模式表 + 2 对示例；`date-picker-range.e2e.ts` 新增 3 例，三档 21 例全绿。RG `quick` `Pass`。

### 阶段总结

- **6 条主线 / 13 条原子条目全部交付**。质量门：`pnpm verify` exit 0；交互族 52 spec desktop 237 passed / 5 skipped；Collapsible 15 / 15；DatePicker 区间 21 / 21；`check:optional-peer` 五路径 success；CI run `46333547476` 全绿。
- **Review Gate**：逐条 RG `Pass`（本地 `artifacts/review-gate/2026-11-30-phase47-*.md`）；归档批次 RG 见 [Phase 47 归档批次](../design/governance/2026-11-30-phase47-archive.md) §8。
- **发布**：本阶段不发布；2026-11-30 发布口径收紧为周更 + 最小间隔 5 天 + 仅周末决策 + 发包前最终授权。

### 未覆盖边界

- **全量 E2E 既有红点**：`hit-target` RadioButton 命中区与 `responsive` 极矮视口边界；`capture:styles` `hit-form.radio` 高度 18 → 20 漂移；画廊 Popconfirm 根类名断言失败。均与 Phase 47 无关，未自动升级。
- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充仍无真机执行。
- **下游**：`caomei-auth` 视觉回归在 CI 内不可覆盖；`dependfix` 关键流 / 视觉未覆盖。
- **内核注入**：webpack / esbuild-only 消费方未复验；图表非内置语言需消费方注册。

### 遗留与后续候选

- 门禁红点清理（hit-target / responsive / capture:styles / gallery Popconfirm）建议单独立项。
- 发布等待 2026-12-05 / 06 周末窗口并由用户最终授权；安全更新例外同样须授权。
- 其余候选见 [Backlog](../plan/backlog.md)。
