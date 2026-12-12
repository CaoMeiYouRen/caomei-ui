## Phase 63：视觉收口与组件能力（`1.8.0` 预备）（**2026-12-12 完成并归档；不发布**）

- 时间：2026-12-12 登记并完成；授权见[第四十九轮范围评估](../../design/governance/2026-12-12-next-stage-scope-evaluation-49.md)，交付见[Phase 63 归档批次](../../design/governance/2026-12-12-phase63-archive.md)。
- 范围与授权：**6 条主线 / 14 条原子条目**（构成对账 3 + 2 + 2 + 3 + 3 + 1 = 14）；用户裁定 D1 = C（混合）、D2 = C2 / C3 两个新能力都纳入、D3 = `1.8.0` 等下一窗口、D4 = 允许重冻结视觉基线并留痕、D5 = 下游只读 + 升级指引。
- 非目标：不发布 `1.8.0`；不修改下游仓库；不做 RTL / 真机验收；不做破坏性 API；不新增运行时依赖；不改品牌色值。

### M1 Form / FormItem 视觉节奏（3 条，全部交付）

- M1-1 节奏审计与契约（`2ad21581`）：复算 `caomei-auth` 7 处覆盖，区分 3 个真缺口 / 3 个已披露变量 / 1 个宿主布局；新增 `--caomei-form-item-label-gap` / `-message-gap` / `-label-line-height` / `-message-line-height`，默认等价现状。
- M1-2 实现（`460d29cb`）：容器 `gap` 改分段落 margin，回退链 `label/message-gap → form-item-gap → space-1`；契约测试 4 例 + 节点顺序用例；中英文档与节奏示例；修复 `backlog.md` 表块缺分隔行。
- M1-3 视觉与对比度复核（`c4009554`）：`capture:styles` 408 → 412 项，8 条差异全部归属本次拆分，重冻结后 0 差异；`test:visual` 61 passed；对比度契约 + a11y 120 passed、预设对比度 E2E 3 passed。

### M2 Paginator 特异性与已披露变量（2 条，全部交付）

- M2-1 根样式钩子契约（`9abf6261`）：复算 `momei` 3 处 `!important` 非必要（根未声明背景 / 边框 / 内边距）；登记「根 class/style 透传 + 四属性声明面 + gap token」；契约测试锁定 attrs 落点与声明面；中英文档补根节点样式钩子。
- M2-2 已披露变量集中声明（`508c110a`）：12 个下游点名钩子中 10 个进 `theme.css`；`--caomei-card-bg`（变体相关，实测会把 filled 改白）与 `--caomei-date-picker-max-width`（尺寸档位）登记例外；MultiSelect 上限随触摸密度同层重算；`capture:styles` 412 项 0 差异；契约测试锁定声明面与例外。

### M3 回归装置（焦点 / Image）（2 条，全部交付）

- M3-1 焦点采样面扩面（`0e678c79`）：新增 8 条 `:focus-visible` / `outline-offset` 批次采样，预算 412 → 420；变异副本回注 1px 偏移得 1 处差异；重冻结后 0 差异；登记浮层 / 反色 / `box-shadow` / 小屏未纳入面。
- M3-2 Image 预览基线条目（`596ed9bc`）：形态轴新增 `image-preview`（亮 / 暗 1280×800），先断言预览图 `naturalWidth > 0` 再截图；负向对照 2 张均失败；`MIN_FORM_AXIS` 7 → 8；登记缩放 / 移动端 / 宽屏未纳入面。

### M4 `ActionSheet` 多档高度（3 条，全部交付）

- M4-1 设计与契约（`60a47643`）：结论 go（最小 API）；`size`（sm / md / lg → 320 / 420 / 560px，默认 md）与 `height`（数字 px / CSS 长度，优先于 `size`）；复用 Drawer 的 90dvh 收敛、安全区与内部滚动。
- M4-2 实现（`d182183c`）：`height` 以内联 `--caomei-drawer-size` 覆盖档位；非法值忽略并告警一次；5 例单测（14 passed）、中英文档与四档高度示例。
- M4-3 移动端 / E2E / 视觉（`1802964a`）：1280 / 768 / 390 / 320 四档视口实测 `min(90dvh, 档位值)` 全部命中；默认 md 420px 零回归；新增 md / lg 亮暗基线（420 / 560px），`MIN_FORM_AXIS` 8 → 10；负向对照 4 张均失败。

### M5 分组虚拟列表（3 条，全部交付）

- M5-1 设计与契约（`cdeb14ce`）：结论 go（扩展 `VirtualList`）；`groups` / `groupHeaderHeight` / `stickyGroupHeaders`；扁平行窗口化、组内局部下标、`scrollToIndex` / `virtualItem.index` 扁平行下标；粘性头用顶部 `aria-hidden` 浮层；定义 `InfiniteScroll` / `DragSort` / `TreeVirtualizer` / 横向 / 动态行高边界与 1000 条性能预算。
- M5-2 实现（`e63ef569`）：分组扁平化、`#group-header` 插槽、粘性浮层；`groups` 优先并告警一次、横向忽略分组；平面模式零回归；6 例单测（13 passed）、中英文档与 1000 条示例。
- M5-3 E2E / 性能（`8a70a39b`）：1000 条 / 10 组实测可视 DOM 20 行、总高 32360；粘性 1 → 2 → 10；键盘、390 档、滚动到底 <2s；平面 10k 行 E2E 5 passed；新增顶部 / 粘性亮暗基线（1232×289），`MIN_FORM_AXIS` 10 → 12；修复 `items` 运行期 undefined 崩溃（改为可选默认 `[]`）。

### M6 阶段收口与归档（1 条，全部交付）

- M6-1 收口：todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；第 68 轮长期任务门槛复核；本归档块。

### 未覆盖边界

- 未发布 `1.8.0`；下游升级窗口由用户另行裁定。
- 未修改下游仓库（D5 只读）；`momei` / `caomei-auth` 的 `!important` 删除、Form 节奏迁移、ActionSheet / 分组列表采用均属下游动作。
- 未做真机验收（iOS `dvh` / 触摸惯性 / 安全区实际让位）与 RTL。
- 焦点采样为批次抽样（8 条），不是全量 75 个组件目录；Image 预览只冻结默认打开态；分组列表只冻结顶部 / 粘性两态。
- 动态测量行高 + 粘性切换、`InfiniteScroll` / `DragSort` 组合未实测（设计已登记边界）。
- `test:visual` 全量合并计数未单次复跑；分区结果见归档批次 §3。

### 遗留与后续候选

- Backlog：Card filled 背景独立钩子（需授权，会改变下游覆盖语义）、分组列表动态测量 + 粘性组合、真机验收、RTL、模态完整层级栈、全屏 Dialog 配方、Release 单测去重等维持。
- 下游协同：`momei` / `caomei-auth` / `caomei-todo` 的升级与覆盖迁移按用户窗口执行；本仓只读。
- 本地提交未推送（需用户授权）；`1.8.0` 发布等下一窗口。

### 阶段总结

- **交付**：14 / 14；6 条主线全部闭环；`latest` 维持 `1.7.0`。
- **质量门**：`pnpm verify` 通过；单元测试全量通过；`capture:styles` 420 项 0 差异；视觉分区验证（61 + 16 + 4 + 4）；定向 E2E 6 + 5 + 18 + 3；治理守卫全绿。
- **Review Gate**：逐条 Pass（M1-1 ~ M5-3、M6-1）；主要 warning 为下游覆盖指引、派生 token 子树重设、视觉抽样面与全量计数未单次复跑。
- **长期任务**：第 68 轮（2026-12-12）已执行；待执行批次 0 项，条件触发 1 项维持。
