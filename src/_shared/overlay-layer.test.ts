import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import {
    acquireOverlayLayer,
    ANCHORED_OFFSETS,
    MODAL_BASE_Z,
    resetOverlayLayerState,
    useModalLayer,
    useOverlayStyle,
    useTopOverlayZ,
} from './overlay-layer'

afterEach(() => {
    resetOverlayLayerState()
})

describe('overlay-layer 层级栈', () => {
    it('申请 / 释放层，顶层随之升降', () => {
        const first = acquireOverlayLayer()
        const second = acquireOverlayLayer()
        expect(first.overlayZ).toBe(MODAL_BASE_Z)
        expect(first.contentZ).toBe(MODAL_BASE_Z + 1)
        expect(second.overlayZ).toBe(MODAL_BASE_Z + 100)
        expect(second.contentZ - second.overlayZ).toBe(1)

        second.release()
        first.release()
        const third = acquireOverlayLayer()
        expect(third.layer).toBe(3)
    })

    it('锚定浮层从模态上下文派生', async () => {
        const Child = defineComponent({
            setup() {
                const dropdownStyle = useOverlayStyle('dropdown')
                const tooltipStyle = useOverlayStyle('tooltip')
                return () => h('div', { class: 'child', style: [dropdownStyle.value, tooltipStyle.value] })
            },
        })
        const Host = defineComponent({
            setup() {
                const open = ref(true)
                const layer = useModalLayer({
                    open,
                    contentHook: '--test-content-z',
                    overlayHook: '--test-overlay-z',
                })
                return () => h('div', [
                    h('span', { class: 'content', style: layer.styles.value.content }),
                    h(Child),
                ])
            },
        })
        const wrapper = mount(Host, { attachTo: document.body })
        await nextTick()
        const contentZ = Number(wrapper.get('.content').attributes('style')?.match(/--test-content-z:\s*(\d+)/)?.[1])
        const childStyle = wrapper.get('.child').attributes('style') ?? ''
        expect(contentZ).toBe(MODAL_BASE_Z + 1)
        expect(childStyle).toContain(`z-index: ${contentZ + ANCHORED_OFFSETS.tooltip}`)
        wrapper.unmount()
    })

    it('显式 zIndex 覆盖自动分层', async () => {
        const Host = defineComponent({
            setup() {
                const open = ref(true)
                const layer = useModalLayer({
                    open,
                    zIndex: 1200,
                    contentHook: '--test-content-z',
                    overlayHook: '--test-overlay-z',
                })
                return () => h('span', { class: 'content', style: layer.styles.value.content })
            },
        })
        const wrapper = mount(Host, { attachTo: document.body })
        await nextTick()
        expect(wrapper.get('.content').attributes('style')).toContain('--test-content-z: 1200')
        wrapper.unmount()
    })

    it('顶层浮层始终高于最高模态', () => {
        const top = useTopOverlayZ(1100)
        expect(top.value).toBe(1100)
        const layer = acquireOverlayLayer()
        expect(top.value).toBeGreaterThan(layer.contentZ)
        layer.release()
    })
})
