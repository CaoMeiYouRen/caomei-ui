import { describe, expect, it, vi } from 'vitest'
import { BUTTON_STATE_PROPS, BUTTON_STATE_SAMPLES, chromiumArgs, declaredKeys, HIT_TARGET_WRAP_FIELDS, main, MIN_HIT_TARGET_WRAP_FIELDS, verifyButtonStates, verifyCoverage } from './capture.mjs'
import { diffEntries, formatDiffs } from './diff.mjs'

/** 受检面基线规模：新增 / 删除采样项必须同步此值，使「收窄受检范围」在 diff 中显式可见。 */
/**
 * 采样键预算：只增不减的受检面下界。新增采样必须同步上调（数字即「受检面扩面」的留痕）；
 * 下调需在治理记录中说明收窄依据。
 */
const DECLARED_KEY_BUDGET = 420

describe('采样面声明', () => {
    it('样本键唯一且与预算一致', () => {
        const keys = declaredKeys()
        expect(new Set(keys).size).toBe(keys.length)
        expect(keys).toHaveLength(DECLARED_KEY_BUDGET)
    })

    it('hover / active 采样覆盖 3 变体 × 6 语气（36 条，18 个触发器各两态）', () => {
        expect(BUTTON_STATE_SAMPLES).toHaveLength(36)
        expect(new Set(BUTTON_STATE_SAMPLES.map((sample) => sample.selector)).size).toBe(18)
        // 属性面与键面同权：收窄采样属性会让文字型变体的反馈失去受检
        expect(BUTTON_STATE_PROPS).toEqual(['background-color', 'color', 'border-top-color', 'border-left-color'])
        for (const sample of BUTTON_STATE_SAMPLES) {
            expect(sample.key).toMatch(/^button-(hover|active)\.(primary|secondary|ghost)\.(none|neutral|primary|success|warning|danger)$/u)
            expect(sample.forcedPseudoClasses.length, `${sample.key} 未声明强制伪类`).toBeGreaterThan(0)
            expect(sample.selector, `${sample.key} 应取 md 档触发器`).toContain(':md"]')
        }
    })

    it('多值字段折行前置清单未收窄', () => {
        expect(HIT_TARGET_WRAP_FIELDS.map((field) => field.name)).toEqual(['tags', 'multi', 'auto'])
        expect(HIT_TARGET_WRAP_FIELDS).toHaveLength(MIN_HIT_TARGET_WRAP_FIELDS)
    })

    it('覆盖各采样段的前缀', () => {
        const keys = declaredKeys()
        for (const prefix of ['size.', 'tier.', 'state.', 'trigger.', 'variant.', 'button.', 'button-focus.', 'focus-ring.', 'button-hover.', 'button-active.', 'button-icon-only.', 'button-icon-only-icon.', 'z.', 'drawer.', 'dialog.', 'radio-group-invalid.', 'switch.', 'toast.', 'panel.', 'confirm-dialog.', 'card.', 'password.', 'data-table.', 'calendar.', 'color-picker.', 'split-button.', 'checkbox.', 'checkbox-group.', 'tabs.', 'grid.', 'hit-target.', 'hit-form.', 'form.', 'menu.', 'select.', 'multi-select.', 'auto-complete.', 'combobox.']) {
            expect(keys.some((key) => key.startsWith(prefix))).toBe(true)
        }
    })
})

describe('verifyButtonStates', () => {
    /** 构造一份「三态互不相同」的最小采集结果。 */
    const buildEntries = () => {
        const entries = {}
        for (const sample of BUTTON_STATE_SAMPLES) {
            const [prefix, variant, tone] = sample.key.split('.')
            const state = prefix.replace('button-', '')
            entries[`button.${variant}.${tone}.md`] = { 'background-color': 'rgb(1, 1, 1)', color: 'rgb(2, 2, 2)' }
            entries[sample.key] = {
                'background-color': state === 'hover' ? 'rgb(3, 3, 3)' : 'rgb(4, 4, 4)',
                color: 'rgb(2, 2, 2)',
            }
        }
        return entries
    }

    it('三态互不相同时通过', () => {
        expect(verifyButtonStates(buildEntries())).toEqual({ ok: true, failures: [] })
    })

    it('hover 与默认态完全一致时失败（规则静默失效）', () => {
        const entries = buildEntries()
        for (const sample of BUTTON_STATE_SAMPLES) {
            if (sample.key.startsWith('button-hover.')) {
                const [, variant, tone] = sample.key.split('.')
                entries[sample.key] = { ...entries[`button.${variant}.${tone}.md`] }
            }
        }
        const result = verifyButtonStates(entries)
        expect(result.ok).toBe(false)
        expect(result.failures).toHaveLength(18)
        expect(result.failures[0]).toContain('状态规则未生效')
    })

    it('active 与 hover 完全一致时失败（无独立按下反馈）', () => {
        const entries = buildEntries()
        for (const sample of BUTTON_STATE_SAMPLES) {
            if (sample.key.startsWith('button-active.')) {
                const [, variant, tone] = sample.key.split('.')
                entries[sample.key] = { ...entries[`button-hover.${variant}.${tone}`] }
            }
        }
        const result = verifyButtonStates(entries)
        expect(result.ok).toBe(false)
        expect(result.failures).toHaveLength(18)
        expect(result.failures[0]).toContain('active 无独立反馈')
    })

    it('缺少默认态采样时失败', () => {
        const entries = buildEntries()
        delete entries['button.primary.none.md']
        const result = verifyButtonStates(entries)
        expect(result.ok).toBe(false)
        expect(result.failures.some((failure) => failure.includes('缺少可比对的采样'))).toBe(true)
    })
})

describe('verifyCoverage', () => {
    const entriesOf = (keys) => Object.fromEntries(keys.map((key) => [key, { height: '32px' }]))

    it('全部采样命中时通过', () => {
        const result = verifyCoverage(entriesOf(['a', 'b']), ['a', 'b'])
        expect(result).toEqual({ ok: true, missing: [], unmatched: [] })
    })

    it('缺少采样键时失败并列出键名', () => {
        const result = verifyCoverage({ a: { height: '32px' } }, ['a', 'b'])
        expect(result.ok).toBe(false)
        expect(result.missing).toEqual(['b'])
    })

    it('选择器未命中时失败并列出键名', () => {
        const result = verifyCoverage({ a: { __missing: '.caomei-x' } }, ['a'])
        expect(result.ok).toBe(false)
        expect(result.unmatched).toEqual(['a'])
    })
})

describe('diffEntries', () => {
    it('完全一致时返回空数组', () => {
        const snapshot = { 'a.b': { height: '32px', 'font-size': '14px' } }
        expect(diffEntries(snapshot, { 'a.b': { height: '32px', 'font-size': '14px' } })).toEqual([])
    })

    it('属性取值不同时逐项列出', () => {
        const diffs = diffEntries({ 'a.b': { height: '32px' } }, { 'a.b': { height: '36px' } })
        expect(diffs).toEqual([{ key: 'a.b', prop: 'height', baseline: '32px', current: '36px' }])
    })

    it('任一侧缺少属性时也算差异', () => {
        const diffs = diffEntries({ 'a.b': { height: '32px' } }, { 'a.b': { height: '32px', color: 'red' } })
        expect(diffs).toEqual([{ key: 'a.b', prop: 'color', baseline: '(无)', current: 'red' }])
    })

    it('键仅存在于单侧时标记为受检面变化', () => {
        const removed = diffEntries({ 'a.b': { height: '32px' } }, {})
        expect(removed[0]).toMatchObject({ key: 'a.b', prop: '*', note: '键仅存在于基线（受检面被收窄？）' })

        const added = diffEntries({}, { 'a.b': { height: '32px' } })
        expect(added[0]).toMatchObject({ key: 'a.b', prop: '*', note: '键仅存在于当前快照' })
    })

    it('选择器未命中与命中状态不同时判为差异', () => {
        const diffs = diffEntries({ 'a.b': { __missing: '.caomei-x' } }, { 'a.b': { height: '32px' } })
        expect(diffs).toEqual([{ key: 'a.b', prop: '__missing', baseline: '未命中 .caomei-x', current: '(命中)', note: '选择器未命中' }])
    })

    it('键按字典序输出，便于稳定比对文本', () => {
        const diffs = diffEntries({ 'b.x': { height: '1px' }, 'a.x': { height: '1px' } }, { 'b.x': { height: '2px' }, 'a.x': { height: '2px' } })
        expect(diffs.map((item) => item.key)).toEqual(['a.x', 'b.x'])
    })
})

describe('formatDiffs', () => {
    it('逐行输出键 / 属性 / 两侧取值', () => {
        const lines = formatDiffs([{ key: 'a.b', prop: 'height', baseline: '32px', current: '36px' }])
        expect(lines).toEqual(['  a.b | height | 基线=32px | 当前=36px'])
    })

    it('带说明时在行尾括注', () => {
        const lines = formatDiffs([{ key: 'a.b', prop: '*', baseline: '(存在)', current: '(缺失)', note: '键仅存在于基线（受检面被收窄？）' }])
        expect(lines[0]).toContain('(键仅存在于基线（受检面被收窄？）)')
    })
})

describe('main 参数解析', () => {
    it('未知参数即失败，不静默落入比对模式', async () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
        expect(await main(['--frezee'])).toBe(1)
        // 直接断言失败原因，避免「非空转」只靠落到采集路径后超时来间接成立
        expect(spy).toHaveBeenCalledWith(expect.stringContaining('Unsupported argument: --frezee'))
        spy.mockRestore()
    })
})

describe('chromiumArgs', () => {
    it('非 root 本地环境保留沙箱', () => {
        expect(chromiumArgs({ isRoot: false, isCI: false })).toEqual(['--disable-dev-shm-usage'])
    })

    it('root 容器关闭沙箱与 zygote', () => {
        expect(chromiumArgs({ isRoot: true, isCI: false })).toEqual(['--disable-dev-shm-usage', '--no-sandbox', '--no-zygote'])
    })

    it('CI 环境关闭沙箱', () => {
        expect(chromiumArgs({ isRoot: false, isCI: true })).toEqual(['--disable-dev-shm-usage', '--no-sandbox'])
    })
})
