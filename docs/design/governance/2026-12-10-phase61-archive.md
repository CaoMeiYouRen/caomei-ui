# Phase 61 归档批次（2026-12-10）

- 授权：用户 2026-12-10 裁定「**按 A 登记**」（双线取证先行），并当日追加 Image 预览旋转与移动端适配；收口口径按登记批次的默认：12-12 前收口、`M2-3` 可顺延、允许重冻结视觉基线。
- 阶段：视觉层打磨（下游反馈与跨库对照）（2026-12-10 登记，同日收口归档）。
- 范围：3 条主线 / 8 条原子条目（构成对账 2 + 4 + 2 = 8）；**交付 7 / 8**，`M2-3` 按预授权口径顺延并转 Backlog（待下一阶段评估）。`latest` 维持 `1.6.0`，本阶段不发布。

## 1. 交付内容与提交

| 条目 | 交付 | 提交 | Review Gate |
| :--- | :--- | :--- | :--- |
| M1-1 下游视觉反馈归类 | 三仓钉定提交只读扫描 `:deep()` / `!important` / 变量覆盖共 545 行，逐条归类并给判定；新增 `B5`（已披露钩子）/ `N4`（宿主自有元素）/ `D6`（DataTable 列 class 注入）理由码；产出 M2 跟进清单 | `c5d5d48d` | R1 ~ R4 Reject → R5 Pass |
| M1-2 跨库视觉对照第二轮 | 五库 × 五视觉维度矩阵（按钮层级 / 输入边界与焦点 / 表格表头与斑马纹 / 浮层阴影与圆角 / 空态与加载态），钉版本与来源，未取证面按「一格 = 1 项」逐库枚举 17 项 | `ccc23bcb` | R1 Reject → R2 Reject → R3 Pass |
| M2-1 焦点环语义 token 契约 | `--caomei-focus-ring-width / style / color` 落 `:root` 并在暗色块重算；`offset` 只作覆盖钩子、不在根上预设（否则 fallback 恒不可达）；声明层契约测试 + 文档覆盖方式 | `7e682e35` | R1 ~ R4 Reject → R5 Pass |
| M2-2 焦点环逐组件迁移 | 67 个组件 / 86 处描边改用三 token，各组件 `outline-offset` 原值进 fallback；分 7 批 + 收口批交付；新增消费面契约测试（裸主色清零 / 非主色例外清单 / 消费面与偏移形态下界） | `ad27f6cb`、`9f7a17a0`、`4e95d424`、`afee9487`、`b5c3054c`、`670b8f9c`、`9e0ef9a3`、`e24d1ccc` | 每批 R1 Pass（8 批） |
| M2-4 Image 预览旋转与移动端适配 | 预览工具条左旋 / 右旋（90° 步进）、键盘 `R` / `Shift+R`、双指捏合与单指拖动、360 宽五键单行与 ≥44px 命中区、17 语文案与中英文档 | `6c6c6255` | R1 / R2 Reject → R3 Pass（阶段前先行交付） |
| M3-1 视觉回归基线扩面 | 受检面核对 + 两套装置复跑（`capture:styles` 408 项 0 差异、`test:visual` 61 passed）；负向对照（焦点环宽度 2px→3px）报 54 处差异并 exit 1；未纳入面逐项登记 | `1f9c2c57` | R1 Reject → R2 Pass |
| M3-2 阶段收口与归档 | todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；`M2-3` 顺延登记；第 66 轮长期任务门槛复核；顺带把一处测试注释里的规划编号改为无编号表述（无行为变更） | 本归档批次提交 | R1 Reject → R2 Reject → R3 Reject → R4 Pass（§3.1） |

- **`M2-3` 顺延**：Button / Select / Input 表面一致性未开始，按登记「若时间不足可顺延」的用户默认口径移入 Backlog（§1.1），触发条件与验收口径沿用原登记。

## 2. 质量门

- `pnpm lint:check` / `pnpm lint:css:check` / `pnpm lint:md:check` / `pnpm typecheck` 全绿。
- 定向单测：`test/contracts/focus-ring-tokens.test.ts`（8 例）、`test/contracts/focus-ring-consumption.test.ts`（4 例）、`scripts/governance/check-matrix-tallies.test.mjs`（12 例）、8 批迁移（7 批 + 收口批）涉及组件的组件测试。
- 视觉装置：`capture:styles` 0 差异 / 408 项；`test:visual` 61 passed；负向对照 54 处差异 / exit 1。
- 治理门禁：`check:design`、`check:components-overview`、`check:governance-records`、`check:planning-numbers`、`check:stage-counts`、`check:stage-progress`、`check:matrix-tallies`、`docs:check` 全绿。
- 未跑全量 `pnpm verify` 与全量 E2E（本阶段改动为 token / 组件样式 / 文档 / 治理脚本；已在各条目记录中声明跳过项，全量面由 CI 承担）。

## 3. Review Gate 结论

- 逐条结论见 §1 表与 `artifacts/review-gate/2026-12-10-phase61-*.md` 的逐轮结论（该目录仅本地留存）。
- **共性 Reject 根因三类**：① 计数 / 口径与可复算源不一致（M1-1 R1 ~ R4、M1-2 R2）；② 文档把未来态写成现状（M2-1 R1 ~ R4 复发三次）；③ 新增文档节未过守卫（M2-1 B3、M3-1 B1 的「未纳入面说成已覆盖」）。
- **修复载体**：M1-1 的复发类已转机检守卫 `check:matrix-tallies`（明细 ↔ 4.1 ↔ 4.2 三层对账，接入 `governance:check`）；M2-1 / M2-2 的口径类由 `focus-ring-tokens` / `focus-ring-consumption` 两条契约测试锁死（迁移完成后无条件表述才有依据）；M3-1 的「未纳入面」改逐项登记并以 §4 兜底说明取代覆盖断言。

### 3.1 本批次 Review Gate

- R1（`standard`）：**Reject**。blocker 3（`todo.md` 归档后仍残留交付摘要与归档快照表 / 「10 批迁移」实为 8 批 / 「44 行已披露变量集中声明」在 Backlog 无对应行）；warning 5（未申报的测试注释改动、§3.1 悬空指针、RG 权威载体指错、「顺延到下一阶段」与「不预分配下一阶段」冲突、`todo` 指针「本阶段」无指代）。
- R2（delta，`quick`）：**Reject**。blocker 1（`roadmap.md:107` 标签仍写「Phase 0 ~ Phase 60」但列举已含 Phase 61）；warning 3（历次压缩缺「三十七次」、`todo.md` 仍留归档指针、RG 目录缺本批次工件）。
- R3（delta，`quick`）：**Reject**。blocker 1（§3.1 轮次链写成「R1 待审」与 RG 工件实记的 R1 / R2 Reject 相反，`check:archive-round-chains` exit 1）；suggest 1（RG 工件范围句「纯文档」）。
- R4（delta，`quick`）：**Pass**。§3.1 三轮结论与 RG 工件逐条同向、blocker 计数一致；§1 链逐步可解析；`check:archive-round-chains` / `check:planning-numbers` / `pnpm governance:check` 全绿。

## 4. 未覆盖边界

- `M2-3` 表面一致性未做：Button / Select / Input 的 hover / active / disabled 表面、圆角、高度、内边距与图标间距未按同一套 token 收敛。
- 焦点环的**计算样式采样面**只覆盖 Button（54 项）与输入族的非描边焦点反馈；其余 57 个组件目录的描边与 `outline-offset` 未进入 `capture:styles`，由消费面契约与逐批逐位核对兜底（详见 [M3-1 记录](./2026-12-10-phase61-m3-1-visual-baseline.md) §4）。
- 下游仓库只读取证，未做浏览器复现（`G2` / `D4` 的读码结论未在真实页面复核）。

## 5. 遗留问题与后续候选

- **Backlog**：`M2-3` 表面一致性（顺延）、焦点采样面扩面（fixture 加 `data-cap` 与采样定义）、`Image` 视觉基线条目、Paginator 根样式层级 / 特异性契约、已披露变量的集中声明整理（§1.6）。
- **发布**：`1.7.0` 窗口 2026-12-12 由用户独立触发，本阶段不发布、不预分配下一阶段编号。
