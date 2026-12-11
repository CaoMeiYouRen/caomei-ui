export interface ConfirmDialogProps {
    /**
     * 默认确认按钮文案；缺省取当前语言的「确定」文案，单次请求的 `confirmLabel` 优先
     * @en Default confirm button text; defaults to the current locale's "Confirm" text; a request's `confirmLabel` takes precedence
     */
    confirmLabel?: string
    /**
     * 默认取消按钮文案；缺省取当前语言的「取消」文案，单次请求的 `cancelLabel` 优先
     * @en Default cancel button text; defaults to the current locale's "Cancel" text; a request's `cancelLabel` takes precedence
     */
    cancelLabel?: string
    /**
     * 默认实例级层级（内容层，须为整数）：设置后内容取该值、遮罩取 `zIndex - 1`；单次请求的 `zIndex` 优先。
     * 用于在弹窗内再开一层确认框时把上层显式抬到父层之上；未设置时沿用固定档位（遮罩 1000 / 内容 1001）。
     * @en Default instance stacking level (content layer, integer): the content takes this value and the overlay takes
     * `zIndex - 1`; a request's `zIndex` takes precedence. Use it to lift a confirmation opened from within a dialog
     * above its parent; when omitted the fixed tiers apply (overlay 1000 / content 1001).
     */
    zIndex?: number
}
