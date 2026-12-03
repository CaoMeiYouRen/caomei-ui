import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { CaomeiList } from './index'

describe('CaomeiList', () => {
    it('渲染标题与默认内容，并默认带边框', () => {
        const wrapper = mount(CaomeiList, {
            props: { title: '最近任务' },
            slots: { default: '<p>任务一</p>' },
        })

        expect(wrapper.get('.caomei-list__header').text()).toBe('最近任务')
        expect(wrapper.get('.caomei-list__body').text()).toContain('任务一')
        expect(wrapper.classes()).toContain('caomei-list--bordered')
    })

    it('空态显示默认文案，empty 插槽优先', async () => {
        const wrapper = mount(CaomeiList, { props: { empty: true } })
        expect(wrapper.get('.caomei-list__status--empty').text()).toBe('暂无数据')

        await wrapper.setProps({ emptyText: '还没有任务' })
        expect(wrapper.get('.caomei-list__status--empty').text()).toBe('还没有任务')

        const slotted = mount(CaomeiList, {
            props: { empty: true },
            slots: { empty: '自定义空态' },
        })
        expect(slotted.get('.caomei-list__status--empty').text()).toBe('自定义空态')
    })

    it('加载态显示指示器与 aria-busy，并隐藏默认内容', () => {
        const wrapper = mount(CaomeiList, {
            props: { loading: true },
            slots: { default: '<p>任务一</p>' },
        })

        expect(wrapper.get('.caomei-list').attributes('aria-busy')).toBe('true')
        expect(wrapper.get('.caomei-list__status').attributes('role')).toBe('status')
        expect(wrapper.find('.caomei-progress-spinner').exists()).toBe(true)
        expect(wrapper.text()).not.toContain('任务一')
        expect(wrapper.classes()).toContain('caomei-list--loading')
    })

    it('bordered 为 false 时不带边框类', () => {
        const wrapper = mount(CaomeiList, { props: { bordered: false } })
        expect(wrapper.classes()).not.toContain('caomei-list--bordered')
    })
})
