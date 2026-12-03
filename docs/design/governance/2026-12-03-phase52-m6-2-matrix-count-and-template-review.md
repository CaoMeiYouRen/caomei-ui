# Phase 52 M6-2：矩阵计数与模板口径复核

> 时间：2026-12-03
> 性质：**只读复核**。复跑矩阵计数守卫与三项模板串档检查；有命中则修正，零命中记录结论并闭环。
> 前置：[M6-1 矩阵余量](./2026-12-03-phase52-registration.md) 已补齐 11 页，矩阵当前 **98 行**；上一轮口径见 [Phase 51 M5-2](./2026-12-03-phase51-m5-2-matrix-template-review.md)。

## 1. 计数守卫

| 检查 | 命令 | 结果 |
| :--- | :--- | :--- |
| 中英矩阵计数 | `node scripts/docs/check-mobile-matrix-counts.mjs` | **通过**：总数 / §3 模式 / 无专属规则 / 已知缺口 / 对账句与表内一致 |

读数（表内实际）：98 行 = 70 行 §3 模式 + 28 行无专属规则；中英一致。

## 2. 三项模板串档检查

| 检查 | 命令 | 结果 |
| :--- | :--- | :--- |
| 模板串档：`默认 max-width token` | `rg -n "默认 max-width token" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md` | **0 命中** |
| 模板串档：`inline-flex` 误写成布局 | `rg -n "inline-flex" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md` | **0 命中** |
| `width:100%` 是否只出现在字段类 | `rg -n "width: ?100%" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md` | **5 行（中英各 5 处）**：`input-otp` / `slider` / `tag-group` / `tags-input` / `textarea`，均为字段类；`tag-group` 写的是 `max-width: 100%`（根容器换行约束），不是字段宽度串档 |

**判定**：三项均无串档。第三项的 5 行全部属字段类（`tag-group` 为 `TagGroup` 字段族的根容器宽度约束），无需修正；`slider` 的 120px 下限、`input-otp` / `tags-input` / `textarea` 的 100% 字段宽均与根样式一致。

## 3. 新增 11 行与组件根样式对照

| 行 | 矩阵写法 | 根样式取证 | 结论 |
| :--- | :--- | :--- | :--- |
| `picker` | 列宽固定 6rem × 列数；3 列在 320 撑出 | `picker.vue:75` `inline-flex`；`picker-column.vue:90` 列宽 6rem | 一致 |
| `qrcode` | 定尺寸（默认 160px） | `qrcode.vue:11` `size: 160` | 一致 |
| `splitter` | 根宽高 100%，面板 `min-width: 0` + 内部滚动 | `splitter.vue:152` `width: 100%`；`splitter-panel.vue:80-82` | 一致 |
| `statistic` | 数值 `overflow-wrap: anywhere` 断行 | `statistic.vue:168` | 一致 |
| `sticky` | `position: sticky` 由包含块限定 | `sticky.vue:156` | 一致 |
| `tag-group` | 值片换行 + 单项省略 | `tag-group.vue:60` `flex-wrap: wrap`；`tag-group-item-text.vue:18-19` | 一致 |
| `tour` | 卡片 `min(20rem, 100% − 2×space-4)` + 内部滚动 | `tour.vue:612-615` | 一致 |
| `tree` | 标签省略号 | `tree.vue:253` | 一致 |
| `tree-select` | 面板 `min-width: 12rem` / `max-height: 16rem` | `tree-select.vue:269-270` | 一致 |
| `tree-virtualizer` | 默认高度 20rem + 内部滚动 | `tree-virtualizer.vue:15` / `:187` | 一致 |
| `watermark` | 水印层 `inset: 0` | `watermark.vue:304` | 一致 |

## 4. 结论

- 计数守卫通过；三项模板串档检查零命中（第三项 5 行均为字段类，非串档）。
- 新增 11 行与组件根样式逐行一致，**无需修正**。
- 本条不新增守卫：计数由 `check-mobile-matrix-counts` 持续覆盖；模板串档属人工语义复核，保留现有三项检查作为复核清单。
- 复核面：矩阵 98 行中与「默认宽度 / 行内布局 / 字段宽度」相关的写法，以及 M6-1 新增的 11 行；未重审全部 98 行的文案语义。

## 5. 复算

```bash
node scripts/docs/check-mobile-matrix-counts.mjs
rg -n "默认 max-width token" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md
rg -n "inline-flex" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md
rg -n "width: ?100%" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md
```
