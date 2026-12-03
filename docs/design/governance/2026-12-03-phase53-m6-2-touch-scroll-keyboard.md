# Phase 53 M6-2：触摸 / 滚动 / 键盘避让打磨

> 时间：2026-12-03
> 性质：既有移动组件逐项核对 + 两项首批修复；真机未覆盖项显式登记。
> 依据：[M6-1 性能探针](./2026-12-03-phase53-mobile-perf.md) 与 [移动端就绪矩阵](../../guide/mobile-readiness.md)。

## 1. 逐项核对

| 组件 | 触摸反馈 | 滚动 / 惯性 | 键盘避让 | 结论 |
| :--- | :--- | :--- | :--- | :--- |
| `Cell` | 可点击行此前只有 hover / focus，无按下反馈 | 不接管滚动 | 无输入 | **修复**：`:active` 背景反馈 + fast token 过渡 |
| `SearchBar` | 清除 / 取消为原生按钮，命中区由 Input / Button 提供 | 不接管滚动 | 输入聚焦依赖浏览器滚动 | **修复**：根加 `scroll-margin-block`，补窄视口聚焦入视口 E2E |
| `Tabbar` | 条目整块可点，高度 ≥44px | 不接管滚动 | 无输入 | 既有 `safe-area-bottom` 已接入，无需改动 |
| `ActionSheet` | 选项整行可点 | 正文可滚动（既有 E2E 断言滚到底） | 无输入 | 既有 E2E 已覆盖，无需改动 |
| `PullRefresh` | 下拉距离夹取到 `max` | `overscroll-behavior-y: contain` 交还原生滚动 | 无输入 | 既有实现符合口径，无需改动 |
| `SwipeAction` | 动作按钮 ≥44px | 纵向滚动优先，方向锁定失败即交还页面 | 无输入 | 既有实现 + `prefers-reduced-motion` 修复（M3-2） |
| `InfiniteScroll` | 无手势 | 哨兵进入视口触发，不接管滚动容器 | 无输入 | 既有实现符合口径 |
| `DragSort` | 长按拖拽 + 自动滚动 | 拖拽时滚动容器自动滚动；退出即恢复 | 无输入 | 既有实现符合口径 |
| `Textarea` / `Input` | 原生控件 | 页面滚动 | 原生聚焦滚动 | 不额外接管，避免与宿主滚动冲突 |

## 2. 修复项

1. **`Cell` 按下反馈**：`.caomei-cell--button:active:not(:disabled)` / `.caomei-cell--a:active` 使用 `--caomei-color-bg-elevated`，过渡取 `--caomei-motion-duration-fast`；触屏 hover 不可靠，按下阶段必须有即时反馈。
2. **`SearchBar` 键盘避让基础**：根元素增加 `scroll-margin-block: var(--caomei-space-3)`，聚焦时浏览器滚动到输入框会保留上方呼吸空间；窄视口（320×480）聚焦后断言输入框完整落在视口内。

## 3. 验证

- `playwright test test/e2e/mobile-shell.e2e.ts test/e2e/search-bar.e2e.ts --project=desktop`：19/19 通过（含新增「Cell 按下背景反馈」与「窄视口聚焦入视口」）。
- `stylelint` / `eslint` 定向通过。

## 4. 真机未覆盖（继续登记）

- iOS `dvh` 真实收缩与软键盘顶起、Android 触摸滚动惯性、OTP 自动填充、触摸拖拽手感、低端机帧率与内存峰值仍无真机执行；模拟器 / headless 只能证明「有降级通道」，不能替代手感与系统键盘行为。候选与触发条件见 [Backlog §1.5](../../plan/backlog.md)。
