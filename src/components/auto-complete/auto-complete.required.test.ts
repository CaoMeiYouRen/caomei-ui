import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, type Component } from 'vue'
import { CaomeiAutoComplete } from './index'

enableAutoUnmount(afterEach)

afterEach(() => {
    vi.restoreAllMocks()
})

const options = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
]

/** 将组件挂载在真实 <form> 内，用于验证隐藏表单控件与原生校验 */
function mountInForm(props: Record<string, unknown> = {}) {
    const AutoComplete = CaomeiAutoComplete as unknown as Component
    return mount(
        defineComponent({
            setup: () => () => h('form', { 'data-test': 'form' }, [h(AutoComplete, props)]),
        }),
        { attachTo: document.body },
    )
}

function getForm(): HTMLFormElement {
    return document.querySelector('form') as HTMLFormElement
}

describe('CaomeiAutoComplete required', () => {
    it('required 时输入框输出 aria-required="true"，缺省不输出', () => {
        const required = mount(CaomeiAutoComplete, { props: { options, required: true } })
        expect(required.get('input').attributes('aria-required')).toBe('true')

        const plain = mount(CaomeiAutoComplete, { props: { options } })
        expect(plain.get('input').attributes('aria-required')).toBeUndefined()
    })

    it('required 且未选择时原生表单校验失败，选择后通过', async () => {
        const empty = mountInForm({ options, name: 'fruit', required: true })
        await flushPromises()
        expect(document.querySelector('input[name="fruit"]')?.hasAttribute('required')).toBe(true)
        expect(getForm().checkValidity()).toBe(false)
        empty.unmount()

        const filled = mountInForm({ options, name: 'fruit', required: true, modelValue: 'apple' })
        await flushPromises()
        expect(getForm().checkValidity()).toBe(true)
        filled.unmount()
    })

    it('allowEmptyValue + required + name 时提示原生校验不生效', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mountInForm({
            options: [''],
            allowEmptyValue: true,
            name: 'fruit',
            required: true,
        })
        await flushPromises()
        expect(warn.mock.calls.map((call) => String(call[0]))).toEqual([
            expect.stringContaining('[CaomeiAutoComplete] 开启 allowEmptyValue 后表单值由隐藏输入提交'),
        ])
        wrapper.unmount()
    })
})
