import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { CaomeiDragSort } from './index'

function mountSort(props: Record<string, unknown> = {}) {
    return mount(CaomeiDragSort, {
        attachTo: document.body,
        props: { modelValue: ['A', 'B', 'C'], ...props },
        slots: {
            default: ({ item }: { item: unknown }) => String(item),
        },
    })
}

function texts(wrapper: ReturnType<typeof mountSort>): string[] {
    return wrapper.findAll('.caomei-drag-sort__item .caomei-drag-sort__body').map((node) => node.text())
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('CaomeiDragSort', () => {
    it('按模型顺序渲染，并输出可拖拽项标记', () => {
        const wrapper = mountSort()

        expect(texts(wrapper)).toEqual(['A', 'B', 'C'])
        expect(wrapper.findAll('.caomei-drag-sort__item')).toHaveLength(3)
        expect(wrapper.get('.caomei-drag-sort').attributes('data-disabled')).toBeUndefined()

        wrapper.unmount()
    })

    it('程序化移动：更新顺序并抛出 sort 与 v-model', async () => {
        const wrapper = mountSort()

        const moved = (wrapper.vm as unknown as { move: (from: number, to: number) => boolean }).move(0, 2)
        await nextTick()

        expect(moved).toBe(true)
        expect(texts(wrapper)).toEqual(['B', 'C', 'A'])
        expect(wrapper.emitted('sort')?.[0]?.[0]).toEqual({ from: 0, to: 2, values: ['B', 'C', 'A'] })
        expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['B', 'C', 'A'])

        wrapper.unmount()
    })

    it('越界与禁用时拒绝移动', async () => {
        const wrapper = mountSort()
        const vm = wrapper.vm as unknown as { move: (from: number, to: number) => boolean }

        expect(vm.move(0, 0)).toBe(false)
        expect(vm.move(-1, 1)).toBe(false)
        expect(vm.move(1, 5)).toBe(false)

        await wrapper.setProps({ disabled: true })
        expect(vm.move(0, 2)).toBe(false)
        expect(wrapper.get('.caomei-drag-sort').attributes('data-disabled')).toBe('true')
        expect(texts(wrapper)).toEqual(['A', 'B', 'C'])

        wrapper.unmount()
    })

    it('外部模型变更驱动渲染（受控回写）', async () => {
        const wrapper = mountSort()

        await wrapper.setProps({ modelValue: ['C', 'A', 'B'] })
        await nextTick()

        expect(texts(wrapper)).toEqual(['C', 'A', 'B'])
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()

        wrapper.unmount()
    })

    it('键盘按钮：边界禁用、移动后焦点留在同一项、播报新位置', async () => {
        const wrapper = mountSort({})
        const items = wrapper.findAll('.caomei-drag-sort__item')

        expect(items[0].get('.caomei-drag-sort__move--up').attributes('disabled')).toBeDefined()
        expect(items[2].get('.caomei-drag-sort__move--down').attributes('disabled')).toBeDefined()

        await items[0].get('.caomei-drag-sort__move--down').trigger('click')
        await nextTick()

        expect(texts(wrapper)).toEqual(['B', 'A', 'C'])
        expect(wrapper.get('.caomei-drag-sort__announcement').text()).toBe('已移动到第 2 项')
        const movedItem = wrapper.findAll('.caomei-drag-sort__item')[1]
        expect(document.activeElement).toBe(movedItem.get('.caomei-drag-sort__move--down').element)

        wrapper.unmount()
    })

    it('受控拒绝写回时回滚到外部模型', async () => {
        const wrapper = mountSort({ rollbackOnReject: true })
        const vm = wrapper.vm as unknown as { move: (from: number, to: number) => boolean }

        vm.move(0, 2)
        await nextTick()
        await nextTick()
        await nextTick()

        expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['B', 'C', 'A'])
        expect(texts(wrapper)).toEqual(['A', 'B', 'C'])

        wrapper.unmount()
    })

    it('到达末位时焦点回退到同项另一方向按钮', async () => {
        const wrapper = mountSort()
        const middle = wrapper.findAll('.caomei-drag-sort__item')[1]
        await middle.get('.caomei-drag-sort__move--down').trigger('click')
        await nextTick()

        expect(texts(wrapper)).toEqual(['A', 'C', 'B'])
        const moved = wrapper.findAll('.caomei-drag-sort__item')[2]
        expect(document.activeElement).toBe(moved.get('.caomei-drag-sort__move--up').element)

        wrapper.unmount()
    })

    it('非空列表不渲染 empty 插槽', () => {
        const wrapper = mount(CaomeiDragSort, {
            props: { modelValue: ['A'] },
            slots: { default: ({ item }: { item: unknown }) => String(item), empty: () => '暂无数据' },
        })

        expect(wrapper.text()).not.toContain('暂无数据')

        wrapper.unmount()
    })

    it('disabled 时键盘按钮不可用', () => {
        const wrapper = mountSort({ disabled: true })
        const buttons = wrapper.findAll('.caomei-drag-sort__move-button')

        expect(buttons.every((button) => button.attributes('disabled') !== undefined)).toBe(true)

        wrapper.unmount()
    })

    it('对象项使用 itemKey，空态走 empty 插槽', () => {
        const wrapper = mountSort({
            modelValue: [{ id: 1, label: '一' }, { id: 2, label: '二' }],
            itemKey: (item: { id: number }) => item.id,
        })
        expect(texts(wrapper)).toEqual(['[object Object]', '[object Object]'])

        const empty = mount(CaomeiDragSort, {
            props: { modelValue: [] },
            slots: { empty: () => '暂无数据' },
        })
        expect(empty.text()).toContain('暂无数据')

        wrapper.unmount()
        empty.unmount()
    })
})
