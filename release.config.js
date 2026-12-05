/**
 * @type {import('semantic-release').GlobalConfig}
 *
 * 注意：保留 `extends` 是为了让 shareable config 声明的插件按其目录解析（pnpm 严格布局下
 * 从仓库根直接解析会 MODULE_NOT_FOUND）；本地 `plugins` 会**整体覆盖** extends 的插件数组，
 * 因此必须与上游集合保持一致，并额外插入本地发布说明 / changelog notes 插件与 `@semantic-release/exec`。
 * `release.config.test.mjs` 会对插件集合 / 顺序 / assets 做机检，升级上游后若不一致会失败。
 */
export default {
    extends: ['semantic-release-cmyr-config'],
    plugins: [
        ['@semantic-release/commit-analyzer', { config: 'conventional-changelog-cmyr-config' }],
        // 自定义段（里程碑 / 升级提示）必须排在 generator 之前：semantic-release 按插件顺序拼接
        // `generateNotes` 输出，自定义段在前、提交分组在后（提交分组只用于追溯改动）。
        './scripts/release/release-notes-plugin.mjs',
        ['@semantic-release/release-notes-generator', { config: 'conventional-changelog-cmyr-config' }],
        // CHANGELOG 仍以版本标题（提交分组）开头：guard 在 changelog 前临时移除自定义段，
        // restore 在 changelog 后恢复完整 notes，供 GitHub Release 使用「自定义段在前」。
        './scripts/release/changelog-notes-guard.mjs',
        ['@semantic-release/changelog', { changelogFile: 'CHANGELOG.md', changelogTitle: '# caomei-ui' }],
        './scripts/release/changelog-notes-restore.mjs',
        '@semantic-release/npm',
        '@semantic-release/github',
        [
            '@semantic-release/exec',
            {
                // 必须在 npm prepare（bump package.json）之后、git（提交 assets）之前执行。
                // 自定义发布说明由 `release-notes-plugin.mjs` 的 generateNotes 输出，不再用 exec 追加。
                prepareCmd: 'node scripts/release/sync-version-statements.mjs --version=${nextRelease.version} && node scripts/release/sync-license-titles.mjs',
            },
        ],
        [
            '@semantic-release/git',
            {
                assets: [
                    'CHANGELOG.md',
                    'package.json',
                    'README.md',
                    'README.en-US.md',
                    'docs/plan/roadmap.md',
                    'THIRD-PARTY-LICENSES',
                ],
            },
        ],
    ],
}
