import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { expectSettled } from '../../../test/helpers/settle'
import { CaomeiCollapsible } from './index'

enableAutoUnmount(afterEach)

afterEach(() => {
    document.body.innerHTML = ''
})

function mountCollapsible(props: Record<string, unknown> = {}, content = '面板内容') {
    return mount(CaomeiCollapsible, {
        props,
        slots: {
            trigger: () => '展开设置',
            default: () => content,
        },
    })
}

describe('CaomeiCollapsible', () => {
    it('渲染触发器与 region，并建立 aria-expanded / aria-labelledby 关系', () => {
        const wrapper = mountCollapsible()

        const trigger = wrapper.get('.caomei-collapsible__trigger')
        expect(trigger.element.tagName).toBe('BUTTON')
        expect(trigger.attributes('aria-expanded')).toBe('false')
        expect(trigger.text()).toBe('展开设置')

        const region = wrapper.get('[role="region"]')
        expect(region.attributes('aria-labelledby')).toBe(trigger.attributes('id'))
    })

    it('不输出不可靠的 aria-controls', async () => {
        const wrapper = mountCollapsible()
        const trigger = wrapper.get('.caomei-collapsible__trigger')

        expect(trigger.attributes('aria-controls')).toBeUndefined()
        await trigger.trigger('click')
        await expectSettled(() => {
            expect(trigger.attributes('aria-expanded')).toBe('true')
            expect(trigger.attributes('aria-controls')).toBeUndefined()
        })
    })

    it('点击展开并输出 update:open', async () => {
        const wrapper = mountCollapsible()

        await wrapper.get('.caomei-collapsible__trigger').trigger('click')
        await expectSettled(() => {
            expect(wrapper.emitted('update:open')).toEqual([[true]])
            expect(wrapper.get('.caomei-collapsible__trigger').attributes('aria-expanded')).toBe('true')
            expect(wrapper.get('.caomei-collapsible__content').attributes('data-state')).toBe('open')
        })
    })

    it('受控 open=false 时点击只发事件、不自行展开', async () => {
        const wrapper = mountCollapsible({ open: false })

        await wrapper.get('.caomei-collapsible__trigger').trigger('click')
        await expectSettled(() => {
            expect(wrapper.emitted('update:open')).toEqual([[true]])
            expect(wrapper.get('.caomei-collapsible__trigger').attributes('aria-expanded')).toBe('false')
        })
    })

    it('受控 open=true 时渲染展开态', async () => {
        const wrapper = mountCollapsible({ open: true })

        expect(wrapper.get('.caomei-collapsible__trigger').attributes('aria-expanded')).toBe('true')
        await expectSettled(() => {
            expect(wrapper.get('.caomei-collapsible__content').attributes('data-state')).toBe('open')
        })
    })

    it('受控 open 变化后内容状态跟随', async () => {
        const wrapper = mountCollapsible({ open: false })

        await wrapper.setProps({ open: true })
        await expectSettled(() => {
            expect(wrapper.get('.caomei-collapsible__content').attributes('data-state')).toBe('open')
        })

        await wrapper.setProps({ open: false })
        await expectSettled(() => {
            expect(wrapper.get('.caomei-collapsible__content').attributes('data-state')).toBe('closed')
        })
    })

    it('disabled 时点击不展开', async () => {
        const wrapper = mountCollapsible({ disabled: true })
        const trigger = wrapper.get('.caomei-collapsible__trigger')

        await trigger.trigger('click')
        await nextTick()
        expect(trigger.attributes('aria-expanded')).toBe('false')
        expect(wrapper.emitted('update:open')).toBeUndefined()
    })

    it('unmountOnHide 默认在收起时卸载内容', async () => {
        const wrapper = mountCollapsible()
        expect(wrapper.find('.caomei-collapsible__panel').exists()).toBe(false)

        await wrapper.setProps({ open: true })
        await expectSettled(() => {
            expect(wrapper.get('.caomei-collapsible__panel').text()).toContain('面板内容')
        })

        await wrapper.setProps({ open: false })
        await expectSettled(() => {
            expect(wrapper.find('.caomei-collapsible__panel').exists()).toBe(false)
        })
    })

    it('unmountOnHide=false 时收起保留内容但隐藏', async () => {
        const wrapper = mountCollapsible({ open: true, unmountOnHide: false })

        expect(wrapper.get('.caomei-collapsible__panel').text()).toContain('面板内容')

        await wrapper.setProps({ open: false })
        await expectSettled(() => {
            expect(wrapper.get('.caomei-collapsible__content').attributes('hidden')).toBeDefined()
            expect(wrapper.get('.caomei-collapsible__panel').text()).toContain('面板内容')
        })
    })

    it('内建指示箭头为装饰性图标，展开后 aria-expanded 与 data-state 同步切换', async () => {
        const wrapper = mountCollapsible()
        const chevron = wrapper.get('.caomei-collapsible__chevron')
        const trigger = wrapper.get('.caomei-collapsible__trigger')

        expect(chevron.attributes('aria-hidden')).toBe('true')
        expect(trigger.attributes('aria-expanded')).toBe('false')
        expect(trigger.attributes('data-state')).toBe('closed')

        await trigger.trigger('click')
        await expectSettled(() => {
            expect(trigger.attributes('aria-expanded')).toBe('true')
            expect(trigger.attributes('data-state')).toBe('open')
        })
    })

    it('富内容 #trigger 只替换标题，箭头仍保留在触发器内', () => {
        const wrapper = mount(CaomeiCollapsible, {
            props: { label: '发布检查' },
            slots: {
                trigger: () => [h('span', '发布检查'), h('span', { class: 'rich-count' }, '3 项')],
                default: () => '面板内容',
            },
        })
        const trigger = wrapper.get('.caomei-collapsible__trigger')

        expect(wrapper.get('.caomei-collapsible__title').text()).toBe('发布检查3 项')
        expect(wrapper.get('.caomei-collapsible__title .rich-count').text()).toBe('3 项')
        expect(trigger.find('.caomei-collapsible__chevron').exists()).toBe(true)
        expect(wrapper.find('.caomei-collapsible__title .caomei-collapsible__chevron').exists()).toBe(false)
    })

    it('title 插槽包裹在标题容器内，触发器文本只含插槽内容', () => {
        const wrapper = mountCollapsible()

        expect(wrapper.get('.caomei-collapsible__title').text()).toBe('展开设置')
        expect(wrapper.get('.caomei-collapsible__trigger').text()).toBe('展开设置')
    })

    it('提供 label 时根容器授予 group 与 aria-label', () => {
        const wrapper = mountCollapsible({ label: '高级设置' })
        const root = wrapper.get('.caomei-collapsible')

        expect(root.attributes('role')).toBe('group')
        expect(root.attributes('aria-label')).toBe('高级设置')
    })

    it('无 label 时不授予 group，也不输出 aria-label', () => {
        const wrapper = mountCollapsible()
        const root = wrapper.get('.caomei-collapsible')

        expect(root.attributes('role')).toBeUndefined()
        expect(root.attributes('aria-label')).toBeUndefined()
    })
})
