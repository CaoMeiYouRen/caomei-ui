# 待办归档（深度归档）：Phase 42

> 从主窗口迁出：2026-11-30（Phase 47 归档时）。正文逐字保留，仅链接深度机械调整。

## Phase 42：发布收口、浏览器模拟移动验收、治理收尾与 P2 / 宽屏基线（**2026-11-24 完成并归档；`1.5.0` 发布收口移出至 Backlog，本阶段不发布**）

- 时间：2026-11-23 用户就[第二十七轮范围评估](../../design/governance/2026-11-23-next-stage-scope-evaluation-27.md) D0 ~ D4 裁定 **① / ② / ② / ③ / ①** 后登记；执行期 2026-11-23 追加 M6、2026-11-24 追加 M7（含用户缺陷报告追加 M7-2 / M7-3）；2026-11-24 完成阶段归档（用户指令「开始归档」）。
- **归档前范围变更（2026-11-24 用户裁定）**：M1 发布收口 3 条（门槛复核 / `1.5.0` 发布 / 下游复验）因「本阶段不执行发布、初步计划 2026-11-29 前后」移出本阶段，转入 [Backlog](../backlog.md) §1.6 待发布窗口；归档口径 = **6 条主线 / 17 条原子条目**（构成对账 2 + 3 + 5 + 2 + 2 + 3 = 17，原登记 5 条主线 / 15 条条目，执行期追加 M6 2 条、M7 3 条）。范围与验收口径的唯一载体见 [Phase 42 登记批次](../../design/governance/2026-11-23-phase42-registration.md) §1 / §2，归档动作见 [Phase 42 归档批次](../../design/governance/2026-11-24-phase42-archive.md)。
- 范围与授权：浏览器模拟移动验收 **2** / 治理与文档收尾 **3** / P2 组件 **5** / 宽屏视觉基线 **2** / 下游升级兼容修复 **2** / 文档站窄屏修复 **3**；本阶段**不发布**，`latest` 维持 `1.4.0`。
- 非目标：国际化二期 7 语、RTL、Tree / TreeSelect、通用 Picker、手势件、单 Demo 抽屉、`xl` 断点、依赖与工具链升级、破坏性 API、新增运行时依赖、2.0。

### M2 模拟移动验收（2 条）

- **M2-1 设备视口模拟执行与记录**（`e54205f0`）：Playwright 设备预设（iPhone 12 / iPhone SE，含移动 UA / DPR / `hasTouch`）执行 Phase 41 M5-4 清单——`dvh` 下吸顶与底部条、`overflow` 容器滚动、OTP `autocomplete` 与焦点行为；逐条记「模拟结果 + 未覆盖原因」，全部标注「模拟（非真机）」。RG R1 `Reject` → R2 `Pass`。
- **M2-2 依结果的修复或文档化**（`f0ec0c55`）：真机清单改写为「模拟已执行（非真机）+ 真机未执行」，中英同步；`docs:check:i18n-parity` 绿。RG R1 `Reject` → R2 `Pass`。

### M3 治理与文档收尾（3 条）

- **M3-1 `typecheck:docs` 纳入阶段收口验证集**（`ed89d4ca`）：开发规范 §11 质量门与 AI 协作规范 §1 D 阶段自检句写入「阶段收口必须执行 `pnpm typecheck:docs`」；本阶段实测执行。RG R1 `Pass`。
- **M3-2 移动就绪矩阵 §3 回填 7 行**（`2c796f50`）：`transfer` / `popover` / `popconfirm` / `tooltip` / `cascader` / `time-picker` / `descriptions` 补进 `responsive.md` §3，矩阵「依据」列由「未登记」改为 `§3 #N`，中英同步。RG R1 `Reject` → R2 `Pass`。
- **M3-3 NavBar / Tabbar 同页 landmark 提示**（`43adb5e4`）：中英组件页补「默认可访问名不同名；显式设为同名 `label` 时会出现两个同名 `nav` landmark」；执行期事实修正登记原文「`label` 默认同名」，未改组件默认值。RG R1 `Pass`。

### M4 P2 组件（5 条）

- **M4-1 Statistic 实现与测试**（`fabbc898`）：数值展示（精度 / 千分位 / 前后缀 / 加载态）、空值与非法输入降级、边界单测。RG `Pass`。
- **M4-2 Statistic 文档面**（`9f82c8bc`）：中英组件页 + 示例 + 侧栏 / 总览 / 画廊 / 设计清单 §5 登记。RG `Pass`。
- **M4-3 Countdown 实现与测试**（`211cad3b`）：秒级刷新、`finish`、自定义格式、卸载清定时器；假时钟覆盖跨秒 / 到点 / 回拨，SSR 无 `window` 依赖。RG `Pass`。
- **M4-4 Countdown 文档面**（`b710cf51`）：中英组件页 + 示例 + 登记面。RG `Pass`。
- **M4-5 P2 组件共用登记面**（`acf0f387`）：根导出 / Nuxt 注册 / a11y 夹具同批；**事实修正**：两组件无语言兜底文案，新增命名空间将触及 13 文件超阈值，故不新增、台账维持。RG `Pass`。

### M5 宽屏视觉基线（2 条）

- **M5-1 宽屏视口参数化与 `DataTable` 基线**（`08230bf1`）：独立宽屏夹具段（不改 `SAMPLE_SECTIONS` 的 1280 循环），`DataTable` 1536 / 1920 亮暗 4 张基线，`threshold 0.1` + `maxDiffPixels 100`。RG R1 `Pass`。
- **M5-2 `Form` 宽屏用例与口径同步**（`4107ea4a`）：追加 `Form` 4 张基线；测试规范与 `playwright.visual.config.ts` 注释补宽屏说明；`pnpm test:visual` 54 例。RG R1 `Reject` → R2 `Pass`。

### M6 下游升级兼容修复（2 条）

- **M6-1 `DataTable` 表头行高回归修复与守卫**（`abcb42cb`）：`CaomeiTooltipText` 包装下恢复 1.3.0 表头行高（momei 实测 32.59px 回归面），不改 `cellTooltips` 默认值与 `mode="auto"`；新增修复前后判别守卫。RG R1 `Reject` → R2 `Pass`。
- **M6-2 1.4.0 消费方可见变化升级注意补录**（`a68b217e`）：新增 `docs/release-notes/1.4.0.md`，覆盖 Button 根节点 / 内容 `nowrap`、DataTable `TooltipText`、浮层 `inert`、Paginator / Select 几何与下游适配写法；三家下游各至少一条可复现证据。RG R1 `Reject` → R2 `Pass`。

### M7 文档站窄屏修复（3 条）

- **M7-1 320 / 360 / 390 档横向溢出修复与复验**（`3c8fead5`）：站点 chrome ≤959px 隐藏设备预览、≤359px 隐藏主题预设切换（选择器升 0-3-0 不依赖注入顺序）；演示区 ≤640px 栅格演示容器内滚动、行式布局折行、横向步骤条列表内滚动；Button 示例改 `.demo-row :deep(.demo-truncate)` 恢复 1.4.0 多根后的 220px 截断；断点登记于 [文档与演示站 §10.1](../../design/documentation-site.md)。验收：构建产物 164 页 × 320 / 360 / 390 / 768 四档 `scrollWidth === innerWidth`。RG R1 `Reject` → R2 `Pass`（3 warning 同批修）。
- **M7-2 设备预览选中态前景色修复**（`0ab62654`）：`.device-preview__option[aria-pressed='true']` 前景 `primary-text` → `primary-foreground`；缺省预设亮 1.30:1 → 5.17:1、暗 1.00:1 → 7.73:1；回扫 `src/` + `docs/` 同类配对 0 处残留。RG R1 `Reject` → R2 `Reject` → R3 收束（`§3.5`）。
- **M7-3 示例实底前景回扫修复**（`0ab62654`）：`select/value-slot` 中英 `.selected-tag` 由自适应 `success` + 字面量白改为 `success-solid` + `on-solid`（暗 1.74:1 → 两态 5.02:1）。RG 同 M7-2 批次。

### 阶段总结

- **6 条主线 / 17 条原子条目全部交付**；M1 发布收口 3 条移出至 Backlog；本阶段不发布，`latest` 维持 `1.4.0`。
- **提交对账**：窗口 `git log --oneline --no-merges 8038ab40..ec0fcb2f` → **29**（含范围评估、登记、执行期追加、逐条交付与规划状态回填；归档提交另计 1 个）。
- **质量门**：`pnpm verify` exit 0（lint / stylelint / lint-md / typecheck / `typecheck:docs` / `pnpm test` **198 文件 / 3767 例** / `build` / `check:build` / `check:resolver` / `check:nuxt` / `docs:build` / `docs:check:i18n-routing` / `governance:check`）；`pnpm capture:styles` **399 项 0 差异**；master CI（Test / Deploy VitePress / CodeQL / Security Alerts）在 `ec0fcb2f` 全绿。
- **Review Gate**：17 条逐项 Pass；其中 **9 条条目**经历 Reject（合计 **9 轮**：M2-1 / M2-2 / M3-2 / M5-2 / M6-1 / M6-2 / M7-1 各 1 轮，M7-2 2 轮，M7-3 与 M7-2 同批）；M7-2 / M7-3 达 3 轮预算后按 `§3.5` 收束、残留项已修；归档批次见 [Phase 42 归档批次](../../design/governance/2026-11-24-phase42-archive.md) §5。
- **长期任务**：第 **47** 轮门槛复核（2026-11-24，Phase 42 收口轮）——见 [长期任务](../recurring.md)。
- **wisdom 蒸馏**：`pnpm distill:wisdom --check` → **2 条活跃**（< 阈值 20，不蒸馏）。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-index` / `check:archive-rg-counts` / `check:governance-counts` / `check:design` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 进度表 / 条目表）/ `roadmap.md`（§1 当前态、Phase 42 行与 §5）/ `todo-archive.md`（本块入窗、Phase 36 / 37 迁出、口径句与行数、索引表）/ `archive/index.md`（phase-36-37 行与迁出时点）/ `archive/todo-archive-phases-36-37.md`（迁出保真）/ `recurring.md`（第 47 轮与触发义务句）/ `backlog.md`（发布收口候选）/ `2026-11-23-phase42-registration.md`（归档前范围变更）/ `2026-11-24-phase42-archive.md`（本记录自身）/ `design/governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **发布与下游复验未执行**：M1 移出后本阶段不含发布；`1.5.0` 的周回归门槛、发布执行与三仓复验待发布授权（Backlog 待发布窗口）。
- **真机验收**：M2 为浏览器设备视口模拟，iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充仍无真机执行。
- **文档站窄屏**：M7 只覆盖 Chromium 与文档站 `basic` 示例的窄屏形态；非 Chromium 引擎与暗色 × 窄屏组合态未测。
- **下游反馈**：momei 页面级反馈仍未提供，维持等待外部反馈指针。

### 遗留与后续候选

- **`1.5.0` 发布收口**：门槛复核、发布、下游复验三条待发布授权（Backlog §1.6）。
- **Stepper 横向窄屏退化**：极窄容器下标题单字一行，用户裁定暂不修复、以组件文档指引替代（[Backlog §1.5](../backlog.md)，记录 `ec0fcb2f`）。
- **1.4.0 下游适配回收**：待 Button 单元素根 / 换行开关修复后复核 caomei-auth 的 `!important` 与 momei 的 `vertical-align`（Backlog §1.8）。
- 其余条件触发候选见 [Backlog](../backlog.md)；启动需用户明确授权。

