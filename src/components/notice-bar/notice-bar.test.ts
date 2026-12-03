import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { CaomeiNoticeBar } from './index'

describe('CaomeiNoticeBar', () => {
    it('渲染内容、语义图标与对应 role', () => {
        const info = mount(CaomeiNoticeBar, { slots: { default: '系统维护通知' } })
        expect(info.get('.caomei-notice-bar').attributes('role')).toBe('status')
        expect(info.text()).toContain('系统维护通知')
        expect(info.find('.caomei-notice-bar__icon').exists()).toBe(true)

        const warning = mount(CaomeiNoticeBar, {
            props: { tone: 'warning' },
            slots: { default: '磁盘空间不足' },
        })
        expect(warning.get('.caomei-notice-bar').attributes('role')).toBe('alert')
        expect(warning.classes()).toContain('caomei-notice-bar--warning')
    })

    it('icon 为 false 且无插槽时不渲染图标区域', () => {
        const wrapper = mount(CaomeiNoticeBar, {
            props: { icon: false },
            slots: { default: '通知' },
        })
        expect(wrapper.find('.caomei-notice-bar__icon').exists()).toBe(false)
    })

    it('关闭按钮隐藏通告条并抛 close', async () => {
        const wrapper = mount(CaomeiNoticeBar, {
            props: { closable: true, closeLabel: '收起通知' },
            slots: { default: '通知' },
        })

        const close = wrapper.get('.caomei-notice-bar__close')
        expect(close.attributes('aria-label')).toBe('收起通知')

        await close.trigger('click')
        expect(wrapper.emitted('close')).toHaveLength(1)
        expect(wrapper.find('.caomei-notice-bar').exists()).toBe(false)
    })

    it('open 受控为 false 时不渲染内容', () => {
        const wrapper = mount(CaomeiNoticeBar, {
            props: { open: false },
            slots: { default: '通知' },
        })
        expect(wrapper.find('.caomei-notice-bar').exists()).toBe(false)
    })

    it('action 插槽渲染在关闭按钮之前', () => {
        const wrapper = mount(CaomeiNoticeBar, {
            props: { closable: true },
            slots: { default: '通知', action: '<button type="button">查看</button>' },
        })
        expect(wrapper.get('.caomei-notice-bar__action').text()).toBe('查看')
    })
})
