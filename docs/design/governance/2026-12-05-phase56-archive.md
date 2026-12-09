# Phase 56 归档批次：1.6.0 发布收口、通用虚拟列表与 UI 一致性

> 时间：2026-12-05
> 触发：用户确认「可以发布」后完成 `1.6.0` 发布、版本同步与三仓复验，进入阶段收口。
> 性质：**阶段归档批次**。范围与验收口径见 [Phase 56 登记批次](./2026-12-05-phase56-registration.md) §1 / §2。
> 基线：`v1.5.0` → `v1.6.0`；`master` = `1389e2a3`（归档前）。

## 1. 交付对账

- **4 条主线 / 13 条原子条目全部交付**（构成对账 4 + 4 + 4 + 1 = 13）。
- `1.6.0` 已发布（`latest`）；发布范围按用户指令包含 Phase 56 增量（登记 §4 执行修正）。

| 条目 | 交付 | 提交 / 证据 | Review Gate |
| :--- | :--- | :--- | :--- |
| M1-1 发布前门槛与 API 差分 | 完成 | `bef6293c` / `2fc3c314`；verify 4319 例、覆盖率 91.06 / 83.32 / 93.44 / 90.43、API 差分无破坏 | R1 Reject → R2 Pass |
| M1-2 `1.6.0` CI 发布与发布后校验 | 完成 | Release run `47508584700`；`v1.6.0` @ `72fc872b`；tarball / 安装冒烟通过 | R1 Reject → R2 Pass（发布记录） |
| M1-3 版本句 / CHANGELOG / 文档站同步 | 完成 | `docs:check:version` 1.6.0；CHANGELOG 随 `72fc872b`；文档站 `47510776498` success | 并入发布记录 R1 Reject → R2 Pass |
| M1-4 三仓下游复验 | 完成 | `downstream-compat` `47509707526`：caomei-auth / dependfix typecheck·build success；momei critical 失败（未传 kernel） | 并入发布记录 R1 Reject → R2 Pass |
| M2-1 虚拟列表形态与依赖取证 | 完成 | `859af8a4` | Pass（quick） |
| M2-2 实现与导出 | 完成 | `15e2c1ea` | R1 Reject → R2 Pass（standard） |
| M2-3 文档 / 示例 / 登记面 | 完成 | `aac89205` / `24ee31f0` / `cd3e7610` | R1 Reject → R2 Pass（quick） |
| M2-4 单测 / E2E / 性能与视觉回归 | 完成 | `e956cfe0` | Pass（quick） |
| M3-1 Combobox 图标命中区 | 完成 | `5429ce23` | Pass（quick） |
| M3-2 示例 placeholder-as-label AST 守卫 | 完成 | `b2f39427` | R1 Reject → R2 Pass（quick） |
| M3-3 首页 `<main>` landmark | 完成 | `141e54b1` | Pass（quick） |
| M3-4 动效 P2 / P3 回收 | 完成 | `dc67e7ba` | Pass（quick） |
| M4-1 阶段收口与第 61 轮门槛复核 | 完成 | 本记录 + `recurring.md` 第 61 轮 | 本批审计 |

## 2. 质量门与发布

- **质量门**：`pnpm verify` 242 文件 / **4319** 例；覆盖率 91.06 / 83.32 / 93.44 / 90.43；a11y 115；E2E desktop 486 passed / 6 skipped（2 个 Combobox 用例因分提交暂存临时摘除夹具，恢复后 2/2）；`VirtualList` mobile + tablet 10/10；`test:visual` 59/59；`capture:styles` 398 项 0 差异。
- **API 差分**：1.5.0 → 1.6.0 声明文件 319 → 350、导出 550 → 591；无删除 / 重命名 / 成员删除 / required 收紧。
- **发布**：`Release` run `47508584700` success；`1.6.0` / `latest`、tag `v1.6.0`、GitHub Release、registry tarball（783 文件 / 496.4 kB）、临时安装冒烟通过。详见 [M1-2 记录](./2026-12-05-phase56-m1-2-1.6.0-release.md)。
- **版本同步**：README 中英 / roadmap / `docs:check:version` 均为 1.6.0；CHANGELOG 由 semantic-release 生成并回推；文档站手动部署 `47510776498` success。详见 [M1-3 记录](./2026-12-05-phase56-m1-3-version-sync.md)。
- **下游**：`caomei-auth` / `dependfix` typecheck·build success（关键流 / 视觉未配置）；`momei` 移动端编辑器失败，根因为未传可选 peer `kernel`。发布说明与 GitHub Release 正文已补迁移要求。详见 [M1-4 记录](./2026-12-05-phase56-m1-4-downstream-reverification.md)。
- **推送 CI**（`cf540560`）：Test / Deploy / Security / CodeQL / TODO 全 success；周回归 `47501250265` success（E2E 3 个 `mobile-perf` 缺 `dist` 非阻断失败，7 flaky 重试通过）。

## 3. 长期任务

- 第 61 轮门槛复核（2026-12-05）：待执行批次 0；条件触发 1 项维持（表单控件公共 props 契约）；`capture:styles` 398 项 0 差异。详见 [`recurring.md`](../../plan/recurring.md) §3。

## 4. 载体同步

- `todo.md`：清空当前阶段状态句 / 进度表 / 条目表，声明「当前无进行中阶段」。
- `roadmap.md`：§1 当前态（`1.6.0` 已发布、无进行中阶段）、Phase 56 行标记完成并链归档、§5 归档索引。
- `todo-archive.md`：Phase 56 块入窗；Phase 51 迁入深度归档（主窗口回到 Phase 52 ~ 56 五块）。
- `archive/index.md`：新增 phase-51 行与迁出时点。
- `governance/index.md`：本归档记录行。
- `.session`：两份文件切到「无进行中阶段」。

## 5. 未覆盖边界与遗留

- **momei 内核迁移**：`CaomeiRichTextEditor` / `CaomeiChart` 浏览器构建必须传 `kernel`；momei 未落地，需在其仓库接入后重跑下游复验。
- **周回归基础设施**：E2E job 未先 `pnpm build`，`mobile-perf` 3 个用例因缺 `dist` 非阻断失败；再评估触发 = 下次维护 workflow 或连续两周失败。
- **安全告警**：Dependabot `glob` #85（medium）/ `minimatch` #86（low）可暂缓；再评估触发 = 依赖升级窗口 / 升为 high·critical。
- **真机验收**：iOS `dvh`、触摸惯性、OTP 自动填充、拖拽 / 捏合手感仍无真机。
- **国际化**：新增 7 语未做母语审校；`nl` / `vi` / `th` 编辑器与 `id` 图表缺包回落。
- **跨内核 / RTL**：跨内核仅定向 spec；RTL 未实现。
- **视觉基线**：`VirtualList` 未纳入采样面，未重冻结。

## 6. 归档动作

- Phase 56 完整块迁入 [`todo-archive.md`](../../plan/todo-archive.md) 近线窗口（点时口径）；Phase 51 迁入 [`archive/todo-archive-phases-51.md`](../../plan/archive/todo-archive-phases-51.md)。
- 阶段交付权威记录仍为本目录各治理记录；深度归档只保存迁出的原始正文。
