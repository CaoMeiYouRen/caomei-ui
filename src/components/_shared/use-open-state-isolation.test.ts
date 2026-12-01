import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref, type Component, type Ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { __resetIsolationForTest } from '../../_shared/open-state-inert'
import { useOpenStateIsolation } from './use-open-state-isolation'

afterEach(() => {
    document.body.innerHTML = ''
    __resetIsolationForTest()
})

/** 打开态由组件自持的载体：`field` 是保留根，`outside` 是应被隔离的背景 */
function createOpenHarness(): { Comp: Component, open: Ref<boolean> } {
    const open = ref(false)
    const contentRef: Ref<{ $el?: unknown } | null> = ref(null)
    const fieldRef: Ref<HTMLElement | null> = ref(null)
    const Comp = defineComponent({
        setup() {
            useOpenStateIsolation(contentRef, () => [fieldRef.value], () => open.value)
            return () => h('div', { class: 'host' }, [
                h('button', {
                    class: 'field',
                    ref: (element) => {
                        fieldRef.value = element as HTMLElement | null
                    },
                }, 'field'),
                h('div', { class: 'outside' }, 'outside'),
                open.value
                    ? h('div', {
                        class: 'panel',
                        ref: (element) => {
                            contentRef.value = { $el: element }
                        },
                    })
                    : null,
            ])
        },
    })
    return { Comp, open }
}

/** 无组件开合状态的载体：以内容根 `data-state` 为准 */
function createDataStateHarness(): { Comp: Component, state: Ref<string> } {
    const state = ref('closed')
    const contentRef: Ref<{ $el?: unknown } | null> = ref(null)
    const Comp = defineComponent({
        setup() {
            useOpenStateIsolation(contentRef)
            return () => h('div', { class: 'host' }, [
                h('div', { class: 'outside' }, 'outside'),
                h('div', {
                    class: 'panel',
                    'data-state': state.value,
                    ref: (element) => {
                        contentRef.value = { $el: element }
                    },
                }),
            ])
        },
    })
    return { Comp, state }
}

/**
 * 异步内容载体：模拟 Reka 2.12 的 `defineAsyncComponent` 浮层——打开当拍内容根尚不存在，
 * `contentRef` 在后续刷新才被写入。
 */
function createDelayedContentHarness(openSource: boolean): { Comp: Component, open: Ref<boolean>, mounted: Ref<boolean> } {
    const open = ref(true)
    const mounted = ref(false)
    // 模拟 Reka 2.12：挂载当拍已有稳定的异步包装实例，`$el` 先为注释占位、解析后只改 `$el`
    const asyncInstance: { $el?: unknown } = { $el: document.createComment('async-content') }
    const contentRef: Ref<{ $el?: unknown } | null> = ref(asyncInstance)
    const Comp = defineComponent({
        setup() {
            useOpenStateIsolation(contentRef, () => [], openSource ? () => open.value : undefined)
            return () => h('div', { class: 'host' }, [
                h('div', { class: 'outside' }, 'outside'),
                mounted.value
                    ? h('div', {
                        class: 'panel',
                        'data-state': 'open',
                        ref: (element) => {
                            asyncInstance.$el = element
                        },
                    })
                    : null,
            ])
        },
    })
    return { Comp, open, mounted }
}

describe('useOpenStateIsolation', () => {
    it('自持打开态：挂载即展开时也隔离背景并保留额外根', async () => {
        const { Comp, open } = createOpenHarness()
        open.value = true
        const wrapper = mount(Comp, { attachTo: document.body })
        const outside = wrapper.get('.outside').element as HTMLElement
        const field = wrapper.get('.field').element as HTMLElement
        const panel = wrapper.get('.panel').element as HTMLElement

        await nextTick()
        await nextTick()

        expect(outside.hasAttribute('inert')).toBe(true)
        expect(field.hasAttribute('inert')).toBe(false)
        expect(panel.hasAttribute('inert')).toBe(false)

        wrapper.unmount()
    })

    it('自持打开态：打开后隔离背景并保留额外根，关闭时同步回退', async () => {
        const { Comp, open } = createOpenHarness()
        const wrapper = mount(Comp, { attachTo: document.body })
        const outside = wrapper.get('.outside').element as HTMLElement
        const field = wrapper.get('.field').element as HTMLElement

        open.value = true
        await nextTick()
        await nextTick()

        const panel = wrapper.get('.panel').element as HTMLElement
        expect(outside.hasAttribute('inert')).toBe(true)
        expect(field.hasAttribute('inert')).toBe(false)
        expect(panel.hasAttribute('inert')).toBe(false)

        open.value = false
        // 同步回退：焦点归还发生在同一刷新内，等 tick 才能观察到就会晚于归还
        expect(outside.hasAttribute('inert')).toBe(false)

        wrapper.unmount()
    })

    it('自持打开态：内容根异步出现时仍补隔离，移除时回退', async () => {
        const { Comp, mounted } = createDelayedContentHarness(true)
        const wrapper = mount(Comp, { attachTo: document.body })
        const outside = wrapper.get('.outside').element as HTMLElement

        await nextTick()
        await nextTick()
        // 前置：内容尚未挂载时不得误隔离
        expect(outside.hasAttribute('inert')).toBe(false)

        mounted.value = true
        await nextTick()
        await nextTick()

        expect(outside.hasAttribute('inert')).toBe(true)

        mounted.value = false
        await nextTick()
        await nextTick()

        expect(outside.hasAttribute('inert')).toBe(false)

        wrapper.unmount()
    })

    it('无自持打开态：内容根异步出现后绑定 data-state 监听', async () => {
        const { Comp, mounted } = createDelayedContentHarness(false)
        const wrapper = mount(Comp, { attachTo: document.body })
        const outside = wrapper.get('.outside').element as HTMLElement

        await nextTick()
        await nextTick()
        expect(outside.hasAttribute('inert')).toBe(false)

        mounted.value = true
        await nextTick()
        await nextTick()

        expect(outside.hasAttribute('inert')).toBe(true)

        wrapper.unmount()
    })

    it('无自持打开态：跟随内容根 data-state 隔离与回退', async () => {
        const { Comp, state } = createDataStateHarness()
        const wrapper = mount(Comp, { attachTo: document.body })
        const outside = wrapper.get('.outside').element as HTMLElement
        const panel = wrapper.get('.panel').element as HTMLElement

        state.value = 'open'
        await nextTick()
        await nextTick()
        expect(outside.hasAttribute('inert')).toBe(true)
        expect(panel.hasAttribute('inert')).toBe(false)

        state.value = 'closed'
        await nextTick()
        expect(outside.hasAttribute('inert')).toBe(false)

        wrapper.unmount()
    })
})
