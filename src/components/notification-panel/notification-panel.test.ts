import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { CaomeiNotificationPanel } from './index'

enableAutoUnmount(afterEach)

const ITEMS = [
    { id: 'n1', title: '构建完成', description: '主分支构建通过', time: '2 分钟前' },
    { id: 'n2', title: '新的评论', time: '1 小时前', read: true },
]

function mountPanel(props: Record<string, unknown> = {}) {
    return mount(CaomeiNotificationPanel, {
        props: { items: ITEMS, title: '通知', markAllLabel: '全部已读', label: '通知中心', ...props },
    })
}

function panel(): HTMLElement | null {
    return document.querySelector('.caomei-notification-panel')
}

function entries(): HTMLElement[] {
    return Array.from(document.querySelectorAll('.caomei-notification-panel__item'))
}

async function openPanel(wrapper: ReturnType<typeof mountPanel>) {
    await wrapper.get('.caomei-notification-panel__trigger').trigger('click')
    await flushPromises()
}

describe('CaomeiNotificationPanel', () => {
    it('默认收起，触发器带可访问名与未读数', () => {
        const wrapper = mountPanel()
        const trigger = wrapper.get('.caomei-notification-panel__trigger')

        expect(trigger.element.tagName).toBe('BUTTON')
        // 可访问名由视觉隐藏文本 + 可见未读数组成
        expect(trigger.text()).toBe('通知中心：1')
        expect(trigger.get('.caomei-notification-panel__count').text()).toBe('1')
        expect(panel()).toBeNull()
    })

    it('点击触发器展开列表，已读条目不再计入未读数', async () => {
        const wrapper = mountPanel()
        await openPanel(wrapper)

        expect(panel()?.getAttribute('aria-label')).toBe('通知')
        expect(panel()?.getAttribute('tabindex')).toBe('-1')
        expect(document.activeElement).toBe(panel())
        expect(entries()).toHaveLength(2)
        expect(document.querySelector('.caomei-notification-panel__title')?.textContent).toBe('通知')
        expect(document.querySelectorAll('[data-unread="true"]')).toHaveLength(1)
    })

    it('非受控下点击未读条目迁移为已读并发出事件', async () => {
        const wrapper = mountPanel()
        await openPanel(wrapper)

        entries()[0].click()
        await nextTick()

        expect(document.querySelectorAll('[data-unread="true"]')).toHaveLength(0)
        expect(wrapper.emitted('read')).toEqual([['n1']])
        expect(wrapper.emitted('update:read-ids')).toEqual([[['n1']]])
    })

    it('受控 readIds 下点击只发事件、不自行改值', async () => {
        const wrapper = mountPanel({ readIds: [] })
        await openPanel(wrapper)

        entries()[0].click()
        await nextTick()

        expect(wrapper.emitted('update:read-ids')).toEqual([[['n1']]])
        expect(document.querySelectorAll('[data-unread="true"]')).toHaveLength(1)
    })

    it('全部已读标记全部条目并在清零后隐藏按钮', async () => {
        const wrapper = mountPanel()
        await openPanel(wrapper)

        ;(document.querySelector('.caomei-notification-panel__mark-all') as HTMLElement).click()
        await nextTick()

        expect(wrapper.emitted('read-all')).toHaveLength(1)
        expect(wrapper.emitted('update:read-ids')?.[0]).toEqual([['n1', 'n2']])
        expect(document.querySelectorAll('[data-unread="true"]')).toHaveLength(0)
        expect(document.querySelector('.caomei-notification-panel__mark-all')).toBeNull()
    })

    it('空列表渲染空态文案，不含列表', async () => {
        const wrapper = mountPanel({ items: [], emptyText: '暂无通知' })
        await openPanel(wrapper)

        expect(document.querySelector('.caomei-notification-panel__empty')?.textContent?.trim()).toBe('暂无通知')
        expect(document.querySelector('.caomei-notification-panel__list')).toBeNull()
    })

    it('缺少标题与全部已读文案时不渲染头部', async () => {
        const wrapper = mountPanel({ title: '', markAllLabel: '' })
        await openPanel(wrapper)

        expect(document.querySelector('.caomei-notification-panel__header')).toBeNull()
    })

    it('受控 open 下点击触发器只发事件、不自行展开', async () => {
        const wrapper = mountPanel({ open: false })

        await wrapper.get('.caomei-notification-panel__trigger').trigger('click')
        await nextTick()

        expect(wrapper.emitted('update:open')).toEqual([[true]])
        expect(panel()).toBeNull()
    })
})
