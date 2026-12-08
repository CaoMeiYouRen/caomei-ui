/**
 * 通知中心的一条例项。
 * @en One entry in the notification panel.
 */
export interface NotificationPanelItem {
    /**
     * 稳定标识，用于已读状态与键盘复用。
     * @en Stable id used for read state and keyed rendering.
     */
    id: string
    /**
     * 通知标题。
     * @en Notification title.
     */
    title: string
    /**
     * 补充说明。
     * @en Optional supporting text.
     */
    description?: string
    /**
     * 时间文案；组件只展示，不解析。
     * @en Time label; displayed as-is, not parsed.
     */
    time?: string
    /**
     * 初始已读标记；与 `readIds` 取并集后判断。
     * @default false
     * @en Initial read flag; merged with `readIds` when deciding.
     */
    read?: boolean
}

/**
 * `CaomeiNotificationPanel` 的 props。
 *
 * 铃铛触发器 + 通知列表（未读 / 已读）+ 空态 + 「全部已读」。文案全部由 props 提供，
 * 组件不内建业务文案；已读状态支持受控（`v-model:read-ids`）与非受控两种模式。
 * @en Props for `CaomeiNotificationPanel`: a bell trigger, a notification list with unread /
 * read states, an empty state and a "mark all read" action. All copy comes from props; the
 * component ships no business text. Read state works both controlled (`v-model:read-ids`) and
 * uncontrolled.
 */
export interface NotificationPanelProps {
    /**
     * 通知列表。
     * @default []
     * @en Notification entries.
     */
    items?: NotificationPanelItem[]
    /**
     * 受控已读 id 集合；显式传入即受控，组件只发 `update:read-ids`，不自行改值。
     * @en Controlled read ids. When provided, the component only emits `update:read-ids` and
     * never changes the value itself.
     */
    readIds?: string[]
    /**
     * 受控开合；`v-model:open`。
     * @en Controlled open state via `v-model:open`.
     */
    open?: boolean
    /**
     * 触发器可访问名；缺省回退到 `title`。
     * @default ''
     * @en Accessible name for the trigger; falls back to `title`.
     */
    label?: string
    /**
     * 面板标题文本；面板可访问名由触发器关联（`aria-labelledby`）。
     * @default ''
     * @en Panel heading text; the panel's accessible name is tied to the trigger (`aria-labelledby`).
     */
    title?: string
    /**
     * 空态文案；未提供且无条目时不渲染列表区。
     * @default ''
     * @en Empty-state text; when omitted and there are no entries, the list area is not rendered.
     */
    emptyText?: string
    /**
     * 「全部已读」按钮文案；未提供时不渲染该按钮。
     * @default ''
     * @en "Mark all read" label; the button is not rendered when omitted.
     */
    markAllLabel?: string
}
