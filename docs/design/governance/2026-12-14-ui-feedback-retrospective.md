# UI / 视觉反馈复盘与回归增强

> 时间：2026-12-14
> 性质：**复盘与测试增强**（不新增阶段、不改变发布口径）。
> 输入：2026-12-13 ~ 12-14 使用方连续反馈的 10 项 UI / 视觉问题及其修复提交；对应增强规范见 [测试规范 §5.3](../../standards/testing.md#_5-3-ui-视觉反馈回归矩阵-2026-12-14)。

## 1. 问题分类

| # | 反馈 | 层次 | 性质 | 为什么没提前拦住 | 已落守卫 |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | Collapsible 像普通标题、无动画 | 视觉 / affordance | **设计缺口**（默认外观未定义） | 组件页只演示插槽用法；无默认外观基线；E2E 只验可见性 | 箭头 + 分隔线 + 动效对齐；E2E 验箭头与收起时长 |
| 2 | Cascader 悬停右侧死区、面板被裁 | 样式 / 几何 | **Bug** | E2E 只断言面板 padding / radius / max-width，未验「列容器宽度 = 内容盒」与行宽 | 关系型几何断言 + 上限场景（列容器内滚动、面板不裁） |
| 3 | DatePicker 悬停不可辨 | 样式 | **Bug**（token 同底色） | 无悬停态计算样式断言 | E2E 在弹层内取悬停色，断言 ≠ 面板底色 |
| 4 | TimePicker 点击出现蓝色实底框 | 视觉 / 设计冲突 | **Bug（UA 默认焦点泄漏）+ 设计缺口（无焦点视觉合同）**；对比度值来自决策记录实测 | 文本可编辑元素点击也命中 `:focus-visible`；无焦点视觉合同 | 中性焦点 + 段位下划线；对比度 ≥3:1、E2E 验 inset / 下划线 |
| 5 | 滚轮与输入 + 滚轮宽度不一致；面板不对齐 | 几何 / 可用性 | **Bug** | 只守「入口间距」，未守两种滚轮模式等宽、面板与触发器等宽、中心对齐 | 几何 E2E（宽度、中心、入口间距）+ 视觉基线重冻结 |
| 6 | TreeSelect 箭头太小、误触改选中 | UX / 可访问性 | **可用性缺口**；E2E 验命中区与外侧点击，禁用节点不响应由单测覆盖 | 有 `caomei-hit-target` 原语但箭头未接入；无命中区点击断言 | 箭头 24px 命中区、外侧 3px 点击只展开不选中、禁用节点不响应 |
| 7 | Descriptions 窄容器文字重叠 | 布局 | **Bug** | 只按视口媒体查询测试，未覆盖「宽视口 + 窄容器」 | 容器查询纵向堆叠；E2E 700 / 640 / 320 无矩形重叠 |
| 8 | Alert / Message 图标比标题略高 | 视觉 | **Bug**（行盒换算） | 无图标与首行中心对齐断言 | E2E `Range` 取首行矩形，中心差 ≤0.5px |
| 9 | TreeVirtualizer 黑点、竖向裸列表 | 样式 / DOM 集成 | **Bug**（scoped 未命中第三方 wrapper） | 无渲染后 computed 样式 / 标签断言 | 条目改 `div`、悬停 / 禁用态；E2E 验 tag、非 list-item、悬停底色 |
| 10 | NavigationMenu 内容要斜穿其他触发器、消失过快 | 样式 / 集成 + 可用性 | **Bug** | 列表 scoped 样式未命中 Reka 外层；viewport 固定在 `left: 0`，未跟随激活触发器 | 非 scoped 列表块 + `align="start"` + viewport-left；E2E 验激活触发器不切换、面板文案、对齐 |

> 嵌套模态（`Dialog → Dialog` / `Dialog → 二次确认` / `Drawer → Dialog`）复核：已由 `overlay-layers.e2e.ts`、`overlay-collaboration.e2e.ts` C6 与视觉面 `overlay-nested-dialog` 覆盖；本轮未发现新缺陷，无需新建装置。改动层级 / portal / 遮罩时按 [测试规范 §5.3](../../standards/testing.md#_5-3-ui-视觉反馈回归矩阵-2026-12-14) 同批复跑。

## 2. 共性原因

1. **声明层通过 ≠ 渲染生效**：多起问题（Cascader、NavigationMenu、TreeVirtualizer）在源码 / 计算样式守卫通过时仍错——断言写的是「声明存在」，不是「真实节点的宽度 / 显示 / 中心」。
2. **状态轴缺失**：只验默认可见 / 点击后可见，未覆盖 hover、focus-visible、选中、禁用、窄容器与暗色；使用方一眼能看到的问题落在测试盲区。
3. **关系与容器缺失**：只验单元素属性，未验两元素关系（面板 ↔ 触发器、列 ↔ 内容盒、图标 ↔ 标题首行）；只改视口，未改容器宽度。
4. **第三方 wrapper 的 scoped 假设**：Reka 等 primitive 会在 class 目标外再包一层，`<style scoped>` 标记落在 wrapper 上，规则静默不生效；`check:design` 不检查命中面。
5. **UX affordance 被当作「观感」**：命中区、可折叠提示、悬停与选中区分度未进入验收标准，只在人工反馈后补。
6. **视觉基线覆盖有限**：视觉基线只覆盖部分形态轴；组件默认外观变化不一定有基线，且基线更新未与默认样式变更绑定。

## 3. 已落地的测试增强

| 层级 | 装置 / 证据 | 覆盖 |
| :--- | :--- | :--- |
| 关系型几何 | `component-geometry.e2e.ts`、`cascader-panel.e2e.ts`、`descriptions.e2e.ts`、`alert-contrast.e2e.ts` | 面板 / 触发器 / 列容器 / 图标与标题、段位与滚轮中心、窄容器无重叠 |
| 状态计算样式 | `selector-motion.e2e.ts`、`time-picker.e2e.ts` | 悬停 ≠ 面板 / 选中；TimePicker 段位下划线与字段宽度 |
| 渲染样式契约 | `navigation-menu.e2e.ts`（列表 computed display / flex-direction、触发器同行横向）、`tree-virtualizer.e2e.ts`（条目 tag / 非 list-item） | 防 scoped 未命中 wrapper / primitive 默认标签泄漏 |
| 交互与可访问性 | `tree.e2e.ts`（箭头 24px、外侧 3px 点击、禁用不响应）、`collapsible.e2e.ts`（箭头与收起时长） | 命中区与可折叠交互 |
| 视觉基线 | `components.visual.ts` 形态轴（含嵌套 Dialog、时间滚轮面板） | 已有基线覆盖的默认外观变更同批重冻结 |
| 静态组件守卫 | `check:list-markers`（`governance:check` 链） | 组件模板含 `<li>` / `as="li"` 必须自证 `list-style: none`；哨兵 + 下界防收窄 |
| 规范 | [测试规范 §5.3](../../standards/testing.md#_5-3-ui-视觉反馈回归矩阵-2026-12-14) | 状态轴、关系几何、渲染样式契约、反馈 → 守卫闭环 |

## 4. 门槛与后续

> 约束载体（Review Gate 必查）：① 每起问题须列修复提交与机制（scoped / 标签 / portal / 行盒），禁止合并计数；② Backlog 触发计数与复盘口径必须同句一致；③ 文档声称「已落守卫」须点名 spec / 断言并说明是常驻断言还是实测记录。

- **反馈 → 守卫闭环**：每条使用方 UI 反馈至少新增一条「回退即失败」的常驻断言，并在交付说明记录负向对照；不允许只修样式不补测试。
- **已有视觉基线覆盖的默认外观变化**：同步视觉基线（`test:visual:update`）并提交；尚无基线覆盖的组件以 E2E / 几何 / 计算样式断言验收，并在记录中说明未加基线的原因。
- **默认列表标记**：组件内字面 `<li>` / `as="li"` 一律自证 `list-style: none`；`check:list-markers` 拦截遗漏；primitive 动态渲染的条目（TreeVirtualizer 类）仍由 `tree-virtualizer.e2e.ts` 等渲染断言兜底。
- **设计 vs 缺陷**：属设计选择的先改设计规范 / 组件页，再改代码，避免下一轮按旧口径回改。
- **通用装置（已登记 [Backlog §1.6](../../plan/backlog.md#_1-6-基建与治理候选)）**：为「class 透传第三方 wrapper」建立通用 computed-style 冒烟装置；当前以命名空间非 scoped 块 + 组件级 E2E 兜底。触发条件 = 出现第三起同类 scoped 未命中或用户明确要求，届时按候选行评估。
