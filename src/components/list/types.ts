/**
 * `CaomeiList` 的属性。
 *
 * 列表容器只负责标题、内容区、加载态与空态，不约束子项形态：条目通常由 `Cell` / `CellGroup` 或自定义行组成。
 * @en Props of `CaomeiList`.
 *
 * The container owns the title, body, loading and empty states but does not constrain items:
 * rows are usually `Cell` / `CellGroup` or custom markup.
 */
export interface ListProps {
    /**
     * 列表标题（也可用 `header` 插槽）
     * @en List title (the `header` slot also works)
     */
    title?: string
    /**
     * 是否处于加载态；为真时隐藏默认插槽，显示加载指示
     * @default false
     * @en Whether the list is loading; hides the default slot and shows an indicator
     */
    loading?: boolean
    /**
     * 是否为空态；为真且非加载态时显示空态
     * @default false
     * @en Whether the list is empty; shows the empty state when not loading
     */
    empty?: boolean
    /**
     * 空态文案；缺省取当前语言的「暂无数据」
     * @en Empty text; defaults to the current locale's "No data" text
     */
    emptyText?: string
    /**
     * 是否显示外边框与圆角
     * @default true
     * @en Whether to draw the outer border and radius
     */
    bordered?: boolean
}
