import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type DefaultTheme, type Plugin } from 'vitepress'
import { vitepressDemoPlugin } from 'vitepress-demo-plugin/markdown'
import { normalizePath } from 'vite'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const srcDir = path.resolve(dirname, '../../src')
const componentsDir = path.resolve(srcDir, 'components')

/**
 * 本站为「部分翻译」：语言菜单按 `themeConfig.routingPages` 判断目标页是否已翻译。
 * 经 Vite alias 替换默认主题内部的 `composables/langs`，桌面 / 平板 / 移动端菜单共用
 * 同一实现（详见 theme/composables/langs.ts）；构建期校验该内部模块存在，防升级后别名静默失效。
 */
const langsComposablePath = path.resolve(dirname, 'theme/composables/langs.ts')

// 漂移守卫：VitePress 若重命名 / 搬迁该内部模块，别名会静默失效（退回「切换回首页」），
// 这里让构建期显式失败，提示同步检查别名与实现。
const vitepressLangsPath = path.resolve(
    dirname,
    '../../node_modules/vitepress/dist/client/theme-default/composables/langs.js',
)
if (!existsSync(vitepressLangsPath)) {
    throw new Error(
        '[docs] 未找到 VitePress 内部模块 dist/client/theme-default/composables/langs.js，'
        + '语言菜单覆盖（config.ts 的 ../composables/langs 别名）可能已失效，请检查 VitePress 版本与内部结构。',
    )
}

/**
 * 收集某目录下所有 markdown 的路由路径（`index.md` → 目录路径），
 * 归一化方式与 VitePress `normalizeLink` 保持一致，供语言菜单判断目标页是否存在。
 */
function collectDocRoutes(rootDir: string): string[] {
    const routes: string[] = []
    const walk = (dir: string): void => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name)
            if (entry.isDirectory()) {
                walk(full)
            } else if (entry.name.endsWith('.md')) {
                const relative = path.relative(rootDir, full).split(path.sep).join('/')
                const normalized = relative
                    .replace(/(^|\/)index\.md$/, '$1')
                    .replace(/\.md$/, '')
                routes.push(normalized.startsWith('/') ? normalized : `/${normalized}`)
            }
        }
    }
    if (existsSync(rootDir)) {
        walk(rootDir)
    }
    return routes
}

/** 已翻译页面的路由表：语言标识 → 该语言存在的路由路径（源语言中文全量，无需列出） */
const routingPages: Record<string, string[]> = {
    'en-US': collectDocRoutes(path.resolve(dirname, '../i18n/en-US')),
}

// 复用 VitePress 内置 Vite 版本的开发服务器类型，避免与仓库根 Vite 类型冲突
type MetaWatchServer = Parameters<Extract<NonNullable<Plugin['configureServer']>, (server: never) => unknown>>[0]

// GitHub Pages 项目站点部署在 /<repo>/ 子路径下，需要设置 base；
// 本地开发与自定义域名部署保持默认 '/'。由 VITEPRESS_BASE 环境变量控制。
const base = process.env.VITEPRESS_BASE ?? '/'

/**
 * 站点展示的版本号：**单一来源**为仓库根 `package.json` 的 `version`。
 *
 * 页面与导航一律经 `themeConfig.version` 消费（模板里写 `v{{ theme.version }}`），
 * **不得手写版本字面量**——`pnpm docs:check:version` 会校验已解析配置的版本与
 * `package.json` 一致，并禁止版本展示面出现三段式版本字面量。
 */
const packageVersion = (JSON.parse(readFileSync(path.resolve(dirname, '../../package.json'), 'utf8')) as { version: string }).version

/**
 * 本站自定义 themeConfig：在默认主题配置上扩展站点级字段。
 *
 * `version` **每个 locale 都须显式声明**（顶层与 `locales.root` / `locales['en-US']` 三处），
 * **不依赖 VitePress 的 locale 浅合并语义**——否则合并行为一旦变化，英文页会静默展示空版本；
 * 类型上标为可选只是不强制类型层，运行期由 `pnpm docs:check:version` 的逐 locale 断言强制。
 */
interface CaomeiThemeConfig extends DefaultTheme.Config {
    /** 站点展示的当前版本（单一来源：仓库根 `package.json` 的 `version`） */
    version?: string
}

/**
 * 站内搜索分词：用 `Intl.Segmenter` 补齐 minisearch 默认分词对中文的不足。
 *
 * VitePress 会把 themeConfig 中的函数序列化后在客户端用 `new Function` 重建，
 * 因此本函数必须自包含，不得引用模块级变量或其他函数。
 */
function tokenizeLocalSearch(text: string): string[] {
    const normalized = text.toLowerCase()
    if (typeof Intl.Segmenter !== 'function') {
        return normalized.split(/[\s\p{P}]+/u).filter(Boolean)
    }
    const tokens: string[] = []
    const segmenter = new Intl.Segmenter('zh', { granularity: 'word' })
    for (const segment of segmenter.segment(normalized)) {
        if (segment.isWordLike) {
            tokens.push(segment.segment)
        }
    }
    return tokens
}

const COMPONENT_FILE_RE = /\.(vue|ts)$/
const META_DEBOUNCE_MS = 200
const META_MAX_RETRY = 3

/**
 * 开发期热更新组件 API 元数据。
 *
 * 监听 `src/components` 变更，复用 checker 通过 `updateFile` 增量刷新
 * `component-meta.json`；仅在元数据实际变化时失效组件模块并整页刷新，
 * 其余变更（模板 / 样式）交由 Vite HMR 处理。
 */
async function setupComponentMetaWatch(server: MetaWatchServer): Promise<void> {
    const {
        collectComponentEntries,
        createComponentMetaCollector,
        getComponentMetaFile,
        projectRoot,
        writeComponentMetaFile,
    } = await import('../../scripts/docs/gen-component-meta.mjs')

    const collector = createComponentMetaCollector()
    // VitePress 的 Vite root 为 docs/，组件目录在仓库内，需显式纳入监听
    server.watcher.add(componentsDir)

    const pending = new Set<string>()
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0

    const flush = (): void => {
        timer = undefined
        if (pending.size === 0) {
            return
        }
        const files = [...pending]

        try {
            for (const file of files) {
                if (existsSync(file)) {
                    collector.updateFile(file, readFileSync(file, 'utf8'))
                } else {
                    collector.reset()
                }
            }

            const metaFile = getComponentMetaFile(projectRoot)
            const before = existsSync(metaFile) ? readFileSync(metaFile, 'utf8') : ''
            const meta = collector.collect()
            const after = `${JSON.stringify(meta, null, 2)}\n`

            pending.clear()
            attempts = 0

            if (before === after) {
                return
            }

            writeComponentMetaFile(meta, projectRoot)

            const targets = [metaFile, ...collectComponentEntries().map((entry) => entry.file)]
            for (const target of targets) {
                // moduleGraph 以 POSIX 路径为 key，Windows 下需归一化
                for (const mod of server.moduleGraph.getModulesByFile(normalizePath(target)) ?? []) {
                    server.moduleGraph.invalidateModule(mod)
                }
            }
            server.ws.send({ type: 'full-reload' })
        } catch (error) {
            server.config.logger.error(`[component-meta-watch] ${String(error)}`)
            for (const file of files) {
                pending.add(file)
            }
            attempts += 1
            if (attempts <= META_MAX_RETRY) {
                timer = setTimeout(flush, 1000)
            } else {
                attempts = 0
                pending.clear()
                server.config.logger.error('[component-meta-watch] 重试超限，跳过本批变更')
            }
        }
    }

    const schedule = (file: string): void => {
        const relative = path.relative(componentsDir, file)
        if (relative.startsWith('..') || path.isAbsolute(relative) || !COMPONENT_FILE_RE.test(file)) {
            return
        }
        pending.add(file)
        clearTimeout(timer)
        timer = setTimeout(flush, META_DEBOUNCE_MS)
    }

    server.watcher.on('change', schedule)
    server.watcher.on('add', schedule)
    server.watcher.on('unlink', schedule)
}

function componentMetaWatch(): Plugin {
    return {
        name: 'caomei-ui:component-meta-watch',
        apply: 'serve',
        configureServer(server): void {
            setupComponentMetaWatch(server).catch((error: unknown) => {
                server.config.logger.error(`[component-meta-watch] 初始化失败：${String(error)}`)
            })
        },
    }
}

export default defineConfig<CaomeiThemeConfig>({
    title: 'caomei-ui',
    description: '基于 Vue 3 + Reka UI 的自建组件库',
    lang: 'zh-CN',
    base,
    cleanUrls: true,
    rewrites(id) {
        // 文档翻译物理路径约定：docs/i18n/<locale>/ → 站点路径 /<locale>/（对齐 momei）
        // 当前仅 en-US，新增 locale 时需同步扩展此处正则
        return id.replace(/^i18n\/(en-US)\//, '$1/')
    },
    markdown: {
        config(md) {
            md.use(vitepressDemoPlugin)
        },
    },
    vite: {
        plugins: [componentMetaWatch()],
        resolve: {
            alias: {
                '@': srcDir,
                // 覆盖默认主题的语言菜单（桌面 / 平板 / 移动端共用 composable），
                // 改为「已翻译页回切对应路由，未翻译页回退 locale 首页」
                '../composables/langs': langsComposablePath,
            },
        },
    },
    locales: {
        root: {
            label: '简体中文',
            lang: 'zh-CN',
            dir: 'ltr',
            themeConfig: {
                // 顶层为共享项；语言切换按钮标签仅中文 locale 需要，英文走默认 Change language
                langMenuLabel: '切换语言',
                // 显式声明（不依赖 locale 合并语义）：站点版本来自单一来源
                version: packageVersion,
            },
        },
        'en-US': {
            label: 'English',
            lang: 'en-US',
            dir: 'ltr',
            link: '/en-US/',
            description: 'A Vue 3 component library built on Reka UI',
            themeConfig: {
                // 显式声明（不依赖 locale 合并语义）：站点版本来自单一来源
                version: packageVersion,
                nav: [
                    { text: 'Guide', link: '/en-US/guide/getting-started' },
                    { text: 'Components', link: '/en-US/components/' },
                    {
                        text: 'Development',
                        items: [
                            { text: 'Development', link: '/en-US/guide/development' },
                            { text: 'Release', link: '/en-US/guide/release' },
                            { text: 'AI Development', link: '/en-US/guide/ai-development' },
                        ],
                    },
                    {
                        text: 'Project',
                        items: [
                            { text: 'Design', link: '/en-US/design/' },
                            { text: 'Standards', link: '/en-US/standards/' },
                            { text: 'Plan', link: '/en-US/plan/' },
                        ],
                    },
                    { text: 'GitHub', link: 'https://github.com/CaoMeiYouRen/caomei-ui' },
                    { text: `v${packageVersion}`, link: '/en-US/guide/version-policy' },
                ],
                sidebar: {
                    '/en-US/guide/': [
                        {
                            text: 'Start',
                            items: [
                                { text: 'Getting Started', link: '/en-US/guide/getting-started' },
                                { text: 'Installation & dependencies', link: '/en-US/guide/installation' },
                                { text: 'Theming', link: '/en-US/guide/theming' },
                                { text: 'Versioning & Compatibility', link: '/en-US/guide/version-policy' },
                                { text: 'Upgrade to 1.0', link: '/en-US/guide/upgrade-to-1.0' },
                            ],
                        },
                        {
                            text: 'Usage',
                            items: [
                                { text: 'Mobile & Responsive', link: '/en-US/guide/mobile' },
                                { text: 'Mobile readiness matrix', link: '/en-US/guide/mobile-readiness' },
                                { text: 'Migration from PrimeVue', link: '/en-US/guide/primevue-migration' },
                                { text: 'Migration from Vuetify', link: '/en-US/guide/vuetify-migration' },
                                { text: 'Overriding styles', link: '/en-US/guide/overriding-styles' },
                                { text: 'Local Linking', link: '/en-US/guide/local-linking' },
                            ],
                        },
                        {
                            text: 'Development',
                            items: [
                                { text: 'Development', link: '/en-US/guide/development' },
                                { text: 'Release', link: '/en-US/guide/release' },
                                { text: 'AI Development', link: '/en-US/guide/ai-development' },
                            ],
                        },
                    ],
                    // 与中文侧栏同分组、同组件、同顺序（组内按组件名字母序）；
                    // 分组命名与规则见 docs/design/documentation-site.md §11。
                    '/en-US/components/': [
                        { text: 'Overview', link: '/en-US/components/' },
                        // 画廊属组件区的非组件分组（「总览」之后、组件分组之前）；入口唯一，故指南侧栏不再重复
                        // （2026-09-30 用户决策，见 documentation-site §11 §16）
                        { text: 'Component Gallery', link: '/en-US/components/showcase' },
                        {
                            text: 'Basics & Layout',
                            items: [
                                { text: 'Avatar', link: '/en-US/components/avatar' },
                                { text: 'BackTop', link: '/en-US/components/back-top' },
                                { text: 'Badge', link: '/en-US/components/badge' },
                                { text: 'Button', link: '/en-US/components/button' },
                                { text: 'ButtonGroup', link: '/en-US/components/button-group' },
                                { text: 'Card', link: '/en-US/components/card' },
                                { text: 'Carousel', link: '/en-US/components/carousel' },
                                { text: 'Cell', link: '/en-US/components/cell' },
                                { text: 'CellGroup', link: '/en-US/components/cell-group' },
                                { text: 'Col', link: '/en-US/components/col' },
                                { text: 'Collapsible', link: '/en-US/components/collapsible' },
                                { text: 'Divider', link: '/en-US/components/divider' },
                                { text: 'Image', link: '/en-US/components/image' },
                                { text: 'PageHeader', link: '/en-US/components/page-header' },
                                { text: 'Row', link: '/en-US/components/row' },
                                { text: 'SplitButton', link: '/en-US/components/split-button' },
                                { text: 'Splitter', link: '/en-US/components/splitter' },
                                { text: 'Sticky', link: '/en-US/components/sticky' },
                                { text: 'Tag', link: '/en-US/components/tag' },
                            ],
                        },
                        {
                            text: 'Form Inputs',
                            items: [
                                { text: 'Checkbox', link: '/en-US/components/checkbox' },
                                { text: 'CheckboxGroup', link: '/en-US/components/checkbox-group' },
                                { text: 'Editable', link: '/en-US/components/editable' },
                                { text: 'FileUpload', link: '/en-US/components/file-upload' },
                                { text: 'FloatLabel', link: '/en-US/components/float-label' },
                                { text: 'Form', link: '/en-US/components/form' },
                                { text: 'Input', link: '/en-US/components/input' },
                                { text: 'InputGroup', link: '/en-US/components/input-group' },
                                { text: 'InputNumber', link: '/en-US/components/input-number' },
                                { text: 'InputOtp', link: '/en-US/components/input-otp' },
                                { text: 'Password', link: '/en-US/components/password' },
                                { text: 'RadioGroup', link: '/en-US/components/radio-group' },
                                { text: 'Rating', link: '/en-US/components/rating' },
                                { text: 'Slider', link: '/en-US/components/slider' },
                                { text: 'Switch', link: '/en-US/components/switch' },
                                { text: 'TagsInput', link: '/en-US/components/tags-input' },
                                { text: 'Textarea', link: '/en-US/components/textarea' },
                                { text: 'Transfer', link: '/en-US/components/transfer' },
                            ],
                        },
                        {
                            text: 'Selectors',
                            items: [
                                { text: 'AutoComplete', link: '/en-US/components/auto-complete' },
                                { text: 'Calendar', link: '/en-US/components/calendar' },
                                { text: 'Cascader', link: '/en-US/components/cascader' },
                                { text: 'ColorPicker', link: '/en-US/components/color-picker' },
                                { text: 'Combobox', link: '/en-US/components/combobox' },
                                { text: 'DatePicker', link: '/en-US/components/date-picker' },
                                { text: 'TimePicker', link: '/en-US/components/time-picker' },
                                { text: 'MultiSelect', link: '/en-US/components/multi-select' },
                                { text: 'Picker', link: '/en-US/components/picker' },
                                { text: 'Select', link: '/en-US/components/select' },
                                { text: 'SelectButton', link: '/en-US/components/select-button' },
                                { text: 'TagGroup', link: '/en-US/components/tag-group' },
                                { text: 'ToggleButton', link: '/en-US/components/toggle-button' },
                                { text: 'TreeSelect', link: '/en-US/components/tree-select' },
                            ],
                        },
                        {
                            text: 'Feedback & Overlays',
                            items: [
                                { text: 'Alert', link: '/en-US/components/alert' },
                                { text: 'ConfirmDialog', link: '/en-US/components/confirm-dialog' },
                                { text: 'ContextMenu', link: '/en-US/components/context-menu' },
                                { text: 'Dialog', link: '/en-US/components/dialog' },
                                { text: 'Drawer', link: '/en-US/components/drawer' },
                                { text: 'HoverCard', link: '/en-US/components/hover-card' },
                                { text: 'Message', link: '/en-US/components/message' },
                                { text: 'NotificationPanel', link: '/en-US/components/notification-panel' },
                                { text: 'Popconfirm', link: '/en-US/components/popconfirm' },
                                { text: 'Popover', link: '/en-US/components/popover' },
                                { text: 'Toast', link: '/en-US/components/toast' },
                                { text: 'Tooltip', link: '/en-US/components/tooltip' },
                                { text: 'Tour', link: '/en-US/components/tour' },
                            ],
                        },
                        {
                            text: 'Data Display',
                            items: [
                                { text: 'Countdown', link: '/en-US/components/countdown' },
                                { text: 'DataTable', link: '/en-US/components/data-table' },
                                { text: 'DataView', link: '/en-US/components/data-view' },
                                { text: 'Descriptions', link: '/en-US/components/descriptions' },
                                { text: 'Empty', link: '/en-US/components/empty' },
                                { text: 'InfiniteScroll', link: '/en-US/components/infinite-scroll' },
                                { text: 'List', link: '/en-US/components/list' },
                                { text: 'Paginator', link: '/en-US/components/paginator' },
                                { text: 'ProgressBar', link: '/en-US/components/progress-bar' },
                                { text: 'ProgressSpinner', link: '/en-US/components/progress-spinner' },
                                { text: 'Result', link: '/en-US/components/result' },
                                { text: 'Skeleton', link: '/en-US/components/skeleton' },
                                { text: 'Statistic', link: '/en-US/components/statistic' },
                                { text: 'Timeline', link: '/en-US/components/timeline' },
                                { text: 'Tree', link: '/en-US/components/tree' },
                                { text: 'TreeVirtualizer', link: '/en-US/components/tree-virtualizer' },
                                { text: 'VirtualList', link: '/en-US/components/virtual-list' },
                                { text: 'Watermark', link: '/en-US/components/watermark' },
                            ],
                        },
                        {
                            text: 'Navigation & Actions',
                            items: [
                                { text: 'Accordion', link: '/en-US/components/accordion' },
                                { text: 'Anchor', link: '/en-US/components/anchor' },
                                { text: 'Breadcrumb', link: '/en-US/components/breadcrumb' },
                                { text: 'DropdownMenu', link: '/en-US/components/dropdown-menu' },
                                { text: 'LanguageSwitcher', link: '/en-US/components/language-switcher' },
                                { text: 'Menu', link: '/en-US/components/menu' },
                                { text: 'Menubar', link: '/en-US/components/menubar' },
                                { text: 'NavigationMenu', link: '/en-US/components/navigation-menu' },
                                { text: 'Stepper', link: '/en-US/components/stepper' },
                                { text: 'Tabs', link: '/en-US/components/tabs' },
                                { text: 'Toolbar', link: '/en-US/components/toolbar' },
                            ],
                        },
                        {
                            text: 'Mobile Components',
                            items: [
                                { text: 'ActionSheet', link: '/en-US/components/action-sheet' },
                                { text: 'DragSort', link: '/en-US/components/drag-sort' },
                                { text: 'NavBar', link: '/en-US/components/nav-bar' },
                                { text: 'NoticeBar', link: '/en-US/components/notice-bar' },
                                { text: 'PinchZoom', link: '/en-US/components/pinch-zoom' },
                                { text: 'PullRefresh', link: '/en-US/components/pull-refresh' },
                                { text: 'SearchBar', link: '/en-US/components/search-bar' },
                                { text: 'SwipeAction', link: '/en-US/components/swipe-action' },
                                { text: 'Tabbar', link: '/en-US/components/tabbar' },
                            ],
                        },
                        {
                            // 第 8 组：外部依赖内核类与二维码等进阶组件（组序见 documentation-site §11）
                            text: 'Advanced',
                            items: [
                                { text: 'Chart', link: '/en-US/components/chart' },
                                { text: 'QRCode', link: '/en-US/components/qrcode' },
                                { text: 'RichTextEditor', link: '/en-US/components/rich-text-editor' },
                            ],
                        },
                        {
                            text: 'Capabilities',
                            items: [
                                { text: 'Composables', link: '/en-US/components/composables' },
                                { text: 'Icons', link: '/en-US/components/icons' },
                                { text: 'Built-in text and locales', link: '/en-US/components/locale' },
                            ],
                        },
                    ],
                    '/en-US/design/': [
                        {
                            text: 'Design',
                            items: [
                                { text: 'Design Index', link: '/en-US/design/' },
                            ],
                        },
                    ],
                    '/en-US/standards/': [
                        {
                            text: 'Standards',
                            items: [
                                { text: 'Standards Index', link: '/en-US/standards/' },
                            ],
                        },
                    ],
                    '/en-US/plan/': [
                        {
                            text: 'Plan',
                            items: [
                                { text: 'Overview', link: '/en-US/plan/' },
                            ],
                        },
                    ],
                },
            },
        },
    },
    themeConfig: {
        search: {
            provider: 'local',
            options: {
                locales: {
                    root: {
                        translations: {
                            button: {
                                buttonText: '搜索',
                                buttonAriaLabel: '搜索',
                            },
                            modal: {
                                displayDetails: '显示详细列表',
                                resetButtonTitle: '重置搜索',
                                backButtonTitle: '关闭搜索',
                                noResultsText: '没有结果',
                                footer: {
                                    selectText: '选择',
                                    selectKeyAriaLabel: '回车',
                                    navigateText: '导航',
                                    navigateUpKeyAriaLabel: '上箭头',
                                    navigateDownKeyAriaLabel: '下箭头',
                                    closeText: '关闭',
                                    closeKeyAriaLabel: 'esc',
                                },
                            },
                        },
                    },
                },
                miniSearch: {
                    options: {
                        tokenize: tokenizeLocalSearch,
                    },
                },
            },
        },
        // 兜底：若别名覆盖未生效，语言切换仍保持「回首页」而非落到未翻译路由
        i18nRouting: false,
        // 已翻译路由表，供 theme/composables/langs.ts（语言菜单）判断目标页是否存在
        routingPages,
        // 站点展示的当前版本（单一来源：仓库根 package.json；见文件顶部的 packageVersion）
        version: packageVersion,
        nav: [
            { text: '指南', link: '/guide/getting-started' },
            { text: '组件', link: '/components/' },
            {
                text: '开发',
                items: [
                    { text: '开发指南', link: '/guide/development' },
                    { text: '发布指南', link: '/guide/release' },
                    { text: 'AI 协同开发', link: '/guide/ai-development' },
                ],
            },
            {
                text: '项目',
                items: [
                    { text: '设计', link: '/design/architecture' },
                    { text: '规范', link: '/standards/index' },
                    { text: '规划', link: '/plan/roadmap' },
                ],
            },
            { text: 'GitHub', link: 'https://github.com/CaoMeiYouRen/caomei-ui' },
            { text: `v${packageVersion}`, link: '/guide/version-policy' },
        ],
        sidebar: {
            '/guide/': [
                {
                    text: '开始',
                    items: [
                        { text: '快速上手', link: '/guide/getting-started' },
                        { text: '安装与依赖', link: '/guide/installation' },
                        { text: '主题定制', link: '/guide/theming' },
                        { text: '版本与兼容策略', link: '/guide/version-policy' },
                        { text: '升级到 1.0', link: '/guide/upgrade-to-1.0' },
                    ],
                },
                {
                    text: '使用',
                    items: [
                        { text: '移动端与响应式', link: '/guide/mobile' },
                        { text: '移动端就绪矩阵', link: '/guide/mobile-readiness' },
                        { text: '从 PrimeVue 迁移', link: '/guide/primevue-migration' },
                        { text: '从 Vuetify 迁移', link: '/guide/vuetify-migration' },
                        { text: '下游样式覆盖指引', link: '/guide/overriding-styles' },
                        { text: '本地联调', link: '/guide/local-linking' },
                    ],
                },
                {
                    text: '开发',
                    items: [
                        { text: '开发指南', link: '/guide/development' },
                        { text: '发布指南', link: '/guide/release' },
                        { text: 'AI 协同开发', link: '/guide/ai-development' },
                    ],
                },
            ],
            // 组件侧栏定序规则：组间顺序固定为 docs/design/documentation-site.md §11 自上而下的登记顺序，
            // 组内按英文组件名字母序（§11 已登记例外：TimePicker 紧随 DatePicker）；
            // 中英两侧同分组、同组件、同顺序。
            '/components/': [
                { text: '总览', link: '/components/' },
                // 画廊属组件区的非组件分组（「总览」之后、组件分组之前）；入口唯一，故指南侧栏不再重复
                // （2026-09-30 用户决策，见 documentation-site §11 §16）
                { text: '组件画廊', link: '/components/showcase' },
                {
                    text: '基础与布局',
                    items: [
                        { text: 'Avatar 头像', link: '/components/avatar' },
                        { text: 'BackTop 回到顶部', link: '/components/back-top' },
                        { text: 'Badge 徽标', link: '/components/badge' },
                        { text: 'Button 按钮', link: '/components/button' },
                        { text: 'ButtonGroup 按钮组', link: '/components/button-group' },
                        { text: 'Card 卡片', link: '/components/card' },
                        { text: 'Carousel 轮播', link: '/components/carousel' },
                        { text: 'Cell 单元格', link: '/components/cell' },
                        { text: 'CellGroup 单元格分组', link: '/components/cell-group' },
                        { text: 'Col 栅格列', link: '/components/col' },
                        { text: 'Collapsible 折叠面板', link: '/components/collapsible' },
                        { text: 'Divider 分隔线', link: '/components/divider' },
                        { text: 'Image 图片', link: '/components/image' },
                        { text: 'PageHeader 页面头', link: '/components/page-header' },
                        { text: 'Row 栅格行', link: '/components/row' },
                        { text: 'SplitButton 分裂按钮', link: '/components/split-button' },
                        { text: 'Splitter 分栏', link: '/components/splitter' },
                        { text: 'Sticky 吸顶', link: '/components/sticky' },
                        { text: 'Tag 标签', link: '/components/tag' },
                    ],
                },
                {
                    text: '表单输入',
                    items: [
                        { text: 'Checkbox 复选框', link: '/components/checkbox' },
                        { text: 'CheckboxGroup 复选框组', link: '/components/checkbox-group' },
                        { text: 'Editable 行内编辑', link: '/components/editable' },
                        { text: 'FileUpload 文件上传', link: '/components/file-upload' },
                        { text: 'FloatLabel 浮动标签', link: '/components/float-label' },
                        { text: 'Form 表单', link: '/components/form' },
                        { text: 'Input 输入框', link: '/components/input' },
                        { text: 'InputGroup 输入框组合', link: '/components/input-group' },
                        { text: 'InputNumber 数字输入框', link: '/components/input-number' },
                        { text: 'InputOtp 验证码输入', link: '/components/input-otp' },
                        { text: 'Password 密码输入框', link: '/components/password' },
                        { text: 'RadioGroup 单选组', link: '/components/radio-group' },
                        { text: 'Rating 评分', link: '/components/rating' },
                        { text: 'Slider 滑块', link: '/components/slider' },
                        { text: 'Switch 开关', link: '/components/switch' },
                        { text: 'TagsInput 标签输入', link: '/components/tags-input' },
                        { text: 'Textarea 多行输入', link: '/components/textarea' },
                        { text: 'Transfer 穿梭框', link: '/components/transfer' },
                    ],
                },
                {
                    text: '选择器',
                    items: [
                        { text: 'AutoComplete 自动补全', link: '/components/auto-complete' },
                        { text: 'Calendar 日历', link: '/components/calendar' },
                        { text: 'Cascader 级联选择', link: '/components/cascader' },
                        { text: 'ColorPicker 颜色选择器', link: '/components/color-picker' },
                        { text: 'Combobox 组合框', link: '/components/combobox' },
                        { text: 'DatePicker 日期选择器', link: '/components/date-picker' },
                        { text: 'TimePicker 时间选择器', link: '/components/time-picker' },
                        { text: 'MultiSelect 多选选择器', link: '/components/multi-select' },
                        { text: 'Picker 滚轮选择器', link: '/components/picker' },
                        { text: 'Select 选择器', link: '/components/select' },
                        { text: 'SelectButton 分段选择', link: '/components/select-button' },
                        { text: 'TagGroup 标签组', link: '/components/tag-group' },
                        { text: 'ToggleButton 开关按钮', link: '/components/toggle-button' },
                        { text: 'TreeSelect 树形选择', link: '/components/tree-select' },
                    ],
                },
                {
                    text: '反馈与浮层',
                    items: [
                        { text: 'Alert 提示框', link: '/components/alert' },
                        { text: 'ConfirmDialog 确认对话框', link: '/components/confirm-dialog' },
                        { text: 'ContextMenu 右键菜单', link: '/components/context-menu' },
                        { text: 'Dialog 对话框', link: '/components/dialog' },
                        { text: 'Drawer 抽屉', link: '/components/drawer' },
                        { text: 'HoverCard 悬停卡片', link: '/components/hover-card' },
                        { text: 'Message 提示条', link: '/components/message' },
                        { text: 'NotificationPanel 通知中心', link: '/components/notification-panel' },
                        { text: 'Popconfirm 气泡确认', link: '/components/popconfirm' },
                        { text: 'Popover 浮层', link: '/components/popover' },
                        { text: 'Toast 轻提示', link: '/components/toast' },
                        { text: 'Tooltip 工具提示', link: '/components/tooltip' },
                        { text: 'Tour 引导', link: '/components/tour' },
                    ],
                },
                {
                    text: '数据展示',
                    items: [
                        { text: 'Countdown 倒计时', link: '/components/countdown' },
                        { text: 'DataTable 表格', link: '/components/data-table' },
                        { text: 'DataView 数据视图', link: '/components/data-view' },
                        { text: 'Descriptions 描述列表', link: '/components/descriptions' },
                        { text: 'Empty 空态', link: '/components/empty' },
                        { text: 'InfiniteScroll 无限滚动', link: '/components/infinite-scroll' },
                        { text: 'List 列表', link: '/components/list' },
                        { text: 'Paginator 分页', link: '/components/paginator' },
                        { text: 'ProgressBar 进度条', link: '/components/progress-bar' },
                        { text: 'ProgressSpinner 加载指示', link: '/components/progress-spinner' },
                        { text: 'Result 结果页', link: '/components/result' },
                        { text: 'Skeleton 骨架屏', link: '/components/skeleton' },
                        { text: 'Statistic 统计数值', link: '/components/statistic' },
                        { text: 'Timeline 时间轴', link: '/components/timeline' },
                        { text: 'Tree 树形控件', link: '/components/tree' },
                        { text: 'TreeVirtualizer 虚拟树', link: '/components/tree-virtualizer' },
                        { text: 'VirtualList 虚拟列表', link: '/components/virtual-list' },
                        { text: 'Watermark 水印', link: '/components/watermark' },
                    ],
                },
                {
                    text: '导航与操作',
                    items: [
                        { text: 'Accordion 折叠面板', link: '/components/accordion' },
                        { text: 'Anchor 锚点导航', link: '/components/anchor' },
                        { text: 'Breadcrumb 面包屑', link: '/components/breadcrumb' },
                        { text: 'DropdownMenu 下拉菜单', link: '/components/dropdown-menu' },
                        { text: 'LanguageSwitcher 语言切换器', link: '/components/language-switcher' },
                        { text: 'Menu 导航菜单', link: '/components/menu' },
                        { text: 'Menubar 菜单栏', link: '/components/menubar' },
                        { text: 'NavigationMenu 导航菜单', link: '/components/navigation-menu' },
                        { text: 'Stepper 步骤条', link: '/components/stepper' },
                        { text: 'Tabs 选项卡', link: '/components/tabs' },
                        { text: 'Toolbar 工具条', link: '/components/toolbar' },
                    ],
                },
                {
                    text: '移动端组件',
                    items: [
                        { text: 'ActionSheet 操作面板', link: '/components/action-sheet' },
                        { text: 'DragSort 拖拽排序', link: '/components/drag-sort' },
                        { text: 'NavBar 导航栏', link: '/components/nav-bar' },
                        { text: 'NoticeBar 通告条', link: '/components/notice-bar' },
                        { text: 'PinchZoom 图片缩放', link: '/components/pinch-zoom' },
                        { text: 'PullRefresh 下拉刷新', link: '/components/pull-refresh' },
                        { text: 'SearchBar 搜索栏', link: '/components/search-bar' },
                        { text: 'SwipeAction 滑动操作', link: '/components/swipe-action' },
                        { text: 'Tabbar 标签栏', link: '/components/tabbar' },
                    ],
                },
                {
                    // 第 8 组：外部依赖内核类与二维码等进阶组件（组序见 documentation-site §11）
                    text: '高级组件',
                    items: [
                        { text: 'Chart 图表', link: '/components/chart' },
                        { text: 'QRCode 二维码', link: '/components/qrcode' },
                        { text: 'RichTextEditor 富文本编辑器', link: '/components/rich-text-editor' },
                    ],
                },
                {
                    text: '能力说明',
                    items: [
                        { text: '组合式 API', link: '/components/composables' },
                        { text: '图标', link: '/components/icons' },
                        { text: '内建文案与语言', link: '/components/locale' },
                    ],
                },
            ],
            '/design/': [
                {
                    text: '设计',
                    items: [
                        { text: '设计索引', link: '/design/index' },
                        { text: '架构设计', link: '/design/architecture' },
                        { text: '主题与样式', link: '/design/theming' },
                        { text: '响应式设计', link: '/design/responsive' },
                        { text: '设计规范', link: '/design/design-spec' },
                        { text: '组件设计', link: '/design/components' },
                        { text: '文档与演示站', link: '/design/documentation-site' },
                    ],
                },
            ],
            '/standards/': [
                {
                    text: '项目规范',
                    items: [
                        { text: '规范索引', link: '/standards/index' },
                        { text: '开发规范', link: '/standards/development' },
                        { text: '测试规范', link: '/standards/testing' },
                        { text: '文档规范', link: '/standards/documentation' },
                        { text: 'Git 规范', link: '/standards/git' },
                        { text: 'GitHub 协作规范', link: '/standards/github-collaboration' },
                        { text: '安全规范', link: '/standards/security' },
                        { text: '审计规范', link: '/standards/audit' },
                        { text: '规划规范', link: '/standards/planning' },
                        { text: 'AI 协作规范', link: '/standards/ai-collaboration' },
                        { text: 'AI 资产治理', link: '/standards/ai-governance' },
                        { text: 'Session Wisdom 蒸馏', link: '/standards/session-wisdom-distillation' },
                    ],
                },
            ],
            '/plan/': [
                {
                    text: '规划',
                    items: [
                        { text: '路线图', link: '/plan/roadmap' },
                        { text: '待办事项', link: '/plan/todo' },
                        { text: 'Backlog', link: '/plan/backlog' },
                        { text: '长期任务', link: '/plan/recurring' },
                        { text: '待办归档', link: '/plan/todo-archive' },
                    ],
                },
            ],
        },
        socialLinks: [
            { icon: 'github', link: 'https://github.com/CaoMeiYouRen/caomei-ui' },
        ],
        footer: {
            message: 'Released under the MIT License.',
            copyright: 'Copyright © 2026 CaoMeiYouRen',
        },
    },
})
