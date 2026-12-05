# Phase 56 M2-1：通用虚拟列表形态与依赖取证

> 时间：2026-12-05
> 触发：Phase 56 M2-1「虚拟列表形态与依赖取证」；对应[Phase 56 登记批次](./2026-12-05-phase56-registration.md) §2 的 M2-1 验收口径。
> 性质：**实施前取证与形态决定**。结论直接约束 M2-2 ~ M2-4，不构成对上游能力的二次承诺。
> 基线：`master` = `17932c84`；`reka-ui` = `2.12.0`；决策 D3 = 封装 Reka `ScrollAreaVirtualizer`，不新增直接依赖。

## 1. 结论摘要

| 项 | 结论 |
| :--- | :--- |
| 依赖 | `reka-ui@2.12.0` 导出 `ScrollAreaVirtualizer`；`@tanstack/vue-virtual@3.13.37` 为其**传递依赖**，本项目**不新增直接依赖** |
| 组件名 | `CaomeiVirtualList`（`src/components/virtual-list/`） |
| 固定行高 | `item-height`（px）→ Reka `estimateSize` 数字；数字变化时 Reka 自动重测 |
| 动态行高 | `estimate-size` 支持 `(index) => number`；另经插槽暴露 `virtualizer.measureElement`，供内容高度参与测量 |
| 密度重设 | 行高变化后由封装调用 `virtualizer.measure()`（回调形态不被 Reka 侦听） |
| 受控 API | 受控面仅 `items` / 行高 / `overscan` / `height` / `horizontal` / 空态；不接管选择与分页 |
| SSR | 服务端无滚动元素时窗口为空、不报错；客户端首帧按视口补渲染 |
| a11y | 滚动视口由 Reka 默认 `tabindex="0"`；根透传 `role` / `aria-label`；空态 `role="status"` |

## 2. 依赖取证

### 2.1 版本与导出

```text
$ node -e "console.log(require('reka-ui/package.json').version)"
2.12.0

$ grep -o "ScrollAreaVirtualizerProps" node_modules/reka-ui/dist/index.d.ts | head -1
ScrollAreaVirtualizerProps
```

- `node_modules/reka-ui/dist/index.d.ts` 的导出清单同时包含 `ScrollAreaVirtualizer` 与 `ScrollAreaVirtualizerProps`，类型面可直接从包根导入。
- 实现文件：`node_modules/reka-ui/dist/ScrollArea/ScrollAreaVirtualizer.js`。

### 2.2 传递依赖

```text
$ pnpm why @tanstack/vue-virtual
@tanstack/vue-virtual@3.13.37
└─┬ reka-ui@2.12.0
  └── caomei-ui@1.5.0 (dependencies)

$ node -e "const {createRequire}=require('module');const req=createRequire(require.resolve('reka-ui'));console.log(req.resolve('@tanstack/vue-virtual'));console.log(req('@tanstack/vue-virtual/package.json').version);try{createRequire(process.cwd()+'/x.js')('@tanstack/vue-virtual');console.log('root resolvable: yes')}catch{console.log('root resolvable: no')}"
node_modules/.pnpm/@tanstack+vue-virtual@3.13.37_vue@3.5.46_typescript@6.0.3_/node_modules/@tanstack/vue-virtual/dist/cjs/index.cjs
3.13.37
root resolvable: no
```

- pnpm 严格布局下 `@tanstack/vue-virtual` **不能从项目根解析**，但它位于 `reka-ui` 的兄弟 `node_modules` 中，`reka-ui` 内部导入可正常解析（`ScrollAreaVirtualizer.js` 静态导入 `useVirtualizer` / `defaultRangeExtractor`）。
- 因此封装只需从 `reka-ui` 包根导入，**不新增直接依赖、不 import 传递包**；若 M2-2 出现仅靠 Reka 入口无法完成封装的场景，按登记批次 §1.3 停止并报告。

## 3. 运行时形态

### 3.1 上下文要求

`ScrollAreaVirtualizer` 通过 `injectScrollAreaRootContext()` 读取滚动根上下文；不在 `ScrollAreaRoot` 内使用会抛错（`createRekaContext` 在无 fallback 时抛 `Injection … not found`）。封装必须提供：

```text
ScrollAreaRoot（相对定位 + 高度）
└─ ScrollAreaViewport（真正的滚动元素）
   └─ ScrollAreaVirtualizer（绝对定位的虚拟层）
└─ ScrollAreaScrollbar + ScrollAreaThumb（按轴向启用溢出）
```

- 滚动元素 = `ScrollAreaViewport` 渲染的 `[data-reka-scroll-area-viewport]`；Reka 通过上下文的 `viewport` ref 把它交给 `useVirtualizer` 的 `getScrollElement()`。
- 视口的 `overflowX/Y` 由 `ScrollAreaScrollbar` 的启用状态决定，未挂滚动条时对应轴向为 `hidden`（不会滚动）。封装必须至少挂一条与内容方向一致的滚动条。

### 3.2 Props 语义（来自 `dist` 源码与官方文档）

| Prop | 类型 | 行为 |
| :--- | :--- | :--- |
| `options` | 数组（必填） | 条目数据；虚拟化只按下标窗口化，不改写数据 |
| `overscan` | `number` | 可视区外额外渲染行数，缺省 `12` |
| `estimateSize` | `number \| ((index) => number)` | 行高估算，缺省 `28`；**数字变化会触发重测，回调变化不会** |
| `horizontal` | `boolean` | 横向虚拟化，缺省 `false` |

- 插槽参数：`{ option, virtualizer, virtualItem }`；Reka 对插槽返回的**首个非符号节点**执行 `cloneVNode`，写入 `data-index` 与定位样式（纵向为 `position: absolute` + `translateY`，横向为 `position: relative` + grid + `translateX`）。因此**默认插槽根必须是单个元素**，多根只取第一个。
- 虚拟层根为 `div[data-reka-virtualizer]`，非横向时 `height = totalSize`，横向时 `width = totalSize`；总高度即窗口计算的直接可观测结果。

### 3.3 行高与测量

- **固定行高**：`estimateSize = itemHeight`；行高变化（如 `data-density` 切换后使用方换传新值）由 Reka 的 `watch(() => typeof estimateSize === 'number' ? … )` 自动 `measure()`。
- **按索引估算**：`estimateSize(index)` 返回每行估值；适合行高随内容区间变化的场景。
- **内容实测**：Reka 不自动对插槽根调用 `virtualizer.measureElement`。需要真实高度的使用方在插槽根加 `:ref="measureElement"`（封装把 `virtualizer.measureElement` 作为插槽参数透出）；被测量元素必须带 `data-index`，而该属性由 Reka 注入到插槽根，故测量 ref 必须落在插槽根而非内层节点。
- **回调重测**：回调形态不被 Reka 侦听；封装在 `item-height` / `estimate-size` 变化后调用 `virtualizer.measure()`。
- **`data-density` 契约**：纯 CSS 切换 `data-density` 不会改变 prop，组件**不会自动跟随**。行高随密度变化时，使用方必须同步换传新的 `item-height` / `estimate-size`，或显式调用暴露的 `measure()`；M2-3 组件页须写明这一条。
- 组件对外的 `measure()` 同样暴露，使用方可在自定义布局变化后主动触发。

### 3.4 SSR 与首帧

- 服务端无滚动元素：`useVirtualizer` 的 `getScrollElement()` 返回 `null`，`getVirtualItems()` 返回空窗口；`ScrollAreaViewport` 的视口注册在 `onMounted`，`useResizeObserver` 在服务端为空操作。
- 结论：SSR 渲染空窗口且不抛错；客户端挂载后按视口高度补渲染。验收以「SSR 渲染不报错、水合后出现行」为准，不承诺服务端输出完整列表。
- 已用 `@vue/server-renderer` 的 `renderToString` 渲染同结构验证不抛错，M2-4 固化为单测。

## 4. 无障碍与键盘

- `ScrollAreaViewport` 默认给滚动元素 `tabindex="0"`（显式传入 `tabindex` / `tabIndex` 时沿用使用方值），键盘可进入滚动区；方向键 / `PageUp` / `PageDown` 滚动来自可聚焦滚动容器的**浏览器原生行为**，组件未绑定 `keydown`。
- 虚拟化只影响 DOM 是否存在，不改变焦点元素；焦点行被滚出窗口时，Reka 的 `rangeExtractor` 会保留 `focusedIndex` 对应行（`handleFocusIn` 读取 `data-index`），避免焦点元素被卸载。
- 封装根透传 `role` / `aria-label` 等属性到 `ScrollAreaRoot` 的元素；空态使用 `role="status"` 并复用既有 `dataView.empty` 文案。
- 列表语义（`role="list"` / `listitem`）不内建：虚拟层固定渲染 `div`，强行套角色需要改写 Reka 输出；由使用方在行内自行承载语义，文档明确说明。

## 5. 决定：组件 API

### 5.1 组件名与文件

- 组件：`CaomeiVirtualList`，目录 `src/components/virtual-list/`（`virtual-list.vue` / `types.ts` / `index.ts` / `virtual-list.test.ts`）。
- 分组：文档站「数据展示 / Data Display」，组内字母序落在 `TreeVirtualizer` 与 `Watermark` 之间。

### 5.2 Props

| Prop | 类型 | 默认 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `readonly T[]` | — | 条目数据（必填） |
| `itemHeight` | `number` | `28` | 固定行高（px）；被 `estimateSize` 覆盖 |
| `estimateSize` | `number \| ((index: number) => number)` | — | 行高估算；优先于 `itemHeight` |
| `overscan` | `number` | `12` | 可视区外额外渲染行数 |
| `height` | `string \| number` | `'20rem'` | 滚动视口高度（数字按 px） |
| `horizontal` | `boolean` | `false` | 横向虚拟化 |
| `empty` | `boolean` | `false` | 显式空态；`items` 为空时同样进入空态 |
| `emptyText` | `string` | 当前语言「暂无数据」 | 空态文案 |
| `scrollbar` | `'auto' \| 'always' \| 'hover' \| 'scroll' \| 'glimpse'` | `'hover'` | 滚动条显隐策略（Reka `ScrollAreaRoot.type`） |

### 5.3 插槽与暴露

- 默认插槽：`{ item, index, virtualItem, measureElement }`，根必须单元素。
- `empty` 插槽：替换空态内容。
- `defineExpose`：`getVirtualizer()`、`measure()`、`scrollToIndex(index, options?)`、`scrollToOffset(offset, options?)`、`getVirtualItems()`、`getTotalSize()`；未挂载时安全返回 `undefined` / `0` / `[]`。
- 无 emits；滚动位置不受控，只能经 `defineExpose` 命令式控制。
- **类型边界**：公共 `.d.ts` 必须使用本地结构类型（`VirtualListItem` / `VirtualListVirtualizer` / `VirtualListScrollOptions`），**不得 import `@tanstack/vue-virtual` 或 `@tanstack/virtual-core` 的类型**——该包在 pnpm 严格布局下从项目根不可解析，直接引用会让消费方 `tsc` 失败。插槽与 `defineExpose` 的返回值按结构子集声明。

### 5.4 明确不做

- 不实现 `DataTable` / `DataView` 的虚拟滚动版本（登记批次 §3 非目标）。
- 不新增 locale 键（空态复用 `dataView.empty`）。
- 不接管条目选择、分页、异步加载（与 `InfiniteScroll` 组合使用）。
- 不在封装内改写 Reka 的滚动条几何或滚动行为（`scrollToFn` 保持上游实现）。

## 6. 后续验证点（移交 M2-2 / M2-4）

1. 组件在 `ScrollAreaRoot` 外误用时报错信息清晰（上游抛错，文档不承诺兜底）。
2. 单测：给定视口高度与行高，渲染行数 ≤ `ceil(height / itemHeight) + overscan × 2 + 2`；虚拟层高度 = `items.length × itemHeight`。
3. 单测：`estimateSize` 回调 + 行高变更后 `measure()` 被调用（或总高度随新估算变化）。
4. 单测：空态、SSR（`@vue/server-renderer` 渲染不抛错）。
5. E2E：滚动到底后末项可见、键盘 `End` / `PageDown` 可滚动、视口 resize 后窗口收敛、`data-density` 重设后总高度同步。
6. 10k 行夹具：DOM 行数有界（不随数据量线性增长）。

## 7. 取证边界

- 本轮只读取已安装产物与官方文档，不修改 `reka-ui` 版本、不新增依赖。
- 行高实测依赖浏览器布局，happy-dom 下以几何读数桩等价替代（沿用 `TreeVirtualizer` 的 `ResizeObserver` 替身口径）；真实浏览器行为由 M2-4 E2E 覆盖。
- 未验证 RTL 下的横向虚拟化（登记批次非目标含 RTL）。
