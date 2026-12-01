/** 滑动动作所在侧：`start` 为行首（右滑展开），`end` 为行尾（左滑展开） */
export type SwipeActionSide = 'start' | 'end'

export interface SwipeActionProps {
    /**
     * 是否展开动作区（受控）
     * @en Whether the action area is open (controlled)
     */
    open?: boolean
    /**
     * 外部展开时优先使用的一侧；默认：仅 `start` 插槽时用 `start`，否则用 `end`
     * @en Side to open when `open` is set externally; defaults to `start` when only the `start` slot exists, otherwise `end`
     */
    openSide?: SwipeActionSide
    /**
     * 触发提交的滑动距离（px），默认 48
     * @en Swipe distance required to commit (px), defaults to 48
     */
    threshold?: number
    /**
     * 动作区宽度（px）；缺省时测量实际宽度，测量不到时回退到 `threshold`
     * @en Action area width (px); measured when omitted, falls back to `threshold` when unmeasurable
     */
    actionWidth?: number
    /**
     * 禁用滑动与动作交互
     * @en Disable swiping and action interaction
     */
    disabled?: boolean
    /**
     * 点击动作后是否自动收起，默认 `true`
     * @en Whether to close automatically after an action is clicked, defaults to `true`
     */
    autoClose?: boolean
    /**
     * `start` 动作区的可访问名；缺省取内建「行首操作」/「行尾操作」文案
     * @en Accessible name for the `start` action area; defaults to the built-in "More actions" label
     */
    startLabel?: string
    /**
     * `end` 动作区的可访问名；缺省取内建「行首操作」/「行尾操作」文案
     * @en Accessible name for the `end` action area; defaults to the built-in "More actions" label
     */
    endLabel?: string
}

export interface SwipeActionActionPayload {
    /** 动作所在侧 */
    side: SwipeActionSide
    /** 原始点击事件，便于消费方读取 `currentTarget` 等 */
    originalEvent: MouseEvent
}

export interface SwipeActionEmits {
    /** 展开态变化（配合 `v-model:open`） */
    'update:open': [open: boolean]
    /** 当前展开侧变化 */
    'update:openSide': [side: SwipeActionSide | null]
    /** 动作区被点击 */
    action: [payload: SwipeActionActionPayload]
}
