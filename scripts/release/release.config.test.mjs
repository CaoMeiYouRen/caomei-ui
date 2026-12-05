import { describe, expect, it } from 'vitest'
import shareable from 'semantic-release-cmyr-config'
import config from '../../release.config.js'

/** 取插件名（支持字符串与 `[name, options]` 两种形态）。 */
const pluginName = (plugin) => (Array.isArray(plugin) ? plugin[0] : plugin)

/** 取插件选项。 */
const pluginOptions = (plugin) => (Array.isArray(plugin) ? plugin[1] ?? {} : {})

const LOCAL_RELEASE_NOTES_PLUGIN = './scripts/release/release-notes-plugin.mjs'
const LOCAL_CHANGELOG_GUARD = './scripts/release/changelog-notes-guard.mjs'
const LOCAL_CHANGELOG_RESTORE = './scripts/release/changelog-notes-restore.mjs'

const plugins = config.plugins
const names = plugins.map(pluginName)
const indexOf = (name) => names.indexOf(name)

describe('release.config', () => {
    it('复刻 shareable config 的全部插件，并额外包含本地发布说明插件与 exec', () => {
        const upstream = shareable.plugins.map(pluginName)
        expect(new Set(names)).toEqual(new Set([...upstream, LOCAL_RELEASE_NOTES_PLUGIN, LOCAL_CHANGELOG_GUARD, LOCAL_CHANGELOG_RESTORE, '@semantic-release/exec']))
    })

    it('自定义发布说明排在提交分组生成器之前（自定义段优先）', () => {
        expect(indexOf(LOCAL_RELEASE_NOTES_PLUGIN)).toBeGreaterThan(indexOf('@semantic-release/commit-analyzer'))
        expect(indexOf(LOCAL_RELEASE_NOTES_PLUGIN)).toBeLessThan(indexOf('@semantic-release/release-notes-generator'))
    })

    it('本地发布说明插件导出 generateNotes 钩子', async () => {
        const plugin = await import('../../scripts/release/release-notes-plugin.mjs')
        expect(typeof plugin.generateNotes).toBe('function')
    })

    it('changelog guard / restore 夹住 changelog 插件，保证 CHANGELOG 以版本标题开头', () => {
        expect(indexOf(LOCAL_CHANGELOG_GUARD)).toBeLessThan(indexOf('@semantic-release/changelog'))
        expect(indexOf('@semantic-release/changelog')).toBeLessThan(indexOf(LOCAL_CHANGELOG_RESTORE))
        expect(indexOf(LOCAL_CHANGELOG_RESTORE)).toBeLessThan(indexOf('@semantic-release/npm'))
    })

    it('prepare 顺序为 npm → exec → git', () => {
        expect(indexOf('@semantic-release/npm')).toBeLessThan(indexOf('@semantic-release/exec'))
        expect(indexOf('@semantic-release/exec')).toBeLessThan(indexOf('@semantic-release/git'))
    })

    it('exec 只保留版本句同步，不再追加自定义发布说明', () => {
        const exec = plugins.find((plugin) => pluginName(plugin) === '@semantic-release/exec')
        const options = pluginOptions(exec)
        expect(options.prepareCmd).toContain('scripts/release/sync-version-statements.mjs')
        expect(options.prepareCmd).toContain('${nextRelease.version}')
        expect(options.prepareCmd).toContain('scripts/release/sync-license-titles.mjs')
        expect(options.generateNotesCmd).toBeUndefined()
    })

    it('git assets 覆盖 CHANGELOG / package.json / README 中英 / roadmap / 许可证声明', () => {
        const git = plugins.find((plugin) => pluginName(plugin) === '@semantic-release/git')
        expect(new Set(pluginOptions(git).assets)).toEqual(new Set([
            'CHANGELOG.md',
            'package.json',
            'README.md',
            'README.en-US.md',
            'docs/plan/roadmap.md',
            'THIRD-PARTY-LICENSES',
        ]))
    })

    it('changelog 使用 cmyr 预设与仓库标题', () => {
        const changelog = plugins.find((plugin) => pluginName(plugin) === '@semantic-release/changelog')
        expect(pluginOptions(changelog).changelogTitle).toBe('# caomei-ui')
        const analyzer = plugins.find((plugin) => pluginName(plugin) === '@semantic-release/commit-analyzer')
        expect(pluginOptions(analyzer).config).toBe('conventional-changelog-cmyr-config')
    })
})
