export interface PinchZoomProps {
    /**
     * 图片地址
     * @en Image source
     */
    src: string
    /**
     * 图片替代文本
     * @en Image alternative text
     */
    alt?: string
    /**
     * 最小缩放倍数（复位值），默认 1；须不大于 `max`
     * @en Minimum scale (also the reset value), defaults to 1; must not exceed `max`
     */
    min?: number
    /**
     * 最大缩放倍数，默认 4；须不小于 `min`
     * @en Maximum scale, defaults to 4; must not be lower than `min`
     */
    max?: number
    /**
     * 当前缩放倍数（受控，配合 `v-model:scale`）
     * @en Current scale (controlled with `v-model:scale`)
     */
    scale?: number
    /**
     * 双击 / 双指轻点切换到的缩放倍数，默认 2
     * @en Scale toggled by double tap, defaults to 2
     */
    doubleTapScale?: number
    /**
     * 禁用全部手势与控件
     * @en Disable gestures and controls
     */
    disabled?: boolean
    /**
     * 手势区域的可访问名；缺省取内建文案
     * @en Accessible name of the gesture area; defaults to the built-in text
     */
    label?: string
    /**
     * 放大按钮的可访问名；缺省取内建文案
     * @en Accessible name of the zoom-in button; defaults to the built-in text
     */
    zoomInLabel?: string
    /**
     * 缩小按钮的可访问名；缺省取内建文案
     * @en Accessible name of the zoom-out button; defaults to the built-in text
     */
    zoomOutLabel?: string
    /**
     * 复位按钮的可访问名；缺省取内建文案
     * @en Accessible name of the reset button; defaults to the built-in text
     */
    resetLabel?: string
}

/** 供消费方引用的事件签名；组件内 `update:scale` 由 `defineModel` 隐式声明 */
export interface PinchZoomEmits {
    /** 缩放倍数变化（配合 `v-model:scale`） */
    'update:scale': [scale: number]
}
