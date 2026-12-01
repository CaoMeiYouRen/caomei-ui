import { nextTick, onBeforeUnmount, onMounted, watch, type Ref } from 'vue'
import { suppressOutside } from '../../_shared/open-state-inert'

/** 打开态来源：由组件自持的 `open` 状态（未提供时改看内容根的 `data-state`） */
export type OpenStateSource = () => boolean

/** 内容组件实例（模板 ref）：只读取 `$el` */
type ContentInstance = { $el?: unknown } | null

/**
 * 浮层打开态隔离：给浮层之外的兄弟节点补 `inert`，关闭 / 卸载时回退。
 *
 * 两种触发源：
 * - 提供 `open` 时以组件自持的开合状态为准，关闭**同步**回退。键盘 / 程序关闭后组件常在同一
 *   刷新内把焦点交还触发器，若回退晚一步，触发器仍在 `inert` 子树里、焦点会掉到 `body`。
 * - 未提供 `open` 时（拿不到根组件的开合状态）监听内容根的 `data-state`（`MutationObserver`）。
 *   用 `data-state` 而不是 `open-auto-focus`：`forceMount` 时内容常驻，`FocusScope` 不会重新挂载，
 *   `open-auto-focus` 只在首次打开触发一次。
 *
 * Reka 2.12 起浮层内容改为异步组件：打开当拍 `contentRef.value.$el` 还是注释占位符，
 * 元素要到动态导入完成后才进文档。此时 `open` 已为真、`contentRef` 却不再变化，
 * 只在 `open` / 挂载时取一次会永远错过内容根。故打开态下额外观察 `body` 的子树插入，
 * 内容元素一出现即补隔离并停止观察（仅展开期间存在，关闭即撤）。
 *
 * @param contentRef 内容根（Reka Content 组件实例）
 * @param extraRoots 额外保留根（触发器元素等）；非元素项忽略
 * @param open 组件自持的打开态；提供时按它同步回退，否则监听内容根 `data-state`
 * @returns `release` 供组件提前回退（如背景点击前解除隔离），`sync` 供手动重算
 */
export function useOpenStateIsolation(
    contentRef: Ref<ContentInstance>,
    extraRoots: () => unknown[] = () => [],
    open?: OpenStateSource,
): { release: () => void, sync: () => void } {
    let restores: (() => void)[] = []
    let contentObserver: MutationObserver | undefined
    let observedElement: HTMLElement | undefined
    let bodyObserver: MutationObserver | undefined
    let bodyObserverTimer: ReturnType<typeof setTimeout> | undefined
    let appliedElement: HTMLElement | undefined

    function release(): void {
        for (const restore of restores) {
            restore()
        }
        restores = []
        appliedElement = undefined
    }

    function stopBodyObserver(): void {
        bodyObserver?.disconnect()
        bodyObserver = undefined
        if (bodyObserverTimer !== undefined) {
            clearTimeout(bodyObserverTimer)
            bodyObserverTimer = undefined
        }
    }

    function stopContentObserver(): void {
        contentObserver?.disconnect()
        contentObserver = undefined
        observedElement = undefined
    }

    /** 取当前内容根元素；异步组件未就绪时 `$el` 是注释节点 */
    function currentElement(): HTMLElement | null {
        const content = contentRef.value?.$el
        return content instanceof HTMLElement ? content : null
    }

    /** 按当前内容根与额外根重算隔离面；内容不在文档中时回退 */
    function apply(): void {
        const content = currentElement()
        if (!content?.isConnected) {
            release()
            return
        }
        release()
        restores.push(suppressOutside(content))
        appliedElement = content
        for (const root of extraRoots()) {
            if (root instanceof HTMLElement && root.isConnected) {
                restores.push(suppressOutside(root))
            }
        }
    }

    /** 依据内容根 `data-state` 重算（仅 `data-state` 模式使用） */
    function sync(): void {
        const content = currentElement()
        if (!content?.isConnected) {
            release()
            return
        }
        const state = content.getAttribute('data-state')
        if (state !== null && state !== 'open') {
            release()
            return
        }
        apply()
    }

    /** 观察 `body` 子树：异步内容一插入就尝试补隔离 */
    function startBodyObserver(): void {
        if (bodyObserver || typeof document === 'undefined') {
            return
        }
        bodyObserver = new MutationObserver(() => {
            ensureBound()
        })
        bodyObserver.observe(document.body, { childList: true, subtree: true })
        // 内容永不就绪（chunk 加载被阻断等）时停止等待：body 子树观察不应无限存续。
        // 边界：10s 后新插入的内容不再补隔离，需重新开合或重挂载才能恢复。
        bodyObserverTimer = setTimeout(stopBodyObserver, 10_000)
    }

    /** 绑定内容观察或按打开态补隔离；内容尚未就绪时按需等待插入 */
    function ensureBound(): void {
        const element = currentElement()
        if (element?.isConnected) {
            if (open) {
                if (open()) {
                    // 保持 body 观察：内容被移除 / 替换时及时回退，不必等关闭
                    if (appliedElement !== element || restores.length === 0) {
                        apply()
                    }
                } else {
                    stopBodyObserver()
                    release()
                }
                return
            }
            stopBodyObserver()
            if (!contentObserver || observedElement !== element) {
                stopContentObserver()
                contentObserver = new MutationObserver(sync)
                contentObserver.observe(element, { attributes: true, attributeFilter: ['data-state'] })
                observedElement = element
            }
            sync()
            return
        }
        if (open) {
            if (open()) {
                // 已补过隔离但内容根消失（卸载 / 被替换）：先回退，再等新内容插入
                if (restores.length) {
                    release()
                }
                startBodyObserver()
            } else {
                stopBodyObserver()
                stopContentObserver()
                release()
            }
            return
        }
        // 无内容根：data-state 模式同样等待异步内容插入；open 模式已在上面处理
        startBodyObserver()
        release()
    }

    if (open) {
        // 关闭同步回退：必须先于 Reka 的焦点归还，否则触发器仍在 `inert` 子树、焦点掉到 body
        watch(
            open,
            (isOpen) => {
                if (isOpen) {
                    return
                }
                stopBodyObserver()
                release()
            },
            { flush: 'sync', immediate: true },
        )
        // 打开：内容已就绪直接补；异步内容未就绪则等插入
        watch(
            open,
            (isOpen) => {
                if (!isOpen) {
                    return
                }
                void nextTick(ensureBound)
            },
            { flush: 'post' },
        )
    }

    // 内容组件实例更换（如 forceMount 切换）时重新绑定
    watch(
        contentRef,
        () => {
            void nextTick(ensureBound)
        },
        { flush: 'post' },
    )

    onMounted(() => {
        // 受控用法下挂载即展开：`open` 不会变化，watch 不触发，这里补一次
        void nextTick(ensureBound)
    })

    onBeforeUnmount(() => {
        stopContentObserver()
        stopBodyObserver()
        release()
    })

    return { release, sync }
}
