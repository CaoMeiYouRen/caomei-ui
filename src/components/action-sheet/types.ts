import type { DrawerSize } from '../drawer/types'

/**
 * 操作面板条目值
 * @en Action sheet item value
 */
export type ActionSheetValue = string | number

export interface ActionSheetItem {
    /**
     * 条目文案
     * @en Item label
     */
    label: string
    /**
     * 条目值；选择时随 `select` 事件抛出
     * @en Item value; emitted with the `select` event
     */
    value?: ActionSheetValue
    /**
     * 条目说明（显示在文案下方）
     * @en Item description (shown below the label)
     */
    description?: string
    /**
     * 是否为危险操作（如删除），以危险色呈现
     * @en Whether this is a destructive action (e.g. delete), rendered in the danger colour
     */
    danger?: boolean
    /**
     * 是否禁用
     * @en Whether the item is disabled
     */
    disabled?: boolean
}

export interface ActionSheetGroup {
    /**
     * 分组标题
     * @en Group label
     */
    label?: string
    /**
     * 分组内条目
     * @en Items in the group
     */
    items: ActionSheetItem[]
}

export interface ActionSheetProps {
    /**
     * 标题
     * @en Title
     */
    title?: string
    /**
     * 说明文本
     * @en Description text
     */
    description?: string
    /**
     * 分组条目；未提供且无默认插槽时不渲染内容区
     * @en Grouped items; no content is rendered when neither this nor the default slot is provided
     */
    groups?: ActionSheetGroup[]
    /**
     * 高度档位：`sm` / `md` / `lg` 对应 320 / 420 / 560px（受 `min(90dvh, …)` 收敛）；默认 `md`
     * @en Height tier: `sm` / `md` / `lg` map to 320 / 420 / 560px (clamped by `min(90dvh, …)`); defaults to `md`
     */
    size?: DrawerSize
    /**
     * 显式高度上限：数字按 px，字符串原样（如 `'60vh'`、`'calc(100dvh - 8rem)'`）；设置后覆盖 `size`
     * @en Explicit height cap: numbers are px, strings pass through (e.g. `'60vh'`, `'calc(100dvh - 8rem)'`); overrides `size`
     */
    height?: string | number
    /**
     * 取消项文案；缺省取当前语言的「取消」
     * @en Cancel item label; defaults to the current locale's "Cancel"
     */
    cancelLabel?: string
    /**
     * 选择条目后是否自动关闭；默认 true
     * @en Whether selecting an item closes the sheet automatically; true by default
     */
    closeOnSelect?: boolean
}
