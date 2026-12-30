# 长期规划与 Backlog

本文档记录**仍待用户决策**的候选与长期主线；准入、评分与流转规则见[规划规范 §3](../standards/planning.md) 与 [§3.1](../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)，本文档不重述。

> **结构**：§1 候选池（仅尚未进入阶段）；§2 维护约定；§3 已评估不纳入（最终结论）。历史决策链、移出记录与逐轮取证已归档到 [Backlog 历史决策归档](../design/governance/2026-12-09-backlog-history-archive.md)；已交付 / 已归档条目不在本表保留。

## 1. 候选池（待用户决策）

### 1.1 组件增强候选

| 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
|------|------|------|:-:|:-:|:-:|
| Rating 半星以外的评分形态 | Phase 35 M3-1 记录 §2 | 当前只做整星 / 半星、无自定义图标集。**触发条件** = 出现半星以外形态（十分制 / 心形图标集）；表单集成已登记 Phase 37 M4 | 2 | 1 | 延后 |
| `DatePicker` 禁用日期（`disabledDates`） | [2026-12-20 Phase 66 M3 盘点](../design/governance/2026-12-20-phase66-m3-library-gap-inventory.md) | 纯对齐候选：PrimeVue 有 `disabledDates` / `disabledDays`，本仓未实现；下游 4 仓 9 文件 13 处 DatePicker 未见禁用日期调用。**触发条件 = 下游提出禁用日期需求** | 2 | 1 | 延后 |
| `Switch` `loading` | [2026-12-20 下游反馈规划](drafts/2026-12-20-downstream-feedback-planning.md) | **新候选 N2**：afdian 1 处 `v-switch :loading`，本地可用 disabled+spinner 绕过；低优先，待多仓确认；**2026-12-24 复核**仍仅 afdian 单仓证据；**2026-12-25 裁定**：保留 Backlog 观察（Phase 68 不实现，见预评估 §4）；**2026-12-26 M2-1 判定表**：维持留 Backlog（0 项 ≥2 家明确 API 需求，不实现 API；见 [M2-1 判定表](../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)）| 2 | 1 | 延后 |
| `Textarea` / `Input` 计数字样（`showCount`） | [2026-12-20 下游反馈规划](drafts/2026-12-20-downstream-feedback-planning.md) | **新候选 N3**：afdian 1 处 `v-textarea counter`；原生 `maxlength` 已透传，缺计数显示；低优先，a11y 播报策略待定；**2026-12-24 复核**仍仅 afdian 单仓证据；**2026-12-25 裁定**：保留 Backlog 观察（Phase 68 不实现，见预评估 §4）；**2026-12-26 M2-1 判定表**：维持留 Backlog（0 项 ≥2 家明确 API 需求，不实现 API；见 [M2-1 判定表](../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)）| 2 | 1 | 延后 |
| `ProgressSpinner` 任意数值 / CSS 长度 `size`（可选 API；文档示例已由 Phase 67 M2-2 交付） | [2026-12-20 下游反馈规划](drafts/2026-12-20-downstream-feedback-planning.md) | **新候选 N4**：afdian 6 处 64 / 128；现有 `--caomei-progress-spinner-size/-stroke` 文档化覆盖（需作用于组件根）；文档示例已随 Phase 67 M2-2 交付并归档（[Phase 67 归档批次](../design/governance/2026-12-22-phase67-archive.md)）；**2026-12-24 复核**仍仅 afdian 单仓证据（且 CSS 变量可覆盖）；可选扩展 size 类型仍待多仓确认；**2026-12-25 裁定**：保留 Backlog（3 家使用 CSS 变量、无 ≥2 家明确 API 需求，不实现）；**2026-12-26 M2-1 判定表**：维持留 Backlog（0 项 ≥2 家明确 API 需求，不实现 API；见 [M2-1 判定表](../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)）| 2 | 1 | 延后 |
| `DataTable` 受控 selection 可选 API（`selectionKey` / helper；文档 recipe 已由 Phase 67 M2-3 交付） | [2026-12-20 下游反馈汇总](drafts/2026-12-20-downstream-feedback-consolidated.md) | **新候选 N9 的 API 部分**：受控选择默认按对象身份匹配（`data-table.vue:416-430`），刷新需父级按 `rowKey` 重映射（dependfix 已局部绕过）；Phase 67 M2-3 已交付文档 recipe 并归档（[Phase 67 归档批次](../design/governance/2026-12-22-phase67-archive.md)），**2026-12-24 复核**仍无多仓 API 需求，可选 API 待多仓确认后另行评估；**2026-12-25 裁定**：保留 Backlog（dependfix / caomei-auth 本地 id 重映射、无明确 API 请求，不实现）；**2026-12-26 M2-1 判定表**：维持留 Backlog（0 项 ≥2 家明确 API 需求，不实现 API；见 [M2-1 判定表](../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)）| 3 | 2 | 延后 |
| `Dialog` `busy` prop（提交中防关闭 API；文档 recipe 已由 Phase 67 M2-4 交付） | [2026-12-20 下游反馈汇总](drafts/2026-12-20-downstream-feedback-consolidated.md) | **新候选 N10 的 API 部分**：默认 `closable/closeOnOverlay/closeOnEsc` 为 true，提交中防误关闭需本地绑定；local-super-agent 以本地 `submitting` + 按钮 disabled/loading 约束；**2026-12-21 裁定 D3**：Phase 67 仅交付文档 recipe 并归档（[Phase 67 归档批次](../design/governance/2026-12-22-phase67-archive.md)），**2026-12-24 复核**无新增请求方（local-super-agent 仍 1.7.0 本地 `submitting`），`busy` prop 待多仓确认后另行评估；**2026-12-25 裁定**：保留 Backlog（仅 local-super-agent 1 家，不实现 API）；**2026-12-26 M2-1 判定表**：维持留 Backlog（0 项 ≥2 家明确 API 需求，不实现 API；见 [M2-1 判定表](../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)）| 2 | 1 | 延后 |
| `Toast` `dedupeKey` / `update` API（去重/移动端定位文档 recipe 已由 Phase 67 M2-4 交付） | [2026-12-20 下游反馈汇总](drafts/2026-12-20-downstream-feedback-consolidated.md) | **新候选 N11 的 API 部分**：`useToast` 无 `dedupeKey/update`，local-super-agent 控制台已用 300ms 同文案去重 + ≤900px 左上定位 CSS 绕行；**2026-12-21 裁定 D3**：Phase 67 仅交付文档 recipe 并归档（[Phase 67 归档批次](../design/governance/2026-12-22-phase67-archive.md)），**2026-12-24 复核**无新增请求方（local-super-agent 仍 1.7.0 本地 300ms 去重 + ≤900px CSS），`dedupeKey`/`update(id, patch)` API 待多仓确认；**2026-12-25 裁定**：保留 Backlog（仅 local-super-agent 1 家，不实现 API）；**2026-12-26 M2-1 判定表**：维持留 Backlog（0 项 ≥2 家明确 API 需求，不实现 API；见 [M2-1 判定表](../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)）| 2 | 1 | 延后 |
> **2026-12-30 Phase 69 M1-4 复核**：N9 / N4 / N10 / N11 / N2 / N3 仍 0 项达到 ≥2 家明确 API 请求，六项全部维持「延后」/ 留 Backlog、不实现 API；详见 [M1-4 记录](../design/governance/2026-12-30-phase69-m1-4-optional-api.md)。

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
| 真机验收（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 触摸拖拽） | Phase 42 M2 仅模拟 | **等待外部条件**：需设备或真机反馈；本仓不设自研自动化 | 3 | 2 | 延后 |
| `Select` / `DatePicker` 面板软键盘重定位 | [2026-12-20 Phase 66 M4 记录](../design/governance/2026-12-20-phase66-m4-mobile.md) | 面板不订阅 `visualViewport`，模拟键盘收缩后仍按布局视口定位；输入框由浏览器滚动。**触发条件 = 真机反馈或页面级证据**；2026-12-21 用户裁定 D2：维持条件触发，不纳入 Phase 67；Phase 67 已归档（[归档批次](../design/governance/2026-12-22-phase67-archive.md)）仍保留本条件项；**2026-12-26 M2-1 复核**：无新页面级 / 真机证据（`caomei-todo` viewport 插件为下游自有实现），维持条件项不纳入 Phase 68 | 2 | 2 | 延后 |
| `Drawer` 关闭按钮视觉盒（21.3px） | [2026-12-24 下游反馈第二轮](drafts/2026-12-24-downstream-feedback-round2.md) | 2026-12-24 `caomei-todo` 侧栏布局审计观察：关闭按钮视觉盒 21.3×21.3px（已有 `caomei-hit-target` 不可见扩展，实际命中区口径 ≥24px；非回归、下游 `deferred`）。**触发条件 = 严格视觉盒审计或第二家下游反馈**；默认维持升级时复核（不单独修复）；**2026-12-25 裁定**：触发条件未命中，维持条件项，不纳入 Phase 68 | 2 | 1 | 延后 |

### 1.6 基建与治理候选

| 候选 | 说明 | 重要 | 紧急 | 建议 |
|------|------|:-:|:-:|:-:|
| 文档站多版本托管 | 历史版本站点 / 切换器。**触发条件 = 同时维护 ≥2 个对外版本，或下游 pin 旧版文档**；2026-09-22 裁定暂不启动（[形态再评估](../design/governance/2026-09-22-docs-versioning-reevaluation.md)） | 2 | 1 | 延后 |
| Tailwind preset（可选） | 为 Tailwind 用户提供 token 映射 | 2 | 1 | 延后 |
| Storybook 组件工坊 | 暂不启用 | 2 | 1 | 延后 |
| 文档站示例外链守卫漏判面扩展 | 现行守卫整文件 fail-closed，无法区分图片源与合法外链。**触发条件 = 出现合法非图片外链用例**；复算 `pnpm docs:check:demo-external-images` | 2 | 1 | 延后 |
| 第三方 wrapper 渲染样式通用冒烟 | 组件把 class 透传给 Reka 等 primitive 外层 wrapper 时，`<style scoped>` 可能静默不命中。已发生 2 起：Cascader（popper 包裹层，`1d8921ec`）、NavigationMenu（primitive 外包层，`73b9cdd5`）；TreeVirtualizer（`47f962be`）属 primitive 默认 `li` 标记泄漏，不计入本候选。当前以命名空间非 scoped 块 + 组件级 E2E 兜底；通用 computed-style 装置需评估成本与误报面。**触发条件 = 出现第三起 scoped 未命中或用户明确要求**；依据 [UI 反馈复盘](../design/governance/2026-12-14-ui-feedback-retrospective.md) | 3 | 2 | 延后 |
| 浮层自动层号回收 / 全局档位预算 | [2026-12-20 Phase 66 M2 记录](../design/governance/2026-12-20-phase66-m2-overlay-layers.md)：层号单调递增不复用，累计第 10 次打开的模态内容 1901 / Toast 2000 与 `--caomei-z-global` 持平、第 11 次起超出。**触发条件 = 下游退役 `dialog-layers` 或单会话累计打开接近 10 次模态** | 2 | 1 | 延后 |
| `semantic-release` 26 beta 插件转正跟踪 | 实际生效 `commit-analyzer` 14-beta / `release-notes-generator` 15-beta（发布插件已钉 13.2.0）。**触发条件 = 两插件 stable 或发布窗口要求去 beta**；复算主判据 `npm view @semantic-release/commit-analyzer dist-tags --json` 与 `npm view @semantic-release/release-notes-generator dist-tags --json`（辅证 `semantic-release --dry-run`）。**2026-12-09 复核**：`commit-analyzer` beta `14.0.0-beta.5` / `latest` 13.0.1，`release-notes-generator` beta `15.0.0-beta.4` / `latest` 14.1.1，仍无 stable → 维持延后（[M3-2 记录](../design/governance/2026-12-09-phase60-m3-2-governance-writeback.md) §3） | 2 | 2 | 延后 |
| CI 运行器镜像迁移检测（`ubuntu-26.04`） | 检测点 = 周级 e2e `Set up job` 的 `Image:` 出现 `ubuntu-26.04`；命中后重冻结视觉基线并留痕 | 3 | 2 | 延后 |
| `typescript` 7 升级 | 当前 6.0.3；TS 7 无程序化 API，`vue-tsc` / `typescript-eslint` 未支持。**触发条件 = 两者解除限制或裁定 bridge 方案并全量验证** | 3 | 2 | 延后 |
| dev 形态 hydration 守护 | 生产构建静默修补使告警恒 0；候选 = 固化为命令 / 常驻用例。**触发条件 = 首页结构或主题层新增客户端状态，或再次出现可疑反馈** | 3 | 2 | 延后 |
| SEC-B03 / B04 / B05 low 豁免复核 | 已留痕「豁免 + 理由 + 复核条件」（[决策留痕](../design/governance/2026-12-07-phase58-m2-1-security-decisions.md)）；**触发条件 = 下一轮安全审计按复核条件对照** | 2 | 2 | 延后 |
| 桌面紧凑密度轴 | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D2：现只有尺寸档与 `data-density="touch"`；暂无桌面高密度需求。**触发条件 = 管理端下游提出高密度表格 / 表单需求**（对齐 AntD `compactAlgorithm` 的能力，不照搬算法） | 2 | 1 | 延后 |
| 异步态 `aria-busy` 统一 | [Phase 60 M4-2](../design/governance/2026-12-09-phase60-m4-2-difference-triage.md) D3：`aria-busy` 已见于 Button / DataTable / DataView / List / SearchBar / Statistic（源码判读集合）；Chart / Image 等仍用占位层，标注面未完全统一。**触发条件 = 下游无障碍审计提出状态播报需求** | 2 | 1 | 延后 |
| 分组虚拟列表动态测量 + 粘性组合 | [Phase 63 M5-3 记录](../design/governance/2026-12-12-phase63-m5-3-grouped-e2e-perf.md)：粘性判定基于虚拟窗口 `start` / `end`，动态测量大幅偏离估算时切换点会偏移（下次滚动修正）。**触发条件 = 下游使用动态行高分组列表，或出现粘性错位反馈** | 2 | 1 | 延后 |
| Image 预览交互态视觉基线 | [Phase 63 M3-2 记录](../design/governance/2026-12-12-phase63-m3-2-image-preview-baseline.md)：当前只冻结默认打开态（亮 / 暗），缩放 / 旋转 / 拖动后的像素未冻结，行为由 E2E 承担。**触发条件 = 预览交互出现回归且行为用例未捕获** | 2 | 1 | 延后 |

### 1.7 服务层候选（composables）

> 暂无在册候选。

### 1.8 下游协同候选

| 候选 | 说明 | 重要 | 紧急 | 建议 |
|------|------|:-:|:-:|:-:|
| `momei` 页面级反馈与可选 peer `kernel` | 执行主体在 momei；页面级反馈与 peer 补齐待外部输入。**2026-12-30 Phase 69 M1-1 复核**：HEAD `4d17d654`（1.9.1，`^1.9.1`），升级提交 `2b27126d`；1.9.1 无源码适配 / 视觉基线重采，保留 `--caomei-select-max-width: 100%`、`--caomei-progress-spinner-size` 等文档化 / 业务钩子；残余为既有环境缺口（Firefox 缺失致 critical e2e 6 failed、parity Gravatar 不可达 1 failed），见 [M1-1 记录](../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md)。本仓只读 | 3 | 2 | 延后 |
| `caomei-auth` 升级跟进 | **2026-12-30 Phase 69 M1-1 复核**：已升级 `1.9.1`（HEAD `ab213855`，精确 `1.9.1`，升级提交 `fffcc457`）；移除冗余 `--caomei-multi-select-max-width`，保留 `--caomei-select-max-width: none` 与 `dialog-layers.ts` z-index 1003 / 1005 契约；全量 550 像素基线复用 1.9.0 记录待 CI Visual Regression 复核；UI-OBS-01（1.9.0 `Select required` 隐藏原生 select 的 FormItem label 聚焦落点）仍为下游 Backlog warning，非 1.9.1 回归；无新阻塞上游缺陷。见 [M1-1 记录](../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md)。本仓只读 | 3 | 2 | 延后 |
| `caomei-todo` 文档口径与组合缺口 | **2026-12-30 Phase 69 M1-1 复核**：已升级 `^1.9.1`（HEAD `f515914`，升级提交 `1bc87a1` + 文档 `cd4a2d2`）；1.9.1 视觉回归审计 Pass、`pnpm check` / `test:visual` 5 passed / 定向 Chromium E2E 15 passed；保留单个 `Select` 宽度覆盖，无应用层适配；B10 全屏 Dialog 口径已同步但未实现；残余为未重跑 Firefox / WebKit / mobile 全量 E2E 与 Docker 基础镜像未钉 Node 版本；已登记 Compat 最低面（run `51958375593` success）。见 [M1-1 记录](../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md) 与 [M1-2 记录](../design/governance/2026-12-30-phase69-m1-2-compat-review.md)。本仓只读 | 2 | 1 | 延后 |
| `afdian-linker` 1.9.0 迁移护航 | **2026-12-30 Phase 69 M1-1 复核**：已升级 `^1.9.1`（HEAD `fa8be12`，升级提交 `174655e` + `900dd33`）；保留 N2 Switch disabled+spinner、N3 手动计数、N4 7 处 CSS 变量与 `--caomei-select-max-width: 100%`；N7 / N13 按 1.9.1 已提供修复登记；视觉 4 矩阵 72 基线无修改、axe 68 扫描 0 violations；性能脚本 TTFB 受宿主负载影响待空闲复测；无新上游缺陷，已登记 Compat 最低面（run `51958375593` success）。见 [M1-1 记录](../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md) 与 [M1-2 记录](../design/governance/2026-12-30-phase69-m1-2-compat-review.md)。本仓只读 | 3 | 2 | 延后 |
| `rss-impact-next` 1.9.0 迁移前置 | **2026-12-30 Phase 69 M1-1 复核**：已升级精确 `1.9.1`（HEAD `6d2c08b`，升级提交 `34f71db` + 契约测试 `f58082f`）；12 处 `--caomei-select-max-width: none` 为业务宽度覆盖并已在源码 / 单测注明，无上游 workaround；E2E 111 passed（3 视口，含 a11y / 截图），无独立像素 `test:visual`；已登记 Compat 最低面（run `51958375593` success）。见 [M1-1 记录](../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md) 与 [M1-2 记录](../design/governance/2026-12-30-phase69-m1-2-compat-review.md)。本仓只读 | 3 | 2 | 延后 |
| `local-super-agent` 下游确认与升级 | **2026-12-30 Phase 69 M1-1 / M1-3 复核**：已升级 `^1.9.1`（HEAD `ab3c3c8`，升级提交 `a1bcb68` / `cfdf926` / `9038502`），仍**无 git remote**、正式下游身份未确认；Toast ≤900px 定位与 4 个 Dialog 提交态 recipe 已迁移，Toast 300ms 去重（N11）与本地 `submitting`（N10）保留；运行中 dev 4318 旧缓存 / `minimumReleaseAgeExclude` 清理待下游；维持观察、不纳入 Compat。见 [M1-3 记录](../design/governance/2026-12-30-phase69-m1-3-local-super-agent.md) 与 [M1-1 记录](../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md)。本仓只读 | 2 | 1 | 延后 |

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
