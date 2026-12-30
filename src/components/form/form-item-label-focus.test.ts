import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import { CaomeiFormItem } from './index'

afterEach(() => {
    document.body.innerHTML = ''
})

describe('CaomeiFormItem 标签点击聚焦', () => {
    it('跳过 aria-hidden / hidden / inert 隐藏控件，聚焦可见控件', async () => {
        const wrapper = mount(CaomeiFormItem, {
            props: { label: '水果' },
            slots: {
                default: () => h('div', [
                    // 模拟 Select 的原生隐藏表层：先于可见 combobox 出现在文档顺序中
                    h('select', { 'aria-hidden': 'true', tabindex: '-1', name: 'fruit' }),
                    h('div', { hidden: true }, [h('input', { name: 'hiddenInput' })]),
                    h('div', { inert: '' }, [h('textarea', { name: 'inertTextarea' })]),
                    h('button', { type: 'button', role: 'combobox', id: 'fruit' }, '请选择'),
                ]),
            },
            attachTo: document.body,
        })
        const combobox = wrapper.get('button[role="combobox"]').element

        await wrapper.get('.caomei-form-item__label').trigger('click')

        expect(document.activeElement).toBe(combobox)
    })

    it('跳过 aria-hidden 祖先内控件与隐藏兜底按钮', async () => {
        const wrapper = mount(CaomeiFormItem, {
            props: { label: '操作' },
            slots: {
                default: () => h('div', [
                    h('div', { 'aria-hidden': 'true' }, [h('input', { name: 'hiddenAncestorInput' })]),
                    h('button', { type: 'button', hidden: true, id: 'hidden-fallback' }, '隐藏按钮'),
                    h('button', { type: 'button', id: 'visible-fallback' }, '可见按钮'),
                ]),
            },
            attachTo: document.body,
        })
        const visibleFallback = wrapper.get('#visible-fallback').element

        await wrapper.get('.caomei-form-item__label').trigger('click')

        expect(document.activeElement).toBe(visibleFallback)
    })
})
