# UI 设计审计（2026-12-05）

> 时间：2026-12-05
> 性质：**只审计不改代码**。参考全局 `ui-validator` 的三层方法（规范 / 静态 / 视觉），结合本项目 `docs/design/**` 与历次治理记录执行。本文件为**治理摘要**；完整 findings 台账与原始证据按 `.github/skills/ui-validator/references/findings-report.md` 落在 `test-results/`。
> 参考来源：`CaoMeiYouRen/cmyr-skills-agents@master` 的 `skills/ui-validator`（内部同源仓库，MIT）；仅借鉴三层方法、十域入口与报告结构，阈值与项目口径以 `docs/design/**` 为准，未整段复制。
> 被测 revision：`390ad867`（审计时）；审计后 HEAD 前进至 `b1074363`（`docs(plan)` 登记 Backlog，`src/**` 未变）。
> 入口：`pnpm docs:gen` + `pnpm exec vitepress dev docs --port 5173`。
> 证据：`test-results/ui-audit-2026-12-05/`（`report.json` / `console.json` / `interaction.json` / `home.json` / `contrast.json` / `geometries.json` / `shots/` / `*.mjs`，均被 `.gitignore` 忽略；本记录为可追溯摘要）。

## 结论

- 结论：**Reject**（blocker 2 / warning 3 / suggest 1 / 观察项 1）
- ui-audit-depth：`deep`（跨页面 / 设计系统；与 Review Gate 的 `audit-depth` 正交）
- 审查范围：文档站首页、组件画廊（40 个代表组件）、Button / DataTable / Stepper / Dialog / Form / Select / Password / Tabs，中英双语
- 覆盖矩阵：11 个有效路由 × light / dark × 390 / 768 / 1440 × zh-CN；en-US 仅覆盖 showcase / button；首页另由 `home.mjs` 补测 1440 / 390 × light / dark；交互补充打开 / 关闭 / 窄屏
- 未覆盖边界：首页 768；其余路由 en-US 未测；320 / 360 / 1024 / 1920 视口；逐组件 hover / focus-visible / active / disabled / loading / error / empty 全状态；reduced-motion 与默认动效对照（批量为固定 `reduce`）；RTL；minimal 以外的主题预设；200% 缩放；**视觉美观度未经视觉确认**（当前环境无视觉通道，仅几何与对比度断言）
- 证据留存：本记录 / `test-results/ui-audit-2026-12-05/`

## Findings

### blocker

| ID | 域 | 位置 | 期望 | 实际 | 证据 | 修复方向 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| UI-B01 | R / C | `src/components/data-table/data-table.vue:1407`（分组展开）、`:1462`（行展开） | 按项目命中区口径 ≥ 24×24，或由等价目标承接 | `.caomei-data-table__row-group-toggle` / `__row-expander` 实测 **14×14**，未接 `.caomei-hit-target`，14px 图标即全部命中区（WCAG 2.5.8 spacing 例外未主张） | `report.json` data-table × 3 视口 × 2 主题；`geometries.json`（最近相邻目标 41 / 142px） | 两个按钮补 `.caomei-hit-target`（视觉尺寸不变，`::after` 扩到 24×24）+ `hit-target` E2E（含 selection + expansion 组合） | 必修（下一阶段规划） |
| UI-B02 | R / C | `src/components/password/password.vue:166` | 同 UI-B01 | `.caomei-password__toggle` 实测 **13.33×13.33**，未接 `.caomei-hit-target`（WCAG 2.5.8 spacing 例外未主张）；clearable 时 clear 与 toggle 中心距 **17.33px**（`geometries.json`），双 24px 命中区会重叠 | `report.json` password × 3 视口 × 2 主题；`geometries.json` | 显隐按钮补 `.caomei-hit-target` + **方案 A**（suffix 间距 4→12px，中心距目标 25.33px = 17.33 + 8）+ `hit-target` E2E | 必修（下一阶段规划，方案 A） |

### warning

| ID | 域 | 位置 | 期望 | 实际 | 证据 | 修复方向 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| UI-W01 | T / C | `src/components/button/button.vue:259`（根 `line-height: 1`）、`:444-450`（内容层 `overflow: hidden`，未声明行高） | 单行文本行盒容纳字形上下缘；长文案截断时仍不裁字 | **所有单行按钮**的 `.caomei-button__content` 计算 `line-height` = 字号（12 / 14 / 16px），实测 `scrollHeight` 恒为字号 +1（13/12、15/14、17/16），即 **1px 纵向溢出被 `overflow: hidden` 裁掉**；中文 / `g` `p` `y` 下缘风险。`wrap` 变体（`line-height: 1.25`）`sh == ch`，无此问题 | `report.json` button / en-button；button 页 30 个内容层逐项实测；`geometries.json`（按钮中心 356 / content 中心 356 / 基线 361） | 内容层默认 `line-height: 1.25`（新增 `--caomei-button-content-line-height` 覆盖钩子）+ 12 / 14 / 16px 定向断言；可能需重冻结少量 Button 视觉基线 | 必修（下一阶段规划） |
| UI-W02 | A / C | `docs/examples/password/states.vue:10-29` | 表单字段有可见 label 或 `aria-label`，不以 placeholder 作为唯一命名来源 | 4 个 `CaomeiPassword` 示例只有 `placeholder`（可清除 / 禁用 / 校验失败 / 注册场景），实测 `labels=[]`、`aria-label=null`，可访问名退化为 placeholder | 定向探针（password 页 6 个 input：仅 2 个有 `aria-label`） | 为 4 个示例补 `label`（或 `aria-label`）；可考虑在文档示例层加占位符代替 label 的守卫 | 必修（下一阶段规划） |
| UI-W03 | R / T | `docs/examples/stepper/basic.vue`（横向步骤条） | 窄屏标题可读或显式声明不推荐 | 390 视口下标题塌成单字竖排：实测宽 **13.88 / 16.14 / 25px**、行数 **2–3 行**（如「已提交 / 审核中 / 待补充」3 行、高 58.78px） | `interaction.json` `stepper390`；`shots/stepper-390-detail.png` | **2026-12-05 用户指令将 warning 纳入必修**：优先布局修复（允许换行 / 垂直回退 / 最小宽度），若评估为破坏性则改为强制文档口径并记录最终裁定；原 2026-11-24「暂不修复」决定由本次指令覆盖 | 必修（下一阶段规划） |

### suggest

| ID | 域 | 位置 | 期望 | 实际 | 证据 | 修复方向 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| UI-S01 | R | `src/components/combobox/combobox.vue:374`（`ComboboxTrigger`） | 图标触发按钮 ≥ 24×24 或由等价目标承接 | `.caomei-combobox__icon` 实测 **13.33×13.33**；但输入框与锚点点击均可打开面板（实测 `inputOpensPanel=true` / `triggerOpensPanel=true`），存在等价目标 | `report.json` showcase；`interaction.json` `combobox` | 为一致性补 `.caomei-hit-target`；不构成 blocker | 转 Backlog |

## 观察项（OBSERVE，不计入 findings）

| ID | 观察 | 归因 | 处置 |
| :--- | :--- | :--- | :--- |
| UI-O01 | 文档站首页（VitePress home layout）无 `<main>`，内容在 `#VPContent` 的 `div` 中；文档页正常 | 上游 VitePress 布局行为 | 转 Backlog（观察项，非必修）；如需可在主题层补 landmark |

## 验证通过项

| 项 | 结论 | 关键实测值 |
| :--- | :--- | :--- |
| 页面级横向溢出 | 通过（11 个有效路由 × 2 主题 × 3 视口 + 首页专项 2 视口） | `report.json` 的 `pageOverflow` 全 false；首页 `home.json` 的 1440 / 390 × 亮 / 暗 `scrollWidth === clientWidth`；首页 768 未补测 |
| 文本 / 控件边框对比度 | 通过（已核验 token 组） | `contrast.json`：亮色正文 17.4:1、muted 5.08:1、primary-text 6.7:1、control-border 3.41:1；暗色正文 18.04:1、muted 7.67:1、primary-text 7.73:1、control-border 3.49:1；均达 AA / 非文本 3:1。装饰性 `--caomei-color-border` 1.24 / 1.38，不列为有语义边界 |
| Dialog 交互与宿主稳定性 | 通过 | 打开后焦点进入弹窗、`body` 滚动锁 `hidden`、遮罩 `0/0/1440/900` 完整覆盖；Esc 关闭后焦点回到触发按钮 |
| DataTable 390 | 通过 | 页面 `scrollWidth 390 / clientWidth 390`，无页面级横向溢出 |
| i18n 长文案 | 通过 | en-US showcase / button 无溢出；Button 长文案按 ellipsis 截断（截断行为本身符合设计，见 UI-W01 的行高问题） |
| console / HTTP | 通过（已记录单元格） | 66 个有效矩阵单元格无 console error / pageerror / HTTP ≥ 400；首页 6 格为 `report.json` 探针选择器（无 `<main>`）超时，`home.mjs` 补测 4 格无 console / HTTP 错误 |
| 图片替代文本 | 通过 | `home.json` 全页 `img` 缺失 `alt` 数量 0（4 格） |

## 覆盖矩阵

| 页面 / 组件 | 主题 | 视口 | 语言 | 状态 | 结果 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 首页（专项） | light / dark | 1440 / 390（768 未补） | zh-CN | 默认 | 无 `<main>` 观察项；无溢出；`img` alt 齐全 |
| 组件画廊（40 组件） | light / dark | 390 / 768 / 1440 | zh-CN / en-US | 默认 | UI-B01 / S01 |
| Button | light / dark | 390 / 768 / 1440 | zh-CN / en-US | 默认 + 长文案 | UI-W01 |
| DataTable | light / dark | 390 / 768 / 1440 | zh-CN | 默认 | UI-B01；无页面溢出 |
| Stepper | light / dark | 390 / 768 / 1440 | zh-CN | 默认 | UI-W03 |
| Dialog | light / dark | 390 / 768 / 1440 | zh-CN | 打开 / 关闭 | 通过 |
| Form / Select / Tabs | light / dark | 390 / 768 / 1440 | zh-CN | 默认 | 通过 |
| Password | light / dark | 390 / 768 / 1440 | zh-CN | 默认 | UI-B02 / W02 |

## 未覆盖边界

- 首页 768；320 / 360 / 1024 / 1920 视口未纳入本轮批跑；1024 为 `lg` 边界，后续改动应补。
- 状态：逐组件 hover / focus-visible / active / disabled / loading / error / empty 未全量覆盖，仅默认态与既有交互示例。
- 动效：批量矩阵固定 `reducedMotion: 'reduce'`，未与默认动效逐项对照；动画类改动须按 Step 4.3 另测。
- RTL、minimal 以外主题预设、200% 缩放未覆盖。
- **视觉通道不可用**：本轮只做几何、计算样式、对比度与 a11y 断言；布局美观度未经视觉确认，截图仅供人工复核。

## 闭环建议

1. UI-B01 / UI-B02 / UI-W01 / UI-W02 / UI-W03 按用户 2026-12-05 指令进入下一阶段规划（必修项）；UI-B02 采用方案 A。
2. UI-S01 与观察项 UI-O01 按用户指令转 [Backlog](../../plan/backlog.md)；不作为必修。
3. 低风险批次可先做 UI-B01 + UI-W01 + UI-W02；UI-B02（方案 A 间距）与 UI-W03（窄屏布局）单独评估视觉基线。
4. 下游影响说明见本轮对话与下一阶段登记记录：Button 文字位置不变、Password 方案 A 会减少约 8px 输入可用宽、DataTable 命中区不影响布局。

## 状态同步

- 机读状态：`docs/design/governance/audit-state.json`（五项 findings 已由 Phase 55 修复，状态为 `fixed`；`UI-B01` / `UI-B02` 在 `verified` 前仍阻断 release）。
- 计划载体：[Backlog](../../plan/backlog.md) §1.6 为“复验”条目；[待办事项](../../plan/todo.md) 未完成项汇总为状态指针。
- 发版门禁：`pnpm check:audit-gate` 在新的 `standard` / `deep` UI 审计把 findings 标为 `verified` 且 `lastReleaseUiAudit.result = pass` 前阻断 release。
