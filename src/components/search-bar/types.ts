/**
 * `CaomeiSearchBar` 的属性。
 *
 * 搜索栏是输入框与取消动作的组合，不承载结果列表：提交只抛 `search`，
 * 结果区与空态由使用方在 `empty` 插槽或页面内自行渲染。
 * @en Props of `CaomeiSearchBar`.
 *
 * A search bar combines an input with a cancel action and does not own the result list:
 * submitting only emits `search`; the result area and empty state are rendered by the consumer
 * through the `empty` slot or on the page.
 */
export interface SearchBarProps {
    /**
     * 是否禁用整条搜索栏
     * @default false
     * @en Whether the whole search bar is disabled
     */
    disabled?: boolean
    /**
     * 是否只读（不可输入，但仍可聚焦与复制）
     * @default false
     * @en Whether the input is read-only (focus and copy still work)
     */
    readonly?: boolean
    /**
     * 是否处于搜索中；显示加载指示并禁用取消动作
     * @default false
     * @en Whether a search is in progress; shows a loading indicator and disables the cancel action
     */
    loading?: boolean
    /**
     * 输入框占位文案；缺省取当前语言的「搜索」
     * @en Input placeholder; defaults to the current locale's "Search" text
     */
    placeholder?: string
    /**
     * 是否在有值时显示清除按钮
     * @default true
     * @en Whether to show a clear button when there is a value
     */
    clearable?: boolean
    /**
     * 是否显示取消按钮
     * @default true
     * @en Whether to render the cancel button
     */
    showCancel?: boolean
    /**
     * 取消按钮文本；缺省取当前语言的「取消」
     * @en Cancel button text; defaults to the current locale's "Cancel" text
     */
    cancelText?: string
    /**
     * 搜索输入的可访问名；缺省取当前语言的「搜索」
     * @en Accessible name of the search input; defaults to the current locale's "Search" text
     */
    ariaLabel?: string
    /**
     * 原生 input 的 `name`
     * @en Native input `name`
     */
    name?: string
    /**
     * 原生 input 的 `autocomplete`
     * @default 'off'
     * @en Native input `autocomplete`
     */
    autocomplete?: string
}

export interface SearchBarEmits {
    /** 输入值变化（`v-model`） @en Input value changes (`v-model`) */
    'update:modelValue': [value: string]
    /** 提交搜索（回车） @en Submit the search (Enter) */
    search: [value: string]
    /** 点击清除按钮 @en Clear button clicked */
    clear: []
    /** 点击取消按钮（值为清空后的空串） @en Cancel button clicked (value is the cleared empty string) */
    cancel: []
    /** 输入框获得焦点 @en Input focused */
    focus: [event: FocusEvent]
    /** 输入框失去焦点 @en Input blurred */
    blur: [event: FocusEvent]
}
