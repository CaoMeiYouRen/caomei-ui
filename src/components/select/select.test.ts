import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick, type DefineComponent } from 'vue'
import { renderToString } from 'vue/server-renderer'
import type { SelectProps } from './types'
import { CaomeiSelect, CaomeiSelectGroup } from './index'

afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
    document.body.style.overflow = ''
    document.body.style.pointerEvents = ''
    document.body.style.paddingRight = ''
    document.body.style.marginRight = ''
})

const options = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
    { label: '樱桃', value: 'cherry', disabled: true },
]

describe('CaomeiSelect', () => {
    it('无值时显示占位文本', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, placeholder: '请选择' },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('请选择')
    })

    it('有值时显示对应选项文本', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, modelValue: 'banana', placeholder: '请选择' },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('香蕉')
    })

    it('值不在选项中时回退到占位文本', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, modelValue: 'unknown', placeholder: '请选择' },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('请选择')
    })

    it.each(['sm', 'md', 'lg'] as const)('应用尺寸样式 %s', (size) => {
        const wrapper = mount(CaomeiSelect, { props: { options, size } })
        expect(wrapper.get('.caomei-select').classes()).toContain(`caomei-field--${size}`)
    })

    it('invalid 时标注 aria-invalid 并应用错误样式', () => {
        const wrapper = mount(CaomeiSelect, { props: { options, invalid: true } })

        const trigger = wrapper.get('.caomei-select')
        expect(trigger.attributes('aria-invalid')).toBe('true')
        expect(trigger.classes()).toContain('caomei-field--invalid')
    })

    it('disabled 时禁用触发器并应用禁用样式', () => {
        const wrapper = mount(CaomeiSelect, { props: { options, disabled: true } })

        const trigger = wrapper.get('.caomei-select')
        expect(trigger.attributes('disabled')).toBeDefined()
        expect(trigger.classes()).toContain('caomei-field--disabled')
    })

    it('label 映射为 aria-label', () => {
        const wrapper = mount(CaomeiSelect, { props: { options, label: '水果' } })
        expect(wrapper.get('.caomei-select').attributes('aria-label')).toBe('水果')
    })

    it('未提供 label 时保留透传的 aria-label', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attrs: { 'aria-label': '透传名' },
        })
        expect(wrapper.get('.caomei-select').attributes('aria-label')).toBe('透传名')
    })

    it('透传 id 与原生属性', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, id: 'fruit-select' },
            attrs: { 'data-test': 'select' },
        })

        const trigger = wrapper.get('.caomei-select')
        expect(trigger.attributes('id')).toBe('fruit-select')
        expect(trigger.attributes('data-test')).toBe('select')
    })

    it('class 落在字段外层，不落触发器', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attrs: { class: 'custom-select' },
        })

        expect(wrapper.get('.caomei-select__field').classes()).toContain('custom-select')
        expect(wrapper.get('.caomei-select').classes()).not.toContain('custom-select')
    })

    it('内联变量落在限宽元素（字段外层）', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attrs: { style: '--caomei-select-max-width: 100%' },
        })

        expect(wrapper.get('.caomei-select__field').attributes('style')).toContain(
            '--caomei-select-max-width: 100%',
        )
        expect(wrapper.get('.caomei-select').attributes('style')).toBeUndefined()
    })

    it('class / style 与 data-* / id 分流互不吞并', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, id: 'fruit-select' },
            attrs: {
                class: 'custom-select',
                style: '--caomei-select-max-width: none',
                'data-test': 'select',
            },
        })

        const field = wrapper.get('.caomei-select__field')
        const trigger = wrapper.get('.caomei-select')
        expect(field.classes()).toContain('custom-select')
        expect(field.attributes('style')).toContain('--caomei-select-max-width: none')
        expect(trigger.attributes('id')).toBe('fruit-select')
        expect(trigger.attributes('data-test')).toBe('select')
        expect(trigger.classes()).not.toContain('custom-select')
        expect(trigger.attributes('style')).toBeUndefined()
    })

    it('options 为空时不渲染任何选项且不报错', () => {
        const wrapper = mount(CaomeiSelect, { props: { options: [] } })
        expect(wrapper.find('[role="option"]').exists()).toBe(false)
    })

    it('透传 name 生成用于表单提交的原生 select', () => {
        const wrapper = mount(CaomeiSelect, { props: { options, name: 'fruit' } })
        expect(wrapper.find('select[name="fruit"]').exists()).toBe(true)
    })

    it('展开后渲染选项并标记禁用项', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attachTo: document.body,
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        const rendered = document.querySelectorAll('[role="option"]')
        expect(rendered).toHaveLength(3)
        expect(rendered[0].textContent).toContain('苹果')
        expect(rendered[2].hasAttribute('data-disabled')).toBe(true)

        wrapper.unmount()
    })

    it('展开时默认不锁定页面滚动', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attachTo: document.body,
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()
        await nextTick()

        expect(document.body.style.overflow).not.toBe('hidden')

        wrapper.unmount()
    })

    it('bodyLock 开启时锁定页面滚动', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, bodyLock: true },
            attachTo: document.body,
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()
        await nextTick()

        expect(document.body.style.overflow).toBe('hidden')

        wrapper.unmount()
    })

    it('展开时给面板外的兄弟节点补 inert，面板自身不受影响', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attachTo: document.body,
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()
        await nextTick()

        const content = document.querySelector('.caomei-select__content')
        const host = wrapper.element as HTMLElement
        expect(content).not.toBeNull()
        // 面板外的宿主节点同时具备 aria-hidden（Reka）与 inert（本组件补齐）
        expect(host.hasAttribute('aria-hidden')).toBe(true)
        expect(host.hasAttribute('inert')).toBe(true)
        expect(content?.closest('[inert]')).toBeNull()

        wrapper.unmount()
    })

    it('关闭后回退 inert，不残留隔离', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attachTo: document.body,
        })

        const host = wrapper.element as HTMLElement

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()
        await nextTick()
        expect(host.hasAttribute('inert')).toBe(true)

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Escape' })
        await nextTick()
        await nextTick()

        expect(host.hasAttribute('inert')).toBe(false)

        wrapper.unmount()
    })

    it('不接管外部已置位的 inert', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options },
            attachTo: document.body,
        })
        const host = wrapper.element as HTMLElement
        // 模拟外层模态已隔离：本组件既不加也不在关闭时撤销该属性
        host.setAttribute('inert', '')

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()
        await nextTick()

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Escape' })
        await nextTick()
        await nextTick()

        expect(host.hasAttribute('inert')).toBe(true)
        host.removeAttribute('inert')

        wrapper.unmount()
    })

    it('v-model 与 SelectRoot 双向绑定', async () => {
        const wrapper = mount(CaomeiSelect, { props: { options } })

        // reka-ui 的 SelectRoot 为泛型组件，`findComponent(SelectRoot)` 会命中 DOMWrapper 重载（无 `.vm`），
        // 故此处保留按 name 查找并对 `vm` 作显式签名断言；可解析的 primitive（如 DialogContent）用组件引用查找。
        const root = wrapper.findComponent({ name: 'SelectRoot' })
        ;(root.vm as { $emit: (event: string, value: string) => void }).$emit('update:modelValue', 'apple')
        await nextTick()

        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['apple'])
    })

    it('有选中值时输出 data-filled，清空后移除', async () => {
        const wrapper = mount(CaomeiSelect, { props: { options, modelValue: '' } })

        expect(wrapper.get('.caomei-select').attributes('data-filled')).toBeUndefined()

        await wrapper.setProps({ modelValue: 'apple' })
        expect(wrapper.get('.caomei-select').attributes('data-filled')).toBe('true')

        await wrapper.setProps({ modelValue: '' })
        expect(wrapper.get('.caomei-select').attributes('data-filled')).toBeUndefined()
    })

    it('有 placeholder 时输出 data-has-placeholder，未设置时不输出', () => {
        const withPlaceholder = mount(CaomeiSelect, { props: { options, placeholder: '请选择' } })
        expect(withPlaceholder.get('.caomei-select').attributes('data-has-placeholder')).toBe('true')

        const withoutPlaceholder = mount(CaomeiSelect, { props: { options } })
        expect(withoutPlaceholder.get('.caomei-select').attributes('data-has-placeholder')).toBeUndefined()
    })
})

describe('CaomeiSelect 对象选项映射', () => {
    interface MappedOption {
        name: string
        id?: number | null
        disabled?: boolean
    }

    /** VTU 无法从 props 推断泛型组件参数，测试内具体化选项类型 */
    const MappedSelect = CaomeiSelect as unknown as DefineComponent<SelectProps<MappedOption>>

    const objectOptions: MappedOption[] = [
        { name: '分类一', id: 1 },
        { name: '分类二', id: 2 },
    ]

    it('通过 optionLabel / optionValue 映射字段并支持数字值', () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: objectOptions,
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
                placeholder: '请选择',
            },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('分类二')
    })

    it('映射后的选项面板按 label 渲染', async () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: objectOptions,
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        const rendered = document.querySelectorAll('[role="option"]')
        expect(rendered).toHaveLength(2)
        expect(rendered[0].textContent).toContain('分类一')

        wrapper.unmount()
    })

    it('optionLabel 传函数时按函数结果渲染', () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: objectOptions,
                optionLabel: (option) => `#${option.id ?? '?'}`,
                optionValue: 'id',
                modelValue: 1,
            },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('#1')
    })

    it('解析不到 optionValue 的选项不渲染', async () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: [{ name: '无值选项' }, ...objectOptions],
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        expect(document.querySelectorAll('[role="option"]')).toHaveLength(2)

        wrapper.unmount()
    })

    it('映射的 label 字段缺省时回退占位文本', () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: objectOptions,
                optionLabel: 'missing',
                optionValue: 'id',
                modelValue: 1,
                placeholder: '请选择',
            },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('请选择')
    })

    it('映射的选项禁用字段生效', async () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: [{ name: '分类一', id: 1 }, { name: '分类二', id: 2, disabled: true }],
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        const rendered = document.querySelectorAll('[role="option"]')
        expect(rendered[1].hasAttribute('data-disabled')).toBe(true)

        wrapper.unmount()
    })

    it('选中映射后的选项后回传数字值', async () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: objectOptions,
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        // Reka SelectItem 以 pointerup 提交选中（见 SelectItem 的 onPointerup）
        const option = document.querySelectorAll<HTMLElement>('[role="option"]')[1]
        option.dispatchEvent(new Event('pointerup', { bubbles: true }))
        await nextTick()
        await nextTick()

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])

        wrapper.unmount()
    })

    it('optionValue 传函数时按函数结果取值', () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: objectOptions,
                optionLabel: 'name',
                optionValue: (option) => option.id ?? 0,
                modelValue: 2,
            },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('分类二')
    })

    it('optionValue 解析出契约外取值（如 null）的选项不渲染', async () => {
        const wrapper = mount(MappedSelect, {
            props: {
                options: [{ name: '全部', id: null }, ...objectOptions],
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        expect(document.querySelectorAll('[role="option"]')).toHaveLength(2)

        wrapper.unmount()
    })

    it('value 解析为 null / undefined 时开发期告警（含源序号），且不改变渲染结果', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(MappedSelect, {
            props: {
                options: [{ name: '有效', id: 1 }, { name: '空值', id: null }, { name: '缺字段' }],
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        expect(document.querySelectorAll('[role="option"]')).toHaveLength(1)
        // 序号按源数组位置：第 2 个为 null、第 3 个缺字段；有效项在前时也不得错位
        expect(warn.mock.calls.map((call) => String(call[0]))).toEqual([
            expect.stringContaining('第 2 个选项的 value 解析为 null'),
            expect.stringContaining('第 3 个选项的 value 解析为 undefined'),
        ])

        // 选择变化不得触发归一化重算，因而不得重复告警（Reka SelectItem 以 pointerup 提交选中）
        document.querySelector<HTMLElement>('[role="option"]')?.dispatchEvent(new Event('pointerup', { bubbles: true }))
        await nextTick()
        await nextTick()
        expect(warn).toHaveBeenCalledTimes(2)

        wrapper.unmount()
    })

    it('分组选项的无效值按组内序号告警，渲染结果不变', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(MappedSelect, {
            props: {
                options: [{
                    label: '分组',
                    options: [{ name: '空值一', id: null }, { name: '有效', id: 1 }, { name: '空值二', id: null }],
                }],
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        expect(document.querySelectorAll('[role="option"]')).toHaveLength(1)
        // 无效项在前 / 连续无效项时，组内序号不得错位为「已接受数」
        expect(warn.mock.calls.map((call) => String(call[0]))).toEqual([
            expect.stringContaining('第 1 个选项的 value 解析为 null'),
            expect.stringContaining('第 3 个选项的 value 解析为 null'),
        ])

        wrapper.unmount()
    })

    it('value 为空字符串时丢弃该选项、开发期告警，且面板可正常打开', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(CaomeiSelect, {
            props: {
                options: [{ label: '全部', value: '' }, ...options],
                modelValue: '',
                placeholder: '请选择',
            },
            attachTo: document.body,
        })

        // 模型侧 '' 仍表示「未选中」：显示占位文本、不输出 data-filled
        const trigger = wrapper.get('.caomei-select')
        expect(trigger.text()).toContain('请选择')
        expect(trigger.attributes('data-filled')).toBeUndefined()

        // 面板打开不再触发 Reka 的空串断言，空串选项不渲染
        await trigger.trigger('keydown', { key: 'Enter' })
        await nextTick()

        expect(document.querySelectorAll('[role="option"]')).toHaveLength(3)
        expect(warn.mock.calls.map((call) => String(call[0]))).toEqual([
            expect.stringContaining('[CaomeiSelect] 第 1 个选项的 value 为空字符串'),
        ])
        expect(String(warn.mock.calls[0][0])).toContain('非空哨兵')

        wrapper.unmount()
    })

    it('分组内的空串值按组内序号与组标签告警', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(CaomeiSelect, {
            props: {
                options: [{
                    label: '筛选',
                    options: [{ label: '全部', value: '' }, { label: '苹果', value: 'apple' }],
                }],
            },
            attachTo: document.body,
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        expect(document.querySelectorAll('[role="option"]')).toHaveLength(1)
        expect(warn.mock.calls.map((call) => String(call[0]))).toEqual([
            expect.stringContaining('[CaomeiSelect] 分组「筛选」的第 1 个选项的 value 为空字符串'),
        ])

        wrapper.unmount()
    })

    it('生产环境下同一输入不告警，解析结果不变', async () => {
        vi.stubEnv('NODE_ENV', 'production')
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(MappedSelect, {
            props: {
                options: [{ name: '有效', id: 1 }, { name: '空值', id: null }, { name: '缺字段' }],
                optionLabel: 'name',
                optionValue: 'id',
                attachTo: document.body,
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        expect(warn).not.toHaveBeenCalled()
        expect(document.querySelectorAll('[role="option"]')).toHaveLength(1)

        wrapper.unmount()
    })
})

describe('CaomeiSelect 清除与自定义选项', () => {
    it('showClear 且有选中值时渲染清除按钮，无值时隐藏', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, modelValue: 'apple', showClear: true },
        })

        expect(wrapper.find('.caomei-select__clear').exists()).toBe(true)
        expect(wrapper.get('.caomei-select').classes()).toContain('caomei-select--clearable')

        await wrapper.setProps({ modelValue: '' })
        expect(wrapper.find('.caomei-select__clear').exists()).toBe(false)
        expect(wrapper.get('.caomei-select').classes()).not.toContain('caomei-select--clearable')
    })

    it('未开启 showClear 时不渲染清除按钮', () => {
        const wrapper = mount(CaomeiSelect, { props: { options, modelValue: 'apple' } })
        expect(wrapper.find('.caomei-select__clear').exists()).toBe(false)
    })

    it('点击清除按钮把模型置为 null 并把焦点交回触发器', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, modelValue: 'apple', showClear: true },
            attachTo: document.body,
        })

        await wrapper.get('.caomei-select__clear').trigger('click')
        await nextTick()

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
        expect(document.activeElement).toBe(wrapper.get('.caomei-select').element)

        wrapper.unmount()
    })

    it('清除按钮可访问名默认取当前语言，可被 clearLabel 覆盖', () => {
        const byLocale = mount(CaomeiSelect, {
            props: { options, modelValue: 'apple', showClear: true },
        })
        expect(byLocale.get('.caomei-select__clear').attributes('aria-label')).toBe('清除')

        const byProp = mount(CaomeiSelect, {
            props: { options, modelValue: 'apple', showClear: true, clearLabel: '重置' },
        })
        expect(byProp.get('.caomei-select__clear').attributes('aria-label')).toBe('重置')
    })

    it('disabled 时不渲染清除按钮', () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options, modelValue: 'apple', showClear: true, disabled: true },
        })

        expect(wrapper.find('.caomei-select__clear').exists()).toBe(false)
    })

    it('SSR 输出中触发器为 button，清除按钮与其为兄弟节点且不嵌套 button', async () => {
        const app = createSSRApp({
            render: () =>
                h(CaomeiSelect, {
                    options,
                    modelValue: 'apple',
                    showClear: true,
                    placeholder: '请选择',
                }),
        })

        const html = await renderToString(app)
        const container = document.createElement('div')
        container.innerHTML = html

        const trigger = container.querySelector('.caomei-select')
        const clear = container.querySelector('.caomei-select__clear')

        expect(trigger?.tagName).toBe('BUTTON')
        expect(trigger?.getAttribute('role')).toBe('combobox')
        expect(clear).not.toBeNull()
        expect(clear?.parentElement).toBe(trigger?.parentElement)
        expect(trigger?.querySelector('button')).toBeNull()
        // closest 会命中自身，故检查其祖先链中是否存在 button
        expect(clear?.parentElement?.closest('button')).toBeNull()
    })

    it('option 插槽收到原始选项对象与选中状态', async () => {
        interface SlotOption {
            name: string
            id: number
            hint: string
        }

        const SlotSelect = CaomeiSelect as unknown as DefineComponent<SelectProps<SlotOption>>

        const wrapper = mount(SlotSelect, {
            props: {
                options: [
                    { name: '一', id: 1, hint: '第一项' },
                    { name: '二', id: 2, hint: '第二项' },
                ],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
                attachTo: document.body,
            },
            slots: {
                option: ({ option, selected }: { option: SlotOption, selected: boolean }) =>
                    h('span', { class: 'custom-option' }, `${option.hint}${selected ? '*' : ''}`),
            },
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()

        const rendered = document.querySelectorAll('.custom-option')
        expect(rendered).toHaveLength(2)
        expect(rendered[0].textContent).toBe('第一项')
        expect(rendered[1].textContent).toBe('第二项*')

        wrapper.unmount()
    })
})

describe('CaomeiSelect 插槽与文本来源', () => {
    it('#option 插槽仅渲染图标时，触发器仍显示 optionLabel 文本', () => {
        interface SlotOption {
            name: string
            id: number
        }

        const SlotSelect = CaomeiSelect as unknown as DefineComponent<SelectProps<SlotOption>>

        const wrapper = mount(SlotSelect, {
            props: {
                options: [{ name: '已发布', id: 2 }],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
                attachTo: document.body,
            },
            slots: { option: () => h('span', { class: 'icon-only' }) },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('已发布')

        wrapper.unmount()
    })

    it('#value 插槽接收选中的选项对象、标签和选中状态', () => {
        interface SlotOption {
            name: string
            id: number
        }

        const SlotSelect = CaomeiSelect as unknown as DefineComponent<SelectProps<SlotOption>>

        const wrapper = mount(SlotSelect, {
            props: {
                options: [{ name: '已发布', id: 2 }],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
                attachTo: document.body,
            },
            slots: {
                value: ({ option, label, selected }: { option: SlotOption | undefined, label: string | undefined, selected: boolean }) =>
                    h('span', { class: 'custom-value' }, `${selected ? '选中: ' : '未选中: '}${label ?? '无'} (id: ${option?.id ?? 'N/A'})`),
            },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('选中: 已发布 (id: 2)')
    })

    it('#value 插槽在无选中值时接收 undefined', () => {
        interface SlotOption {
            name: string
            id: number
        }

        const SlotSelect = CaomeiSelect as unknown as DefineComponent<SelectProps<SlotOption>>

        const wrapper = mount(SlotSelect, {
            props: {
                options: [{ name: '已发布', id: 2 }],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: null,
                attachTo: document.body,
            },
            slots: {
                value: ({ option, label, selected }: { option: SlotOption | undefined, label: string | undefined, selected: boolean }) =>
                    h('span', { class: 'custom-value' }, `${selected ? '选中' : '未选中'} (label: ${label ?? 'undefined'}, option: ${option ? '存在' : 'undefined'})`),
            },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('未选中 (label: undefined, option: undefined)')
    })

    it('#value 插槽优先于默认渲染，#option 插槽仍用于面板', () => {
        interface SlotOption {
            name: string
            id: number
        }

        const SlotSelect = CaomeiSelect as unknown as DefineComponent<SelectProps<SlotOption>>

        const wrapper = mount(SlotSelect, {
            props: {
                options: [{ name: '已发布', id: 2 }],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
                attachTo: document.body,
            },
            slots: {
                value: () => h('span', { class: 'custom-value' }, '触发器自定义'),
                option: ({ option }: { option: SlotOption }) => h('span', { class: 'custom-option' }, `面板: ${option.name}`),
            },
        })

        // 触发器显示自定义值
        expect(wrapper.get('.caomei-select').text()).toContain('触发器自定义')

        // 展开面板检查 #option 插槽
        return wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' }).then(() => {
            // wait for nextTick
        }).then(() => {
            const rendered = document.querySelectorAll('.custom-option')
            expect(rendered).toHaveLength(1)
            expect(rendered[0].textContent).toBe('面板: 已发布')
            wrapper.unmount()
        })
    })

    it('#option 插槽仅渲染图标时，触发器仍显示 optionLabel 文本', () => {
        interface SlotOption {
            name: string
            id: number
        }

        const SlotSelect = CaomeiSelect as unknown as DefineComponent<SelectProps<SlotOption>>

        const wrapper = mount(SlotSelect, {
            props: {
                options: [{ name: '已发布', id: 2 }],
                optionLabel: 'name',
                optionValue: 'id',
                modelValue: 2,
                attachTo: document.body,
            },
            slots: { option: () => h('span', { class: 'icon-only' }) },
        })

        expect(wrapper.get('.caomei-select').text()).toContain('已发布')

        wrapper.unmount()
    })
})

describe('CaomeiSelectGroup', () => {
    it('提供 label 时 aria-labelledby 指向标签元素', () => {
        const wrapper = mount(CaomeiSelectGroup, {
            props: { label: '热门' },
            attachTo: document.body,
        })

        const group = wrapper.get('.caomei-select-group')
        const labelledBy = group.attributes('aria-labelledby')
        expect(labelledBy).toBeTruthy()
        expect(document.getElementById(labelledBy as string)?.textContent).toContain('热门')

        wrapper.unmount()
    })

    it('未提供 label 时不输出悬空 aria-labelledby', () => {
        const wrapper = mount(CaomeiSelectGroup, {
            slots: { default: () => '内容' },
        })

        expect(wrapper.get('.caomei-select-group').attributes('aria-labelledby')).toBeUndefined()

        wrapper.unmount()
    })

    it('关闭 allowEmptyValue 时与保留 token 同名的选项按普通值选中', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: { options: [{ label: '保留值', value: '__caomei_empty_value__' }] },
            attachTo: document.body,
        })

        await wrapper.get('.caomei-select').trigger('keydown', { key: 'Enter' })
        await nextTick()
        await nextTick()
        const item = document.querySelector<HTMLElement>('.caomei-select__item')
        item?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
        await nextTick()
        await nextTick()

        // 内部 token 只在开启时使用；关闭时同名值是用户真实值，不得被改写成空串
        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['__caomei_empty_value__'])

        wrapper.unmount()
    })

    it('开启 allowEmptyValue 且 disabled 时隐藏输入不参与表单提交', () => {
        const wrapper = mount(CaomeiSelect, {
            props: {
                options: [{ label: '全部', value: '' }],
                allowEmptyValue: true,
                name: 'status',
                modelValue: '',
                disabled: true,
            },
            attachTo: document.body,
        })

        const hidden = document.querySelector<HTMLInputElement>('input[name="status"]')
        expect(hidden).not.toBeNull()
        expect(hidden?.disabled).toBe(true)

        const form = document.createElement('form')
        if (hidden) {
            form.appendChild(hidden.cloneNode(true))
        }
        expect(new FormData(form).has('status')).toBe(false)

        wrapper.unmount()
    })

    it('开启 allowEmptyValue 时回显空值项并在清除后写 null', async () => {
        const wrapper = mount(CaomeiSelect, {
            props: {
                options: [{ label: '全部', value: '' }, { label: 'A', value: 'a' }],
                allowEmptyValue: true,
                showClear: true,
                modelValue: '',
            },
            attachTo: document.body,
        })

        expect(wrapper.get('.caomei-select').attributes('data-filled')).toBe('true')
        expect(wrapper.get('.caomei-select__value').text()).toBe('全部')

        await wrapper.get('.caomei-select__clear').trigger('click')
        await nextTick()
        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])

        wrapper.unmount()
    })
})
