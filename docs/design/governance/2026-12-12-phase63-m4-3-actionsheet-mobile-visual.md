# Phase 63 M4-3：`ActionSheet` 移动端 / E2E / 视觉回归

- **时间**：2026-12-12
- **条目**：Phase 63 M4-3（`ActionSheet` 移动端 / E2E / 视觉回归）
- **性质**：真实浏览器回归 + 视觉基线新增
- **输入**：[M4-2 实现](./2026-12-12-phase63-m4-2-actionsheet-height-impl.md)（`d182183c`）

## 1. E2E（`test/e2e/action-sheet-heights.e2e.ts`）

夹具：`#action-sheet-tier` 四档入口（sm / md / lg / 60vh）共用同一条目表。

| 视口 | sm | md | lg | 60vh |
| :--- | :-: | :-: | :-: | :-: |
| 1280×800 | 320 | 420 | 560 | 480 |
| 768×1024 | 320 | 420 | 560 | 614.4 |
| 390×844 | 320 | 420 | 560 | 506.4 |
| 320×568 | 320 | 420 | 511.2 | 340.8 |

- 断言口径：面板高度 = `min(90dvh, 档位值)`（±1px）、贴底、落在视口内、无横向溢出、底部内边距 ≥16px（安全区回退）。
- 默认形态零回归：`#action-sheet-open`（未传 `size` / `height`）在 1280×800 实测 **420px**，内容层带 `caomei-drawer__content--md`。
- `sm` 档（320px）在 390×844：正文 `scrollHeight > clientHeight`、`overflow-y: auto`，取消项可见可点并关闭面板。
- 结果：**18 passed**（`--project=desktop`，用例内切换视口）。

## 2. 视觉基线

| 基线 | 尺寸 | 覆盖 |
| :--- | :--- | :--- |
| `action-sheet-md-light.png` / `-dark.png` | 1280×420 | 默认档（420px）外观，亮 / 暗 |
| `action-sheet-lg-light.png` / `-dark.png` | 1280×560 | `lg` 档外观，亮 / 暗 |

- 形态轴 `MIN_FORM_AXIS` 8 → **10**。
- 正常复跑：`-g "ActionSheet@"` → **4 passed**。
- 负向对照：`VISUAL_NEGATIVE_CONTROL=1` 同过滤 → **4 failed**（注入 `.caomei-action-sheet__item { padding-left: 24px !important; }`，四张基线均 diff）。

## 3. 结论

- 多档高度在桌面 / 平板 / 手机四档视口均按 `min(90dvh, 档位值)` 生效；默认 420px 形态零回归（高度、类名、视觉基线三重锁定）。
- 滚动、安全区回退、取消项常驻与关闭行为保持既有契约。
- 移动端矩阵以用例内视口切换覆盖 320 / 390 / 768 / 1280；未做真机验收（阶段非目标）。

## 4. 未纳入面

- 真机 `dvh` 地址栏收展、刘海 / home indicator 实际让位（模拟环境安全区为 0）。
- `height` 传入非常规 CSS 值（如 `calc()` 依赖字体度量）的像素读数；合法 `calc()` 由浏览器解析，契约只保证传递给 Drawer 的上限变量。
- 全量 `test:visual`（M6 收口复跑）。

## 5. 边界

- 不改变 Drawer / ActionSheet 默认样式；只新增测试与基线。
- 基线随用例同提交；重冻结须在治理记录留痕。
