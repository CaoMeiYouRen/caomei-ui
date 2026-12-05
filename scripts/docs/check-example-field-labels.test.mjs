import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import {
    compareWithBaseline,
    detectPlaceholderOnlyControls,
    readBaseline,
    run,
    summarizeFindings,
} from './check-example-field-labels.mjs'

const tempDirs = []

afterAll(() => {
    for (const dir of tempDirs) {
        rmSync(dir, { recursive: true, force: true })
    }
})

/** 构造一个最小示例 SFC。 */
function sfc(template, script = '') {
    return `<template>\n${template}\n</template>\n${script ? `<script setup lang="ts">\n${script}\n</script>\n` : ''}`
}

describe('detectPlaceholderOnlyControls', () => {
    it('命中仅有 placeholder 的原生与库内控件', () => {
        const source = sfc(`
            <input placeholder="请输入名称" />
            <CaomeiInput placeholder="请输入关键词" />
            <CaomeiTextarea :placeholder="hint" />
        `)

        const findings = detectPlaceholderOnlyControls(source)
        expect(findings.map((item) => item.tag)).toEqual(['input', 'CaomeiInput', 'CaomeiTextarea'])
    })

    it('label / aria-label / aria-labelledby 均视为已有可访问名', () => {
        const source = sfc(`
            <CaomeiInput label="名称" placeholder="请输入名称" />
            <CaomeiInput aria-label="关键词" placeholder="请输入关键词" />
            <CaomeiInput aria-labelledby="kw-label" placeholder="请输入关键词" />
        `)

        expect(detectPlaceholderOnlyControls(source)).toEqual([])
    })

    it('CaomeiFormItem 祖先 / FloatLabel 内 label+for 配对 / 原生 label 包裹视为已有标签', () => {
        const source = sfc(`
            <CaomeiFormItem label="名称">
                <CaomeiInput placeholder="请输入名称" />
            </CaomeiFormItem>
            <CaomeiFloatLabel>
                <CaomeiInput id="email" placeholder="name@example.com" />
                <label for="email">邮箱</label>
            </CaomeiFloatLabel>
            <label>
                电话
                <input placeholder="请输入电话" />
            </label>
        `)

        expect(detectPlaceholderOnlyControls(source)).toEqual([])
    })

    it('FloatLabel 内没有 label 配对时仍命中', () => {
        const source = sfc(`
            <CaomeiFloatLabel>
                <CaomeiInput placeholder="name@example.com" />
            </CaomeiFloatLabel>
        `)

        expect(detectPlaceholderOnlyControls(source).map((item) => item.tag)).toEqual(['CaomeiInput'])
    })

    it('模板解析错误时抛错（fail-closed）', () => {
        expect(() => detectPlaceholderOnlyControls('<template><div></template>')).toThrow('模板解析失败')
    })

    it('静态 <label for> 与控件 id 配对时视为已有标签', () => {
        const source = sfc(`
            <label for="email">邮箱</label>
            <input id="email" placeholder="name@example.com" />
            <input id="phone" placeholder="请输入电话" />
        `)

        const findings = detectPlaceholderOnlyControls(source)
        expect(findings.map((item) => item.tag)).toEqual(['input'])
        expect(findings[0].placeholder).toBe('请输入电话')
    })

    it('没有 placeholder 的控件与脚本内容不参与判定', () => {
        const source = sfc('<CaomeiInput />', 'const placeholder = "仅供脚本"')

        expect(detectPlaceholderOnlyControls(source)).toEqual([])
    })
})

describe('基线对账', () => {
    it('新增命中与失效基线条目分别报告', () => {
        const actual = new Map([
            ['a.vue|CaomeiInput|请输入', 2],
            ['b.vue|CaomeiInput|关键词', 1],
        ])
        const baseline = {
            'a.vue|CaomeiInput|请输入': 1,
            'c.vue|CaomeiInput|已修复': 1,
        }

        const { unregistered, stale } = compareWithBaseline(actual, baseline)
        expect(unregistered).toEqual([
            'a.vue|CaomeiInput|请输入（实际 2 / 基线 1）',
            'b.vue|CaomeiInput|关键词（实际 1 / 基线 0）',
        ])
        expect(stale).toEqual(['c.vue|CaomeiInput|已修复'])
    })

    it('基线计数下降也报 stale（避免同键免费额度）', () => {
        const actual = new Map([['a.vue|CaomeiInput|请输入', 1]])
        expect(compareWithBaseline(actual, { 'a.vue|CaomeiInput|请输入': 2 })).toEqual({
            unregistered: [],
            stale: ['a.vue|CaomeiInput|请输入'],
        })
    })

    it('与基线逐项一致时无问题', () => {
        const actual = new Map([['a.vue|CaomeiInput|请输入', 1]])
        expect(compareWithBaseline(actual, { 'a.vue|CaomeiInput|请输入': 1 })).toEqual({
            unregistered: [],
            stale: [],
        })
    })
})

describe('仓库现有示例', () => {
    it('按冻结基线通过（存量不增长）', () => {
        expect(run()).toBe(0)
    })

    it('基线文件包含全部存量命中', () => {
        const baseline = readBaseline()
        expect(Object.keys(baseline).length).toBeGreaterThan(0)
    })

    it('基线失效时失败（--update 前的膨胀 / 收缩都会报错）', () => {
        const dir = mkdtempSync(join(tmpdir(), 'field-labels-'))
        tempDirs.push(dir)
        const baselineFile = join(dir, 'baseline.json')
        writeFileSync(baselineFile, JSON.stringify({ 'missing.vue|CaomeiInput|不存在': 1 }))

        const originalError = console.error
        console.error = () => {}
        try {
            expect(run(undefined, { baselineFile })).toBe(1)
        } finally {
            console.error = originalError
        }
    })
})

describe('summarizeFindings', () => {
    it('按文件 / 标签 / placeholder 聚合计数', () => {
        const findings = [
            { file: '/repo/docs/examples/a.vue', tag: 'CaomeiInput', placeholder: '名称', line: 1 },
            { file: '/repo/docs/examples/a.vue', tag: 'CaomeiInput', placeholder: '名称', line: 2 },
        ]

        const summary = summarizeFindings(findings, '/repo')
        expect([...summary.entries()]).toEqual([['docs/examples/a.vue|CaomeiInput|名称', 2]])
    })
})
