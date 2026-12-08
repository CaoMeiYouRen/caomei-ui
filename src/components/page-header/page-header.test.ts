import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import type { PageHeaderHeadingLevel } from './types'
import { CaomeiPageHeader } from './index'

enableAutoUnmount(afterEach)

afterEach(() => {
    document.body.innerHTML = ''
})

describe('CaomeiPageHeader', () => {
    it('以 header 为根，标题默认是一级标题', () => {
        const wrapper = mount(CaomeiPageHeader, { props: { title: '项目概览' } })

        expect(wrapper.get('header').element.tagName).toBe('HEADER')
        const title = wrapper.get('.caomei-page-header__title')
        expect(title.element.tagName).toBe('H1')
        expect(title.text()).toBe('项目概览')
    })

    it('默认插槽优先于 title 属性', () => {
        const wrapper = mount(CaomeiPageHeader, {
            props: { title: '属性标题' },
            slots: { default: () => '插槽标题' },
        })

        expect(wrapper.get('.caomei-page-header__title').text()).toBe('插槽标题')
    })

    it('headingLevel 决定标题标签，运行时越界值钳位到边界', () => {
        expect(mount(CaomeiPageHeader, { props: { title: '二级', headingLevel: 2 } }).get('.caomei-page-header__title').element.tagName).toBe('H2')
        expect(mount(CaomeiPageHeader, { props: { title: '六级', headingLevel: 6 } }).get('.caomei-page-header__title').element.tagName).toBe('H6')
        expect(mount(CaomeiPageHeader, { props: { title: '过低', headingLevel: 0 as PageHeaderHeadingLevel } }).get('.caomei-page-header__title').element.tagName).toBe('H1')
        expect(mount(CaomeiPageHeader, { props: { title: '过高', headingLevel: 9 as PageHeaderHeadingLevel } }).get('.caomei-page-header__title').element.tagName).toBe('H6')
    })

    it('渲染 description 属性，描述插槽优先', () => {
        const fromProp = mount(CaomeiPageHeader, { props: { title: '标题', description: '属性描述' } })
        expect(fromProp.get('.caomei-page-header__description').text()).toBe('属性描述')

        const fromSlot = mount(CaomeiPageHeader, {
            props: { title: '标题', description: '属性描述' },
            slots: { description: () => '插槽描述' },
        })
        expect(fromSlot.get('.caomei-page-header__description').text()).toBe('插槽描述')
    })

    it('没有标题与描述时不渲染对应元素', () => {
        const wrapper = mount(CaomeiPageHeader, {
            slots: { actions: () => '操作' },
        })

        expect(wrapper.find('.caomei-page-header__title').exists()).toBe(false)
        expect(wrapper.find('.caomei-page-header__description').exists()).toBe(false)
    })

    it('操作区只在提供插槽时渲染', () => {
        const withoutActions = mount(CaomeiPageHeader, { props: { title: '标题' } })
        expect(withoutActions.find('.caomei-page-header__actions').exists()).toBe(false)

        const withActions = mount(CaomeiPageHeader, {
            props: { title: '标题' },
            slots: { actions: () => h('button', { type: 'button' }, '新建') },
        })
        expect(withActions.get('.caomei-page-header__actions').text()).toBe('新建')
    })

    it('面包屑容器只在提供插槽时渲染，并位于标题主体之前', () => {
        const wrapper = mount(CaomeiPageHeader, {
            props: { title: '标题' },
            slots: { breadcrumb: () => '首页 / 项目' },
        })

        const breadcrumb = wrapper.get('.caomei-page-header__breadcrumb')
        const main = wrapper.get('.caomei-page-header__main')
        expect(breadcrumb.text()).toBe('首页 / 项目')
        expect(breadcrumb.element.compareDocumentPosition(main.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('透传 class 与自定义属性到根元素', () => {
        const wrapper = mount(CaomeiPageHeader, {
            props: { title: '标题' },
            attrs: { class: 'custom-page-header', 'data-test': 'page-header' },
        })

        const root = wrapper.get('header')
        expect(root.classes()).toContain('caomei-page-header')
        expect(root.classes()).toContain('custom-page-header')
        expect(root.attributes('data-test')).toBe('page-header')
    })
})
