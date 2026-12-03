# 待办归档深度分片：Phase 48

> 迁出自 [todo-archive.md](../todo-archive.md) 主窗口（2026-12-04 Phase 53 归档批次；机械迁移：相对链接深度按目录层级调整，正文不改写）。

## Phase 48：门禁红点清理、`Combobox` 与可选 peer 构建链补证（**2026-11-30 交付完成、2026-12-01 完成并归档**；本阶段不发布）

- 时间：2026-11-30 用户就[第三十三轮范围评估](../../design/governance/2026-11-30-next-stage-scope-evaluation-33.md) §5 裁定 **D1 = C（混合案）**、**D2 = 全部 4 条门禁红点**、**D3 = 本阶段不发布**、**D4 = 直接实现 `Combobox`**、**D5 = 未进入阶段的新提名登记 Backlog** 后登记；2026-11-30 交付 **3 条主线 / 7 条原子条目**；2026-12-01 用户指令「开始归档」。范围与验收口径的唯一载体见 [Phase 48 登记批次](../../design/governance/2026-11-30-phase48-registration.md) §1 / §2，归档动作见 [Phase 48 归档批次](../../design/governance/2026-12-01-phase48-archive.md)。
- 范围与授权：**门禁红点清理 4 / `Combobox` 直接实现 2 / 可选 peer 构建链补证 1**，构成对账 **4 + 2 + 1 = 7**；本阶段**不发布**，`latest` 维持 `1.5.0`。
- 非目标：发布、RTL / 国际化二期、真机验收、`xl` 断点、DataTable 虚拟滚动、Form rules、破坏性 API、Tailwind / UnoCSS、自动发布、修改下游仓库。

### M1 门禁既有红点清理（4 条）

- **M1-1 `hit-target` RadioButton 命中区**（`42b43310`）：判定为探针口径错误（控件盒 18px 上限被套到含文本行盒的复合宿主）；新增 `COMPOSITE_HOST`，复合宿主只判短边 < 24px，控件盒族上限不变；两档负向对照。三档各 8 passed。记录见 [M1 §1](../../design/governance/2026-11-30-phase48-m1-gate-red-dots.md)。
- **M1-2 `responsive` 极矮视口面板边界**（`cce5ca2d`）：420px 探针高在触发器靠顶时可用高与 269px 内容高同值，上限不生效；探针高改 240px 并前置断言 `contentHeight > SHORT_PROBE_HEIGHT`。三档各 1 passed。
- **M1-3 `capture:styles` radio 高度漂移**（`1ca58262`）：基线冻结的是含标签根节点宽高（高随字体行盒），判为基线采样面错误；移除该视觉盒采样（预算 399 → 398），控件 18px 与命中区 24×24 仍锁定；顺带剔除仅在提示打开期出现的 `aria-describedby`。`capture:styles` 连续 3 次 0 差异。
- **M1-4 画廊 Popconfirm 根类名断言**（`5c7df0c5`）：Popconfirm 根即 portal 面板，关闭态不渲染；登记为与 Dialog 同类例外并新增开启态用例。画廊 15 passed。

### M2 `Combobox` 直接实现（2 条）

- **M2-1 实现与测试**（`d3c43f73`；[实现记录](../../design/governance/2026-11-30-phase48-m2-1-combobox.md)）：封装 Reka `ComboboxRoot`（单值、输入即筛选、空态、禁用、受控、清除）；受控输入值 + `ComboboxCancel` 复位过滤态；与 Select / MultiSelect / AutoComplete 的边界按提交语义写入记录。单测 21 例、a11y 106 例、浏览器 desktop/mobile 各 5 例；RG R1 Reject → R4 Pass。
- **M2-2 文档与 E2E**（`249c339b`）：中英组件页 + 各 4 个双语示例、侧栏 / 总览 / 设计 §5 / §11 / 画廊登记；`combobox.e2e.ts` 5 例。docs:check / 画廊 15 passed；RG R1 Reject（缺 ComponentApi）→ R2 Pass。

### M3 可选 peer 构建链补证（1 条）

- **M3-1 webpack / esbuild-only 取证**（`62ccca8e`；[取证记录](../../design/governance/2026-11-30-phase48-m3-1-optional-peer-builders.md)）：esbuild-only 复验三条路径并补 external 分支用例（`check:optional-peer` 9 例通过）；**webpack 因环境未安装且 `pnpm dlx` 非交互失败，按「本轮不可用 + 替代方案」记录**，补测触发条件写入记录 §3。

### 同期用户缺陷修复（不在阶段条目内）

- **`34bc3add` fix(forms)**：滚轮一项一步（阈值 + 重置窗口 + `deltaMode` 归一、loop 边界回绕）、时间选择器段位居中与入口绝对定位、日期面板时间输入统一外壳；用户 2026-11-30 六项反馈中的 1–3 项落地，4–5 项组件分类调整在 `249c339b`，第 6 项（组件页移动端适配说明）登记 Backlog。RG R1 Reject → R3 Pass。

### 阶段总结

- **3 条主线 / 7 条原子条目全部交付**，另有 1 条用户缺陷修复批次。质量门：全量 `vitest` **4154 passed**；`check:optional-peer` 9 例；`component-geometry` 时间相关 4 passed；`test:visual -g time-picker` 4 passed；`test:e2e:gallery` 15 passed；`lint:check` / `typecheck` / `governance:check` / `docs:check` 全绿。CI run `46454609169`（Test）与 Deploy / Security / CodeQL 全 success。
- **Review Gate**：逐条 `Pass`（M1 四条各 1–2 轮；M2-1 R4；M2-2 R2；M3-1 R3；用户修复 R3；计数夹具 quick）；归档批次 RG 见 [Phase 48 归档批次](../../design/governance/2026-12-01-phase48-archive.md) §8。
- **发布**：本阶段不发布；`1.5.0` 于 2026-11-29 发布，最早可发布日 2026-12-04，且仅在周末决策并须最终授权。

### 未覆盖边界

- **webpack 侧可选 peer**：未取证（环境无 webpack、dlx 非交互失败）；esbuild-only 与 Vite 已证，记录给出补测触发条件。
- **capture 两项装置改动**：移除 `hit-form.radio` 宿主采样、剔除 `aria-describedby`，待用户追认（M1 记录 §3.5）。
- **时间选择器 `both` 模式**：入口与末段位右缘约 7px 重叠（评审裁定非 blocker）；12h 日序下拉箭头右半可能误开弹层，出现反馈即复判。
- **未执行**：全量 `pnpm verify`、全量 E2E、周级回归；Firefox / Safari 未实机。
- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充仍无真机执行。

### 遗留与后续候选

- 可选 peer 的 webpack 消费方补测已登记 [Backlog §1.6](../backlog.md)（触发条件：下游 webpack 反馈，或用户批准临时 devDependency）。
- 组件页「移动端适配要点」补全已登记 [Backlog §1.5](../backlog.md)（仅文档，待文档窗口）。
- 发布等待 2026-12-05 / 06 周末窗口并由用户最终授权；安全更新例外同样须授权。
- 其余候选见 [Backlog](../backlog.md)。

