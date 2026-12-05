/**
 * changelog-notes-restore：在 `@semantic-release/changelog` 之后恢复完整 release notes，
 * 使 GitHub Release 保持「自定义段在前、提交分组在后」。
 */
import { clearFullNotes, getFullNotes } from './changelog-notes-state.mjs'

/**
 * semantic-release `prepare` 钩子。
 *
 * @param {Record<string, unknown>} _pluginConfig 插件配置（未使用）
 * @param {{ nextRelease?: { notes?: string } }} context semantic-release 上下文
 */
export async function prepare(_pluginConfig, context) {
    const nextRelease = context?.nextRelease
    if (!nextRelease) {
        return
    }
    const fullNotes = getFullNotes()
    if (fullNotes) {
        nextRelease.notes = fullNotes
    }
    clearFullNotes()
}
