/**
 * `CaomeiPageHeader` 标题的 HTML 标题层级；默认 `1`（页面主标题）。
 *
 * 使用方按文档大纲选择层级：页面内已有 `h1` 时传 `2`，避免出现多个一级标题。
 * @en Heading level used by the `CaomeiPageHeader` title; defaults to `1` (the page's main
 * heading). Pick a level that matches the document outline, e.g. pass `2` when the page already
 * has an `h1`.
 */
export type PageHeaderHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

/**
 * `CaomeiPageHeader` 的 props。
 *
 * 管理端页面头：面包屑（插槽）/ 标题 / 描述 / 操作区四段式。文案与内容优先取插槽，
 * props 只作为缺省文本，避免为纯展示内容新增作用域参数。
 * @en Props for `CaomeiPageHeader`, the admin page header with breadcrumb (slot), title,
 * description and actions. Slots take precedence over the text props; the props are plain
 * fallbacks so the slots expose no scope parameters.
 */
export interface PageHeaderProps {
    /**
     * 标题文本；默认插槽优先于本属性。
     * @default ''
     * @en Title text; the default slot takes precedence.
     */
    title?: string
    /**
     * 描述文本；`description` 插槽优先于本属性。
     * @default ''
     * @en Description text; the `description` slot takes precedence.
     */
    description?: string
    /**
     * 标题层级；超出 `1`–`6` 的运行时值会被钳位到最近边界。
     * @default 1
     * @en Heading level; runtime values outside `1`–`6` are clamped to the nearest bound.
     */
    headingLevel?: PageHeaderHeadingLevel
}
