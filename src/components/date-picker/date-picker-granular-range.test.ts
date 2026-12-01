import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CaomeiDatePicker } from './index'

function mountPicker(props: Record<string, unknown> = {}) {
    return mount(CaomeiDatePicker, { props, attachTo: document.body })
}

function getContent(): DOMWrapper<Element> {
    const content = document.body.querySelector('.caomei-date-picker__content')
    expect(content).not.toBeNull()
    return new DOMWrapper(content as Element)
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('CaomeiDatePicker selectionMode="month-range" / "year-range"', () => {
    async function openPicker(props: Record<string, unknown>) {
        const wrapper = mountPicker(props)
        await wrapper.get('.caomei-date-picker').trigger('click')
        await flushPromises()
        return wrapper
    }

    function itemAt(index: number) {
        const item = getContent().findAll('.caomei-month-year-panel__item')[index]
        if (!item) {
            throw new Error(`缺少第 ${index} 个面板项`)
        }
        return item
    }

    function lastEmitted(wrapper: ReturnType<typeof mountPicker>): unknown {
        return wrapper.emitted('update:modelValue')?.at(-1)?.[0]
    }

    it('month-range 两次点击形成按当月 1 日归一化的区间', async () => {
        const wrapper = await openPicker({ selectionMode: 'month-range', locale: 'zh-CN' })
        const year = new Date().getFullYear()
        const panel = getContent().get('.caomei-month-year-panel')
        expect(panel.classes()).toContain('caomei-month-year-panel--month')
        expect(panel.get('.caomei-month-year-panel__grid').attributes('aria-multiselectable')).toBe('true')

        await itemAt(2).trigger('click')
        await nextTick()
        // 第一次点击只记录起点，不写模型
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()

        await itemAt(5).trigger('click')
        await nextTick()
        const value = lastEmitted(wrapper) as [Date, Date]
        expect(value).toEqual([new Date(year, 2, 1), new Date(year, 5, 1)])
        expect(value[0].getHours()).toBe(0)
        wrapper.unmount()
    })

    it('month-range 反向选择自动排序', async () => {
        const wrapper = await openPicker({ selectionMode: 'month-range', locale: 'zh-CN' })
        const year = new Date().getFullYear()

        await itemAt(7).trigger('click')
        await nextTick()
        await itemAt(1).trigger('click')
        await nextTick()

        expect(lastEmitted(wrapper)).toEqual([new Date(year, 1, 1), new Date(year, 7, 1)])
        wrapper.unmount()
    })

    it('month-range 完整区间下同一周期点击两次清空模型', async () => {
        const wrapper = await openPicker({
            selectionMode: 'month-range',
            locale: 'zh-CN',
            modelValue: [new Date(2026, 0, 1), new Date(2026, 2, 1)],
        })

        await itemAt(3).trigger('click')
        await nextTick()
        await itemAt(3).trigger('click')
        await nextTick()

        expect(lastEmitted(wrapper)).toBeNull()
        wrapper.unmount()
    })

    it('year-range 两次点击按 1 月 1 日归一化', async () => {
        const wrapper = await openPicker({
            selectionMode: 'year-range',
            modelValue: [new Date(2026, 5, 15), new Date(2026, 6, 20)],
        })
        const panel = getContent().get('.caomei-month-year-panel')
        expect(panel.classes()).toContain('caomei-month-year-panel--year')

        // 2026 起算的 12 年窗口：索引 1 = 2017，索引 3 = 2019
        await itemAt(1).trigger('click')
        await nextTick()
        await itemAt(3).trigger('click')
        await nextTick()

        expect(lastEmitted(wrapper)).toEqual([new Date(2017, 0, 1), new Date(2019, 0, 1)])
        wrapper.unmount()
    })

    it('已选区间按粒度展示并补开始 / 结束语义', () => {
        const wrapper = mountPicker({
            selectionMode: 'month-range',
            modelValue: [new Date(2026, 0, 15), new Date(2026, 2, 20)],
        })
        const trigger = wrapper.get('.caomei-date-picker')

        expect(trigger.text()).toContain('2026')
        expect(trigger.text()).toContain('–')
        expect(trigger.text()).toContain('开始 / 结束')
        expect(trigger.attributes('aria-label')).toBeUndefined()
        wrapper.unmount()
    })

    it('完整区间下先点新起点再点同一项可清空', async () => {
        const wrapper = await openPicker({
            selectionMode: 'month-range',
            locale: 'zh-CN',
            modelValue: [new Date(2026, 0, 1), new Date(2026, 2, 1)],
        })
        // 面板锚定 2026：索引 4 = 5 月
        await itemAt(4).trigger('click')
        await nextTick()
        await itemAt(4).trigger('click')
        await nextTick()

        expect(lastEmitted(wrapper)).toBeNull()
        wrapper.unmount()
    })

    it('minValue / maxValue 之外的月不可选', async () => {
        const wrapper = await openPicker({
            selectionMode: 'month-range',
            locale: 'zh-CN',
            minValue: new Date(2026, 3, 1),
            maxValue: new Date(2026, 8, 30),
            modelValue: [new Date(2026, 4, 1), new Date(2026, 6, 1)],
        })
        const items = getContent().findAll('.caomei-month-year-panel__item')
        const disabled = items.filter((item) => item.attributes('aria-disabled') === 'true')
        expect(disabled.length).toBeGreaterThan(0)
        const enabledMonths = items
            .filter((item) => item.attributes('aria-disabled') !== 'true')
            .map((item) => item.text())
        expect(enabledMonths).toHaveLength(6)
        wrapper.unmount()
    })

    it('showTime 与月 / 年区间组合只告警一次且不渲染时间输入', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = await openPicker({ selectionMode: 'month-range', showTime: true })

        expect(warn).toHaveBeenCalledTimes(1)
        expect(String(warn.mock.calls[0]?.[0])).toContain('showTime')
        expect(document.body.querySelector('.caomei-date-picker__time')).toBeNull()
        wrapper.unmount()
    })
})
