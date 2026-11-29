# Phase 47 M3-3：RichTextEditor 族内核注入改造与文档

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M3-3**。
> 性质：**族级交付记录**。契约与三路径总取证见 [M3-1](./2026-11-30-phase47-m3-1-optional-kernel-contract.md)。

## 1. 交付面

- `CaomeiRichTextEditor` 新增 `kernel?: { MdEditor: Component, config? }`（additive）；注入时使用消费方内核与 `config`，缺省回退 `importOptionalPeer('md-editor-v3')`。
- 注入内核但未提供 `config()` 时，扩展语言注册降级并告警；内置 `zh-CN` / `en-US` 不受影响。
- 样式：注入内核时消费方引入 `md-editor-v3/lib/style.css`。
- 夹具 / 示例：`test/e2e/fixtures/rich-text-editor-app.vue` 与 `preset-contrast` 的 RTE 段改为注入 `MdEditor` + `config`；中英 RTE 示例同步。
- 文档：`docs/components/rich-text-editor.md`、`docs/i18n/en-US/components/rich-text-editor.md` 的安装 / 样式 / 降级段同步为「浏览器注入内核」；`ComponentApi` 自动带出 `kernel`。

## 2. 验证

- ★ `pnpm check:optional-peer`：五条路径全部构建成功（含注入 kernel）。
- ★ `pnpm exec vitest run src/components/rich-text-editor` → 全部通过（含加载失败降级）。
- ★ E2E desktop：`rich-text-editor-overflow` 1 / 1、`preset-contrast` 3 / 3（含 RTE 注入内核后的挂载）。
- ★ `pnpm build` / `check:build` / `check:nuxt` / `docs:build` → 通过。

## 3. 未覆盖边界

- 未在 webpack / esbuild-only 消费方复验运行期说明符。
- 注入内核但缺 `config` 时扩展语言回落中文；该路径以单测覆盖，未做浏览器专项。
