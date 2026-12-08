import type { CaomeiLocale } from '../../locale'

/**
 * 语言切换器的候选项。
 * @en One entry in the language switcher.
 */
export interface LanguageSwitcherOption {
    /** 语言标识 */
    code: CaomeiLocale
    /** 展示名（默认取该语言的自称） */
    label: string
}

/**
 * `CaomeiLanguageSwitcher` 的 props。
 *
 * 下拉菜单式语言切换器：候选语言默认取**已注册**的内建语言，展示名用 `Intl.DisplayNames` 取自称；
 * 组件不内建文案，触发器的可访问名前缀由 `label` 提供。
 * @en Props for `CaomeiLanguageSwitcher`, a dropdown language switcher. Candidates default to the
 * registered built-in locales and each label is the language's own name via `Intl.DisplayNames`;
 * the component ships no copy, and `label` supplies the trigger's accessible-name prefix.
 */
export interface LanguageSwitcherProps {
    /**
     * 候选语言；缺省取已注册的内建语言。
     * @en Candidate locales; defaults to the registered built-in locales.
     */
    locales?: CaomeiLocale[]
    /**
     * 受控当前语言；缺省读取 `useLocaleCode()` 并在内部维护选择。
     * @en Controlled current locale; defaults to `useLocaleCode()` with internal selection.
     */
    modelValue?: CaomeiLocale
    /**
     * 触发器可访问名前缀（如「语言」）；缺省只用当前语言名。
     * @default ''
     * @en Accessible-name prefix for the trigger (e.g. "Language"); defaults to the current
     * locale name alone.
     */
    label?: string
    /**
     * 是否禁用。
     * @default false
     * @en Whether the switcher is disabled.
     */
    disabled?: boolean
}
