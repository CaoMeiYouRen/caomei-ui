# Phase 59 M3-3 移动端组件多尺寸适配排查（2026-12-08）

- 范围：移动端组件分组 9 个成员（`action-sheet` / `drag-sort` / `nav-bar` / `notice-bar` / `pinch-zoom` / `pull-refresh` / `search-bar` / `swipe-action` / `tabbar`）。
- 方法：文档站逐页在 **320 / 390 / 768** 三档视口打开，读取 `document.documentElement.scrollWidth` 与 `clientWidth`，并对页面内 `.vp-doc [class*="caomei-"]` 检查元素级 `scrollWidth > clientWidth` 与 `overflow-x: hidden/clip` 裁切。
- 复跑命令：`pnpm exec vitepress dev docs --port 5206` 后执行 `node scripts/audit/mobile-matrix.mjs http://localhost:5206`（脚本已入库）。
- 关键读数：27 次页面检查（9 组件 × 3 档）均为 `documentElement.scrollWidth === clientWidth`；元素级裁切 0；`notice-bar` 关闭按钮 `.caomei-hit-target.caomei-notice-bar__close` 的 `scrollWidth/clientWidth = 19/13`；`tabbar` 图标 `.caomei-tabbar-item__icon` 为 30/22。

## 结果

| 组件 | 320 | 390 | 768 | 页面横向溢出 | 裁切 |
| :--- | :-: | :-: | :-: | :-: | :-: |
| `action-sheet` | 正常 | 正常 | 正常 | 无 | 无 |
| `drag-sort` | 正常 | 正常 | 正常 | 无 | 无 |
| `nav-bar` | 正常 | 正常 | 正常 | 无 | 无 |
| `notice-bar` | 正常 | 正常 | 正常 | 无 | 无 |
| `pinch-zoom` | 正常 | 正常 | 正常 | 无 | 无 |
| `pull-refresh` | 正常 | 正常 | 正常 | 无 | 无 |
| `search-bar` | 正常 | 正常 | 正常 | 无 | 无 |
| `swipe-action` | 正常 | 正常 | 正常 | 无 | 无 |
| `tabbar` | 正常 | 正常 | 正常 | 无 | 无 |

## 偏差清单与分流

- **必修：0 项**（无页面横向溢出、无 `overflow` 裁切、无跨档形态破坏）。
- **记录（非缺陷）**：
  1. `notice-bar` 关闭按钮的 24px 命中区由 `.caomei-hit-target` 伪元素实现；`.caomei-hit-target.caomei-notice-bar__close` 实测 `scrollWidth/clientWidth = 19/13`，差值来自伪元素盒外扩展，无裁切，矩阵「已知边界」已注明。
  2. `tabbar` 徽标在图标右上角外溢；`.caomei-tabbar-item__icon` 实测 30/22，条目根节点 `scrollWidth = clientWidth`，不撑宽条目、不产生页面溢出，矩阵「已知边界」已注明。
- 本条目只覆盖 320 / 390 / 768 三档的**布局溢出与裁切**；触摸手感、动画与真机行为未测（360 / 375 / 414 代表分辨率与真机同样不在本条目范围）。真机验收仍按 Backlog §1.5 等待外部条件。

## 结论

移动端 9 个成员在三档视口下均满足「无页面横向溢出、无裁切」；矩阵对应两行由「未单独实测 / —」更新为实测结论。
