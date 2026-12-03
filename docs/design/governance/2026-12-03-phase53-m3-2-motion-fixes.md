# Phase 53 M3-2：动效首批修正

> 时间：2026-12-03
> 依据：[M3-1 审计](./2026-12-03-phase53-motion-audit.md) §2 的 P1 清单。
> 范围：5 个组件的 hover / focus 状态过渡 + `SwipeAction` 受控动画回归；不新增 token、不改公共 API。

## 1. 修正项

| 组件 | 文件 | 修正 |
| :--- | :--- | :--- |
| `ActionSheet` | `src/components/action-sheet/action-sheet.vue` | 选项与取消按钮补 `background-color` 过渡（base token） |
| `NavBar` | `src/components/nav-bar/nav-bar.vue` | 返回按钮补 `background-color` 过渡 |
| `BackTop` | `src/components/back-top/back-top.vue` | 悬浮按钮补 `color` 过渡 |
| `TagGroup` | `src/components/tag-group/tag-group-item-delete.vue` | 删除按钮补 `background-color` 过渡 |
| `TimePicker` | `src/components/time-picker/time-picker.vue` | 滚轮入口补 `color` 过渡 |

全部使用 `--caomei-motion-duration-base` + `--caomei-motion-ease-standard`；`prefers-reduced-motion: reduce` 下 duration 由 `theme.css` 统一归零，无需逐组件重复媒体查询。

## 2. `SwipeAction` 受控动画回归与真实缺陷

审计时的结论是「常规 120ms 插值、reduce 下关闭」，但补回归时发现 **reduce 分支实际失效**：

- 组件此前把 `transition` 写在内容层的内联 `style` 上；内联声明优先级高于 `@media (prefers-reduced-motion: reduce)` 的 `transition: none`，系统「减弱动态效果」下仍会按 120ms 动画。
- 修正：把过渡移到样式表（`.caomei-swipe-action__content`），拖动中由 `.caomei-swipe-action__content--dragging` 关闭；媒体查询因此重新生效。内联样式只保留 `transform`。

回归用例（`test/e2e/swipe-action.e2e.ts`）分两条路径：

- `reducedMotion: 'no-preference'`：断言 `transition-property` 含 `transform`、时长 > 0，并在受控收起后采样 `start / first / middle / end` 四个位移，要求中间帧离开起点且未到底、最终回到 0。
- `reducedMotion: 'reduce'`：断言 `transition-property = none`、时长 = 0。

同时把既有「点内容收起」步骤改为先等待 400ms（组件对拖动后 350ms 内的补发 click 有抑制），消除对点击耗时的隐式依赖。

## 3. 验证

- `playwright test test/e2e/swipe-action.e2e.ts --project=desktop`：8/8 通过（含两条新动效用例）。
- `eslint` 定向与 `stylelint` 定向通过。
- 测试规范新增「动效回归的双路径」条目，说明内联 transition 覆盖媒体查询的陷阱。

## 4. 未纳入

- `input` 清除按钮 hover（审计次批项）：与命中区 / 颜色同批评估，本批不改。
- P2 硬编码时长与 P3 未声明 reduce 兜底：token 已覆盖实际行为，按后续批次回收。
