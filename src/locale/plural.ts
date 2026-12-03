/**
 * 复数选择与文案插值（内部工具，不进入公共导出面）。
 *
 * 设计约束：
 * - 复数类别完全交给内建 `Intl.PluralRules`，不引入 ICU 库；
 * - 词形键支持 `zero / one / two / few / many / other`，语言未使用的键可省略；
 * - 缺失词形按 `other → many → one → 任意已提供词形` 回落，避免运行时抛错；
 * - 插值只替换 `{name}` 形态的具名占位符，未提供的占位符原样保留（便于定位漏传）；
 * - 数字默认按语言格式化（千分位等），字符串原样输出。
 *
 * 本模块不修改任何现有文案键；是否把计数文案迁移到复数键由使用方按需决定。
 */

/** `Intl.PluralRules` 的类别集合（含 `zero` / `two`，当前语言未使用时可不提供）。 */
export type CaomeiPluralCategory = Intl.LDMLPluralRule

/** 复数文案的词形表：`other` 必填，其余按语言按需提供。 */
export type CaomeiPluralForms = Partial<Record<CaomeiPluralCategory, string>> & {
    other: string
}

export interface CaomeiFormatMessageOptions {
    /** BCP 47 语言标识，用于复数规则与数字格式化 */
    locale: string
    /** 复数计数；词形表必填，普通模板可省略 */
    count?: number
    /** 具名占位符取值；数字按 `locale` 格式化，字符串原样输出 */
    values?: Record<string, string | number>
}

/** 判断输入是词形表还是普通模板。 */
function isPluralForms(message: string | CaomeiPluralForms): message is CaomeiPluralForms {
    return typeof message !== 'string'
}

/**
 * 按语言与计数选择复数类别。
 *
 * @param locale BCP 47 语言标识
 * @param count 计数
 */
export function pluralCategory(locale: string, count: number): CaomeiPluralCategory {
    return new Intl.PluralRules(locale).select(count)
}

/**
 * 从词形表中选出当前类别可用的文案。
 *
 * 回落顺序：精确类别 → `other` → `many` → `one` → 任意已提供词形。
 * 词形表为空时返回空串（由调用方决定如何展示）。
 */
export function selectPluralForm(forms: CaomeiPluralForms, category: CaomeiPluralCategory): string {
    /*
     * `Partial` 在未开启 `noUncheckedIndexedAccess` 时索引签名仍推导为 `string`，
     * 这里显式收窄成 `string | undefined`，才能表达「语言包可省略类别」的运行期事实。
     */
    const exact = forms[category] as string | undefined
    const other = forms.other as string | undefined
    const many = forms.many as string | undefined
    const one = forms.one as string | undefined
    return exact
        ?? other
        ?? many
        ?? one
        ?? (Object.values(forms) as (string | undefined)[]).find((value): value is string => typeof value === 'string')
        ?? ''
}

/** 替换 `{name}` 占位符；未提供的占位符保持原样。 */
export function interpolateMessage(
    template: string,
    values: Record<string, string | number>,
    locale: string,
): string {
    if (!template.includes('{')) {
        return template
    }

    return template.replace(/\{([A-Za-z][A-Za-z0-9]*)\}/g, (placeholder, name: string) => {
        const value = values[name] as string | number | undefined
        if (value === undefined) {
            return placeholder
        }
        return typeof value === 'number' ? new Intl.NumberFormat(locale).format(value) : value
    })
}

/**
 * 格式化普通文案或复数词形表。
 *
 * @param message 普通模板（字符串）或复数词形表；词形表必须提供 `count`
 * @param options 语言、计数与占位符取值
 * @throws {TypeError} 传入词形表但未提供 `count`
 */
export function formatMessage(
    message: string | CaomeiPluralForms,
    options: CaomeiFormatMessageOptions,
): string {
    const { locale, count, values = {} } = options

    if (!isPluralForms(message)) {
        return interpolateMessage(message, values, locale)
    }

    if (count === undefined) {
        throw new TypeError('formatMessage：复数词形表需要传入 count')
    }

    const template = selectPluralForm(message, pluralCategory(locale, count))
    return interpolateMessage(template, { ...values, count }, locale)
}
