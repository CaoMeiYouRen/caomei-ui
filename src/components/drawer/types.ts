export type DrawerPosition = 'left' | 'right' | 'top' | 'bottom'

export type DrawerSize = 'sm' | 'md' | 'lg'

export interface DrawerProps {
    /**
     * 抽屉标题，同时作为无障碍名称；使用 `#header` 插槽自定义头部时仍建议提供
     * @en Drawer title, also used as the accessible name; recommended even when customizing the header via the `#header` slot
     */
    title?: string
    /**
     * 无可见标题时的可访问名；缺省取当前语言的「抽屉」文案
     * @en Accessible name when there is no visible title; defaults to the current locale's "Drawer" text
     */
    label?: string
    /**
     * 描述文本，用于无障碍
     * @en Description text for accessibility
     */
    description?: string
    /**
     * 滑出方向；默认 `left`（对齐 PrimeVue）
     * @en Slide-in position; defaults to `left` (aligned with PrimeVue)
     */
    position?: DrawerPosition
    /**
     * 尺寸：`left` / `right` 控制宽度，`top` / `bottom` 控制高度；默认 `md`
     * @en Size: `left` / `right` control width, `top` / `bottom` control height; defaults to `md`
     */
    size?: DrawerSize
    /**
     * 是否显示关闭按钮；默认 true
     * @en Whether to show the close button; defaults to true
     */
    closable?: boolean
    /**
     * 关闭按钮的可访问标签；默认取当前语言的「关闭」文案
     * @en Accessible label of the close button; defaults to the current locale's "Close" text
     */
    closeLabel?: string
    /**
     * 点击遮罩是否关闭；默认 true
     * @en Whether clicking the overlay closes the drawer; defaults to true
     */
    closeOnOverlay?: boolean
    /**
     * 按下 Esc 是否关闭；默认 true
     * @en Whether pressing Esc closes the drawer; defaults to true
     */
    closeOnEsc?: boolean
    /**
     * 是否为模态抽屉（模态会锁定页面滚动并阻止背景交互）；默认 true
     * @en Whether the drawer is modal (modal locks page scroll and blocks background interaction); defaults to true
     */
    modal?: boolean
    /**
     * 实例级层级（内容层，须为整数）：设置后内容取该值、遮罩取 `zIndex - 1`。用于在抽屉 / 弹窗内再开一层时
     * 把上层显式抬到父层之上（父层 1001 → 上层 1003）；未设置时沿用固定档位（遮罩 1000 / 内容 1001），
     * 同层顺序由 Portal 的 DOM 顺序决定，不保证与打开顺序一致。
     * @en Instance stacking level (content layer, integer): the content takes this value and the overlay takes
     * `zIndex - 1`. Use it to lift a layer opened from within a drawer / dialog above its parent (parent 1001 → child 1003);
     * when omitted the fixed tiers apply (overlay 1000 / content 1001) and same-level order follows the portal's
     * DOM order, which does not guarantee open order.
     */
    zIndex?: number
}
