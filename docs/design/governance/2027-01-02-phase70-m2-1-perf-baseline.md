# Phase 70 M2-1（C1）：性能基线校准与探针加固

- **时间**：2027-01-02
- **条目**：Phase 70 M2-1（C1 性能基线加固：首屏 / 长列表 / JS / CSS 预算，不破坏现有预算与探针）
- **依据**：[Phase 70 登记批次](./2027-01-02-phase70-registration.md) §2；[2027-01-01 下一阶段规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md) C1；[测试规范 §6.4](../../standards/testing.md)；`scripts/release/mobile-perf-budget.json`
- **边界**：本批仅校准基线、加固探针日志与移动档执行；**未修改预算阈值**（`mobile-perf-budget.json` 未改）、未新增依赖、未改 CI workflow / 未接入阻断门禁、未改组件运行时代码、不改下游、不 push / 发布。C3（组件级探针）/ C5（CI 门禁）不启动。

## 1. 探针口径与本次加固

- **既有探针**：`pnpm build && pnpm check:mobile-perf` → `scripts/release/check-mobile-perf.mjs` → `test/e2e/mobile-perf.e2e.ts`（夹具 `perf.html`：移动壳层 NavBar / NoticeBar / SearchBar / List + 30 Cell / Button / Tabbar；首屏 FCP/DCL、500 行裸 DOM 列表追加 / 布局、500ms 动画帧、`dist` 整库 gzip JS/CSS）。
- **本次加固（不放宽 / 不新增预算阈值）**：
  1. `scripts/release/check-mobile-perf.mjs`：由仅 `--project=desktop` 改为 `--project=desktop --project=mobile --workers=1`（两支串行执行，避免并发争用 CPU 影响首屏 / 帧间隔读数），同一预算同时校验桌面视口与 Pixel 5 设备描述符 / 390×844 移动视口（`scripts/release/mobile-perf-budget.json` 保持原样）；
  2. `test/e2e/mobile-perf.e2e.ts`：`[mobile-perf]` 日志追加 `environment`（project / Chromium 版本 / viewport / DPR），便于对共享 runner 与设备描述符差异归因；原有断言与阈值不变；
  3. `docs/standards/testing.md` §6.4 同步「desktop + mobile 两 project（`--workers=1` 串行）、环境信息随日志输出」口径。
- **夹具边界（未改）**：轻量壳层页；长列表为裸 DOM 500 行（非库组件 / 虚拟列表）；不做移动 CPU 降速、真机触摸 / `dvh`、内存峰值、真实 RUM；首屏含 headless 启动 / Vite 首次编译方差。

## 2. 基线读数（2027-01-02，HEAD = `24e8629e`；代码树等同 B1 代码提交 `37da3be8`，本机 headless Chromium 160.0.8195.19）

运行命令：`pnpm build && pnpm check:mobile-perf`（`--workers=1`，每轮依次执行 mobile 390×844 DPR 2.75 与 desktop 1280×800 DPR 1 两支；重复 3 次，每次两支均通过）。

| 指标（整库 `dist` gzip 口径） | 预算 | desktop 3 次读数 | mobile 3 次读数 | 中位数（desktop / mobile） | 预算余量 |
| :--- | --: | :--- | :--- | :--- | :--- |
| 首屏（FCP，ms） | ≤ 6000 | 364 / 404 / 400 | 2660 / 2620 / 2668 | **400 / 2660** | ≥ 56%（按最差档 2660 ms，余约 3340 ms） |
| 长列表追加（500 行，ms） | ≤ 100 | 1 / 1 / 1 | 1 / 1 / 1 | **1 / 1** | 约 99% |
| 长列表布局（ms） | ≤ 100 | 5 / 5 / 5 | 5 / 7 / 5 | **5 / 5** | 约 95% |
| 动画帧数（500 ms） | ≥ 20 | 32 / 31 / 31 | 31 / 31 / 32 | **31 / 31** | 下限 +11 帧 |
| 最大帧间隔（ms） | ≤ 80 | 16.8 / 16.8 / 16.8 | 16.8 / 16.7 / 16.7 | **16.8 / 16.7** | 约 79% |
| JS 包体（整库 dist gzip，KB） | ≤ 430 | 411.1 / 411.1 / 411.1 | 411.1 / 411.1 / 411.1 | **411.1** | 18.9 KB（4.4%） |
| CSS 包体（整库 dist gzip，KB） | ≤ 160 | 149.3 / 149.3 / 149.3 | 149.3 / 149.3 / 149.3 | **149.3** | 10.7 KB（6.7%） |

- **串行后的方差观察**：`--workers=1` 串行执行后，mobile 首屏 2620–2668 ms（极差 48 ms，约中位 1.8%）、desktop 首屏 364–404 ms（极差 40 ms）；mobile 档先运行、承担 Vite 首次编译 / 启动预热，desktop 档随后复用已编译模块，故 desktop 首屏显著低于 mobile；该差异属运行顺序 / 预热现象，**不代表 desktop 快于移动端的真实设备性能**，基线归因以 mobile 档为准。长列表 / 帧 / 整库 gzip 包体读数稳定（包体为构建产物确定值）。
- **预算判断**：**本批不改任何既有阈值**。JS / CSS 整库 gzip 余量约 4.4% / 6.7%，属需持续关注项；首屏 / 长列表 / 帧阈值偏宽，是否收紧须待稳定 runner 上多轮基线 + 用户批准（本批只留归因与建议，不静默调整）。

## 3. 探针评估与建议（不自动实施）

- **观察**：现有探针能拦住包体膨胀、长列表脚本退化与帧间隔异常；首屏受本机方差影响，不宜单独作为紧阈值；`dist` 整库 gzip 乘积口径对按需拆分的收益不敏感（按需事件将在 C2 审计包体贡献）。
- **建议（后续另批 + 用户批准）**：
  1. 在稳定 runner / 固定环境上采集多轮基线后，再讨论是否收紧首屏 / 长列表 / 帧预算，并以 PR 或周回归记录留痕；
  2. C3（组件级场景：长 Select 选项 / DataTable 分页 / VirtualList 滚动）可作为下一轮探针增强候选，当前**未启动**；
  3. C5（把性能探针接入 PR / release 阻断门禁，需改 `.github/workflows/*`）**未授权、未实施**；
  4. 移动端真实设备 / CPU 降速 / RUM 仍不在探针内（真机属 B3 / Backlog 条件项，未启动）。
- **与下游关系**：下游 `momei` / `afdian-linker` 有独立应用级性能门禁与 CWV；本仓探针为**夹具级可重复烟测**，不替代下游应用 RUM，也不修改下游配置。

## 4. 验证

- `pnpm build` exit 0（日志 `/tmp/opencode/20270102-p70-c1-build.log`）。
- `pnpm check:mobile-perf`（`--workers=1` 串行）连续 3 次 exit 0（每次 desktop + mobile 两支均通过；读数见 §2）。
- `pnpm verify:static` exit 0、`pnpm test` 全量通过（见任务回执 / 变更后复跑）、`docs:check`、`governance:check`、`lint-md`、`git diff --cached --check`、`check-staging-hygiene` 通过（本批不新增运行时依赖）。
- 未改 `scripts/release/mobile-perf-budget.json`；未改 `.github/workflows/**`；未改组件源码 / 公共 API；未 push / 发布。

## 5. 残余与后续

- 首屏阈值偏宽、受 headless 方差影响；稳定 runner 多轮基线待后续采集。
- 组件级性能探针（C3）、CI 性能门禁（C5）未启动，需用户另行授权。
- 真机 / 低端机 / RUM 仍属外部条件项；`afdian-linker` 性能脚本 TTFB 空闲复测属下游只读事项（A1/C4），本阶段不修改下游。

## 6. Review Gate

见独立 Review Gate 工件 `artifacts/review-gate/2027-01-02-phase70-m2-1-perf-review.md`（结论以工件为准）。

## 7. 提交与载体

- 本条目独立本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`、`docs/plan/todo.md`（M2-1 已交付、M2 1 / 1 已闭环）、`docs/standards/testing.md`。
