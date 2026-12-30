import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, type Component } from 'vue'
import { CaomeiFormItem, type FormItemSlotProps } from '../form'
import { CaomeiSelect } from './index'

afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
})

const options = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
]

/** 将组件挂载在真实 <form> 内，用于验证隐藏表单控件与原生校验 */
async function mountInForm(props: Record<string, unknown> = {}) {
    const Select = CaomeiSelect as unknown as Component
    const wrapper = mount(
        defineComponent({
            setup: () => () => h('form', { 'data-test': 'form' }, [h(Select, props)]),
        }),
        { attachTo: document.body },
    )
    await nextTick()
    return wrapper
}

function getForm(): HTMLFormElement {
    return document.querySelector('form') as HTMLFormElement
}

describe('CaomeiSelect required', () => {
    it('required 时触发器输出 aria-required="true"，缺省不标记为必填', () => {
        const required = mount(CaomeiSelect, { props: { options, required: true } })
        expect(required.get('.caomei-select').attributes('aria-required')).toBe('true')

        const plain = mount(CaomeiSelect, { props: { options } })
        expect(plain.get('.caomei-select').attributes('aria-required')).toBe('false')
    })

    it('required 且未选择时原生表单校验失败，选择后通过', async () => {
        const empty = await mountInForm({ options, name: 'fruit', required: true })
        expect(document.querySelector('select[name="fruit"]')?.hasAttribute('required')).toBe(true)
        expect(getForm().checkValidity()).toBe(false)
        empty.unmount()

        const filled = await mountInForm({ options, name: 'fruit', required: true, modelValue: 'apple' })
        expect(getForm().checkValidity()).toBe(true)
        filled.unmount()
    })

    it('allowEmptyValue + required + name 时提示原生校验不生效', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = await mountInForm({
            options: [{ label: '全部', value: '' }],
            allowEmptyValue: true,
            name: 'status',
            required: true,
        })
        expect(warn.mock.calls.map((call) => String(call[0]))).toEqual([
            expect.stringContaining('[CaomeiSelect] 开启 allowEmptyValue 后表单值由隐藏输入提交'),
        ])
        wrapper.unmount()
    })

    it('FormItem 点击标签聚焦可见 Select 触发器而非隐藏原生 select', async () => {
        const wrapper = mount(defineComponent({
            setup: () => () => h('form', [h(CaomeiFormItem, {
                label: '水果',
                name: 'fruit',
                required: true,
            }, {
                default: (scope: FormItemSlotProps) => h(CaomeiSelect as unknown as Component, {
                    id: scope.id,
                    name: scope.name,
                    required: scope.required,
                    'aria-labelledby': scope['aria-labelledby'],
                    options,
                }),
            })]),
        }), { attachTo: document.body })
        await nextTick()

        const trigger = document.querySelector('.caomei-select') as HTMLElement
        const nativeSelect = document.querySelector('select[name="fruit"]') as HTMLElement
        expect(nativeSelect.getAttribute('aria-hidden')).toBe('true')

        await wrapper.get('.caomei-form-item__label').trigger('click')

        expect(document.activeElement).toBe(trigger)
        expect(document.activeElement).not.toBe(nativeSelect)
        wrapper.unmount()
    })

    it('FormItem 作用域 required / invalid / aria 关联可绑定到 Select', async () => {
        const wrapper = mount(defineComponent({
            setup: () => () => h(CaomeiFormItem, {
                label: '水果',
                name: 'fruit',
                required: true,
                error: '请选择',
            }, {
                default: (scope: FormItemSlotProps) => h(CaomeiSelect as unknown as Component, {
                    id: scope.id,
                    name: scope.name,
                    invalid: scope.invalid,
                    required: scope.required,
                    'aria-labelledby': scope['aria-labelledby'],
                    'aria-describedby': scope['aria-describedby'],
                    options,
                }),
            }),
        }), { attachTo: document.body })
        await nextTick()

        const trigger = document.querySelector('.caomei-select') as HTMLElement
        expect(trigger.getAttribute('aria-required')).toBe('true')
        expect(trigger.getAttribute('aria-invalid')).toBe('true')
        expect(document.getElementById(trigger.getAttribute('aria-labelledby') as string)?.textContent).toContain('水果')
        expect(document.getElementById(trigger.getAttribute('aria-describedby') as string)?.textContent).toContain('请选择')
        wrapper.unmount()
    })
})
