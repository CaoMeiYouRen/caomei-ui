import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { caomeiLocales, registerLocale } from '../../locale'
import jaJP from '../../locale/ja-jp'
import { CaomeiLanguageSwitcher } from './index'

enableAutoUnmount(afterEach)

afterEach(() => {
    delete caomeiLocales['ja-JP']
})

function mountSwitcher(props: Record<string, unknown> = {}) {
    return mount(CaomeiLanguageSwitcher, { props })
}

function trigger(wrapper: ReturnType<typeof mountSwitcher>) {
    return wrapper.get('.caomei-button')
}

function options(): HTMLElement[] {
    return Array.from(document.querySelectorAll('.caomei-dropdown-menu__item'))
}

async function open(wrapper: ReturnType<typeof mountSwitcher>) {
    await trigger(wrapper).trigger('click')
    await flushPromises()
}

describe('CaomeiLanguageSwitcher', () => {
    it('默认列出已注册语言并展示当前语言自称', () => {
        const wrapper = mountSwitcher({ modelValue: 'zh-CN' })

        expect(trigger(wrapper).text()).toContain('中文（中国）')
    })

    it('展开后按候选语言渲染单选项', async () => {
        const wrapper = mountSwitcher({ modelValue: 'zh-CN', locales: ['zh-CN', 'en-US', 'ja-JP'] })
        await open(wrapper)

        expect(options()).toHaveLength(3)
        expect(options().map((option) => option.textContent?.trim())).toEqual([
            '中文（中国）',
            'American English',
            '日本語 (日本)',
        ])
    })

    it('运行期注册语言后默认候选列表响应式更新', async () => {
        const wrapper = mountSwitcher({ modelValue: 'zh-CN' })
        await open(wrapper)
        expect(options()).toHaveLength(2)

        registerLocale('ja-JP', jaJP)
        await nextTick()
        expect(options()).toHaveLength(3)
    })

    it('非受控点击选项更新展示并发出事件', async () => {
        const wrapper = mountSwitcher({ locales: ['zh-CN', 'en-US'] })
        await open(wrapper)

        options()[1].click()
        await nextTick()

        expect(wrapper.emitted('update:modelValue')).toEqual([['en-US']])
        expect(wrapper.emitted('change')).toEqual([['en-US']])
        expect(trigger(wrapper).text()).toContain('American English')
    })

    it('受控 modelValue 下点击只发事件、不自行改值', async () => {
        const wrapper = mountSwitcher({ modelValue: 'zh-CN', locales: ['zh-CN', 'en-US'] })
        await open(wrapper)

        options()[1].click()
        await nextTick()

        expect(wrapper.emitted('update:modelValue')).toEqual([['en-US']])
        expect(trigger(wrapper).text()).toContain('中文（中国）')
    })

    it('可访问名由 label 前缀与当前语言组成，且不内建标点', () => {
        const wrapper = mountSwitcher({ modelValue: 'zh-CN', label: 'Language' })

        expect(trigger(wrapper).attributes('aria-label')).toBe('Language 中文（中国）')
        expect(trigger(wrapper).text()).toContain('中文（中国）')
    })

    it('未传 label 时消费方 aria-label 生效，传 label 时以组件命名为准', () => {
        const external = mount(CaomeiLanguageSwitcher, {
            props: { modelValue: 'zh-CN' },
            attrs: { 'aria-label': '切换语言' },
        })
        expect(external.get('button').attributes('aria-label')).toBe('切换语言')

        const named = mount(CaomeiLanguageSwitcher, {
            props: { modelValue: 'zh-CN', label: '语言' },
            attrs: { 'aria-label': '切换语言' },
        })
        expect(named.get('button').attributes('aria-label')).toBe('语言 中文（中国）')
    })

    it('透传消费者属性到触发器按钮', () => {
        const wrapper = mount(CaomeiLanguageSwitcher, {
            props: { modelValue: 'zh-CN' },
            attrs: { class: 'custom-switcher', 'data-testid': 'lang', 'aria-describedby': 'hint' },
        })

        const button = wrapper.get('button')
        expect(button.classes()).toContain('custom-switcher')
        expect(button.attributes('data-testid')).toBe('lang')
        expect(button.attributes('aria-describedby')).toBe('hint')
    })

    it('disabled 时触发器禁用', () => {
        const wrapper = mountSwitcher({ modelValue: 'zh-CN', disabled: true })

        expect(trigger(wrapper).attributes('disabled')).toBeDefined()
    })
})
