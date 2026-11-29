# Phase 47 M3-2：Chart 族内核注入改造与文档

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M3-2**。
> 性质：**族级交付记录**。契约与三路径总取证见 [M3-1](./2026-11-30-phase47-m3-1-optional-kernel-contract.md)。

## 1. 交付面

- `CaomeiChart` 新增 `kernel?: { VChart: Component }`（additive）；注入时直接使用消费方内核，缺省回退 `importOptionalPeer('vue-echarts')`。
- 图表语言包：注入内核时由消费方导入并注册（`echarts/i18n/*`），组件不再动态注册；未注入时仍走运行期说明符并回落内置语言。
- 样式：注入内核时消费方引入 `vue-echarts/style.css`；未注入时组件不加载样式。
- 夹具 / 示例：`test/e2e/fixtures/app.vue`、`chart-theme-chart.vue` 与中英 3 个 chart 示例均改为注入 `VChart`；新增 `#chart-no-kernel` 失败占位面。
- 文档：`docs/components/chart.md`、`docs/i18n/en-US/components/chart.md` 的安装 / 样式 / 语言段同步为「浏览器注入内核」；`ComponentApi` 自动带出 `kernel`。

## 2. 验证

- ★ `pnpm check:optional-peer`：未安装 / 已安装 × 使用 / 未使用 + 注入 kernel 五条路径全部构建成功。
- ★ `pnpm exec vitest run src/components/chart` → 全部通过（含加载失败降级）。
- ★ E2E desktop：`chart` 3 / 3、`chart-theme` 3 / 3、`preset-contrast` 3 / 3（含注入内核后的实际绘制）。
- ★ 未注入面：`#chart-no-kernel` 渲染 `role="alert"` 占位、无 canvas，控制台告警含安装命令与 kernel 提示。
- ★ `pnpm build` / `check:build`（24 exports）/ `check:nuxt` → 通过；`docs:build` → 通过。

## 3. 未覆盖边界

- 非内置语言（ja / ko 等）在注入内核时需要消费方注册，E2E 只覆盖内置 EN / ZH。
- 未在 webpack / esbuild-only 消费方复验运行期说明符。
