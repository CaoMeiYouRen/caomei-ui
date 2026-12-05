/**
 * release-notes-plugin：把 `docs/release-notes/<version>.md` 作为 GitHub Release 正文的**第一段**。
 *
 * 为什么不用 `@semantic-release/exec` 的 `generateNotesCmd`：exec 的输出会追加在
 * `@semantic-release/release-notes-generator` 的提交分组**之后**，而自定义段（里程碑 / 升级提示）
 * 需要优先展示，提交分组只用于追溯改动。本插件排在 generator 之前，semantic-release 按插件顺序
 * 拼接 `generateNotes` 输出，因此自定义段在前、提交分组在后。
 *
 * 文案缺失时返回空串，不影响普通 patch / minor 发布；只读不写，`CHANGELOG` 重写不会覆盖。
 */
import { readReleaseNotes } from './release-notes.mjs'

/**
 * semantic-release `generateNotes` 钩子。
 *
 * @param {Record<string, unknown>} _pluginConfig 插件配置（未使用）
 * @param {{ nextRelease?: { version?: string }, cwd?: string }} context semantic-release 上下文
 * @returns {Promise<string>} 自定义发布说明；无文件时为空串
 */
export async function generateNotes(_pluginConfig, context) {
    const version = context?.nextRelease?.version
    if (!version) {
        return ''
    }
    return readReleaseNotes({ version, root: context.cwd ?? process.cwd() })
}
