/** 下拉刷新状态 */
export type PullRefreshState = 'idle' | 'pulling' | 'release' | 'refreshing'

export interface PullRefreshProps {
    /**
     * 是否正在刷新（受控，配合 `v-model:refreshing`）
     * @en Whether refreshing (controlled with `v-model:refreshing`)
     */
    refreshing?: boolean
    /**
     * 触发刷新所需的下拉距离（px），默认 60
     * @en Pull distance required to refresh (px), defaults to 60
     */
    threshold?: number
    /**
     * 最大下拉距离（px），默认 120
     * @en Maximum pull distance (px), defaults to 120
     */
    max?: number
    /**
     * 刷新中指示区高度（px），默认 48
     * @en Indicator height while refreshing (px), defaults to 48
     */
    indicatorHeight?: number
    /**
     * 禁用下拉
     * @en Disable pulling
     */
    disabled?: boolean
    /**
     * 下拉中的提示文案；缺省取内建文案
     * @en Text while pulling; defaults to the built-in text
     */
    pullingText?: string
    /**
     * 达到阈值时的提示文案；缺省取内建文案
     * @en Text when the threshold is reached; defaults to the built-in text
     */
    releaseText?: string
    /**
     * 刷新中的提示文案；缺省取内建文案
     * @en Text while refreshing; defaults to the built-in text
     */
    refreshingText?: string
}

export interface PullRefreshEmits {
    /** 达到阈值并松手，请求父级开始刷新 */
    refresh: []
    /** 刷新态变化（配合 `v-model:refreshing`） */
    'update:refreshing': [refreshing: boolean]
}
