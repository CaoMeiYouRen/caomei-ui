# Phase 61 登记批次（2026-12-10）

- 授权：用户 2026-12-10 就[第四十七轮范围评估](./2026-12-10-next-stage-scope-evaluation-47.md) 裁定「**按 A 登记**」——A = 双线取证先行（下游反馈 + 跨库视觉对照 → 按清单分批修）；未另指定截止与基线口径，按该轮默认落定：**12-12 前收口（V5 顺延）**、**允许重冻结视觉基线并留痕**。
- 范围追加（2026-12-10，用户）：图片预览在既有缩放上补**旋转**，并确保手机端正常打开 / 缩放 / 旋转 → 登记为 **M2-4**；构成由 7 条调整为 **8 条**（2 + 4 + 2 = 8）。
- 阶段名：**视觉层打磨（下游反馈与跨库对照）**；阶段编号 **Phase 61**（上一阶段 Phase 60 已归档，编号 + 1，经用户授权启动）。
- 前置：Phase 60 已归档（交付 7 / 12，M1 发布收口搁置）；`latest` = `1.6.0`；`1.7.0` 窗口 2026-12-12 由用户独立触发，**不在本阶段**；master `f616ba61`（CI 全绿），本地另有第四十五 ~ 四十七轮评估提交未推送。

## 1. 范围

双线取证（M1）→ 按清单做视觉修复（M2：焦点环 token、Button / Select / Input 表面一致性、Image 预览旋转与移动端适配）→ 回归基线扩面与阶段收口（M3）。**3 条主线 / 8 条原子条目**（2 + 4 + 2 = 8），全部为可在 2026-12-12 前收口的小体量条目。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 下游视觉反馈归类 | 4 / 3 | 对 `momei`（`b9179e81`）/ `caomei-auth`（`2f08a9cc`）/ `dependfix`（`5fe1da23`）的 `:deep` / `!important` / 变量覆盖逐条归类为「品牌化 / 缺陷修补 / 能力缺口」，每条带文件路径与行号；产出可复算清单与「本仓应改 / 下游可自行覆盖」判定；**只读，不写下游工作区** | `docs/design/governance/**`（记录） | 无 |
| M1-2 跨库视觉对照第二轮 | 4 / 2 | 在 Phase 60 M4-1（10 维矩阵）基础上补视觉规则取证：按钮层级（默认 / 悬浮 / 按下 / 禁用）、输入边界与焦点、表格表头 / 行分隔 / 斑马纹、浮层阴影与圆角、空态与加载态视觉；钉版本与文档来源，未取证格显式标注 | `docs/design/governance/**` | 无 |
| M2-1 焦点环语义 token 契约 | 4 / 2 | 新增 `--caomei-focus-ring-width / style / color / offset` 语义 token 并在 `theme.css` 声明默认值；文档（设计规范 + 组件页通用节）写明覆盖方式；声明层由契约测试守护 | `src/styles/theme.css`、`src/components/_shared/**`（如需）、`docs/design/design-spec.md`、`docs/standards/development.md`、`test/contracts/**` | M1-1、M1-2 |
| M2-2 焦点环逐组件迁移 | 4 / 2 | 交互组件统一消费焦点环 token（保留各组件既有 `outline-offset` 语义）；按 §4 的 7 批交付、每批独立提交且 ≤10 文件；全部批次完成后统一重冻结 `capture:styles` / `test:visual` 并留痕（差异只来自本条目）；`check:design` 零违规 | 67 个 `outline` 命中文件（`rg -l "outline: 2px solid var\(--caomei-color-primary\)" src/components \| sort`）、`test/capture/baseline.json`、`test/visual/**` | M2-1 |
| M2-3 Button / Select / Input 表面一致性 | 4 / 3 | hover / active / disabled 表面、圆角、高度、内边距、图标间距按同一套 token 收敛；对下游高频覆盖点给出「可覆盖钩子」清单；重冻结视觉基线与对比度装置复跑 | `src/components/{button,select,input}/**`、相关 token、`docs/**`（如需） | M1-1、M1-2 |
| M2-4 Image 预览旋转与移动端适配 | 4 / 3 | 预览工具条新增左旋 / 右旋（90° 步进）与键盘 `R` / `Shift+R`；双指捏合缩放、单指拖动平移；旋转与缩放叠加、关闭时复位；点击放大图不关闭预览；360 宽触摸态下五键单行且 ≥44px 命中区；17 语与中英文档同步 | `src/components/image/**`、`src/icons/internal-icons.ts`、`src/locale/**`、`docs/components/image.md`、`docs/i18n/en-US/components/image.md`、`docs/components/locale.md`、`docs/i18n/en-US/components/locale.md`、`docs/design/design-spec.md`、`test/e2e/docs-image-preview-zoom.e2e.ts`、`scripts/governance/check-locale-keys.test.mjs` | M1-1、M1-2 |
| M3-1 视觉回归基线扩面 | 3 / 2 | 本次受影响组件（Button / Select / Input / 焦点环 / Image 预览旋转）纳入 `capture:styles` 与 `test:visual` 受检面；基线重冻结记录写明判别力（含一条负向对照） | `test/capture/**`、`test/visual/**` | M2-2、M2-3、M2-4 |
| M3-2 阶段收口与归档 | 3 / 2 | todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；长期任务门槛复核；全部治理门禁通过；不启动下一阶段、不发布 | `docs/plan/**`、`.session` | M1 ~ M3-1 |

**构成对账**：3 条主线 / **8 条原子条目**（2 + 4 + 2 = 8；原登记 7 条为 2026-12-10 时点值）。

## 2.1 主线范围与最小验收

- **M1 取证**：只做下游静态归类与跨库视觉规则取证，不改组件、不改下游；最小验收 = 每条覆盖原因有判定、无「静默豁免」，且未修改下游。
- **M2 视觉修复**：只做焦点环 token、Button / Select / Input 表面与 Image 预览旋转 / 移动端适配，不做 DataTable 外观 / Form 节奏 / 浮层视觉（V5 ~ V7 留 Backlog）；最小验收 = token 契约落地 + 迁移后基线重冻结留痕 + 下游高频覆盖点在清单中有明确处置。
- **M3 回归与收口**：只扩视觉基线与同步载体，不做新功能、不启动下一阶段；最小验收 = 重冻结记录与负向对照、治理门禁全绿。

## 3. 非目标

- 不发布 `1.7.0`（窗口 2026-12-12 由用户独立触发）；不修改下游仓库（只读）；不做破坏性 API / props / slots / events 变更；不新增运行时依赖；不改品牌色值（只收敛使用方式）；不做 DataTable 外观、Form 节奏、浮层视觉（V5 ~ V7，留 Backlog）；不做真机 / RTL / 移动端条件候选；不预分配下一阶段编号。

## 4. 容量与批次

- 8 条原子条目，单条 ≤10 文件 / ≤800 行。**M2-4 超阈值的实测与豁免**：`git show --numstat --format="" 6c6c6255` = **29 文件**（−98 / +434），其中 `src/locale/` 18 个（17 个语言文案 + `types.ts`）、非 locale 11 个；按 §5「`src/locale/*` 文案不计入文件数」扣除 17 个语言文案后为 **12 个交付文件**（含 `src/locale/types.ts` 与 11 个非 locale 文件），仍 >10，故不拆分——locale 基数测试（`check-locale-keys.test.mjs`）、两处 locale 台账与 `design-spec` 必须与文案同批，否则 `check-locale-keys` / 台账守卫在中间态必红。**M2-2 为预授权的执行期分批条目**：命中 67 个文件，按路径字典序每 10 个一批（末批 7），共 **7 批**：
  - 第 1 批 `accordion` ~ `checkbox`（10）、第 2 批 `collapsible` ~ `drawer`（10）、第 3 批 `dropdown-menu` ~ `menu`（10）、第 4 批 `menubar` ~ `picker`（10）、第 5 批 `pinch-zoom` ~ `tabbar`（10）、第 6 批 `tabs` ~ `toggle-button`（10）、第 7 批 `toolbar` ~ `tree`（7）。
  - 切片命令：`rg -l "outline: 2px solid var\(--caomei-color-primary\)" src/components | sort | sed -n '<起>,<止>p'`；每批一个提交，批次独立过 Review Gate。阶段构成不变（M2-2 仍为 1 条原子条目，批次属条目内拆分）。
- 建议顺序：M1-1 → M1-2 → M2-1 → M2-2（7 批）→ M2-3 → M2-4 → M3-1 → M3-2。M2-4 为用户 2026-12-10 点名插队，已先行交付 `6c6c6255`（实现先于登记回填，顺序偏差在此留痕）。
- 截止：2026-12-12 前收口；若时间不足，M2-3 可顺延到下一阶段（用户默认口径），但 M2-1 / M2-2 须同批完成以免留下「契约已声明、组件未消费」的中间态。

## 5. 载体同步

- `docs/plan/todo.md`（当前阶段 / 进度表 / 条目表）、`docs/plan/roadmap.md`（§1 当前态句 + 阶段表 Phase 61 行）、`docs/plan/backlog.md`（移出已登记的「焦点环语义 token 统一」行；新增 V5 ~ V7 视觉候选行）、`docs/design/governance/index.md`、`.session`（`current-task.yaml` 的 `active_plan` 与 `runtime-state.json`）同批更新。

## 6. 风险

| 风险 | 处置 |
| :--- | :--- |
| 焦点环迁移触及全部交互组件，视觉基线大面积变化 | 先声明 token（M2-1）再迁移（M2-2）；基线重冻结记录必须写明「差异只来自本次改动」并附负向对照 |
| 下游覆盖条目多为临时绕过而非设计诉求 | M1-1 逐条判定；不确定项标「待下游确认」，不据此改本仓 |
| 12-12 前收口时间紧 | M2-3 允许顺延；M2-1 / M2-2 不拆开交付 |
| 跨库视觉取证结论与现有采样面冲突 | M1-2 只出清单不实现；进入实现前先在 M2 条目内按最小改动落地 |
| M2-4 触摸手势与命中区（双指捏合 / 360 宽五键单行 / 44px） | 以触摸上下文 E2E 覆盖打开 / 旋转 / 缩放与 44px；真机双指手势留后续取证 |
