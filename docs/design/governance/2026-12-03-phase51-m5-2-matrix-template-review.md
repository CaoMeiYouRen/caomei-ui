# Phase 51 M5-2：矩阵模板口径复核

> 时间：2026-12-03
> 性质：**只读复核**。核对移动端就绪矩阵是否存在「模板串档」（同一文案套到不同组件）与口径漂移；命中则修正，零命中则记录结论并闭环。
> 前置：M5-1 已补首批 10 页，矩阵当前 87 行。

## 1. 复核命令与结果

| 检查 | 命令 | 结果 |
| :--- | :--- | :--- |
| 模板串档：`默认 max-width token` | `rg -n "默认 max-width token" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md` | **0 命中** |
| 模板串档：`inline-flex` 误写成布局 | `rg -n "inline-flex" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md` | **0 命中** |
| `width:100%` 是否只出现在字段类 | `rg -n "width: ?100%" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md` | 4 行（中英各 1，共 8 处命中）：`input-otp` / `slider` / `tags-input` / `textarea`，均为字段类默认 100%（`slider` 经 token 可覆盖、带 120px 下限） |

## 2. 四行逐项对照

| 行 | 矩阵写法 | 组件根样式 | 结论 |
| :--- | :--- | :--- | :--- |
| `badge` | 行内盒：内容宽 + 最小宽度（sm / md 16 / 20px，lg 取控件 height-sm token），不随视口缩放 | `badge.vue`：`display: inline-flex`；`--caomei-badge-min-width` / `height` 默认 20px，`--sm` 16px，`--md` 20px，`--lg` 取 `--caomei-control-height-sm` | 一致 |
| `radio-group` | 块级 flex，宽度随容器；选项按内容排布 | `radio-group.vue`：`display: flex`、`flex-direction: column`，无宽度上限 | 一致 |
| `rating` | 行内盒：按图标尺寸 × 数量排布，不随容器拉伸 | `rating.vue`：`display: inline-flex`，图标尺寸由 `--caomei-rating-icon-size` 档位决定 | 一致 |
| `password` | 字段宽 100%，随容器 | `password.vue`：`display: block`、`width: 100%` | 一致 |

## 3. 结论

- 三项模板串档检查均零命中；四行与组件根样式一致，**无需修正**。
- 矩阵计数由 `scripts/docs/check-mobile-matrix-counts.mjs` 持续守卫（行数 / §3 模式 / 无专属规则 / 已知缺口 / 对账句），本条只做人工口径复核，不新增守卫。
- 复核面：矩阵 87 行中与「默认宽度 / 行内布局 / 字段宽度」相关的写法；未逐行重审其余语义，属 M5-1 逐行核对范围。
