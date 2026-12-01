/** 排序结果 */
export interface DragSortChange<T = unknown> {
    /** 原位置 */
    from: number
    /** 新位置 */
    to: number
    /** 排序后的完整数组 */
    values: T[]
}

export interface DragSortProps<T = unknown> {
    /**
     * 排序数据（`v-model`）
     * @en Sorted values (`v-model`)
     */
    modelValue?: T[]
    /**
     * 禁用拖拽
     * @en Disable dragging
     */
    disabled?: boolean
    /**
     * 跨容器分组：同组容器之间可互相拖入
     * @en Cross-container group; containers in the same group accept each other's items
     */
    group?: string
    /**
     * 拖拽手柄选择器；缺省整项可拖
     * @en Drag handle selector; the whole item is draggable by default
     */
    handle?: string
    /**
     * 不激活拖拽的选择器（如按钮、输入框）
     * @en Selector for elements that should not start a drag (buttons, inputs, …)
     */
    ignore?: string
    /**
     * 触摸长按激活时长（ms），默认 250
     * @en Touch long-press duration (ms), defaults to 250
     */
    longPressDuration?: number
    /**
     * 项的唯一键；缺省对原始值使用字符串值，对对象使用索引（对象建议显式提供）
     * @en Unique item key; primitives fall back to their string value, objects to the index (provide it for objects)
     */
    itemKey?: (item: T, index: number) => string | number
    /**
     * 父级拒绝写回时是否回滚到外部顺序；默认 `false`（由使用方自行处理）
     * @en Whether to roll back to the external order when the parent rejects the update; defaults to `false`
     */
    rollbackOnReject?: boolean
}

export interface DragSortEmits<T = unknown> {
    /** 排序结果（`v-model`） */
    'update:modelValue': [values: T[]]
    /** 排序位置变化 */
    sort: [change: DragSortChange<T>]
}
