# Phase 63 M5-3：分组虚拟列表 E2E / 性能回归

- **时间**：2026-12-12
- **条目**：Phase 63 M5-3（分组虚拟列表 E2E / 性能回归）
- **性质**：真实浏览器回归 + 性能断言 + 视觉基线
- **输入**：[M5-2 实现](./2026-12-12-phase63-m5-2-grouped-virtual-list-impl.md)（`e63ef569`）

## 1. E2E（`test/e2e/virtual-list-grouped.e2e.ts`）

夹具：`#virtual-list-grouped`（10 组 × 100 条 = 1000 条；行高 32 / 分组头 36 / 视口高 288）。

| 用例 | 结果 |
| :--- | :--- |
| 窗口有界 | 可视 DOM 行 **20**（< 100），总高度 **32,360**（10 × 36 + 1000 × 32） |
| 粘性头 | 顶部无浮层；`scrollTop=100` → 分组 1；`scrollTop=3245`（第二组头起点 3236 之后）→ 分组 2；到底 → 分组 10 |
| 首末项 | 滚动到底渲染 `row-999`，回顶渲染 `row-0` |
| 键盘 | `End` 到末项、`Home` 回顶 |
| 性能 | 滚动到底 + 末项可见断言 **< 2s** 通过（端到端含 Playwright 轮询） |
| 移动端 390×844 | 行数有界、无横向溢出、粘性头切到分组 2 |

- 结果：**6 passed**（`--project=desktop`，移动端用例内切换视口）。
- 平面模式零回归：`test/e2e/virtual-list.e2e.ts`（10k 行 / 滚动 / 键盘 / resize / 密度）**5 passed**。

## 2. 视觉基线

| 基线 | 尺寸 | 覆盖 |
| :--- | :--- | :--- |
| `grouped-virtual-list-{light,dark}.png` | 1232×289 | 顶部（真实分组头可见） |
| `grouped-virtual-list-sticky-{light,dark}.png` | 1232×289 | `scrollTop=100` 后的粘性浮层 |

- 形态轴 `MIN_FORM_AXIS` 10 → **12**。
- 正常复跑 `-g "分组虚拟列表"`：**4 passed**。
- 负向对照 `VISUAL_NEGATIVE_CONTROL=1`：**4 failed**（注入 `.virtual-grouped-header` / `.caomei-virtual-list__sticky-header` 左内边距 24px）。

## 3. 期间修复

- **缺陷**：`items` 在类型上是必填 prop，但分组模式不传 `items` 时运行时为 `undefined`，`props.items.length` 抛错导致夹具整页渲染失败（E2E 首次运行 6 failed）。
- **修复**：`items` 改为可选、默认 `[]`（`VirtualListProps.items?: readonly T[]` + `withDefaults`），与 M5-1 契约「分组模式忽略 items」一致；类型放宽向后兼容。
- 修复后：`vitest run src/components/virtual-list/virtual-list.test.ts` → **13 passed**；`playwright test test/e2e/virtual-list-grouped.e2e.ts --project=desktop` → **6 passed**；`playwright test test/e2e/virtual-list.e2e.ts --project=desktop` → **5 passed**。

## 4. 性能预算

- 不新增 `scripts/release/mobile-perf-budget.json` 条目：该预算面向应用级首屏 / 长列表追加，虚拟列表的窗口有界已有 DOM 行数断言（< 100），滚动端到端阈值以 E2E 的 2s 断言承担。
- 读数：288px 视口下渲染 20 行 + 1 个分组头；粘性判定只遍历可视窗口，无全量扫描。

## 5. 未纳入面

- 真机触摸惯性 / 动态 `dvh`（阶段非目标）。
- 动态测量行高（`measureElement`）与粘性切换的组合；M5-2 已注明判定基于虚拟窗口、测量变化下次滚动修正。
- `InfiniteScroll` / `DragSort` 组合实测（设计明确不同容器 / 不组合拖拽）。
- 全量 `test:visual`（M6 复跑）。

## 6. 边界

- 不改变组件默认样式；只新增测试、基线与夹具。
- 基线随用例同提交；重冻结须在治理记录留痕。
