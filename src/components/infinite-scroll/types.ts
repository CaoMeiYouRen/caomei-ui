/** 无限滚动状态 */
export type InfiniteScrollState = 'idle' | 'loading' | 'finished' | 'error'

export interface InfiniteScrollProps {
    /**
     * 是否正在加载（受控）
     * @en Whether loading (controlled)
     */
    loading?: boolean
    /**
     * 是否已加载完毕；为真时不再触发 `load`
     * @en Whether all items are loaded; no more `load` events when true
     */
    finished?: boolean
    /**
     * 是否加载失败；为真时显示重试入口
     * @en Whether loading failed; shows a retry entry when true
     */
    error?: boolean
    /**
     * 禁用自动加载
     * @en Disable automatic loading
     */
    disabled?: boolean
    /**
     * 哨兵提前量（IntersectionObserver `rootMargin`），默认 `0px 0px 200px 0px`
     * @en Sentinel margin (IntersectionObserver `rootMargin`), defaults to `0px 0px 200px 0px`
     */
    rootMargin?: string
    /**
     * 自定义滚动根（缺省为视口）
     * @en Custom scroll root (viewport by default)
     */
    root?: HTMLElement | null
    /**
     * 加载中提示文案；缺省取内建文案
     * @en Loading text; defaults to the built-in text
     */
    loadingText?: string
    /**
     * 加载完毕提示文案；缺省取内建文案
     * @en Finished text; defaults to the built-in text
     */
    finishedText?: string
    /**
     * 失败提示文案；缺省取内建文案
     * @en Error text; defaults to the built-in text
     */
    errorText?: string
    /**
     * 重试入口文案；缺省取内建文案
     * @en Retry entry text; defaults to the built-in text
     */
    retryText?: string
}

export interface InfiniteScrollEmits {
    /** 哨兵进入视口且当前可加载 */
    load: []
    /** 点击失败态的重试入口 */
    retry: []
}
