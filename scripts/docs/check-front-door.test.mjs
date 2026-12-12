import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { checkFrontDoor, countLines, extractNavGroups, firstCodeBlock, firstCodeBlockLine } from './check-front-door.mjs'

const tempDirs = []

function makeRoot() {
    const root = mkdtempSync(join(tmpdir(), 'caomei-front-door-'))
    tempDirs.push(root)
    mkdirSync(join(root, 'docs/guide'), { recursive: true })
    mkdirSync(join(root, 'docs/i18n/en-US/guide'), { recursive: true })
    mkdirSync(join(root, 'docs/.vitepress'), { recursive: true })
    return root
}

function writeFixture(root) {
    const readme = `# caomei-ui\n\n## Install\n\n\`\`\`sh\npnpm add caomei-ui\n\`\`\`\n\n<CaomeiButton>Button</CaomeiButton>\n`
    const home = `---\nlayout: home\n---\n\n## Install\n\n\`\`\`sh\npnpm add caomei-ui\n\`\`\`\n\n<div class="home-preview"></div>\n`
    const gettingStarted = `# Getting Started\n\n\`\`\`sh\npnpm add caomei-ui\n\`\`\`\n\n{{ theme.version }}\n`
    writeFileSync(join(root, 'README.md'), readme, 'utf8')
    writeFileSync(join(root, 'README.en-US.md'), readme, 'utf8')
    writeFileSync(join(root, 'docs/index.md'), home, 'utf8')
    writeFileSync(join(root, 'docs/i18n/en-US/index.md'), home, 'utf8')
    writeFileSync(join(root, 'docs/guide/getting-started.md'), gettingStarted, 'utf8')
    writeFileSync(join(root, 'docs/i18n/en-US/guide/getting-started.md'), gettingStarted, 'utf8')
    writeFileSync(join(root, 'docs/.vitepress/config.ts'), `
        nav: [
            { text: 'Guide', link: '/guide' },
            { text: 'Components', link: '/components' },
            { text: 'Development', items: [] },
            { text: 'Project', items: [] },
            { text: 'GitHub', link: 'https://github.com' },
            { text: \`v\${packageVersion}\`, link: '/version' },
        ],
        nav: [
            { text: '指南', link: '/guide' },
            { text: '组件', link: '/components' },
            { text: '开发', items: [] },
            { text: '项目', items: [] },
            { text: 'GitHub', link: 'https://github.com' },
            { text: \`v\${packageVersion}\`, link: '/version' },
        ],
    `, 'utf8')
}

afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
        rmSync(dir, { recursive: true, force: true })
    }
})

describe('check-front-door 工具函数', () => {
    it('按 wc -l 语义计数，并定位首个代码块', () => {
        expect(countLines('a\nb\n')).toBe(2)
        expect(firstCodeBlockLine('a\n```sh\nb\n```\n')).toBe(2)
        expect(firstCodeBlock('a\n```sh\nb\n```\n')).toBe('b')
    })

    it('提取两个 nav 的顶层文本', () => {
        const groups = extractNavGroups('nav: [{ text: \'A\' }, { text: \'B\', items: [{ text: \'Nested\' }] }]')
        expect(groups).toEqual([['A', 'B']])
    })
})

describe('checkFrontDoor', () => {
    it('合法前门通过', () => {
        const root = makeRoot()
        writeFixture(root)
        expect(checkFrontDoor(root)).toEqual([])
    })

    it('README 超行、首页内部入口、getting-started 缺 theme.version、导航回收均为问题', () => {
        const root = makeRoot()
        writeFixture(root)
        const longReadme = `${'x\n'.repeat(141)}`
        writeFileSync(join(root, 'README.md'), longReadme, 'utf8')
        writeFileSync(join(root, 'docs/index.md'), '---\nlayout: home\n---\n- [规范](/standards/index)\n', 'utf8')
        writeFileSync(join(root, 'docs/guide/getting-started.md'), '# Getting Started\n', 'utf8')
        writeFileSync(join(root, 'docs/.vitepress/config.ts'), `
            nav: [
                { text: 'Guide', link: '/guide' },
                { text: 'Components', link: '/components' },
                { text: 'Development', items: [] },
                { text: 'Project', items: [] },
                { text: 'GitHub', link: 'https://github.com' },
            ],
            nav: [
                { text: '指南', link: '/guide' },
                { text: '组件', link: '/components' },
                { text: '设计', link: '/design' },
                { text: '规范', link: '/standards' },
                { text: '规划', link: '/plan' },
                { text: 'GitHub', link: 'https://github.com' },
            ],
        `, 'utf8')
        const issues = checkFrontDoor(root)
        expect(issues.some((issue) => issue.includes('README.md: 141 行'))).toBe(true)
        expect(issues.some((issue) => issue.includes('docs/index.md: 仍出现内部入口 /standards/'))).toBe(true)
        expect(issues.some((issue) => issue.includes('getting-started.md: 首个代码块'))).toBe(true)
        expect(issues.some((issue) => issue.includes('顶部导航（zh）缺少'))).toBe(true)
        expect(issues.some((issue) => issue.includes('顶部导航（zh）仍有顶层内部项'))).toBe(true)
    })
})
