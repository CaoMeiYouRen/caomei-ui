## Phase 61：视觉层打磨（下游反馈与跨库对照）（**2026-12-10 完成并归档；`1.7.0` 窗口 2026-12-12 未触发**）

- 时间：2026-12-10 登记（用户就第四十七轮范围评估裁定「按 A 登记」= 双线取证先行，并当日追加 Image 预览旋转与移动端适配）；2026-12-10 收口归档。范围见 [Phase 61 登记批次](../../design/governance/2026-12-10-phase61-registration.md) §1 / §2，归档见 [Phase 61 归档批次](../../design/governance/2026-12-10-phase61-archive.md)。
- 范围与授权：**3 条主线 / 8 条原子条目**（构成对账 2 + 4 + 2 = 8）；本阶段**不发布**，`latest` 维持 `1.6.0`；`M2-3` 按预授权口径顺延。
- 非目标：不发布 `1.7.0`、不改下游仓库、不做破坏性 API、不新增依赖、不改品牌色值、不做 DataTable 外观 / Form 节奏 / 浮层视觉、不预分配下一阶段编号。

### M1 取证（2 条）

- M1-1 下游视觉反馈归类（`c5d5d48d`）：对 `momei` `b9179e81` / `caomei-auth` `2f08a9cc` / `dependfix` `5fe1da23` 只读扫描 `:deep()` / `!important` / 变量覆盖共 545 行，逐条归类为品牌化 / 缺陷修补 / 能力缺口 / 不参与判定 / 非规则行；新增 `B5`（已披露覆盖钩子）/ `N4`（宿主自有元素或子组件）/ `D6`（DataTable 列 class 注入）理由码；判定分布 下游可自行覆盖 215 / 本仓应改 88 / 无需动作 242。配套新增 `check:matrix-tallies` 守卫（明细 ↔ 4.1 ↔ 4.2 三层对账）。RG R1 ~ R4 **Reject** → R5 **Pass**（R5 前按 §3.5 执行缩面 + 复发 finding 转机检约束）。
- M1-2 跨库视觉对照第二轮（`ccc23bcb`）：五库 × 五视觉维度矩阵（按钮层级 / 输入边界与焦点 / 表格表头与斑马纹 / 浮层阴影与圆角 / 空态与加载态），钉版本（Element Plus 2.14.9 / Ant Design Vue 4.2.6 / PrimeVue 5.0.6 / Naive UI 2.45.3 / shadcn-vue 2.9.0）与文档来源；未取证面按「一格 = 1 项」逐库枚举 17 项。RG R1 **Reject** → R2 **Reject** → R3 **Pass**。

### M2 视觉修复（4 条，交付 3）

- M2-1 焦点环语义 token 契约（`7e682e35`）：`--caomei-focus-ring-width / style / color` 落 `:root` 并在暗色块与「跟随系统」块重算（嵌套暗色子树不退回亮色主色）；`offset` 只作覆盖钩子、不在根上预设（根上一旦有变量，`var(..., fallback)` 的 fallback 恒不可达，会把 51 处非 2px 偏移压平并裁切内嵌组件的描边）；声明层契约测试锁定默认值 / 主色跟随 / 预设不重复声明 / offset 不得声明（含 `@property` 与基础样式目录两条绕过检查）。RG R1 ~ R4 **Reject** → R5 **Pass**。
- M2-2 焦点环逐组件迁移（`ad27f6cb`、`9f7a17a0`、`4e95d424`、`afee9487`、`b5c3054c`、`670b8f9c`、`9e0ef9a3`、`e24d1ccc`）：67 个组件 / 86 处描边改用三 token，各组件 `outline-offset` 原值进 fallback（`-2px` / `-1px` / `1px` / `2px` 逐位保留）；7 批 + 收口批，每批 RG **Pass**；收口批新增消费面契约（裸主色清零 / 非主色仅 `Message` 与 `Image` 两处例外 / 消费面 ≥68 与偏移形态断言）。
- M2-3 Button / Select / Input 表面一致性：**未开始，顺延**（登记预授权口径），转 Backlog；无提交、无 Review Gate。
- M2-4 Image 预览旋转与移动端适配（`6c6c6255`）：预览工具条左旋 / 右旋 90° 步进、键盘 `R` / `Shift+R`、双指捏合与单指拖动、旋转与缩放叠加、360 宽五键单行与 ≥44px 命中区、17 语与中英文档；RG R1 / R2 **Reject** → R3 **Pass**（阶段前先行交付）。

### M3 回归与收口（2 条）

- M3-1 视觉回归基线扩面（`1f9c2c57`）：受检面核对 + 两套装置复跑（`capture:styles` 408 项 0 差异、`test:visual` 61 passed）；负向对照把焦点环宽度改为 3px 后报 54 处差异并 exit 1，证明装置对本次改动敏感；未纳入面逐项登记（输入族采样不含 `outline`、57 个组件目录未定义焦点采样、`outline-offset` 全局未采样、`Image` 无视觉基线）。RG R1 **Reject** → R2 **Pass**。
- M3-2 阶段收口与归档（本归档批次提交）：todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；`M2-3` 顺延登记 Backlog；第 66 轮长期任务门槛复核。

### 阶段总结

- **交付**：7 / 8（M1-1、M1-2、M2-1、M2-2、M2-4、M3-1、M3-2）；**M2-3 顺延**并转 Backlog。
- **质量门**：`lint:check` / `lint:css:check` / `lint:md:check` / `typecheck`、焦点环两条契约测试、对账守卫单测、8 批迁移（7 批 + 收口批）的组件测试、`capture:styles`、`test:visual`、`docs:check`、`governance:check` 全绿（命令与结果，不复述计数）。
- **Review Gate**：逐条给出轮次与结论；共性 Reject 为「计数 / 口径与可复算源不一致」「文档把未来态写成现状」「新增文档节未过守卫（未纳入面说成已覆盖）」；修复载体为 `check:matrix-tallies` 与两条焦点环契约测试。
- **长期任务**：第 66 轮（2026-12-10，阶段收口门槛复核）；待执行批次 0 项，条件触发项维持。

### 回扫口径（三段式）

- **机检面**：`check:stage-counts`（无进行中阶段交叉校验）、`check:stage-progress`（无进行中阶段跳过）、`check:archive-index`、`check:archive-sections`、`check:archive-rg-counts`、`check:governance-records`、`check:planning-numbers`、`check:matrix-tallies`、`docs:check` 全绿。
- **人工面**：`todo.md` 当前阶段段（状态句 / 进度表 / 条目表）整体迁出；`roadmap.md` §1 当前态句与阶段表行改「已完成并归档」、归档索引补分片；`docs/plan/backlog.md` 补 `M2-3` 顺延行与焦点采样面扩面候选；`.session` 同步为无进行中阶段。
- **未处理面**：`M2-3` 不写「已交付」也不在 todo 保留条目，只在 Backlog 与归档块各记一次；`1.7.0` 发布仍由窗口与用户裁定触发，不预写结论。

### 未覆盖边界

- `M2-3` 表面一致性未执行：Button / Select / Input 的 hover / active / disabled 表面、圆角、高度、内边距与图标间距未按同一套 token 收敛。
- 焦点环的**计算样式采样面**只覆盖 Button（54 项）与输入族的非描边焦点反馈；其余 57 个组件目录的描边与 `outline-offset` 未进入 `capture:styles`，由消费面契约与逐批逐位核对兜底。
- 下游仓库只读取证，未做浏览器复现（`G2` / `D4` 的读码结论未在真实页面复核）。

### 遗留与后续候选

- `M2-3` Button / Select / Input 表面一致性 → Backlog §1.1（顺延，验收口径沿用原登记）。
- 焦点采样面扩面（fixture 增加 `data-cap` 与采样定义）、`Image` 视觉基线条目 → Backlog §1.6。
- Paginator 根上宿主类需 `!important` 的样式层级 / 特异性契约 → Backlog §1.6；44 行已披露变量的集中声明整理 → Backlog §1.6（待用户授权）。
