/**
 * `CaomeiVirtualList` 的属性。
 *
 * 平面列表虚拟化容器：只渲染可视窗口附近的条目，滚动容器高度与行高估算由使用方给定。
 * 不接管选择、分页与异步加载；长列表可放在 `InfiniteScroll` 内组合使用。
 * @en Props of `CaomeiVirtualList`.
 *
 * A flat-list virtualiser that renders only the rows near the visible window. The consumer
 * supplies the scroll height and row-height estimate. Selection, pagination and async loading
 * stay outside; combine with `InfiniteScroll` when needed.
 */
export interface VirtualListProps<T> {
    /**
     * 条目数据；只按下标窗口化，不改写数据。分组模式可省略（提供 `groups` 时忽略）
     * @default []
     * @en Row data; windowed by index without rewriting the data. Optional in grouped mode
     * (ignored when `groups` is provided)
     */
    items?: readonly T[]
    /**
     * 固定行高（px）；被 `estimateSize` 覆盖。横向虚拟化时表示列宽估算
     * @default 28
     * @en Fixed row height in px; overridden by `estimateSize`. In horizontal mode it is the column-width estimate
     */
    itemHeight?: number
    /**
     * 行高估算：数字或按索引取值函数；优先于 `itemHeight`。横向虚拟化时表示列宽
     * @en Row-height estimate: a number or an index-based accessor; wins over `itemHeight`. In horizontal mode it is the column width
     */
    estimateSize?: number | ((index: number) => number)
    /**
     * 可视区外额外渲染的行数
     * @default 12
     * @en Extra rows rendered outside the visible window
     */
    overscan?: number
    /**
     * 滚动视口高度（数字按 px）；虚拟化必须有确定高度才能算出可视区间
     * @default '20rem'
     * @en Scroll viewport height (numbers are px); virtualisation needs a fixed height
     */
    height?: string | number
    /**
     * 是否横向虚拟化
     * @default false
     * @en Whether to virtualise horizontally
     */
    horizontal?: boolean
    /**
     * 显式空态；`items` 为空时同样进入空态
     * @default false
     * @en Explicit empty state; an empty `items` array also shows it
     */
    empty?: boolean
    /**
     * 空态文案；缺省取当前语言的「暂无数据」
     * @en Empty text; defaults to the current locale's "No data" text
     */
    emptyText?: string
    /**
     * 滚动条显隐策略
     * @default 'hover'
     * @en Scrollbar visibility strategy
     */
    scrollbar?: 'auto' | 'always' | 'hover' | 'scroll' | 'glimpse'
    /**
     * 分组数据；提供后进入分组模式（按「分组头 + 条目」扁平行窗口化），`items` 被忽略。
     * 组内条目下标是默认插槽的 `index`；`scrollToIndex` / `virtualItem.index` 使用扁平行下标。
     * @en Grouped data; when provided, rows are windowed as flattened "group header + item" rows
     * and `items` is ignored. The default slot `index` is the index within its group;
     * `scrollToIndex` / `virtualItem.index` use the flattened row index.
     */
    groups?: readonly VirtualListGroup<T>[]
    /**
     * 分组头行高（px）
     * @default 36
     * @en Group-header row height in px
     */
    groupHeaderHeight?: number
    /**
     * 分组头滚出视口后是否在顶部显示当前分组（仅分组模式；需分组带 `label`）
     * @default true
     * @en Whether to pin the current group label at the top once its header scrolls out
     * (grouped mode only; requires a group `label`)
     */
    stickyGroupHeaders?: boolean
}

/**
 * 分组数据（`VirtualList` 的分组模式）。
 * @en Grouped data for `VirtualList`'s grouped mode.
 */
export interface VirtualListGroup<T> {
    /** 分组稳定键；缺省用分组下标 */
    key?: string | number
    /** 分组头文案；缺省时默认头为空，仍可使用 `#group-header` 插槽 */
    label?: string
    /** 组内条目 */
    items: readonly T[]
}

/**
 * 虚拟窗口中的一项（TanStack Virtual 的 `VirtualItem` 结构子集）。
 * @en One item in the virtual window (a subset of TanStack Virtual's `VirtualItem`).
 */
export interface VirtualListItem {
    /** 数据下标 */
    index: number
    /** 相对滚动内容起点的偏移（px） */
    start: number
    /** 当前估算 / 测量得到的行高（px） */
    size: number
    /** 稳定键 */
    key: number | string | bigint
    /** 行尾偏移（px） */
    end?: number
}

/**
 * 滚动定位选项（TanStack Virtual 的 `ScrollToOptions` 子集）。
 * @en Scroll positioning options (a subset of TanStack Virtual's `ScrollToOptions`).
 */
export interface VirtualListScrollOptions {
    /** 对齐方式 */
    align?: 'start' | 'center' | 'end' | 'auto'
    /** 滚动行为 */
    behavior?: ScrollBehavior
}

/**
 * 组件实例的公开面；用于给模板 ref 标注类型。
 *
 * 泛型 SFC 不能直接 `InstanceType<typeof CaomeiVirtualList>`，消费方请用
 * `ref<VirtualListInstance>()`。
 * @en Public instance surface, for typing a template ref.
 *
 * A generic SFC cannot be used with `InstanceType<typeof CaomeiVirtualList>`; consumers should use
 * `ref<VirtualListInstance>()`.
 */
export interface VirtualListInstance {
    /** 底层虚拟化器；未挂载时返回 `undefined` */
    getVirtualizer: () => VirtualListVirtualizer | undefined
    /** 重新测量所有行 */
    measure: () => void
    /** 滚动到指定下标 */
    scrollToIndex: (index: number, options?: VirtualListScrollOptions) => void
    /** 滚动到指定偏移 */
    scrollToOffset: (offset: number, options?: VirtualListScrollOptions) => void
    /** 当前虚拟窗口 */
    getVirtualItems: () => VirtualListItem[]
    /** 全部条目的总高度（横向时为总宽度） */
    getTotalSize: () => number
}

/**
 * 封装对使用方暴露的虚拟化器接口。
 *
 * 字段为结构性描述，目的是避免把 `@tanstack/vue-virtual` 的传递依赖暴露为直接类型依赖。
 * @en Virtualiser surface exposed by the wrapper.
 *
 * The fields are structural so the transitive `@tanstack/vue-virtual` never becomes a direct type dependency.
 */
export interface VirtualListVirtualizer {
    /** 重新测量所有行（行高变化后调用） */
    measure: () => void
    /** 测量单个行元素；元素须带 `data-index`（插槽根由 Reka 注入） */
    measureElement: (element: Element | null | undefined) => void
    /** 滚动到指定下标 */
    scrollToIndex: (index: number, options?: VirtualListScrollOptions) => void
    /** 滚动到指定偏移 */
    scrollToOffset: (offset: number, options?: VirtualListScrollOptions) => void
    /** 当前虚拟窗口 */
    getVirtualItems: () => VirtualListItem[]
    /** 全部条目的总高度（横向时为总宽度） */
    getTotalSize: () => number
    /** 实际滚动元素 */
    scrollElement?: HTMLElement | null
}
