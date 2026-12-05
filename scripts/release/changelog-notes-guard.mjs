/**
 * changelog-notes-guard：在 `@semantic-release/changelog` 之前把自定义段从 `nextRelease.notes`
 * 中临时移除，使 `CHANGELOG.md` 仍以版本标题（提交分组）开头。
 *
 * 完整 notes（自定义段在前 + 提交分组在后）由 restore 插件在 changelog 之后恢复，
 * 供 `@semantic-release/github` 写入 GitHub Release。
 */
import { readReleaseNotes } from './release-notes.mjs'
import { setFullNotes } from './changelog-notes-state.mjs'

/**
 * 去掉 notes 开头的自定义段与分隔符；自定义段缺失时原样返回。
 *
 * @param {string} notes 完整 release notes
 * @param {string} custom 自定义段（`docs/release-notes/<version>.md` 内容）
 * @returns {string} 仅提交分组（或原 notes）
 */
export function stripCustomPrefix(notes, custom) {
    if (!custom || !notes.startsWith(custom)) {
        return notes
    }
    return notes.slice(custom.length).replace(/^\s*---\s*\n+/u, '').trimStart()
}

/**
 * semantic-release `prepare` 钩子：保存完整 notes，并把提交分组交给 changelog 插件。
 *
 * @param {Record<string, unknown>} _pluginConfig 插件配置（未使用）
 * @param {{ cwd?: string, nextRelease?: { version?: string, notes?: string } }} context semantic-release 上下文
 */
export async function prepare(_pluginConfig, context) {
    const nextRelease = context?.nextRelease
    if (!nextRelease) {
        return
    }
    const notes = nextRelease.notes ?? ''
    setFullNotes(notes)
    const version = nextRelease.version
    const custom = version ? readReleaseNotes({ version, root: context.cwd ?? process.cwd() }) : ''
    nextRelease.notes = stripCustomPrefix(notes, custom)
}
