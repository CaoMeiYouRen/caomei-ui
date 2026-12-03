# Phase 53 M6-1：移动端性能探针与预算

> 时间：2026-12-03
> 性质：**夹具级可重复基线**，不是生产 RUM。用于拦住明显回退，不代替真实设备采样。
> 入口：`pnpm build && pnpm check:mobile-perf`。

## 1. 探针构成

| 面 | 采集方式 | 夹具 |
| :--- | :--- | :--- |
| 首屏 | `navigation` / `first-contentful-paint` 计时 | `test/e2e/fixtures/perf.html`（只加载移动壳层：NavBar / NoticeBar / SearchBar / List + 30 Cell / Button / Tabbar） |
| 长列表 | 脚本追加 500 行并强制布局，分别计时追加与布局 | 同一性能夹具的页面内临时节点 |
| 动画帧 | 500ms `translateX` 动画期间的 `requestAnimationFrame` 帧数与最大帧间隔 | 同一性能夹具 |
| 包体 | `dist/**/*.{js,css}` gzip 后总和 | 全量构建产物（整库包体，不是按需 chunk） |

- 预算单一事实源：`scripts/release/mobile-perf-budget.json`。
- 执行器：`scripts/release/check-mobile-perf.mjs` → Playwright desktop 档；超预算非零退出。
- 探针页不进入常规夹具 `main.ts`，只在性能用例中导航到 `/perf.html`，不影响既有 E2E 的页面高度与视觉基线。

## 2. 本次读数（2026-12-03，本机 headless Chromium）

| 面 | 读数 1 | 读数 2 | 预算 |
| :--- | --: | --: | --: |
| 首屏 | 3024 ms | 4380 ms | ≤ 6000 ms |
| 长列表追加（500 行） | 1 ms | 2 ms | ≤ 100 ms |
| 长列表布局 | 8 ms | 11 ms | ≤ 100 ms |
| 动画帧数（500ms） | 31 | 33 | ≥ 20 |
| 最大帧间隔 | 16.8 ms | 16.8 ms | ≤ 80 ms |
| JS 包体（gzip） | 386.4 KB | 386.4 KB | ≤ 430 KB |
| CSS 包体（gzip） | 135.7 KB | 135.7 KB | ≤ 160 KB |

- 首屏读数受 headless 启动与 Vite 首次编译影响，方差约 1.4s；预算取 6s 留出 CI 余量，仍能拦住「页面加载多一个数量级」的回退。
- 长列表与帧读数稳定；包体为整库产物，新增按需组件会进入对应 chunk，预算按整库总量设置。

## 3. 触发与边界

- **触发**：新增运行时依赖、首屏组件显著增重、列表/虚拟化改动、包体策略调整时运行；不进入 `pnpm verify` 常驻链（需要先构建，且首屏受运行环境影响）。
- **未覆盖**：真实设备触摸惯性、iOS `dvh` 展开 / 收起、低端机 CPU 降速、内存峰值、按需 chunk 的首次加载；这些仍需真机读数或 RUM，见 [Backlog §1.5](../../plan/backlog.md) 的真机项。
- **不替代** `check:build`：后者守 exports 产物齐全与体积下限，本探针守运行时首屏 / 长列表 / 帧与整库 gzip 预算。
