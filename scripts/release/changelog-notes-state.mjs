/**
 * changelog-notes-state：在 `@semantic-release/changelog` 前后传递完整 release notes。
 *
 * `@semantic-release/changelog` 直接读取 `context.nextRelease.notes` 写入 `CHANGELOG.md`；
 * 为了让 CHANGELOG 仍以版本标题开头（提交分组），guard 插件在它之前把 `notes` 临时替换为
 * 「去掉自定义段」的提交分组，restore 插件在它之后恢复完整 notes 供 GitHub Release 使用。
 */
let fullNotes = ''

/** 保存完整 release notes（guard 调用）。 */
export function setFullNotes(notes) {
    fullNotes = typeof notes === 'string' ? notes : ''
}

/** 取回完整 release notes（restore 调用）。 */
export function getFullNotes() {
    return fullNotes
}

/** 清空状态（restore 调用）。 */
export function clearFullNotes() {
    fullNotes = ''
}
