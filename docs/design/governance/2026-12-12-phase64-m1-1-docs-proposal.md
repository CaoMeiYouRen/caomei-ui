# Phase 64 M1-1：issue #123 提案研判与文档分层契约

- **时间**：2026-12-12
- **条目**：Phase 64 M1-1
- **性质**：提案研究 + 文档分层 / 范围 / 门禁契约；不改页面正文
- **输入**：[`caomei-ui#123`](https://github.com/CaoMeiYouRen/caomei-ui/issues/123)；上游提案 `cmyr-skills-agents@8a6a363`；[第五十轮范围评估](./2026-12-12-next-stage-scope-evaluation-50.md) §5

## 1. 结论

**go（P0 + P1，P2 条件）**。文档前门是真实问题；组件页缺口需按实测缩面，不按提案快照的 58 / 73 / 77 全库比例推断为「Top 20 大量补齐」。

| 层 | 判定 | 说明 |
| :--- | :--- | :--- |
| P0 前门 | **执行** | README / 首页 / getting-started / 顶部导航；这是「第一眼能不能用」 |
| P1 组件页合同 | **执行（缩面）** | `cell-group` API 形态、`alert` / `form` 无障碍节、总览选型表、指南侧栏拆分、安装 / 主题 hub |
| P2 门禁 | **条件执行** | P0 / P1 稳定后接入最多 2 个门禁；阈值收紧同批 |
| 两平面 | **接受** | 人类文档 = `docs/components` + `docs/guide`；治理文档 = `docs/design` / `standards` / `plan`，继续公开、导航降级 |

## 2. 实测与提案快照的差异

| 项 | 提案快照 | 当前实测（`c8cb9857`） | 研判 |
| :--- | :--- | :--- | :--- |
| README | 198 行 / 第 51 行 452 字 / 首个组件示例第 73 行 | 同左 | 真实问题，P0 |
| 文档首页 | 4 卡 + 6 链接，5 个内部入口 | 34 行，同左 | 行数已 ≤80；问题是入口结构，P0 |
| getting-started | 建议 ≤100 行 | **99 行** | 行数已达标；问题是可选 peer / 裸 Node ESM / 本地联调 / 路线图混排，P0 |
| 顶部导航 | 6 项，3 项内部 | 同左 | P0 |
| 指南侧栏 | 11 项混排 | 同左 | P1 |
| 组件页 API | 104 / 105 有 `<ComponentApi>`，缺 `cell-group` | `cell-group` 有手写 `## API` 表 | **不是内容缺口**，是标签 / 门禁口径缺口 |
| 组件页无障碍 | 73 / 105 | Top 20 仅 `alert` / `form` 无独立 `## 无障碍`；两者正文已有 a11y 内容 | **缩面为 2 页补一节或登记例外** |
| 组件页迁移 | 58 / 105 | Top 20 均有；`action-sheet` / `virtual-list` 非 PrimeVue 组件 | 不强行补迁移节，登记例外 |
| 组件页移动端 | 77 / 105 | Top 20 均有 | 无需批量补 |

> 结论：P1 从「Top 20 大量补齐」缩为「`cell-group` API 形态 + `alert` / `form` 无障碍节 + 总览 / 侧栏 / hub」，预计 8 ~ 12 个文件，而不是 60 页写作。

## 3. P0 页面契约

### 3.1 README（目标 ≤140 行）

目标结构（顺序固定）：

1. 标题 + badges + 一句话描述（≤12 行）。
2. **安装**：`pnpm add caomei-ui` + `import 'caomei-ui/theme.css'` + 最小 Button 示例（≤25 行）。
3. 特性（6 条以内，各一行）。
4. 依赖与可选 peer：一行说明 + 链接到组件页 / 版本策略（不再展开版本历史）。
5. 使用入口：resolver / Nuxt / 主题定制，各一个小代码块 + 文档链接。
6. 开发 / 贡献 / 支持 / License（链接为主）。

硬约束：

- `pnpm add caomei-ui` 与 Button 示例出现在版本历史之前；删除 452 字版本长段（历史迁到 `docs/guide/version-policy.md` 或 CHANGELOG）。
- 不出现「发布策略 / 阶段进展 / Backlog」等治理入口；这些只在文档站「项目」区。
- 中英文 README 同步（若英文版同步行数约束）。

### 3.2 文档首页（目标 ≤80 行）

- hero 三个 action：快速上手 / 组件 / 主题定制。
- 新增「安装」代码块 + 一个轻量组件预览（优先静态代码块或单行 live Button，避免首页重 hydration；M1-2 决定）。
- 快速链接只保留用户入口：快速上手、组件总览、主题定制、GitHub；移除开发 / 发布 / 架构 / 规范 / 路线图卡片。
- 内部文档入口只在顶部「项目」菜单出现。

### 3.3 getting-started（目标 ≤100 行）

保留：安装、引入样式、最小 Button、Nuxt 接入、非 Nuxt resolver、主题定制、下一步。

移出（链接到对应页）：

- 可选 peer 依赖（→ 组件页 / 版本策略）。
- 裸 Node ESM 限制（→ 架构 / 版本策略）。
- 本地联调（→ `local-linking`）。
- 路线图 / 阶段进展（→ 「项目」）。
- 版本说明压成一行 callout（`v{version}` + 版本策略链接）。

首个代码块保持在 25 行内；中英文同步。

### 3.4 顶部导航（5 项 + 版本）

| 项 | 目标 |
| :--- | :--- |
| 指南 | `/guide/getting-started` |
| 组件 | `/components/` |
| 开发 | dropdown：开发指南 / 发布指南 / AI 协同 |
| 项目 | dropdown：设计 / 规范 / 规划 / 版本策略 / 贡献 |
| GitHub | 外链 |
| `v{version}` | 版本策略（现有版本 chip） |

「设计 / 规范 / 规划」不再是一级导航；英文导航同构。

## 4. P1 组件页合同

### 4.1 `cell-group` API 形态

- 现状：手写 `## API` 表，内容完整；`<ComponentApi>` 缺失只是标签口径。
- 决策：**优先补 `<ComponentApi>` 并删除手写表**（与其余 104 页一致）；若自动生成缺 slot 说明，保留手写 slot 表作为补充。门禁按「API 存在」判定，不强制标签。

### 4.2 `alert` / `form` 无障碍节

- `alert`：现有「静态档：role 与 live region 取舍」已覆盖核心；补一个 `## 无障碍` 短节，链接到该节，避免重复。
- `form`：现有「必填与标签 / 校验与错误」已覆盖；补一个 `## 无障碍` 短节，汇总标签关联、错误播报、焦点顺序。
- 两节都只写「是什么 / 怎么验证」，不重复实现细节。

### 4.3 组件总览与侧栏

- 组件总览顶部加「常用组件 8 ~ 10 个」+「我要做表单 / 反馈 / 导航 / 数据展示」选型表；不新增侧栏分组。
- 指南侧栏拆为三组：
  - **开始**：快速上手 / 安装与依赖 / 主题定制 / 版本与兼容 / 升级到 1.0。
  - **使用**：移动端与响应式 / 移动就绪矩阵 / 从 PrimeVue 迁移 / 下游样式覆盖 / 本地联调。
  - **开发**：开发指南 / 发布指南 / AI 协同。
- 新增「安装与依赖」「主题定制」两个指南页（中文 + 英文），链接到 `design/theming` / `design/architecture`，不移动设计正文。

### 4.4 非 PrimeVue 组件

- `action-sheet` / `virtual-list` 等非 PrimeVue 组件：页首或迁移表位置写「无 PrimeVue 对应组件，无需迁移」；不造迁移节。
- `check:component-pages` 对迁移节的检查按组件登记例外，不要求全量 105。

## 5. P2 门禁契约（条件）

| 门禁 | 判定 | 说明 |
| :--- | :--- | :--- |
| `check:front-door` | README ≤140 行；安装命令与 Button 示例在版本历史之前；首页 ≤80 行且无内部文档卡；getting-started ≤100 行且首个代码块 ≤25 行；导航无一级「设计 / 规范 / 规划」 | 结构检查优先于纯行数 |
| `check:component-pages` | 每个组件页有 `## 基础用法` + 至少一个 `<demo>` + API（`<ComponentApi>` 或 `## API`）；Top 20 的无障碍 / 迁移 / 移动端按登记例外 | 例外清单显式维护，防永久豁免 |
| `check:line-count` | README 140/180、getting-started 100/140、首页 80/120 | 与 `check:front-door` 同批 |

- 最多 2 个新门禁；先 review-only 一轮，稳定后接入 `docs:check`。
- 负向对照：改坏一行 / 删一个 API 节 / 加一个内部导航项，门禁必须失败。

## 6. 批次与文件面

| 批次 | 文件面 | 验收 |
| :--- | :--- | :--- |
| M1-2 P0 | `README.md`、`docs/index.md`、`docs/guide/getting-started.md`、`docs/.vitepress/config.ts`、en 对应页 | 行数 / 结构 / 导航达标；`docs:check` / `docs:build` |
| M1-3 P1 | `docs/components/cell-group.md`、`alert.md`、`form.md`、`docs/components/index.md`、`docs/guide/**`（新增 2 页 + 侧栏）、en 对应页 | API / 无障碍节 / 选型表 / 侧栏 / hub；docs 守卫 |
| M1-4 P2 | `scripts/docs/**`、`package.json`、`docs/standards/documentation.md` | 2 个门禁 + 阈值 + 负向对照 |

## 7. 风险与回滚

| 风险 | 处置 |
| :--- | :--- |
| README 行数压到 140 后丢失必要信息 | 历史 / peer / 开发细节迁到指南并保留链接；P0 验收只看结构，不删可发现入口 |
| 首页 live 组件增加 hydration / 构建负担 | 优先静态代码块；如需 live，仅一个 Button 并测 `docs:build` |
| 导航 / 侧栏改动导致链接与 i18n parity 失败 | 每批 `docs:check` + `docs:build`；中英文同批 |
| `check:component-pages` 误报 | 例外清单 + 负向对照；先 review-only |
| 发布与文档同阶段 | 本阶段不默认发布；若窗口发版，发布提交只含版本 / CHANGELOG |

**回滚**：P0 / P1 回滚对应文档提交；导航 / 侧栏恢复配置；新页面未发布直接删除，已发布保留 stub 或移除并删页；门禁回滚脚本、测试、`package.json` 与 `docs:check` 链条目；不改组件源码 / examples / 视觉基线。

## 8. 对提案十个问题的最终答复

| # | 答复 |
| :-: | :--- |
| 1 | 接受两平面；治理文档继续公开 |
| 2 | 不搬私有目录，导航降级到「项目」 |
| 3 | P0 只改 4 个前门目标，指南侧栏拆放到 P1 |
| 4 | 接受 140 / 100 / 80；getting-started 当前 99 行，按结构清理 |
| 5 | 新建指南 hub 链接到 `design/theming` / `design/responsive`，不移动正文 |
| 6 | Top 20 缩面：`cell-group` API 形态、`alert` / `form` 无障碍节；非 PrimeVue 组件迁移节登记例外 |
| 7 | P0 / P1 稳定后接入，最多 2 个门禁 |
| 8 | Phase 63 已归档，可处理；`action-sheet` / `virtual-list` 不造迁移节 |
| 9 | P0 / P1 用户页同步英文；新增治理页不受 parity 约束 |
| 10 | 本记录 + 登记批次落 `docs/design/governance/`，`todo` / `backlog` 只留指针 |

## 9. 边界

- 不重写 105 页；不做全量完整性矩阵阻塞项；不引入 Storybook / 多版本。
- 不改组件源码、示例行为与视觉基线；新增示例仅用于文档演示。
- 不处理 RTL / 真机 / 浮层层级（后者为 M2 专项）。
