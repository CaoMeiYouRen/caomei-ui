# Phase 47 M5-2：Collapsible 文档、示例与 E2E

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M5-2**。
> 性质：**文档与回归交付记录**。

## 1. 交付面

- **组件页**：`docs/components/collapsible.md`、`docs/i18n/en-US/components/collapsible.md`，含属性 / 事件 / 插槽 / 样式变量表与 `ComponentApi`。
- **示例**：`docs/examples/collapsible/{basic,controlled,disabled,custom-trigger}.vue` 与英文镜像，共 4 对。
- **登记面**：
  - 侧栏：`docs/.vitepress/config.ts` 中英「基础与布局 / Basics & Layout」；
  - 总览：`docs/components/index.md` 与英文总览两处列表；
  - 组件设计 §5：`docs/design/components.md` 新增 Collapsible 行（**已实现**）；
  - 画廊：`docs/.vitepress/showcase-registry.json` 新增 Collapsible（示例 `collapsible/basic.vue`）。
  - **locale 台账**：Collapsible 无内建文案键，`docs/components/locale.md` 与英文镜像无需新增；`check:locale-ledger` 不受影响。
- **a11y 夹具**：随 M5-1 已加入 `test/a11y/fixtures.ts`（预算 97 → 98）。
- **E2E**：`test/e2e/collapsible.e2e.ts` 5 例（非受控开合、受控同步、禁用、键盘、卸载与 label 语义）与 `app.vue` 夹具段（追加在 `<main>` 末尾）。

## 2. 验证

- ★ `pnpm exec playwright test test/e2e/collapsible.e2e.ts --project=desktop --project=mobile --project=tablet` → **15 / 15 通过**。
- ★ `pnpm exec vitest run src/components/collapsible/collapsible.test.ts` → 11 / 11；`pnpm exec vitest run test/a11y` → 105 / 105。
- ★ `pnpm typecheck` → exit 0。
- ★ `docs:check:structure`（7 组 / 92 组件条目）、`docs:check:config-links`（254 链接）、`check:components-overview`、`check:design-catalog`（53 行 / 92 成员）、`docs:check:showcase`（31 项）、`docs:check:example-refs`（593 引用）、`docs:check:integrity`（756 md）、`docs:check:i18n-parity`（108 对）→ 全部 OK。
- ★ `lint-md`、`stylelint`（组件与 8 个示例）、`eslint --max-warnings 0` → 无输出 / exit 0。

## 3. 边界

- 未在浏览器中逐像素比对折叠动画；E2E 覆盖开合结果与语义，动画由既有 `motion-acceptance` 族承担。
- 画廊只登记 curated 子集，Collapsible 已按 §11 顺序插入「基础与布局」组。
