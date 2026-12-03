import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { CaomeiSearchBar } from './index'

function mountSearchBar(props: Record<string, unknown> = {}) {
    return mount(CaomeiSearchBar, {
        props: { modelValue: '', ...props },
    })
}

describe('CaomeiSearchBar', () => {
    it('输入写回 v-model，回车提交当前值', async () => {
        const wrapper = mountSearchBar()
        const input = wrapper.get('input[type="search"]')

        await input.setValue('vue')
        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['vue'])

        await input.trigger('keydown.enter')
        expect(wrapper.emitted('search')?.at(-1)).toEqual(['vue'])
    })

    it('有值时显示清除按钮，清除后抛 clear 并隐藏按钮', async () => {
        const wrapper = mountSearchBar({ modelValue: 'vue' })
        const clear = wrapper.get('.caomei-input__clear')

        await clear.trigger('click')

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
        expect(wrapper.emitted('clear')).toHaveLength(1)
        expect(wrapper.find('.caomei-input__clear').exists()).toBe(false)
    })

    it('取消清空输入并抛 cancel，可自定义文案', async () => {
        const wrapper = mountSearchBar({ modelValue: 'vue', cancelText: '关闭' })
        const cancel = wrapper.get('.caomei-search-bar__cancel')
        expect(cancel.text()).toBe('关闭')

        await cancel.trigger('click')

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('空态插槽仅在空输入时渲染，输入后隐藏', async () => {
        const wrapper = mount(CaomeiSearchBar, {
            props: { modelValue: '' },
            slots: { empty: '暂无最近搜索' },
        })

        expect(wrapper.get('.caomei-search-bar__empty').text()).toBe('暂无最近搜索')
        expect(wrapper.get('.caomei-search-bar').attributes('data-empty')).toBe('true')

        await wrapper.setProps({ modelValue: 'vue' })
        expect(wrapper.find('.caomei-search-bar__empty').exists()).toBe(false)
        expect(wrapper.get('.caomei-search-bar').attributes('data-empty')).toBeUndefined()
    })

    it('loading 显示加载指示、禁用取消，并保持 aria-busy', () => {
        const wrapper = mountSearchBar({ modelValue: 'vue', loading: true })

        expect(wrapper.find('.caomei-search-bar__spinner').exists()).toBe(true)
        expect(wrapper.get('.caomei-search-bar').attributes('aria-busy')).toBe('true')
        expect(wrapper.get('.caomei-search-bar__cancel').attributes('disabled')).toBeDefined()
    })

    it('禁用时输入与取消均不可用，回车不提交', async () => {
        const wrapper = mountSearchBar({ modelValue: 'vue', disabled: true })
        const input = wrapper.get('input[type="search"]')

        expect(input.attributes('disabled')).toBeDefined()
        expect(wrapper.get('.caomei-search-bar__cancel').attributes('disabled')).toBeDefined()

        await input.trigger('keydown.enter')
        expect(wrapper.emitted('search')).toBeUndefined()
    })

    it('showCancel 为 false 时不渲染取消按钮', () => {
        const wrapper = mountSearchBar({ modelValue: 'vue', showCancel: false })
        expect(wrapper.find('.caomei-search-bar__cancel').exists()).toBe(false)
    })
})
