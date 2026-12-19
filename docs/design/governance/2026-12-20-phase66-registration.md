# Phase 66 登记批次（下游反馈收口、组件查漏与移动端巩固）

- **授权**：用户 2026-12-19 就[第五十三轮范围评估](./2026-12-19-next-stage-scope-evaluation-53.md)裁定下一阶段方向组合 **C1 + C2 + C3 + C4（C5 不纳入）**；2026-12-20 登记。未选候选（C5 RTL 等）保留在 [Backlog](../../plan/backlog.md) 与评估记录，不扩范围。
- **阶段**：**下游反馈收口、组件查漏与移动端巩固**；编号 **Phase 66**（上一阶段 Phase 65 已归档，已有最大编号 + 1）。
- **前置**：Phase 65 已归档（7 / 7）；`latest` = `1.8.0`（2026-12-19 发布，见[发布执行记录](./2026-12-19-release-1.8.0.md)）；`HEAD` = `3bf2a1f8`（第五十三轮评估与 1.8.0 发布记录已提交，本地领先 `origin/master` 1 个提交，未 push）；开放 issue / PR = 0 / 0；审计 2026-12-18 周审计 Pass，`nextAudit` 2026-12-25。
- **发布**：**本阶段不发布**。按[发布指南 §1](../../guide/release.md)：任何 release 触发须用户明确授权；本阶段改动随下一次授权窗口发布。
- **口径**：C1 → M1 + M2；C2 → M3；C3 → M4；C4 → M5。C4 的下游资产回流（`caomei-todo` 嵌套浮层 E2E）由 M2-1 / M2-3 承接并核对。`Rating 半星指针目标合规` 归 M3-3（C2 入选增强），不再重复记入 M4。

## 1. 范围

1.8.0 下游升级反馈收口（样式钩子覆盖契约 + 全局浮层层级）+ 对照成熟组件库查漏补缺 + 移动端体验巩固 + 下游联动机制与 1.8.0 护航收口。**5 条主线 / 15 条原子条目**（3 + 3 + 4 + 3 + 2 = 15）。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 样式钩子覆盖反馈只读取证与复现 | 4 / 3 | 对 `caomei-auth`（F1 `FormItem` 纵向节奏钩子 / message gap）与 `momei`（F2 `MultiSelect` 宽度覆盖）做只读取证与三方对照（变量声明层 / 消费层 / 下游写法），定位根因并记录复现证据；不改下游 | `docs/design/governance/**` | 无 |
| M1-2 派生钩子覆盖契约修正与测试 | 4 / 3 | 修复根因：移除 `--caomei-multi-select-max-width` 的根 / 触摸密度派生声明，使祖先 `--caomei-select-max-width` 能带动 `MultiSelect` 与 `[data-density="touch"]` 上限；契约测试锁定根声明面、组件回退链与 `FormItem` 旧钩子回退链的子树覆盖语义；既有默认视觉 0 差异 | `src/styles/theme.css`、`test/contracts/**` | M1-1 |
| M1-3 样式钩子覆盖文档与升级说明 | 4 / 3 | 更新 `theming.md` §4.2（登记例外与子树覆盖写法）、`form` / `multi-select` 中英组件页与升级注意登记：写明 `FormItem` 分组钩子 / 旧钩子回退链、选择器级 `margin-top` 旧写法在 1.8.0+ 失效的迁移写法、`MultiSelect` 上限覆盖写法 | `docs/design/theming.md`、`docs/components/{form,multi-select}.md`、`docs/i18n/en-US/components/{form,multi-select}.md`、`docs/design/governance/**` | M1-2 |
| M2-1 全局浮层冲突取证与档位方案 | 4 / 3 | 只读取证 `caomei-auth`（`dialog` 自动第 2/3 层 1101 / 1201 盖住 ThemeToggle 1100 / 语言切换器 1200 等全局浮层）与 `caomei-todo` 嵌套浮层 E2E；给出候选档位与 `dialog-layers.ts` 退役条件（按 D2 默认允许调档 + 给下游重采指引） | `docs/design/governance/**` | 无 |
| M2-2 全局浮层档位 token 与文档 | 4 / 3 | 新增 `--caomei-z-global`（位于模态自动堆栈之上、按 ≤9 层模态预留余量）并在设计中说明；同步 `design-spec.md` 层级表、`Dialog` / `Drawer` / `ConfirmDialog` 中英文档的全局浮层口径；契约测试锁定档位序 | `src/styles/theme.css`、`test/contracts/**`、`docs/design/design-spec.md`、`docs/components/{dialog,drawer,confirm-dialog}.md`、`docs/i18n/en-US/components/**` | M2-1 |
| M2-3 嵌套浮层层级 E2E 与退役审计记录 | 4 / 3 | 扩展 `overlay-layers` E2E：3 层嵌套自动模态仍按打开顺序分层，全局档位元素保持在模态内容之上；记录 `caomei-auth` `dialog-layers.ts` 退役审计结论与下游执行条件（本仓不代改下游） | `test/e2e/overlay-layers.e2e.ts`、`test/e2e/fixture/**`、`docs/design/governance/**` | M2-2 |
| M3-1 成熟组件库对照行为表 | 4 / 2 | 按 `DataTable` / `Form` / `DatePicker` / `Select` 一族 / `Menu` 对照 Radix / Base UI 与 Element Plus / Ant Design / Vuetify / Mantine 行为，每格标注取证来源与版本，未取证标 `—` 并逐库枚举 | `docs/design/governance/**` | 无 |
| M3-2 分级缺口清单与优先级 | 4 / 2 | 以「有下游证据 / 纯对齐」分级，逐项按规划规范 §3.1 双轴评分并给建议；纯对齐类只登记不做；含候选覆盖声明 | `docs/design/governance/**` | M3-1 |
| M3-3 `Rating` 半星指针目标合规 | 4 / 2 | `step=0.5` 每星改为单目标 24×24（WCAG 2.5.8）+ 指针 x 定位，默认视觉不回归；补单测 / 交互断言与中英文档 | `src/components/rating/**`、`test/**`、`docs/components/rating.md`、`docs/i18n/en-US/components/rating.md` | M3-2 |
| M3-4 其余入选增强实现（1–2 项） | 4 / 2 | 按 M3-2 盘点从「有下游证据」的缺口中选 1–2 项，每项独立提交 / 独立验收、单条 ≤10 文件 / ≤800 行；无有证据缺口时以盘点结论关闭，不硬凑 | 按选中项：`src/components/**`、`test/**`、中英文档 | M3-2 |
| M4-1 软键盘 / 面板遮挡只读取证与模拟 E2E | 4 / 2 | 在移动端视口下对输入 / `Select` / `DatePicker` 面板做遮挡取证（现仅覆盖底部 Drawer），可模拟项补 E2E；发现真实遮挡缺口时修复或登记 Backlog；不可模拟项写明 Chromium 限制与风险，真机项维持 Backlog 条件项（D4 默认） | `test/e2e/**`、`docs/design/governance/**` | 无 |
| M4-2 触摸密度轴与 24px 命中区回归 | 4 / 2 | 复核 `data-density="touch"` 尺寸 / 宽度放开与 24px 不可见命中区（WCAG 2.5.8）在移动端模拟视口的回归；缺口修复或登记，补定向断言 | `src/components/**`、`test/**` | 无 |
| M4-3 移动端指南与未覆盖风险记录 | 4 / 2 | 同步移动端指南（触摸密度轴、面板 / 键盘边界、真机未覆盖项），并记录本阶段移动端验证矩阵与剩余风险 | `docs/guide/mobile.md`、`docs/i18n/en-US/guide/mobile.md`、`docs/design/governance/**` | M4-1、M4-2 |
| M5-1 1.8.0 下游状态与基线处置记录 | 4 / 2 | 记录 1.8.0 四家下游（`caomei-auth` / `momei` / `dependfix` / `caomei-todo`）升级状态、`momei` 3 张视觉基线失配归因与处置责任、下游升级所需改动；本仓只读（D3 默认） | `docs/design/governance/**` | 无 |
| M5-2 `verify:release` 复核与下游联动机制 | 4 / 2 | 对发布校验链 `verify:release` 做端到端只读复核（范围 / 命令 / 缺口结论），并把下游复验与升级反馈记录口径写入发布指南 / 联动机制载体；`Downstream Compat` 工作流只读复核、不修改 | `docs/guide/release.md`、`docs/design/governance/**`、`.github/workflows/downstream-compat.yml`（只读复核） | M5-1 |

**构成对账**：**5 条主线 / 15 条原子条目**（3 + 3 + 4 + 3 + 2 = 15）。

## 2.1 主线范围与最小验收

- **M1 样式钩子覆盖契约**：覆盖 1.8.0 下游 F1 / F2；最小验收 = 根因复现证据 + 修复前后对照测试 + 中英文档覆盖写法。
- **M2 全局浮层层级**：覆盖下游 F3 与 `dialog-layers` 退役审计；最小验收 = 档位 token 与文档 + 嵌套浮层 E2E + 退役条件结论；不修改下游仓库。
- **M3 对照成熟组件库查漏补缺**：最小验收 = 有取证的行为表 + 分级清单（含覆盖声明）+ 2–3 个入选实现（含 Rating 指针目标合规）。
- **M4 移动端体验巩固**：最小验收 = 移动端模拟取证 / E2E 与指南同步；真机项维持 Backlog 条件项，不阻塞其它条目。
- **M5 下游联动机制**：最小验收 = 1.8.0 下游状态与基线处置记录 + `verify:release` 端到端结论；仅记录，不代改下游。
- **发布**：不作为条目；本阶段不触发 release。

## 3. 非目标

- 不发布 1.9.0 / 不触发 Release workflow。
- 不纳入 C5（RTL / 国际化专项）；不做真机验收（D4 默认维持 Backlog 条件项）。
- 不修改下游仓库、不向上下游开 issue / PR（D3 默认保持只读）；不合并 PR、不关闭 issue。
- 不新增运行时依赖；不做破坏性 API 变更。
- 不扩范围到未选候选（`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 等维持 Backlog）。

## 4. 容量与批次

- 15 条原子条目，单条 ≤10 文件 / ≤800 行；超阈值时按「组件 / 文档示例 / 测试」拆批。
- 建议顺序：M1-1 → M1-2 → M1-3 → M2-1 → M2-2 → M2-3 → M3-1 → M3-2 → M3-3 → M3-4 → M4 → M5。
- 单轮停在完整可编译且测试全绿的交付点，并汇报进度 x / 15。

## 5. 下游影响

- `momei` / `caomei-auth` / `caomei-todo` 无需立即改动；M1 / M2 完成后下游可移除 workaround（`--caomei-form-item-message-gap` 手工覆盖、`--caomei-multi-select-max-width` 手工覆盖、`dialog-layers.ts`）并重采受影响视觉基线，由下游执行。
- M3 入选增强与 M4 修复对下游为可选升级，随下一次发布窗口交付。

## 6. 载体同步

- `docs/plan/todo.md`（Phase 66 进度表与 15 条原子条目）、`docs/plan/roadmap.md`（§1 当前态 + 阶段表）、`docs/plan/backlog.md`（移出 Rating 半星指针目标合规、软键盘面板取证、样式钩子覆盖契约、全局浮层层级 4 行候选）、`docs/design/governance/index.md`、`.session` 同批更新；评估 44 的一行历史指针措辞修正（`2026-12-09-next-stage-scope-evaluation-44.md`）同批落盘。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 移除根派生声明改变既有覆盖行为 | 组件回退链保持不变；补默认视觉 / 计算样式与覆盖契约双向断言 |
| 全局浮层档位调整影响下游视觉基线 | 仅新增档位 token 与文档，不改既有 token 数值；给下游重采指引 |
| 样式钩子取证确认 ≥2/3 条为下游误用 | 按评估 53 C1 降级条件：以文档条目收口，不硬立项为 M2 代码改造 |
| 成熟库盘点面大、易膨胀 | 「有下游证据优先」闸门；纯对齐类只登记不做 |
| 真机不可得 | D4 默认维持 Backlog 条件项；只做模拟取证并写明限制 |
| 下游仓库进度不可控 | M5 只读留痕；下游无响应时记录现状并收口 |
