# Phase 62 登记批次（1.7.0 发布收口与视觉表面一致性）

- **授权**：用户 2026-12-12 就[第四十八轮范围评估](./2026-12-12-next-stage-scope-evaluation-48.md) 裁定 **D1 = C（发布 + 视觉一组）**、**D2 = 周回归通过后今天窗口发布**、**D3 = 下游只读 + 临时副本复验（不修改下游工作区）**、**D4 = 登记 N1 + N2，N3 留配方**、**D5 = 允许重冻结视觉基线并留痕**。
- **阶段**：**`1.7.0` 发布收口与视觉表面一致性（`1.8.0` 预备）**；编号 **Phase 62**（上一阶段 Phase 61 已归档，编号 + 1，经用户授权启动）。
- **前置**：Phase 61 已归档；`latest` = `1.6.0`；`v1.6.0..HEAD` 125 个未发布提交（33 个 `feat` / `fix`）；消费方可见变化 breaking 0；`1.7.0` 窗口 2026-12-12。
- **发布前置**：HEAD 周回归 run `48924046808` 须为 `success`；`pnpm check:security-alerts` / `pnpm check:audit-gate` / `pnpm verify` / 覆盖率 / `build` 全绿；发布执行前须用户最终授权。

## 1. 范围

发布收口为主干（M1），下游反馈回写（M2），视觉一组为 Phase 61 `M2-3` 与 Backlog 视觉候选的承接（M3 ~ M5），M6 收口。**本阶段只发布 `1.7.0` 一次**；视觉改动面向 `1.8.0`，不阻塞本次发布。下游只做只读复验与临时副本验证，不修改下游仓库。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 发布说明与升级指南 | 5 / 5 | 新增 `docs/release-notes/1.7.0.md` / `1.7.0-upgrade.md` 并更新 `docs/release-notes/index.md`；覆盖 `Select` `class` / `style` 落点变更、`DataTable` `manualSorting` / `#header`·`#footer` / `selectionColumnWidth` / 列 `minWidth`、`Avatar` `xlarge` 与图片 attrs、模态实例级 `zIndex`、`Paginator` 区间文案、`Toolbar` 769–1023px 换行、`Drawer` 软键盘上移、`Image` 预览旋转 / 缩放、焦点环语义 token；发布说明不重复提交分组 | `docs/release-notes/**` | 无 |
| M1-2 发布前门禁与版本面预检 | 5 / 5 | HEAD 周回归 `success`（`pnpm check:weekly-regression`）；`check:security-alerts` / `check:audit-gate` / `pnpm verify` / `test:coverage` + `check:coverage` / `build` 全绿；`check:consumer-impact` 复核 breaking 0；`sync-version-statements` 预演与 `generate-changelog` 预生成无意外 diff；记录 run 号与读数 | `docs/design/governance/**`、`README*`、`docs/plan/roadmap.md`（如需） | M1-1 |
| M1-3 `1.7.0` 发布执行 | 5 / 5 | 用户最终授权后触发 `workflow_dispatch` Release；`semantic-release` 26 OIDC 发布成功；`v1.7.0` tag 与 GitHub Release 存在；失败按发布指南回退并留痕 | `.github/workflows/release.yml`（只读）、`package.json` / `CHANGELOG.md`（发布产物） | M1-1、M1-2 |
| M1-4 发布后校验与版本句 | 5 / 4 | registry 可解析 `caomei-ui@1.7.0`；`verify-publish` / `check-build` / `check:nuxt` / `check:resolver` / `qrcode-treeshake` 通过；`docs:check:version` 与 README / roadmap 版本句一致；CHANGELOG 段落与 GitHub Release 正文正确 | `docs/**`、`README*`（如需） | M1-3 |
| M1-5 下游三仓只读复验 | 5 / 4 | 在临时副本把 `momei` / `caomei-auth` / `dependfix/platform` 升级到 `1.7.0`，跑 `typecheck` + `build`；`momei` 具备能力时补关键流 / 视觉回归；记录 revision、差异与阻塞；**不修改下游工作区** | `docs/design/governance/**`（记录） | M1-4 |
| M2-1 下游反馈核实与回写 | 4 / 3 | 复核四仓扫描结论并回写 Backlog §1.8；核实 `momei` `Avatar` 根 attrs 结论（上游单测 vs 下游包装层）与 `Select` 文档更正；确认 N1 `ActionSheet` 多档、N2 分组虚拟列表在 §1.1、N3 全屏 Dialog 在 §1.5 的登记与触发条件；不修改下游仓库 | `docs/plan/backlog.md` | 无 |
| M3-1 Button 表面一致性 | 4 / 3 | hover / active / disabled 表面、圆角、高度、内边距、图标间距按同一套 token 收敛；定义 / 复用 surface token 并给出逐项落点；补组件测试与中英文档；改后重冻结受影响视觉基线 | `src/components/button/**`、共享 token / 样式、`docs/components/button.md`、`docs/i18n/en-US/components/button.md`、相关测试 | 无 |
| M3-2 Select 表面一致性 | 4 / 3 | 触发器 / 字段外层的 hover / active / disabled 表面、圆角、高度、内边距、图标间距与 Button 同套 token；同步 `class` / `style` 落点与覆盖钩子文档；补组件测试与中英文档 | `src/components/select/**`、`docs/components/select.md`、`docs/i18n/en-US/components/select.md`、相关测试 | M3-1（token 契约） |
| M3-3 Input 表面一致性 | 4 / 3 | 字段 hover / focus / disabled 表面、边框 / 焦点、圆角、高度、内边距按同套 token 与 Form 字段外壳对齐；补组件测试与中英文档 | `src/components/input/**`、`src/components/textarea/**`（如需）、`docs/components/input.md`、`docs/i18n/en-US/components/input.md`、相关测试 | M3-1（token 契约） |
| M3-4 视觉基线重冻结与对比度复跑 | 4 / 3 | 受影响组件的 `capture:styles` / `test:visual` 基线重冻结并留痕；对比度装置复跑；记录 before / after 差异只来自本次改动；未纳入面逐项登记 | `test/capture/**`、`test/visual/**`、`docs/design/governance/**` | M3-1 ~ M3-3 |
| M4-1 DataTable 表头 / 行分隔 / 斑马纹 | 4 / 2 | 表头底色、行分隔、斑马纹按 token 收敛；给出下游可覆盖钩子清单；补中英文档与测试；重冻结受影响基线 | `src/components/data-table/**`、`docs/components/data-table.md`、`docs/i18n/en-US/components/data-table.md`、相关测试 | M3-4（装置复用） |
| M4-2 DataTable 密度与分页对齐 | 4 / 2 | 密度 token 与分页对齐统一；补示例与中英文档；下游覆盖点（`dependfix` 13 处、`caomei-auth` 表头 / 边框各 7 处）逐项核对；重冻结受影响基线 | `src/components/data-table/**`、`src/components/paginator/**`（如需）、`docs/components/data-table.md`、相关测试 | M4-1 |
| M5-1 浮层阴影 / 圆角 / 边界 token 契约与迁移 | 3 / 2 | 审计 Dialog / Drawer / ConfirmDialog / Popover / DropdownMenu / Tooltip 等浮层的硬编码阴影与圆角；定义 / 复用 `--caomei-shadow-*` 与 radius token；逐组件迁移并补中英文档 | `src/components/{dialog,drawer,confirm-dialog,popover,dropdown-menu,tooltip}/**`、共享样式、相关文档 | M3-4（装置复用） |
| M5-2 浮层视觉回归与文档 | 3 / 2 | 受影响浮层纳入 `capture:styles` / `test:visual` 或定向计算样式；对比度复跑；文档给出覆盖方式与未纳入面 | `test/capture/**`、`test/visual/**`、`docs/design/theming.md`、相关组件文档 | M5-1 |
| M6-1 阶段收口与归档 | 3 / 2 | todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；第 67 轮长期任务门槛复核；全部治理门禁通过；不启动下一阶段 | `docs/plan/**`、`docs/design/governance/**`、`.session` | M1 ~ M5 |

**构成对账**：**6 条主线 / 15 条原子条目**（5 + 1 + 4 + 2 + 2 + 1 = 15）。15 条处于建议上限内；6 条主线为发布（M1）、下游回写（M2）、三个视觉族（M3 ~ M5）与收口（M6），拆分判断见 §4。

## 2.1 主线范围与最小验收

- **M1 `1.7.0` 发布收口**：只发布 `1.7.0` 一次；发布说明、门禁、发布、发布后校验、下游只读复验。最小验收 = 发布成功 + registry 冒烟 + 版本句一致 + 下游复验有记录。
- **M2 下游反馈回写**：只改本仓 Backlog / 文档，不改下游；最小验收 = 四仓反馈逐项有落点，N1 / N2 / N3 按用户裁定处理。
- **M3 Button / Select / Input 表面一致性**：三组件同套 surface token；最小验收 = 计算样式矩阵 + 文档 + 视觉基线重冻结。
- **M4 DataTable 视觉外观**：表头 / 行 / 斑马纹 / 密度 / 分页对齐；最小验收 = token 化 + 下游钩子清单 + 基线重冻结。
- **M5 浮层视觉 token 化**：阴影 / 圆角 / 边界收敛；最小验收 = 硬编码清零或逐项登记例外 + 视觉回归。
- **M6 收口**：只做载体同步与门槛复核；不发布 `1.8.0`。

## 3. 非目标

- 不修改下游仓库（只读 + 临时副本复验）；不做破坏性 API；不新增运行时依赖；不改品牌色值。
- 不做 RTL、真机验收、全屏 Dialog 组件实现、`ActionSheet` 多档 / 分组虚拟列表实现（仅登记 Backlog）；不做 `Form` / `FormItem` 视觉节奏（V3 留 Backlog）；不做模态完整层级栈（V5 触发条件未满足）。
- 不发布 `1.8.0`；不预分配下一阶段编号；不把视觉项并入 `1.7.0` 发布范围。

## 4. 容量与批次

- 15 条原子条目，单条 ≤10 文件 / ≤800 行；M3-4 / M4-1 / M4-2 / M5-1 若超阈值按「实现 / 基线 / 文档」拆批并说明。
- 建议顺序：M1-1 → M1-2 → M1-3 → M1-4 → M1-5 → M2-1 → M3-1 → M3-2 → M3-3 → M3-4 → M4-1 → M4-2 → M5-1 → M5-2 → M6-1。
- **为何不拆阶段**：M1 是短窗口发布门禁，M3 ~ M5 共享同一套 token / 基线装置；拆分会产生「只发布」与「只视觉」两个阶段，增加交接成本。视觉项明确面向 `1.8.0`，不阻塞 `1.7.0`；若发布窗口或周回归阻塞导致容量不足，按 M3-4 → M4-2 → M5-2 顺序顺延视觉验证项，不顺延发布条目。

## 5. 下游影响

- `1.7.0` 将包含 `v1.6.0..HEAD` 的 125 个提交；下游 `momei` / `caomei-auth` / `dependfix` 的升级动作见 [第四十八轮评估](./2026-12-12-next-stage-scope-evaluation-48.md) §1.3。
- 下游只读复验：临时副本升级后跑 `typecheck` + `build`；`momei` 补关键流 / 视觉回归；不修改其工作区、不提交、不推送。
- 视觉项面向 `1.8.0`，本阶段不对下游 1.7.0 升级造成额外阻塞。

## 6. 载体同步

- `docs/plan/todo.md`（Phase 62 进度表与 15 条原子条目）、`docs/plan/roadmap.md`（§1 当前态 + 阶段表 Phase 62 行）、`docs/plan/backlog.md`（移出 `1.7.0` 发布行与 V1 / V2 / V4；登记 N1 / N2 / N3；更新 §1.8 下游行）、`docs/design/governance/index.md`、`.session`（含 `current-task.yaml` 的 `active_plan`）同批更新。
- 审计状态：`2026-12-12` 发版前 UI / 安全审计已回写；发布前 `check:audit-gate` 须保持通过。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| HEAD 周回归 run `48924046808` 未完成或失败 | 发布条目阻塞；失败面修复后重跑，不降级发布 |
| `semantic-release` 26 首次真实 OIDC 发布未验证 | 保留回退 25 的处置时间；失败按发布指南留痕，不在窗口反复试错 |
| `Select` `class` / `style` 落点变更被下游读成破坏性变更 | 发布说明与升级指南显式列出，给出 `:deep(.caomei-select)` / token 迁移写法；`check:consumer-impact` 复核 breaking 0 |
| 视觉基线重冻结成本超预期 | 按 M3-4 → M4-2 → M5-2 顺延验证项；每批记录 before / after，禁止「只改代码不复查」 |
| 下游复验覆盖不足 | `momei` 关键流 / 视觉优先；`caomei-auth` 视觉受 `minimumReleaseAgeExclude` 限制、`dependfix` 无 e2e，按未覆盖项登记风险 |
| 15 条接近建议上限 | 发布条目优先；视觉项按主线顺序推进，超容量时顺延验证项并留痕 |
