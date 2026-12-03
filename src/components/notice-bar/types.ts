import type { ComponentTone } from '../../types'

/**
 * `CaomeiNoticeBar` 的属性。
 *
 * 通告条用于页面内常驻或可关闭的短通知；需要 live region 的即时反馈请用 `Message` / `Toast`。
 * @en Props of `CaomeiNoticeBar`.
 *
 * A notice bar is for persistent or dismissible inline notices; use `Message` / `Toast` for
 * live-region feedback.
 */
export interface NoticeBarProps {
    /**
     * 语义色调
     * @default 'primary'
     * @en Semantic tone
     */
    tone?: ComponentTone
    /**
     * 是否显示语义图标；提供 `icon` 插槽时以插槽为准
     * @default true
     * @en Whether to show the semantic icon; the `icon` slot takes precedence when provided
     */
    icon?: boolean
    /**
     * 是否显示关闭按钮
     * @default false
     * @en Whether to show the close button
     */
    closable?: boolean
    /**
     * 关闭按钮可访问名；默认取当前语言的「关闭」文案
     * @en Accessible name of the close button; defaults to the current locale's "Close" text
     */
    closeLabel?: string
    /**
     * 通告条的可访问名（`warning` / `danger` 渲染为 `alert`，其余为 `status`）
     * @en Accessible name (rendered as `alert` for `warning` / `danger`, otherwise `status`)
     */
    label?: string
}

export interface NoticeBarEmits {
    /** 关闭按钮点击（`open` 同步置为 `false`） @en Close clicked (`open` becomes `false`) */
    close: []
}
