# Phase 54 归档批次：宽屏与文档体验、对比度方案、跨内核与移动取复证

> 时间：2026-12-05
> 性质：**阶段归档**。交付信息唯一去处为 [待办归档](../../plan/todo-archive.md) 与 git 历史；本记录承载归档动作、交付对账、载体同步、Review Gate 与遗留。
> 范围：原登记 [Phase 54](./2026-12-04-phase54-registration.md) 8 条主线 / 18 条原子条目（含 [范围增补](./2026-12-04-phase54-scope-amendment.md)）；本阶段**不发布**，`latest` 维持 `1.5.0`，`1.6.0` 继续积压。

## 1. 交付对账

| 主线 | 条目 | 提交 | 结论 |
| :--- | :--- | :--- | :--- |
| M1 宽屏与 `xl` 评估（2） | M1-1 `xl` 立项包；M1-2 宽屏影响面 | `aec22566` / `292ce92a` | 已交付；只评估，不实现 |
| M2 文档站体验（2） | M2-1 单 Demo 抽屉方案；M2-2 文档审计 | `d06ecf7f` / `3af0973d` | 已交付；M2-2 抽检 20 页，0 修复 |
| M3 默认边框对比度方案（2） | M3-1 8 处必需面方案；M3-2 基线成本 | `ab2421dd` / `f19bbe28` | 已交付；只评估，不改 token |
| M4 跨内核定向回归（3） | M4-1 Firefox；M4-2 WebKit；M4-3 汇总入口 | `cb524c1f` / `ec3aa830` / `371dd01d` | 已交付；8/8 通过 |
| M5 移动端四候选取复证（2） | M5-1 复证；M5-2 Backlog 回填 | `3e9ab0fd` / `ce670047` | 已交付；四项维持延后 |
| M6 默认边框必需面修复（3） | M6-1 8 处实现；M6-2 基线 + 中文；M6-3 英文 + 主题 | `b52fe1b4` / `069b7f95` / `5377b576` | 已交付；亮 3.41 / 暗 3.49 |
| M7 单 Demo 抽屉 P2（3） | M7-1 注册表；M7-2 路由；M7-3 注入交互 | `3bdc2de1` / `b3b3c405` / `b4b60598` | 已交付；四档与探针通过 |
| M8 跨内核固定 CI（1） | M8-1 `Cross-browser` job | `0e1f9faf`（PR #112 squash） | 已交付；runner 首跑全绿 |

- 规划与修复提交：`15db71d0`（范围增补）、`b8d3c04c`（契约注释）、`1a495a1c`（末尾换行）、`46d0a35b`（预览页组件化）、`0ff72b5a` / `0cd53bd4` / `45a77b27` / `0ee5a9b3`（状态回填）。
- 构成对账：**8 条主线 / 18 条原子条目**（2 + 2 + 2 + 3 + 2 + 3 + 3 + 1 = 18），全部 `已交付`。

## 2. 质量门

- `pnpm verify` 链路中的 lint / typecheck / 4282 例单测 / build / docs build / governance 全绿（Phase 54 执行期读数）。
- CI（`0ee5a9b3`）：Test `47352084220`（Quality / Test & Build / Visual / 三条 Interactive E2E / **Cross-browser** 全 success）、Deploy `47352084400`、Security Alerts `47352084370`、TODO `47352084146`、CodeQL `47352081176` 全 success。
- 跨内核：`pnpm test:e2e:cross-browser` 本地 8/8；PR #112 与 master 首跑均通过。
- 视觉基线：54 张全量通过；M6 预期 4 张未触发重冻结（差异低于双轴容差），以计算样式 + 契约补足。

## 3. Review Gate

| 条目 | 轮次与结论 | 备注 |
| :--- | :--- | :--- |
| M1-1 | R1 Pass（4W / 3S） | 提交前收口 |
| M1-2 | R1 Reject（1B / 2W / 3S）→ R2 Pass | 英文承载漏项 |
| M2-1 | R1 Reject（1B）→ R2 Reject（2B）→ R3 Pass | 注册表落点、329/608、成本 |
| M2-2 | R1 Pass（0B / 2W / 4S） | 读数 / 脚本名 / 摘要收口 |
| M3-1 | R1 Reject（2B / 3W / 2S）→ R2 Pass | 8 处必需面、算术、grip |
| M3-2 | R1 Pass（0B / 2W / 3S） | B 张数 / 成本加法 |
| M4-1 | R1 Pass（0B / 2W / 2S） | 双向隔离、方向断言 |
| M4-2 | R1 Pass（0B / 2W / 3S） | 判定口径、未覆盖面 |
| M4-3 | R1 Pass（0B / 3W / 3S） | iframe 误植、reduce |
| M5-1 | R1 Reject（1B / 4W / 1S）→ R2 Pass | 索引矛盾 |
| M5-2 | R1 Reject（1B / 1W / 3S）→ R2 Pass | 过期句、触发支 |
| M6-1 | R1 Pass（0B / 4W / 3S） | 契约判别力、transfer 探针 |
| M6-2 | R1 Reject（2B / 5W / 3S）→ 修复后 Pass | 链接、插值、计数 |
| M6-3 | R1 Reject（1B / 1W / 1S）→ R2 Pass | 上游链接 |
| M7-1 | R1 Pass（0B / 5W / 3S） | index 尾斜杠、守卫测试 |
| M7-2 | R1 Reject（2B / 4W / 4S）→ R2 Pass | SSR 错误态、外壳 |
| M7-3 | R1 Reject（2B / 7W / 4S）→ R2 Reject（1B）→ R3 Pass | 四档、探针证据 |
| M8-1 | R1 Pass（0B / 2W / 3S） | 文档门禁、失败取证 |
| 范围增补 | R1 Reject → R2 Reject → R3 修复后收束 | 容量理由、18 条计数 |
| 归档批次 | R1 Reject（2B / 3W / 5S）→ R2 Pass | 419→421、roadmap §1、.session、recurring |

## 4. 载体同步

- `todo.md`：清空 Phase 54 状态句 / 进度表 / 条目表，改为「当前无进行中阶段」。
- `todo-archive.md`：Phase 54 块入窗；Phase 49 迁入深度归档；主窗口 Phase 50 ~ 54。
- `archive/todo-archive-phases-49.md`：Phase 49 机械迁出（链接深度 `../` → `../../`，同目录 `./` → `../`）。
- `archive/index.md`：新增 phase-49 行与迁出时点。
- `roadmap.md`：§1 当前态、Phase 54 行、§5 深度归档与压缩记录。
- `governance/index.md`：本归档记录入索引。
- `recurring.md`：第 58 轮门槛复核。
- `.session`：切到「无进行中阶段」。

## 5. 未覆盖边界

- `xl` / RTL 只评估，未实现；1535 边界未逐像素验证。
- 边框只修 8 处必需面，未改全局 `color-border`；ProgressBar / Password 轨道维持装饰豁免。
- 跨内核仅 4 条代表路径，不含真机 Safari / iOS、UA / 触摸 / DPR、全量 E2E、视觉基线。
- 单 Demo 预览 iframe 不模拟 UA / 触摸 / DPR；`/preview` 不在 axe 固定矩阵；示例 608 模块全量懒加载。
- M2-2 抽检 20 页，非全部 101 个组件页。
- M5 四项候选仍不满足三条标准，维持延后 / 配方优先。

## 6. 遗留与后续候选

- `xl` 立项、RTL、`1.6.0` 发布、7 语母语审校、真机验收、跨内核扩面见 [Backlog](../../plan/backlog.md)。
- 边框全局 3:1 若未来立项，按 M3-1 方案 B 分批并重冻结基线。
- 跨内核固定 job 已落地；后续新增路径优先扩共享 spec。

## 7. 归档 Review Gate

- **R1**：`Reject` —— B1 治理索引行数 419 与权威 421 不一致；B2 roadmap §1 残留三个「上一阶段」且 Phase 53 行缺列表符号。W1 `.session` 未切到无进行中阶段；W2 recurring 第 58 轮缺 §2.1 证据行与 3→4 / 66→67 归因；W3 本记录 RG 待回填。S1–S5 为 Phase 49 链接、迁出时点、m6 记录链接、wisdom 留痕等。
- **修复**：索引 419→421；roadmap §1 改「更早阶段」并修正列表 / 标点；`.session` 切到无进行中阶段；recurring 补 2026-12-05 §2.1 行并归因 Phase 53；`archive/index` 迁出时点补 Phase 54 入窗 / 421 行；Phase 49 的 `.././backlog.md` 归一；m6 记录链接改同目录；块补 wisdom 15 条。
- **R2**：`Pass` —— B1/B2/W1/W2 闭合；R2 仅剩归档记录两行文字（R2 状态对齐、418→419）已在提交前修正。R2-W1 记录 `wc -l` 421 与 `docs:check:line-count` 422 的既有 1 行计数差（历史同源，不阻塞）。
