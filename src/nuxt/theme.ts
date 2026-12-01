/**
 * Nuxt 模块的主题 token 解析。
 *
 * `theme` 的键支持两类：
 * 1. 语义别名（如 `primary` / `radius`），映射到对应 `--caomei-*` 变量；
 * 2. 完整 CSS 变量名（以 `--` 开头），原样使用。
 *
 * token 清单以 `src/styles/theme.css` 为准，本文件只维护别名映射。
 */
export const CAOMEI_THEME_ALIASES: Record<string, string> = {
    primary: '--caomei-color-primary',
    'primary-foreground': '--caomei-color-primary-foreground',
    'primary-solid': '--caomei-color-primary-solid',
    danger: '--caomei-color-danger',
    'danger-solid': '--caomei-color-danger-solid',
    success: '--caomei-color-success',
    'success-solid': '--caomei-color-success-solid',
    warning: '--caomei-color-warning',
    'warning-solid': '--caomei-color-warning-solid',
    neutral: '--caomei-color-neutral-solid',
    'on-solid': '--caomei-color-on-solid',
    bg: '--caomei-color-bg',
    'bg-elevated': '--caomei-color-bg-elevated',
    text: '--caomei-color-text',
    'text-muted': '--caomei-color-text-muted',
    border: '--caomei-color-border',
    radius: '--caomei-radius-md',
    'radius-sm': '--caomei-radius-sm',
    'radius-lg': '--caomei-radius-lg',
    'radius-full': '--caomei-radius-full',
    font: '--caomei-font-sans',
}

export interface CaomeiThemeVariable {
    /** 目标 CSS 变量名，如 `--caomei-color-primary` */
    name: string
    value: string
}

/** 合法 CSS 变量名：`--` 开头，仅含 ASCII 字母、数字、连字符与下划线（与 CSS 自定义属性名同形）。 */
const CSS_VARIABLE_NAME_RE = /^--[A-Za-z0-9_-]+$/u

/**
 * 值中禁止出现的字符与序列：声明 / 规则分隔符 `;` `{` `}`、转义符 `\`、注释边界 `/*` 与换行。
 *
 * 这些字符一旦进入 `:root { … }` 的声明体，就能提前闭合声明或规则、注入额外 CSS；
 * `\` 虽不能直接闭合声明（CSS 转义结果仍属同一 token），但会绕开本校验的字符面，故一并拒绝。
 */
const UNSAFE_THEME_VALUE_RE = /[;{}\\\r\n]|\/\*/u

/** 校验变量名；不合法时 fail-closed（不回显值）。 */
function assertVariableName(name: string): void {
    if (CSS_VARIABLE_NAME_RE.test(name)) {
        return
    }
    throw new Error(
        `[caomei-ui] 非法的主题 token 名：${name}。`
        + 'CSS 变量名须以 `--` 开头，仅含字母、数字、连字符与下划线。',
    )
}

/** 校验变量值；含可闭合声明 / 注入规则的字符时 fail-closed。 */
function assertVariableValue(value: string, key: string): void {
    if (UNSAFE_THEME_VALUE_RE.test(value)) {
        throw new Error(
            `[caomei-ui] 非法的主题 token 值：${key} 含 CSS 分隔符（\`;\` / \`{\` / \`}\`）、`
            + '转义符、注释符或换行，拒绝写入（值不回显）。',
        )
    }
}

/**
 * 解析主题配置为 CSS 变量列表。
 *
 * - 未知别名抛出明确错误；
 * - 变量名不合法或值含 `;` `{` `}` `\` `/*` 与换行时抛出错误，避免配置注入 CSS 声明。
 */
export function resolveThemeVariables(theme: Record<string, string> = {}): CaomeiThemeVariable[] {
    const variables: CaomeiThemeVariable[] = []

    for (const [key, value] of Object.entries(theme)) {
        if (key.startsWith('--')) {
            assertVariableName(key)
            assertVariableValue(value, key)
            variables.push({ name: key, value })
            continue
        }

        const name = CAOMEI_THEME_ALIASES[key]
        if (!name) {
            throw new Error(
                `[caomei-ui] 未知的主题 token：${key}。`
                + `请使用语义别名（${Object.keys(CAOMEI_THEME_ALIASES).join(' / ')}）`
                + '，或以 `--` 开头的完整 CSS 变量名。',
            )
        }

        assertVariableValue(value, key)
        variables.push({ name, value })
    }

    return variables
}

/** 将主题配置渲染为 `:root { ... }` CSS；无配置时返回空字符串。 */
export function renderThemeCss(theme: Record<string, string> = {}): string {
    const variables = resolveThemeVariables(theme)
    if (variables.length === 0) {
        return ''
    }

    const declarations = variables
        .map(({ name, value }) => `    ${name}: ${value};`)
        .join('\n')

    return `:root {\n${declarations}\n}\n`
}
