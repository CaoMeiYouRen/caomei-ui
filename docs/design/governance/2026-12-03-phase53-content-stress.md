# Phase 53 M1：真实用户内容压力回归

> 时间：2026-12-03
> 范围：M1-1 装置与伪本地化夹具 + M1-2 遮挡 / 对比度 / 边框断言与受检面。
> 入口：`pnpm exec playwright test test/e2e/content-stress.e2e.ts --project=desktop`。

## 1. 装置

| 面 | 实现 |
| :--- | :--- |
| 夹具 | `test/e2e/fixtures/app.vue` 的 `#content-stress`：Alert / NoticeBar / List / SearchBar / Button / Cell / Tag / Paginator 共 8 个外壳 |
| 长文案 | 夹具内直接使用 30–50 字的真实语气文案（含标题、描述、占位、按钮标签） |
| 伪本地化 | `helpers/content-stress.ts` 遍历文本节点：拉丁字符转重音、统一追加「（伪本地化扩展 Pseudo Expansion）」，保留 DOM 结构与事件 |
| 视口 | 320 / 390 / 768 三档 + 390 档根字号 200% |
| 受检面下界 | `MIN_STRESS_SURFACES = 8` |
| 负向对照 | 页面内注入两个重叠盒与一段必然横向裁切的文本，确认 `hasBoxOverlap` / `isTextClipped` 命中 |

## 2. 断言

- 页面与 `#content-stress` 段无横向溢出。
- 8 个组件外壳两两边界盒不重叠（容差 1px）。
- Alert / NoticeBar / List 空态 / 主 Button 的文本块 `scrollWidth / scrollHeight` 不超可视盒。
- 文字对比度按实际合成背景测量，阈值 4.5:1（WCAG AA 正文）。
- NoticeBar 语义边框对比度 ≥3:1（WCAG 非文本）；容器 / 按钮 / 标签边框校验宽度 ≥1 与样式非 `none`。
- 200% 根字号下重复重叠与文本断言。

## 3. 发现的缺陷与处置

| # | 组件 | 现象 | 处置 | 归属 |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `SearchBar` | 伪本地化 / 长取消文案时，取消按钮不换行，320 档把整段撑出 13px | 取消按钮加 `wrap` + `max-width: 50%`；仍保持 flex 不收缩 | 同批修复 |
| 2 | `NoticeBar` | 语义边框使用 30% 色调合成，warning 边框对底色仅 **1.50:1**，低于非文本 3:1 | 边框改用完整色调 token；实测达到 ≥3:1 | 同批修复 |
| 3 | 装饰性边框 | 默认 `--caomei-color-border` 对白底约 **1.24:1**（List / Tag / 次要按钮） | 判定为装饰性边界，不套用 3:1（WCAG 非文本只约束识别组件所需的视觉信息）；只校验可见性；若后续要提升为「必需边界」，须作为全局 token 变更单独评估 | 记录，不在本批改 |

- 前两项均属「能在 M2 / M3 修的首批」之外的新发现，已在 M1-2 当批修复，不遗留。
- 第 3 项是跨组件 token 决策，改动会影响全库视觉基线，本阶段不扩大范围；在[主题与样式](../../design/theming.md) 与 Backlog 中保留评估入口。

## 4. 验证

- `playwright test test/e2e/content-stress.e2e.ts --project=desktop`：5/5 通过（3 档视口 + 200% 缩放 + 负向对照）。
- `eslint` 定向通过；`lint-md` 通过。
