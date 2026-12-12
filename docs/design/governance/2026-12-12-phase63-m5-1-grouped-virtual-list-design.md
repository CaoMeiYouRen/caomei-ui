# Phase 63 M5-1：分组虚拟列表设计与契约

- **时间**：2026-12-12
- **条目**：Phase 63 M5-1（分组虚拟列表设计与契约）
- **性质**：只读评估 + 设计契约；不改组件源码
- **输入**：`caomei-todo/docs/design/06-caomei-ui-reevaluation.md` §5（分组虚拟列表 + 粘性）；Phase 63 登记 §2 / §7

## 1. 取证与结论

| 项 | 读数 | 来源 |
| :--- | :--- | :--- |
| 现能力 | 平面窗口化；`items` 只按下标渲染，无分组概念 | `src/components/virtual-list/virtual-list.vue` |
| 行定位 | Reka `ScrollAreaVirtualizer` 把每行绝对定位 + `translateY(start)` | `node_modules/reka-ui` |
| 下游现状 | 一期用 `InfiniteScroll` + 分页；分组头 / 粘性为文档化组合缺口 | `caomei-todo` 06 §5 |

**结论：go（扩展现有 `VirtualList`，不新建组件）**。理由：

1. 分组是「行数据 + 分组头行」的窗口化问题，与现有虚拟化内核同构；新建组件会复制滚动 / 空态 / 滚动条 / 密度契约；
2. 扩展为**纯增量**：不传 `groups` 时行为逐值不变（现有 10k 行 E2E 与单测继续通过）；
3. 粘性头用「视口顶部浮层」实现，不依赖行 `position: sticky`（绝对定位 + transform 的行内无法跨行吸附）；
4. 仍只有单一下游，但用户已纳入本阶段；实现保持最小 API，非「组件化替代下游组合」。

## 2. 数据契约

```ts
interface VirtualListGroup<T> {
  /** 分组稳定键；缺省用分组下标 */
  key?: string | number
  /** 分组头文案；缺省不渲染默认头（仍渲染 `#group-header` 插槽） */
  label?: string
  items: readonly T[]
}
```

| Prop | 类型 | 默认 | 说明 |
| :--- | :--- | :--- | :--- |
| `groups` | `readonly VirtualListGroup<T>[]` | — | 分组数据；提供后进入分组模式，`items` 忽略（两者同时提供时告警一次） |
| `groupHeaderHeight` | `number` | `36` | 分组头行高（px） |
| `stickyGroupHeaders` | `boolean` | `true` | 分组头滚出视口后，在顶部浮层显示当前分组（仅分组模式） |

行扁平化规则：按 `groups` 顺序展开为 `[分组头, ...条目, 分组头, ...条目]`；行键为 `g-<groupKey>` / `i-<groupKey>-<localIndex>`。

## 3. 行为契约

### 3.1 窗口与索引

- 虚拟化按**扁平行下标**窗口化；`scrollToIndex` / `getVirtualItems()` 在分组模式下使用扁平行下标（含分组头行），文档与类型注释同步说明。
- 默认插槽作用域的 `index` 为**组内局部下标**；`virtualItem.index` 为扁平行下标。
- `getTotalSize()` 为全部分组头 + 条目高度之和；`estimateSize` 回调查询在分组模式下接收**组内局部下标**（与默认插槽一致），分组头固定 `groupHeaderHeight`，用户传入的数字 `estimateSize` 作为条目固定行高。

### 3.2 粘性分组头

- 分组头行本身正常渲染（可在滚动中看到）；当**当前分组头已滚出视口顶部**时，根容器内渲染一个 `aria-hidden="true"` 的浮层头，位置 `absolute; top: 0`，高度 `groupHeaderHeight`，背景取主题抬升面。
- 判定：取当前虚拟窗口中第一个 `end > scrollTop` 的行；若该行是尚未滚出的分组头，则不显示浮层；否则显示该行所属分组。
- 浮层不拦截指针（`pointer-events: none`），滚动与点击穿透到视口。
- 不做「下一组头顶起上一组」的推挤动画；切换在分组边界发生，属最小实现，文档明示。
- `stickyGroupHeaders=false` 时不渲染浮层，行为退化为非粘性分组列表。

### 3.3 插槽

| 插槽 | 作用域 | 说明 |
| :--- | :--- | :--- |
| `default` | `item` / `index`（组内）/ `virtualItem` / `measureElement` | 条目行，根必须单元素（沿用既有约束） |
| `group-header` | `group` / `groupIndex` / `virtualItem` | 分组头行，根必须单元素；缺省渲染 `label` |
| `empty` | — | 空态（分组模式：全部组 `items` 为空） |

### 3.4 无障碍

- 根 `role="group"`（可透传覆盖）沿用；分组头默认无角色，浮层头 `aria-hidden`，不重复播报。
- 虚拟化会卸载滚出窗口的分组头，读屏无法靠 DOM 感知「当前分组」；需要语义分组时由使用方在 `#group-header` 内自行承载标题角色，或在行内提供上下文。
- 键盘滚动、焦点保留沿用既有实现（Reka 的焦点行保留策略）。

## 4. 边界

| 组合 | 契约 |
| :--- | :--- |
| `InfiniteScroll` | 可在外层组合；追加数据时按分组追加（不可跨组重排整个 `groups` 引用，否则滚动位置按行下标漂移） |
| `DragSort` | **不在同一滚动容器内组合**：跨虚拟行拖拽本就不支持，分组后更无法保证跨组落点 |
| `TreeVirtualizer` | 树形数据继续用 `TreeVirtualizer`；分组是平面数据的二级结构 |
| 横向模式 | 分组模式仅支持纵向；`horizontal` 与 `groups` 同时设置时忽略分组并告警一次 |
| 动态行高 | 沿用 `measureElement`；粘性判定使用虚拟窗口的 `start` / `end`，测量变化后下次滚动修正 |

## 5. 性能预算与验收

- 1000 条 + 10 组：DOM 行数 ≤ 100（可视窗口 + overscan），分组头粘性切换在滚动事件内完成，无逐行全量计算（仅遍历可视窗口）。
- E2E（M5-3）：1000 条基准、滚动到底 / 回到顶部、分组头粘性切换、键盘 `End` / `Home`、390 档窄屏、视觉基线（默认非粘性 / 粘性两态）。
- 单测（M5-2）：扁平化、索引语义、空态、`groups` 优先与告警、默认（平面）行为不变。

## 6. 落点

| 文件 | 动作 |
| :--- | :--- |
| `src/components/virtual-list/types.ts` | 新增 `VirtualListGroup` 与 props / instance 注释 |
| `src/components/virtual-list/virtual-list.vue` | 分组扁平化、分组头插槽、粘性浮层、索引语义 |
| `src/components/virtual-list/virtual-list.test.ts` | 分组模式单测 + 平面兼容回归 |
| `docs/components/virtual-list.md`、`docs/i18n/en-US/components/virtual-list.md` | 分组 / 粘性 / 索引语义 / 边界 |
| `docs/examples/virtual-list/grouped.vue`（中英） | 1000 条分组示例 |
| M5-3 | E2E / 性能回归 / 视觉基线 |

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 滚动位置按行下标漂移（group 结构变化） | 文档要求结构变化时重置滚动位置；不自动补偿 |
| 粘性浮层与行内容重叠 | 浮层背景不透明 + `pointer-events: none`；视觉基线锁定两种状态 |
| `measureElement` 动态行高与粘性判定不一致 | 判定基于虚拟窗口，非累计偏移；测量变化后下一次滚动修正 |
| 平面模式回归 | 现有 10k 行 E2E / 单测 / 视觉基线全部保留 |
