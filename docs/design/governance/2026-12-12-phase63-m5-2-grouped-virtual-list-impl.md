# Phase 63 M5-2：分组虚拟列表实现

- **时间**：2026-12-12
- **条目**：Phase 63 M5-2（分组虚拟列表实现）
- **性质**：组件扩展 + 单测 + 中英文档 + 示例
- **输入**：[M5-1 设计与契约](./2026-12-12-phase63-m5-1-grouped-virtual-list-design.md)

## 1. 实现

| 变更 | 内容 |
| :--- | :--- |
| `VirtualListProps` | 新增 `groups` / `groupHeaderHeight`（36）/ `stickyGroupHeaders`（true） |
| 分组扁平化 | `[分组头, ...条目] × N`；行键 `g-<key>` / `i-<key>-<local>`；`groups` 优先、`items` 忽略并告警一次 |
| 虚拟化 | 分组模式按扁平行窗口化；`estimateSize` 回调接收组内局部下标，分组头固定 `groupHeaderHeight`，数字 `estimateSize` 作为条目固定行高 |
| 索引语义 | 默认插槽 `index` = 组内局部下标；`scrollToIndex` / `virtualItem.index` = 扁平行下标（类型注释 + 文档 + 示例同步） |
| 粘性头 | 监听视口 `scroll`；取窗口内首个 `end > scrollTop` 的行，判定是否显示顶部浮层；浮层 `aria-hidden` + `pointer-events: none`，高度取 `groupHeaderHeight` |
| 兼容 | 不传 `groups` 时 `virtualOptions` 仍是原 `items` 引用，平面行为不变 |
| 横向 | `groups` + `horizontal` 时忽略分组并告警一次（设计契约） |

实现细节：

- 根节点经 `instance.vnode.el` 取得（`ref` 落在 Reka 组件实例上不能 `querySelector`），再查询 `[data-reka-scroll-area-viewport]` 绑定滚动监听。
- 粘性判定只遍历可视窗口（约 20 行），不做总行数扫描；滚动事件 passive。
- 默认分组头行高通过内联 `height` 与 `groupHeaderHeight` 对齐；自定义 `#group-header` 需自行保持同高（文档）。

## 2. 单测

`src/components/virtual-list/virtual-list.test.ts` 新增 6 例（共 13 passed）：

| 用例 | 断言 |
| :--- | :--- |
| 扁平行渲染 | 分组头 / 条目文本与顺序；虚拟层高度 = 2 × 36 + 3 × 28 |
| 组内下标 | 默认插槽 index 为 0 / 1 / 0，不是扁平行下标 |
| groups + items | items 被忽略，告警 1 次 |
| 全空分组 | 进入空态，无虚拟层 |
| 横向 + groups | 忽略分组进入空态，告警 1 次 |
| 粘性浮层 | 顶部无浮层；`scrollTop=40` 后出现「分组 A」，`aria-hidden`，高 36px |

既有 7 例（窗口计算 / 空态 / SSR）全部保留通过。

## 3. 文档与示例

- `docs/components/virtual-list.md`、`docs/i18n/en-US/components/virtual-list.md`：新增「分组与粘性」；属性表补 3 项；插槽表补 `group-header`；暴露方法标注扁平行下标。
- 新增中英示例 `docs/examples/virtual-list/grouped.vue`（10 组 × 100 条 = 1000 条，粘性头 + 组内下标）。
- M5-1 设计文档修正：`estimateSize` 回调查询接收**组内局部下标**（实现与默认插槽一致；原文「扁平行下标」已更正）。

## 4. 验证与边界

- `vitest`（VirtualList）**13 passed**；`typecheck` / `eslint --max-warnings 0` 通过；docs 守卫通过。
- 未在真实浏览器验证窗口 / 粘性：M5-3 覆盖 1000 条基准、滚动、粘性切换、键盘与视觉基线。
- 平面模式零回归：既有单测与 SSR 用例通过；10k 行 E2E 留 M5-3 复跑。
- 不新增依赖；不改 `InfiniteScroll` / `DragSort` / `TreeVirtualizer`。
