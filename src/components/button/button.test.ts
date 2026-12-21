import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount } from '@vue/test-utils'
import { renderToString } from 'vue/server-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, vShow, withDirectives } from 'vue'
import { resetResizeObserverStub, ResizeObserverStub, setElementMetrics, triggerMeasurement } from '../../../test/helpers/resize-observer'
import { CaomeiTooltipProvider } from '../tooltip'
import { CaomeiButton } from './index'

/** 提示面板的可访问描述元素（可见文本与隐藏描述同处一个面板，取隐藏描述避免重复一份） */
function getDescriptionText(): string | null {
    return document.querySelector('[role="tooltip"]')?.textContent?.trim() ?? null
}

function getPanel(): HTMLElement | null {
    return document.querySelector('.caomei-tooltip__content') as HTMLElement | null
}

async function openByFocus(element: HTMLElement): Promise<void> {
    element.dispatchEvent(new FocusEvent('focus'))
    await nextTick()
    await flushPromises()
}

/** 指针进入走 Provider 的延迟（默认 700ms），故需轮询等待面板出现 */
async function openByPointer(element: HTMLElement): Promise<void> {
    element.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }))
    await vi.waitFor(() => {
        expect(getDescriptionText()).not.toBeNull()
    })
}

describe('CaomeiButton', () => {
    it('渲染原生 button 并应用默认变体、尺寸与插槽内容', () => {
        const wrapper = mount(CaomeiButton, {
            slots: { default: '确定' },
        })

        const button = wrapper.get('button')
        expect(button.attributes('type')).toBe('button')
        expect(button.classes()).toContain('caomei-button--primary')
        expect(button.classes()).toContain('caomei-button--md')
        expect(button.text()).toBe('确定')
    })

    it.each(['primary', 'secondary', 'ghost'] as const)('应用变体样式 %s', (variant) => {
        const wrapper = mount(CaomeiButton, { props: { variant } })
        expect(wrapper.get('button').classes()).toContain(`caomei-button--${variant}`)
    })

    it.each(['sm', 'md', 'lg'] as const)('应用尺寸样式 %s', (size) => {
        const wrapper = mount(CaomeiButton, { props: { size } })
        expect(wrapper.get('button').classes()).toContain(`caomei-button--${size}`)
    })

    it.each(['button', 'submit', 'reset'] as const)('透传原生 type=%s', (type) => {
        const wrapper = mount(CaomeiButton, { props: { type } })
        expect(wrapper.get('button').attributes('type')).toBe(type)
    })

    it('点击时抛出 click 事件并携带 MouseEvent', async () => {
        const wrapper = mount(CaomeiButton)
        await wrapper.get('button').trigger('click')

        const emitted = wrapper.emitted('click')
        expect(emitted).toHaveLength(1)
        expect(emitted?.[0][0]).toBeInstanceOf(MouseEvent)
    })

    it('禁用时不抛出 click 事件', async () => {
        const wrapper = mount(CaomeiButton, { props: { disabled: true } })
        const button = wrapper.get('button')

        expect(button.attributes('disabled')).toBeDefined()
        await button.trigger('click')
        expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('加载态下渲染 spinner、标记 aria-busy 并禁用交互', async () => {
        const wrapper = mount(CaomeiButton, { props: { loading: true } })
        const button = wrapper.get('button')

        expect(button.attributes('disabled')).toBeDefined()
        expect(button.attributes('aria-busy')).toBe('true')
        expect(wrapper.find('.caomei-button__spinner').exists()).toBe(true)

        await button.trigger('click')
        expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('block 时撑满宽度', () => {
        const wrapper = mount(CaomeiButton, { props: { block: true } })
        expect(wrapper.get('button').classes()).toContain('caomei-button--block')
    })

    it('渲染 icon 插槽', () => {
        const wrapper = mount(CaomeiButton, {
            slots: {
                default: '按钮',
                icon: '<svg data-test="icon" />',
            },
        })

        expect(wrapper.find('.caomei-button__icon').exists()).toBe(true)
        expect(wrapper.find('[data-test="icon"]').exists()).toBe(true)
    })

    it('icon-only 时通过 label 提供可访问名', () => {
        const wrapper = mount(CaomeiButton, {
            props: { label: '设置' },
            slots: { icon: '<svg data-test="icon" />' },
        })

        expect(wrapper.get('button').attributes('aria-label')).toBe('设置')
    })

    it('iconOnly prop 应用 icon-only class 并渲染纯图标', () => {
        const wrapper = mount(CaomeiButton, {
            props: { iconOnly: true, label: '设置' },
            slots: { icon: '<svg data-test="icon" />' },
        })

        const button = wrapper.get('button')
        expect(button.classes()).toContain('caomei-button--icon-only')
        expect(button.find('.caomei-button__icon').exists()).toBe(true)
        expect(button.find('.caomei-button__content').exists()).toBe(false)
        expect(button.attributes('aria-label')).toBe('设置')
    })

    it.each(['sm', 'md', 'lg'] as const)('iconOnly 尺寸 %s 时应用 icon-only 类（真实几何由 capture:styles 承载）', (size) => {
        const wrapper = mount(CaomeiButton, {
            props: { iconOnly: true, size, label: '测试' },
            slots: { icon: '<svg data-test="icon" />' },
        })

        const button = wrapper.get('button')
        // 方形几何（宽度 = 高度）无法由 happy-dom 断言（无布局引擎、不算 SFC scoped CSS），
        // 真实浏览器计算样式契约由 `pnpm capture:styles` 的 `button-icon-only.*` 采样承载。
        expect(button.classes()).toContain('caomei-button--icon-only')
    })

    it('iconOnly 时忽略 iconPosition', () => {
        const start = mount(CaomeiButton, {
            props: { iconOnly: true, iconPosition: 'start', label: '测试' },
            slots: { icon: '<svg data-test="icon" />' },
        })
        const end = mount(CaomeiButton, {
            props: { iconOnly: true, iconPosition: 'end', label: '测试' },
            slots: { icon: '<svg data-test="icon" />' },
        })

        // iconOnly 时图标始终居中，iconPosition 被忽略
        expect(start.get('button').element.children[0]?.classList.contains('caomei-button__icon')).toBe(true)
        expect(end.get('button').element.children[0]?.classList.contains('caomei-button__icon')).toBe(true)
    })

    it('iconOnly 无 label 时不输出 aria-label', () => {
        const wrapper = mount(CaomeiButton, {
            props: { iconOnly: true },
            slots: { icon: '<svg data-test="icon" />' },
        })

        expect(wrapper.get('button').attributes('aria-label')).toBeUndefined()
    })

    it('iconOnly 时 label 优先于透传 aria-label', () => {
        const wrapper = mount(CaomeiButton, {
            props: { iconOnly: true, label: '显式名' },
            attrs: { 'aria-label': '透传名' },
            slots: { icon: '<svg data-test="icon" />' },
        })

        expect(wrapper.get('button').attributes('aria-label')).toBe('显式名')
    })

    it('iconOnly 时不渲染默认插槽内容', () => {
        const wrapper = mount(CaomeiButton, {
            props: { iconOnly: true, label: '测试' },
            slots: {
                default: '文本内容',
                icon: '<svg data-test="icon" />',
            },
        })

        expect(wrapper.find('.caomei-button__content').exists()).toBe(false)
        expect(wrapper.find('.caomei-button__icon').exists()).toBe(true)
    })

    it('label 为空串时不输出空 aria-label，也不覆盖透传值', () => {
        const empty = mount(CaomeiButton, { props: { label: '' } })
        expect(empty.get('button').attributes('aria-label')).toBeUndefined()

        const forwarded = mount(CaomeiButton, {
            props: { label: '' },
            attrs: { 'aria-label': '透传名' },
        })
        expect(forwarded.get('button').attributes('aria-label')).toBe('透传名')
    })

    it('label 优先于透传的 aria-label', () => {
        const wrapper = mount(CaomeiButton, {
            props: { label: '显式名' },
            attrs: { 'aria-label': '透传名' },
        })
        expect(wrapper.get('button').attributes('aria-label')).toBe('显式名')
    })

    it('加载态由组件表达 aria-busy，非加载态保留透传值', async () => {
        const forwarded = mount(CaomeiButton, { attrs: { 'aria-busy': 'false' } })
        expect(forwarded.get('button').attributes('aria-busy')).toBe('false')

        const loading = mount(CaomeiButton, { props: { loading: true } })
        expect(loading.get('button').attributes('aria-busy')).toBe('true')

        await forwarded.setProps({ loading: true })
        expect(forwarded.get('button').attributes('aria-busy')).toBe('true')
    })

    it('合并透传的 class 与属性', () => {
        const wrapper = mount(CaomeiButton, {
            attrs: { class: 'custom-button', 'data-test': 'button' },
        })

        const button = wrapper.get('button')
        expect(button.classes()).toContain('caomei-button')
        expect(button.classes()).toContain('custom-button')
        expect(button.attributes('data-test')).toBe('button')
    })

    it('未设置 tone 时不输出 tone class', () => {
        const wrapper = mount(CaomeiButton)
        expect(wrapper.get('button').classes().some((name) => name.startsWith('caomei-button--tone-'))).toBe(false)
    })

    it.each(['neutral', 'primary', 'success', 'warning', 'danger'] as const)('应用语义色调 %s', (tone) => {
        const wrapper = mount(CaomeiButton, { props: { tone } })
        expect(wrapper.get('button').classes()).toContain(`caomei-button--tone-${tone}`)
    })

    it('rounded 输出胶囊圆角 class', () => {
        const wrapper = mount(CaomeiButton, { props: { rounded: true } })
        expect(wrapper.get('button').classes()).toContain('caomei-button--rounded')
    })

    it('iconPosition 控制图标相对文本的位置', () => {
        const start = mount(CaomeiButton, {
            props: { iconPosition: 'start' },
            slots: { default: '确定', icon: '<svg data-test="icon" />' },
        })
        const end = mount(CaomeiButton, {
            props: { iconPosition: 'end' },
            slots: { default: '确定', icon: '<svg data-test="icon" />' },
        })

        const children = (wrapper: typeof start) =>
            wrapper.get('button').element.children[0]?.classList.contains('caomei-button__icon')
        expect(children(start)).toBe(true)
        expect(children(end)).toBe(false)
        expect(end.get('button').element.children[1]?.classList.contains('caomei-button__icon')).toBe(true)
    })

    it('loading 时即使提供 icon 插槽也不渲染图标', () => {
        const wrapper = mount(CaomeiButton, {
            props: { loading: true },
            slots: { icon: '<svg data-test="icon" />' },
        })

        expect(wrapper.find('.caomei-button__icon').exists()).toBe(false)
        expect(wrapper.find('.caomei-button__spinner').exists()).toBe(true)
    })

    it('tone 与 secondary 组合同时输出两类 class', () => {
        const wrapper = mount(CaomeiButton, {
            props: { tone: 'danger', variant: 'secondary' },
        })

        expect(wrapper.get('button').classes()).toContain('caomei-button--tone-danger')
        expect(wrapper.get('button').classes()).toContain('caomei-button--secondary')
    })

    it('无默认插槽时不渲染空的内容容器', () => {
        const wrapper = mount(CaomeiButton, {
            props: { label: '加粗' },
            slots: { icon: '<svg data-test="icon" />' },
        })

        expect(wrapper.find('.caomei-button__content').exists()).toBe(false)
        expect(wrapper.find('.caomei-button__icon').exists()).toBe(true)
    })

    it('提供 badge 时渲染角标内容与默认色调', () => {
        const wrapper = mount(CaomeiButton, {
            props: { badge: '5' },
            slots: { default: '通知' },
        })

        const badge = wrapper.get('button .caomei-button__badge')
        expect(badge.text()).toBe('5')
        expect(badge.classes()).toContain('caomei-badge--neutral')
    })

    it('未提供 badge 或传空串时不渲染角标', () => {
        const without = mount(CaomeiButton, { slots: { default: '通知' } })
        expect(without.find('.caomei-button__badge').exists()).toBe(false)

        const empty = mount(CaomeiButton, { props: { badge: '' }, slots: { default: '通知' } })
        expect(empty.find('.caomei-button__badge').exists()).toBe(false)
    })

    it('badgeTone 控制角标色调', () => {
        const wrapper = mount(CaomeiButton, {
            props: { badge: '99+', badgeTone: 'danger' },
        })

        expect(wrapper.get('.caomei-button__badge').classes()).toContain('caomei-badge--danger')
    })

    it('未用 label 覆盖可访问名时角标文本计入由可见文本推导的可访问名', () => {
        const wrapper = mount(CaomeiButton, {
            props: { badge: '3' },
            slots: { default: '通知' },
        })

        expect(wrapper.get('button').attributes('aria-label')).toBeUndefined()
        expect(wrapper.get('button').text()).toBe('通知3')
    })

    it('提供 label 时角标文本不进入可访问名', () => {
        const wrapper = mount(CaomeiButton, {
            props: { badge: '3', label: '通知' },
            slots: { default: '通知' },
        })

        expect(wrapper.get('button').attributes('aria-label')).toBe('通知')
    })

    it('hover / active 规则由 color-mix 派生且全部排除 disabled（真实计算样式由 capture:styles 承载）', () => {
        const source = readFileSync(join(import.meta.dirname, 'button.vue'), 'utf8')

        // 三变体都声明了两态；实底与文字型变体分别走「加深」与「向 text 混合」的派生方向
        for (const variant of ['primary', 'secondary', 'ghost']) {
            for (const state of ['hover', 'active']) {
                expect(source, `${variant}:${state} 缺少规则`).toContain(`.caomei-button--${variant}:${state}:not(:disabled)`)
            }
        }
        expect(source).toContain('color-mix(in srgb, var(--caomei-button-bg, var(--caomei-color-primary)) 88%, var(--caomei-color-neutral-solid))')
        expect(source).toContain('color-mix(in srgb, var(--caomei-button-bg, var(--caomei-color-neutral-solid)) 92%, var(--caomei-color-text))')
        expect(source).toContain('color-mix(in srgb, var(--caomei-button-bg, var(--caomei-color-neutral-solid)) 84%, var(--caomei-color-text))')
        expect(source).toContain('color-mix(in srgb, var(--caomei-button-text, var(--caomei-color-text)) 88%, var(--caomei-color-text))')

        // 状态规则不得漏掉 `:not(:disabled)`：忽略 `:hover` 的匹配形态即判失败
        const stateSelectors = source.split('\n').filter((line) => /^\s*\.caomei-button[^\n]*:(?:hover|active)/u.test(line))
        // 6 条基础规则 + 2 条 `tone=neutral` 的实底例外
        expect(stateSelectors.length).toBe(8)
        for (const selector of stateSelectors) {
            expect(selector, `状态选择器缺少 :not(:disabled)：${selector}`).toContain(':not(:disabled)')
        }

        // 减动效分支仍在（关闭过渡，但保留状态差异）
        expect(source).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.caomei-button \{[\s\S]*?transition: none;/u)
        // 减动效下加载指示改为静态虚线环 + 中心点，不再只留缺口环
        expect(source).toMatch(
            /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.caomei-button__spinner \{[\s\S]*?position: relative;[\s\S]*?border-style: dashed;[\s\S]*?border-color: currentcolor;[\s\S]*?animation: none;/u,
        )
        expect(source).toMatch(/\.caomei-button__spinner::after \{[\s\S]*?content: '';[\s\S]*?background: currentcolor;/u)
    })
})

describe('CaomeiButton 根节点', () => {
    /** 带 scoped 属性的父组件；`__scopeId` 与 SFC 编译产物同形，用于验证父级 scoped 属性是否落到按钮根 */
    function createScopedParent(options: { disabled?: boolean } = {}, directive?: () => unknown) {
        return defineComponent({
            name: 'ButtonScopedParent',
            __scopeId: 'data-v-button-scope',
            render: () => (directive ? directive() : h(CaomeiButton, options, () => '确定')),
        })
    }

    it('未启用内建提示时根节点是 button，父级 scoped 属性落到按钮根', () => {
        const wrapper = mount(createScopedParent())
        const button = wrapper.get('button')

        expect((wrapper.element as Element).tagName).toBe('BUTTON')
        expect(button.attributes('data-v-button-scope')).toBeDefined()
    })

    it('禁用态同样保持单元素根', () => {
        const wrapper = mount(createScopedParent({ disabled: true }))
        const button = wrapper.get('button')

        expect((wrapper.element as Element).tagName).toBe('BUTTON')
        expect(button.attributes('data-v-button-scope')).toBeDefined()
        expect(button.attributes('disabled')).toBeDefined()
    })

    it('父级 v-show 作用到按钮根（多根时指令无处附着）', () => {
        const wrapper = mount(createScopedParent({}, () => withDirectives(h(CaomeiButton, () => '确定'), [[vShow, false]])))

        expect(wrapper.get('button').attributes('style')).toContain('display: none')
    })

    it('启用内建提示时维持包装分支，按钮仍可访问', () => {
        const wrapper = mount(CaomeiButton, { props: { tooltip: '提示内容' }, slots: { default: '确定' } })
        const button = wrapper.get('button')

        // 提示分支需要触发器与面板两级节点，根为包装层而非按钮本身
        expect((wrapper.element as Element).tagName).not.toBe('BUTTON')
        expect(button.classes()).toContain('caomei-button')
    })
})

describe('CaomeiButton 内容换行', () => {
    const source = readFileSync(join(import.meta.dirname, 'button.vue'), 'utf8')

    /** 取某条规则块内的声明文本（与书写顺序无关，逐条断言更稳） */
    function declarationsOf(selector: string): string {
        const start = source.indexOf(`${selector} {`)
        expect(start, `缺少规则 ${selector}`).toBeGreaterThanOrEqual(0)
        return source.slice(start, source.indexOf('}', start))
    }

    it('默认不折行：不加换行类，文本层保持单行截断', () => {
        const wrapper = mount(CaomeiButton, { slots: { default: '确定' } })

        expect(wrapper.get('button').classes()).not.toContain('caomei-button--wrap')
        const content = declarationsOf('.caomei-button__content')
        expect(content).toContain('white-space: nowrap;')
        expect(content).toContain('text-overflow: ellipsis;')
    })

    it('wrap 开启时加换行类，内容折行且高度交还内容', () => {
        const wrapper = mount(CaomeiButton, { props: { wrap: true }, slots: { default: '確定して続行する' } })

        expect(wrapper.get('button').classes()).toContain('caomei-button--wrap')

        const shell = declarationsOf('.caomei-button--wrap:not(.caomei-button--icon-only)')
        expect(shell).toContain('height: auto;')
        expect(shell).toContain('min-height: var(--caomei-button-height);')
        expect(shell).toContain('padding-top: var(--caomei-button-wrap-padding-y')

        const content = declarationsOf('.caomei-button--wrap .caomei-button__content')
        expect(content).toContain('white-space: normal;')
        expect(content).toContain('overflow: visible;')
        expect(content).toContain('overflow-wrap: anywhere;')
    })

    it('wrap 与 iconOnly 组合时不渲染文本层，且换行档的纵向内边距排除图标形态', () => {
        const wrapper = mount(CaomeiButton, {
            props: { wrap: true, iconOnly: true, label: '设置' },
            slots: { icon: () => 'i', default: '不应出现的文本' },
        })
        const button = wrapper.get('button')

        expect(button.classes()).toContain('caomei-button--wrap')
        expect(button.classes()).toContain('caomei-button--icon-only')
        expect(button.find('.caomei-button__content').exists()).toBe(false)
    })
})

describe('CaomeiButton 内建提示', () => {
    beforeEach(() => {
        resetResizeObserverStub()
        vi.stubGlobal('ResizeObserver', ResizeObserverStub)
    })

    afterEach(() => {
        document.body.innerHTML = ''
        vi.unstubAllGlobals()
        vi.restoreAllMocks()
    })

    it('未设置 tooltip 时不接入提示，原生 title 照常透传', async () => {
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            attrs: { title: '原生提示' },
            slots: { default: '按钮' },
        })
        await nextTick()

        const button = wrapper.get('button')
        expect(button.attributes('title')).toBe('原生提示')
        expect(button.attributes('data-state')).toBeUndefined()
        expect(getPanel()).toBeNull()

        wrapper.unmount()
    })

    it('tooltip 传字符串时作为提示内容，且不再透传原生 title', async () => {
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { tooltip: '保存当前修改' },
            attrs: { title: '系统提示' },
            slots: { default: '保存' },
        })
        await nextTick()

        const button = wrapper.get('button')
        expect(button.attributes('title')).toBeUndefined()

        await openByFocus(button.element)
        expect(getDescriptionText()).toBe('保存当前修改')

        wrapper.unmount()
    })

    it('auto 模式仅在文本溢出时显示，内容取可见文本', async () => {
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { tooltip: true },
            slots: { default: '一段因为按钮限宽而被截断的长文案' },
        })
        await nextTick()

        const button = wrapper.get('button').element
        await openByFocus(button)
        expect(getPanel()).toBeNull()

        setElementMetrics(wrapper.get('.caomei-button__content').element, 360, 120)
        triggerMeasurement()
        await nextTick()

        await openByFocus(button)
        expect(getDescriptionText()).toBe('一段因为按钮限宽而被截断的长文案')

        wrapper.unmount()
    })

    it('iconOnly 默认始终显示，内容取可访问名', async () => {
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { iconOnly: true, label: '设置', tooltip: true },
            slots: { icon: '<svg data-test="icon" />' },
        })
        await nextTick()

        await openByFocus(wrapper.get('button').element)
        expect(getDescriptionText()).toBe('设置')

        wrapper.unmount()
    })

    it('对象形态可指定内容与触发模式', async () => {
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { tooltip: { content: '自定义说明', mode: 'always' } },
            slots: { default: '保存' },
        })
        await nextTick()

        await openByFocus(wrapper.get('button').element)
        expect(getDescriptionText()).toBe('自定义说明')

        wrapper.unmount()
    })

    it('tooltip 为 true 时用透传的原生 title 兜底内容', async () => {
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { iconOnly: true, label: '设置', tooltip: true },
            attrs: { title: '打开设置' },
            slots: { icon: '<svg data-test="icon" />' },
        })
        await nextTick()

        const button = wrapper.get('button')
        expect(button.attributes('title')).toBeUndefined()

        await openByFocus(button.element)
        expect(getDescriptionText()).toBe('打开设置')

        wrapper.unmount()
    })

    it('禁用态仍可触发提示', async () => {
        // 延迟归零：指针进入默认要等 Provider 的 700ms，靠真实计时等待会让用例在慢机上变脆
        const wrapper = mount(defineComponent({
            render: () => h(CaomeiTooltipProvider, { delayDuration: 0 }, {
                default: () => h(CaomeiButton, { disabled: true, tooltip: '提交前请先填写' }, { default: () => '提交' }),
            }),
        }), { attachTo: document.body })
        await nextTick()

        const button = wrapper.get('button')
        expect(button.attributes('disabled')).toBeDefined()

        await openByPointer(button.element)
        expect(getDescriptionText()).toBe('提交前请先填写')

        wrapper.unmount()
    })

    it('Provider 级 disabled 仍可停用内建提示', async () => {
        const wrapper = mount(defineComponent({
            render: () => h(CaomeiTooltipProvider, { disabled: true, delayDuration: 0 }, {
                default: () => h(CaomeiButton, { tooltip: '不应打开' }, { default: () => '提交' }),
            }),
        }), { attachTo: document.body })
        await nextTick()

        await openByFocus(wrapper.get('button').element)
        expect(getPanel()).toBeNull()

        wrapper.unmount()
    })

    it('无默认插槽时以可访问名作为提示内容并始终显示', async () => {
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { label: '保存', tooltip: true },
        })
        await nextTick()

        await openByFocus(wrapper.get('button').element)
        expect(getDescriptionText()).toBe('保存')

        wrapper.unmount()
    })

    it('iconOnly 缺 label 且启用提示时输出开发期告警', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { iconOnly: true, tooltip: true },
            slots: { icon: '<svg data-test="icon" />' },
        })
        await nextTick()

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('iconOnly'))

        wrapper.unmount()
    })

    it('iconOnly 与 auto 组合时输出开发期告警', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const wrapper = mount(CaomeiButton, {
            attachTo: document.body,
            props: { iconOnly: true, label: '设置', tooltip: { content: '设置', mode: 'auto' } },
            slots: { icon: '<svg data-test="icon" />' },
        })
        await nextTick()

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('auto'))

        wrapper.unmount()
    })

    it('服务端渲染不输出提示面板与描述关联', async () => {
        const html = await renderToString(createSSRApp({
            render: () => h(CaomeiButton, { tooltip: '服务端提示' }, { default: () => '保存' }),
        }))

        expect(html).toContain('保存')
        expect(html).not.toContain('caomei-tooltip__content')
        expect(html).not.toContain('aria-describedby')
    })
})
