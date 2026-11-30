import type { FieldIdentityProps, FieldProps } from '../_shared/field'
import type { OptionFieldAccessor, OptionValue } from '../_shared/option'

/**
 * 默认选项对象形态；`options` 也可传入任意对象并通过 `optionLabel` / `optionValue` 映射字段。
 * @en Default option object shape; `options` may also be arbitrary objects whose fields are mapped via
 * `optionLabel` / `optionValue`.
 */
export interface ComboboxOption<V extends OptionValue = string> {
    /**
     * 选项显示文本
     * @en Option display text
     */
    label: string
    /**
     * 选项值，需在单个 Combobox 内唯一
     * @en Option value; must be unique within a single Combobox
     */
    value: V
    /**
     * 是否禁用该选项
     * @en Whether the option is disabled
     */
    disabled?: boolean
}

/**
 * `Combobox` 的 props。
 *
 * 与 `Select` 的差异：输入框始终可输入，用于**过滤选项**；与 `AutoComplete` 的差异：
 * 模型只能取自 `options`（不接受任意自由文本）；与 `MultiSelect` 的差异：单值。
 *
 * @en Props of `Combobox`.
 *
 * Difference from `Select`: the input is always editable and filters the options. Difference from
 * `AutoComplete`: the model must come from `options` (free text is never committed). Difference from
 * `MultiSelect`: a single value.
 */
export interface ComboboxProps<T extends object = ComboboxOption> extends FieldProps, FieldIdentityProps {
    /**
     * 选项列表；元素可为任意对象，字段由 `optionLabel` / `optionValue` 映射
     * @en Option list; items may be arbitrary objects whose fields are mapped via `optionLabel` / `optionValue`
     */
    options?: T[]
    /**
     * 选项显示文本字段：字段名或取值函数；默认 `label`
     * @en Field for the option display text: a field name or an accessor function; defaults to `label`
     */
    optionLabel?: OptionFieldAccessor<T, string>
    /**
     * 选项值字段：字段名或取值函数；默认 `value`。解析结果支持字符串与数字，为 `undefined` 的选项不渲染
     * @en Field for the option value: a field name or an accessor function; defaults to `value`. Resolved values
     * may be strings or numbers; options resolving to `undefined` are not rendered
     */
    optionValue?: OptionFieldAccessor<T, OptionValue>
    /**
     * 是否必填；作用于隐藏表单控件以触发原生表单校验（需同时提供 name）
     * @en Whether it is required; targets the hidden form control to trigger native validation (requires name)
     */
    required?: boolean
    /**
     * 展开时是否锁定页面滚动（映射自 Reka ComboboxContent 的 `bodyLock`）；默认 false，避免滚动条消失引起布局跳动
     * @en Whether to lock page scroll when expanded (mapped from Reka ComboboxContent's `bodyLock`); defaults to
     * false to avoid layout shift from the disappearing scrollbar
     */
    bodyLock?: boolean
    /**
     * 是否有选中值时显示清除按钮（`disabled` 时不渲染）；默认 false。点击后模型置为 `null` 并把焦点交回输入框
     * @en Whether to show a clear button when a value is selected (not rendered when `disabled`); defaults to false.
     * Clicking it sets the model to `null` and returns focus to the input
     */
    showClear?: boolean
    /**
     * 清除按钮可访问名；默认取当前语言的「清除」
     * @en Accessible name of the clear button; defaults to the current locale's "Clear" text
     */
    clearLabel?: string
    /**
     * 空结果文案；默认取当前语言的「无匹配选项」
     * @en Empty-state text; defaults to the current locale's "No matching options" text
     */
    emptyText?: string
    /**
     * 展开按钮可访问名；默认取当前语言的「展开选项」
     * @en Accessible name of the open button; defaults to the current locale's "Open options" text
     */
    openLabel?: string
    /**
     * 聚焦输入框时是否展开面板；默认 true（输入即筛选的直觉行为）
     * @en Whether focusing the input opens the panel; defaults to true (typing filters right away)
     */
    openOnFocus?: boolean
}
