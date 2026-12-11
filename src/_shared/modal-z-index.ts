/**
 * 模态实例层级（`zIndex`）到「内容 / 遮罩」两层内联自定义属性的换算。
 *
 * 背景：Dialog / Drawer / ConfirmDialog 的遮罩与内容默认固定取 `--caomei-z-overlay`（1000）与
 * `--caomei-z-modal`（1001）。同层实例的绘制顺序退化为 Portal 在 `body` 中的 DOM 顺序（挂载顺序，
 * 与打开顺序无关）：并列声明两个弹窗时，后打开者可能落到先打开者之下。
 *
 * 消费方传实例级 `zIndex` 可显式抬升：内容取该值、遮罩取 `zIndex - 1`，保持「遮罩在内容下一层」的
 * 相对关系（与默认 1000 < 1001 同理）。未提供或非整数时两层都不写内联属性，回退固定档位。
 *
 * 放在 `src/_shared/`：Dialog / Drawer / ConfirmDialog 共用同一换算，避免「内容取 zIndex、遮罩取别的
 * 偏移」这类逐组件漂移。
 */

/** 内容层 / 遮罩层各自的内联自定义属性名（由调用组件按命名空间传入）。 */
export interface ModalZIndexHooks {
    /** 内容层属性名，如 `--caomei-dialog-z-index` */
    content: string
    /** 遮罩层属性名，如 `--caomei-dialog-overlay-z-index` */
    overlay: string
}

/** 两层的内联样式对象；未设置时均为 `undefined`（不写内联属性）。 */
export interface ModalZIndexStyles {
    content: Record<string, string> | undefined
    overlay: Record<string, string> | undefined
}

/**
 * 把实例级层级换算成内容 / 遮罩两层的内联样式。
 *
 * `zIndex` 必须是整数：`z-index` 只接受整数，小数会令整条声明在计算值阶段失效并退回 `auto`，
 * 因此在这里直接忽略而非写出一个「看起来生效」的变量。
 *
 * @param zIndex 内容层层级
 * @param hooks 两层的自定义属性名
 * @returns 内容 / 遮罩两层的 `style` 绑定对象
 */
export function resolveModalZIndexStyles(
    zIndex: number | undefined,
    hooks: ModalZIndexHooks,
): ModalZIndexStyles {
    if (zIndex === undefined || !Number.isInteger(zIndex)) {
        return { content: undefined, overlay: undefined }
    }
    return {
        content: { [hooks.content]: String(zIndex) },
        overlay: { [hooks.overlay]: String(zIndex - 1) },
    }
}
