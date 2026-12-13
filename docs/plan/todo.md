# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前无进行中阶段。**

上一阶段（组件能力补强与收口）已于 2026-12-13 完成并归档（4 条主线 / 7 条原子条目，交付 7 / 7；单行上传评估维持留下游；不发布），见[归档批次](../design/governance/2026-12-13-phase65-archive.md)。`latest` = `1.7.0`；`1.8.0` 等待下一发布窗口 + 用户明确授权；下一阶段编号待用户裁定。

## 未完成项指针

> 未完成项与条件候选统一维护在 [Backlog](./backlog.md)：RTL / 真机 / `CommandMenu` / 分组动态测量 / Image 交互态基线等见 §1.1 / §1.4 / §1.5 / §1.6 / §1.11，下游协同见 §1.8。发布按[发布指南](../guide/release.md) §1 的强制授权规则执行；下游仓库维持只读。上一阶段归档见[归档索引](./todo-archive.md)。最近推送 `4e483cb5` 已通过全部 CI 工作流。

> **1.8.0 升级注意（发布时必写）**：`Collapsible` 默认外观已改为内建 `ChevronDown` + 底部分隔线 + 触发器内边距 / 字重 500，并新增 `.caomei-collapsible__title` 包裹层；触发器插槽收窄为「只替换标题」。发版时按[发布指南](../guide/release.md) §10.1 写入 `docs/release-notes/1.8.0.md`，完整影响面与迁移步骤写入 `docs/release-notes/1.8.0-upgrade.md`。同时登记本次焦点外观调整：文本录入控件不再使用品牌色焦点框，改为中性边框加深 + 中性微光；TimePicker / TimeInput 段位改为浅底 + 2px 中性下划线；Editable 输入默认边界改控件边界色；外发光型组件统一消费中性的 `--caomei-focus-glow`；TimePicker `mode="wheel"` 字段与 `input + wheel` 统一为入口预留档位（含秒 11.5rem；相对 1.7.0 的 wheel 宽度约 +6px，与 both 一致），滚轮面板与字段等宽、数字中心对齐；Alert / Message 图标改为与标题首行垂直居中；TreeVirtualizer 条目由 li 改为 div（移除默认列表圆点）并补悬停底色；NavigationMenu 面板改为对齐激活触发器左缘，并修复导航条列表样式（此前 scoped 规则未命中 Reka 外包层，横向列表退化为竖向裸列表）；`Tree` / `TreeVirtualizer` 的展开箭头改为「只展开不选中」，箭头热区按 24px 命中区扩面；`TreeVirtualizer` 的 `disabled` 节点补全「不可选中、不可展开」语义。
