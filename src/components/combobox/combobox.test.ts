import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, type Component, type DefineComponent } from 'vue'
import type { ComboboxProps } from './types'
import { CaomeiCombobox } from './index'

afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
})

const options = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
    { label: '樱桃', value: 'cherry', disabled: true },
]

type Wrapper = ReturnType<typeof mount>

async function open(wrapper: Wrapper): Promise<void> {
    await wrapper.get('.caomei-combobox__icon').trigger('click')
    await flushPromises()
    await nextTick()
}

/** 受控挂载：把 `update:modelValue` 回写为 props，模拟 `v-model` */
async function mountControlled(props: Record<string, unknown> = {}) {
    const Combobox = CaomeiCombobox as unknown as Component
    const wrapper = mount(Combobox, {
        props: {
            ...props,
            'onUpdate:modelValue': (value: unknown) => wrapper.setProps({ modelValue: value }),
        },
        attachTo: document.body,
    }) as Wrapper
    await flushPromises()
    return wrapper
}

/** 将组件挂载在真实 <form> 内，用于验证隐藏表单控件与原生校验 */
function mountInForm(props: Record<string, unknown> = {}) {
    const Combobox = CaomeiCombobox as unknown as Component
    return mount(
        defineComponent({
            setup: () => () => h('form', { 'data-test': 'form' }, [h(Combobox, props)]),
        }),
        { attachTo: document.body },
    )
}

function getForm(): HTMLFormElement {
    return document.querySelector('form') as HTMLFormElement
}

describe('CaomeiCombobox', () => {
    it('无选中值时显示占位文本与可访问名', () => {
        const wrapper = mount(CaomeiCombobox, {
            props: { options, placeholder: '请选择', label: '水果' },
        })

        const input = wrapper.get('.caomei-combobox__input')
        expect(input.attributes('placeholder')).toBe('请选择')
        expect(input.attributes('aria-label')).toBe('水果')
        expect(wrapper.find('.caomei-combobox__clear').exists()).toBe(false)
    })

    it('已有值时输入框显示选中项文本且不显示占位', () => {
        const wrapper = mount(CaomeiCombobox, {
            props: { options, modelValue: 'banana', placeholder: '请选择' },
        })

        const input = wrapper.get('.caomei-combobox__input')
        expect((input.element as HTMLInputElement).value).toBe('香蕉')
        expect(input.attributes('placeholder')).toBeUndefined()
    })

    it('模型值不在选项中时按原始值显示，不抛错', () => {
        const wrapper = mount(CaomeiCombobox, {
            props: { options, modelValue: 'grape' },
        })

        expect((wrapper.get('.caomei-combobox__input').element as HTMLInputElement).value).toBe('grape')
    })

    it('点击展开按钮打开面板并渲染全部选项', async () => {
        const wrapper = mount(CaomeiCombobox, { props: { options }, attachTo: document.body })

        await open(wrapper)

        expect(document.querySelectorAll('[role="option"]')).toHaveLength(3)
        expect(wrapper.get('.caomei-combobox__icon').attributes('aria-expanded')).toBe('true')

        wrapper.unmount()
    })

    it('输入搜索词后只渲染匹配选项', async () => {
        const wrapper = mount(CaomeiCombobox, { props: { options }, attachTo: document.body })

        await open(wrapper)
        await wrapper.get('.caomei-combobox__input').setValue('香')
        await flushPromises()
        await nextTick()

        const rendered = [...document.querySelectorAll('[role="option"]')].map((element) => element.textContent?.trim())
        expect(rendered).toEqual(['香蕉'])

        wrapper.unmount()
    })

    it('无匹配项时显示空提示，且文案可覆盖', async () => {
        const wrapper = mount(CaomeiCombobox, { props: { options }, attachTo: document.body })

        await open(wrapper)
        await wrapper.get('.caomei-combobox__input').setValue('不存在')
        await flushPromises()
        await nextTick()

        expect(document.querySelector('.caomei-combobox__empty')?.textContent?.trim()).toBe('无匹配选项')

        await wrapper.setProps({ emptyText: '没有结果' })
        await nextTick()

        expect(document.querySelector('.caomei-combobox__empty')?.textContent?.trim()).toBe('没有结果')

        wrapper.unmount()
    })

    it('点击选项抛出 update:modelValue 并回填显示文本', async () => {
        const wrapper = await mountControlled({ options, placeholder: '请选择' })

        await open(wrapper)
        ;(document.querySelectorAll('[role="option"]')[1] as HTMLElement).click()
        await flushPromises()
        await nextTick()

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['banana'])
        expect((wrapper.get('.caomei-combobox__input').element as HTMLInputElement).value).toBe('香蕉')

        wrapper.unmount()
    })

    it('禁用选项不触发选择', async () => {
        const wrapper = await mountControlled({ options })

        await open(wrapper)
        ;(document.querySelectorAll('[role="option"]')[2] as HTMLElement).click()
        await flushPromises()

        expect(wrapper.emitted('update:modelValue')).toBeUndefined()

        wrapper.unmount()
    })

    it('disabled 时输入框与展开按钮均禁用', () => {
        const wrapper = mount(CaomeiCombobox, { props: { options, disabled: true } })

        expect(wrapper.get('.caomei-combobox__input').attributes('disabled')).toBeDefined()
        expect(wrapper.get('.caomei-combobox__icon').attributes('disabled')).toBeDefined()
        expect(wrapper.get('.caomei-combobox').classes()).toContain('caomei-combobox--disabled')
    })

    it('invalid 映射 aria-invalid 与失败态类名', () => {
        const wrapper = mount(CaomeiCombobox, { props: { options, invalid: true } })

        expect(wrapper.get('.caomei-combobox__input').attributes('aria-invalid')).toBe('true')
        expect(wrapper.get('.caomei-combobox').classes()).toContain('caomei-combobox--invalid')
    })

    it('optionLabel / optionValue 映射任意对象字段', () => {
        interface SlotOption {
            name: string
            id: number
        }

        const Combobox = CaomeiCombobox as unknown as DefineComponent<ComboboxProps<SlotOption>>
        const wrapper = mount(Combobox, {
            props: {
                options: [
                    { name: '一', id: 1 },
                    { name: '二', id: 2 },
                ],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
            },
        })

        expect((wrapper.get('.caomei-combobox__input').element as HTMLInputElement).value).toBe('二')
    })

    it('option 插槽收到原始选项对象与选中状态', async () => {
        interface SlotOption {
            name: string
            id: number
            hint: string
        }

        const Combobox = CaomeiCombobox as unknown as DefineComponent<ComboboxProps<SlotOption>>
        const wrapper = mount(Combobox, {
            props: {
                options: [
                    { name: '一', id: 1, hint: '第一项' },
                    { name: '二', id: 2, hint: '第二项' },
                ],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
            },
            slots: {
                option: ({ option, selected }: { option: SlotOption, selected: boolean }) =>
                    h('span', { class: 'slot-option' }, `${option.hint}-${selected ? 'selected' : 'idle'}`),
            },
            attachTo: document.body,
        })

        await open(wrapper)

        const rendered = [...document.querySelectorAll('.slot-option')].map((element) => element.textContent)
        expect(rendered).toEqual(['第一项-idle', '第二项-selected'])

        wrapper.unmount()
    })

    it('已选值下展开后输入文本被全选，键入即替换（输入即筛选）', async () => {
        const wrapper = await mountControlled({ options, modelValue: 'apple' })

        await open(wrapper)
        const input = wrapper.get('.caomei-combobox__input').element as HTMLInputElement
        expect(input.value, '展开时清空搜索词，键入即筛选而不是追加到旧文本').toBe('')

        await wrapper.get('.caomei-combobox__input').setValue('香')
        await flushPromises()
        await nextTick()

        const rendered = [...document.querySelectorAll('[role="option"]')].map((element) => element.textContent?.trim())
        expect(rendered, '搜索结果应只含「香蕉」，而不是「苹果香」的空结果').toEqual(['香蕉'])

        wrapper.unmount()
    })

    it('展开后直接回车保留已选值，不被首项覆盖', async () => {
        const wrapper = await mountControlled({ options, modelValue: 'banana' })

        await open(wrapper)
        await wrapper.get('.caomei-combobox__input').trigger('keydown', { key: 'Enter' })
        await flushPromises()
        await nextTick()

        expect(wrapper.emitted('update:modelValue'), '高亮应停在已选项，回车不得改值').toBeUndefined()

        wrapper.unmount()
    })

    it('展开态键入后清除，过滤态复位为全量选项', async () => {
        const wrapper = await mountControlled({ options, modelValue: 'apple', showClear: true })

        await open(wrapper)
        await wrapper.get('.caomei-combobox__input').setValue('香')
        await flushPromises()
        await nextTick()
        expect(document.querySelectorAll('[role="option"]')).toHaveLength(1)

        await wrapper.get('.caomei-combobox__clear').trigger('click')
        await flushPromises()
        await nextTick()

        expect((wrapper.get('.caomei-combobox__input').element as HTMLInputElement).value).toBe('')
        expect(document.querySelectorAll('[role="option"]')).toHaveLength(3)

        wrapper.unmount()
    })

    it('关闭态点击清除不打开面板', async () => {
        const wrapper = await mountControlled({ options, modelValue: 'apple', showClear: true })

        await wrapper.get('.caomei-combobox__clear').trigger('click')
        await flushPromises()
        await nextTick()

        expect(document.querySelector('.caomei-combobox__content'), '清除不应触发面板展开').toBeNull()

        wrapper.unmount()
    })

    it('展开态点击清除后输入显示为空，不残留旧选中文本', async () => {
        const wrapper = await mountControlled({ options, modelValue: 'apple', showClear: true })

        await open(wrapper)
        await wrapper.get('.caomei-combobox__clear').trigger('click')
        await flushPromises()
        await nextTick()

        expect((wrapper.get('.caomei-combobox__input').element as HTMLInputElement).value).toBe('')
        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])

        wrapper.unmount()
    })

    it('空串模型按未选择处理：显示占位且不渲染清除按钮', () => {
        const wrapper = mount(CaomeiCombobox, {
            props: { options, modelValue: '', placeholder: '请选择', showClear: true },
        })

        expect(wrapper.get('.caomei-combobox__input').attributes('placeholder')).toBe('请选择')
        expect(wrapper.find('.caomei-combobox__clear').exists()).toBe(false)
    })

    it('showClear 时点击清除把模型置为 null 并把焦点交回输入框', async () => {
        const wrapper = await mountControlled({ options, modelValue: 'apple', showClear: true })

        await wrapper.get('.caomei-combobox__clear').trigger('click')
        await flushPromises()
        await nextTick()

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
        expect(document.activeElement).toBe(wrapper.get('.caomei-combobox__input').element)

        wrapper.unmount()
    })

    it('清除按钮可访问名默认取当前语言，可被 clearLabel 覆盖', () => {
        const byLocale = mount(CaomeiCombobox, {
            props: { options, modelValue: 'apple', showClear: true },
        })
        expect(byLocale.get('.caomei-combobox__clear').attributes('aria-label')).toBe('清除')

        const byProp = mount(CaomeiCombobox, {
            props: { options, modelValue: 'apple', showClear: true, clearLabel: '重置' },
        })
        expect(byProp.get('.caomei-combobox__clear').attributes('aria-label')).toBe('重置')
    })

    it('required 且未选择时原生表单校验失败，选择后通过', async () => {
        const empty = mountInForm({ options, name: 'fruit', required: true })
        await flushPromises()
        expect(getForm().checkValidity()).toBe(false)
        expect(document.querySelector('input[name="fruit"]')).not.toBeNull()
        empty.unmount()

        const filled = mountInForm({ options, name: 'fruit', required: true, modelValue: 'apple' })
        await flushPromises()
        expect((document.querySelector('input[name="fruit"]') as HTMLInputElement).value).toBe('apple')
        expect(getForm().checkValidity()).toBe(true)
        filled.unmount()
    })
})
