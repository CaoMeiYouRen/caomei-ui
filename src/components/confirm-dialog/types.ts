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
     * 默认不需要设置：未传时按打开顺序自动分层，后打开的确认框高于先打开的模态。
     * @en Default instance stacking level (content layer, integer): the content takes this value and the overlay takes
     * `zIndex - 1`; a request's `zIndex` takes precedence. Omit it by default: layers are assigned by open order,
     * so a later-opened confirmation sits above earlier modals.
     */
    zIndex?: number
}
