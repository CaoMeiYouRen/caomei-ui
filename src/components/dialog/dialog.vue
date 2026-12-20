<script setup lang="ts">
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
    DialogTrigger,
} from 'reka-ui'
import { computed, ref, watch } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { useModalLayer } from '../../_shared/overlay-layer'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import {
    buildDialogBreakpointCss,
    createDialogBreakpointId,
    parseDialogBreakpoints,
} from './breakpoints'
import type { DialogProps } from './types'

defineOptions({ name: 'CaomeiDialog', inheritAttrs: false })

const icons = useInternalIcons()

const props = withDefaults(defineProps<DialogProps>(), {
    description: '',
    size: 'md',
    closable: true,
    maximizable: false,
    closeOnOverlay: true,
    closeOnEsc: true,
    modal: true,
    showHeader: true,
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
    hide: []
    maximize: [event: MouseEvent]
    unmaximize: [event: MouseEvent]
}>()

const maximized = ref(false)
const isMaximized = computed(() => props.maximizable && maximized.value)

// PrimeVue 的 `hide` 在面板开始收起时触发；本组件无出场动画，等价契约为「open 由真转假」
// （含遮罩 / Esc / 关闭按钮 / 外部受控置假）。`watch` 默认 `flush: 'pre'`：同一 tick 内先置真再置假
// 无中间渲染，不产生 `hide`；emit 不回写 `open`，外部受控置假不会回环。
watch(open, (value, previous) => {
    if (!value) {
        // 关闭后恢复默认尺寸，避免下次打开仍停留在全屏态
        maximized.value = false
    }
    if (previous && !value) {
        emit('hide')
    }
})

watch(() => props.maximizable, (enabled) => {
    if (!enabled) {
        maximized.value = false
    }
})

defineSlots<{
    trigger?: () => unknown
    default?: () => unknown
    footer?: () => unknown
}>()

const locale = useLocale()
const closeLabel = computed(() => props.closeLabel ?? locale.value.dialog.close)
const maximizeLabel = computed(() => props.maximizeLabel ?? locale.value.dialog.maximize)
const restoreLabel = computed(() => props.restoreLabel ?? locale.value.dialog.restore)
// 始终渲染 DialogTitle 以满足 Reka 的可访问名要求；title 缺省时回退内建文案并转为视觉隐藏
const accessibleTitle = computed(() => props.title || locale.value.dialog.label)

const contentClass = computed(() => [
    `caomei-dialog__content--${props.size}`,
    { 'caomei-dialog__content--maximized': isMaximized.value },
])

// 实例级层级：显式 `zIndex` 优先；未设置时自动申请模态层，并与嵌套模态形成父子层级
const { styles: zIndexStyles } = useModalLayer({
    open,
    zIndex: () => props.zIndex,
    contentHook: '--caomei-dialog-z-index',
    overlayHook: '--caomei-dialog-overlay-z-index',
})

// 断点以媒体查询承载（非 JS 视口分支）；实例选择器把规则限定在本对话框面板上。
// 该规则与 scoped 基线特异性同为 (0,2,0)，依赖「面板内样式晚于 head 内 scoped 样式」的源序取胜，
// 故不使用 `!important` 也仍能让使用方以更高特异性覆盖；改动 Portal 目标或样式位置时须复核。
const breakpointId = createDialogBreakpointId()
const breakpointEntries = computed(() => parseDialogBreakpoints(props.breakpoints))
const breakpointCss = computed(() => {
    // 最大化态铺满视口，不再应用断点宽度，避免内联媒体查询覆盖全屏尺寸
    if (!breakpointEntries.value.length || isMaximized.value) {
        return ''
    }
    return buildDialogBreakpointCss(
        `.caomei-dialog__content[data-caomei-dialog-breakpoint="${breakpointId}"]`,
        breakpointEntries.value,
    )
})

function toggleMaximize(event: MouseEvent): void {
    maximized.value = !maximized.value
    if (maximized.value) {
        emit('maximize', event)
    } else {
        emit('unmaximize', event)
    }
}

function onPointerDownOutside(event: Event): void {
    if (!props.closeOnOverlay) {
        event.preventDefault()
    }
}

function onEscapeKeyDown(event: KeyboardEvent): void {
    if (!props.closeOnEsc) {
        event.preventDefault()
    }
}
</script>

<template>
    <DialogRoot v-model:open="open" :modal="modal">
        <DialogTrigger v-if="$slots.trigger" as-child>
            <slot name="trigger" />
        </DialogTrigger>
        <DialogPortal>
            <DialogOverlay
                v-if="modal"
                class="caomei-dialog__overlay"
                :style="zIndexStyles.overlay"
            />
            <DialogContent
                v-bind="$attrs"
                class="caomei-dialog__content"
                :style="zIndexStyles.content"
                :class="contentClass"
                :data-caomei-dialog-breakpoint="breakpointEntries.length && !isMaximized ? breakpointId : undefined"
                :aria-modal="modal ? 'true' : undefined"
                @escape-key-down="onEscapeKeyDown"
                @pointer-down-outside="onPointerDownOutside"
            >
                <component
                    :is="'style'"
                    v-if="breakpointCss"
                >
                    {{ breakpointCss }}
                </component>
                <div v-if="showHeader" class="caomei-dialog__header">
                    <div class="caomei-dialog__heading">
                        <DialogTitle
                            class="caomei-dialog__title"
                            :class="{'caomei-dialog__title--hidden': !title}"
                        >
                            {{ accessibleTitle }}
                        </DialogTitle>
                        <DialogDescription class="caomei-dialog__description">
                            {{ description }}
                        </DialogDescription>
                    </div>
                    <div
                        v-if="maximizable || closable"
                        class="caomei-dialog__actions"
                    >
                        <CaomeiIconTooltip
                            v-if="maximizable"
                            :content="isMaximized ? restoreLabel : maximizeLabel"
                            ignore-non-keyboard-focus
                        >
                            <button
                                type="button"
                                class="caomei-dialog__maximize caomei-hit-target"
                                :aria-label="isMaximized ? restoreLabel : maximizeLabel"
                                :aria-pressed="isMaximized"
                                @click="toggleMaximize"
                            >
                                <CaomeiIcon :icon="isMaximized ? icons.restore : icons.maximize" />
                            </button>
                        </CaomeiIconTooltip>
                        <CaomeiIconTooltip
                            v-if="closable"
                            :content="closeLabel"
                            ignore-non-keyboard-focus
                        >
                            <DialogClose
                                class="caomei-dialog__close caomei-hit-target"
                                :aria-label="closeLabel"
                            >
                                <CaomeiIcon :icon="icons.dismiss" />
                            </DialogClose>
                        </CaomeiIconTooltip>
                    </div>
                </div>
                <DialogTitle
                    v-else
                    class="caomei-dialog__title caomei-dialog__title--hidden"
                >
                    {{ accessibleTitle }}
                </DialogTitle>
                <DialogDescription
                    v-if="!showHeader"
                    class="caomei-dialog__description caomei-dialog__description--hidden"
                >
                    {{ description }}
                </DialogDescription>
                <div class="caomei-dialog__body">
                    <slot />
                </div>
                <div v-if="$slots.footer" class="caomei-dialog__footer">
                    <slot name="footer" />
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>

<style scoped>
/*
  `--caomei-dialog-width` / `--caomei-dialog-z-index` / `--caomei-dialog-overlay-z-index`
  只作为覆盖钩子（消费处带默认回退值），基类不预声明默认值；
  档位选择器用 :where() 归零特异性，只声明 CSS 变量。
*/
.caomei-dialog__overlay {
    position: fixed;
    z-index: var(--caomei-dialog-overlay-z-index, var(--caomei-z-overlay));
    inset: 0;
    background: var(--caomei-color-mask);
}

.caomei-dialog__content {
    position: fixed;
    top: 50%;
    left: 50%;
    z-index: var(--caomei-dialog-z-index, var(--caomei-z-modal));
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
    width: min(90vw, var(--caomei-dialog-width, 480px));
    max-height: 85vh;
    overflow: hidden;
    padding: var(--caomei-space-4);
    border-radius: var(--caomei-dialog-radius, var(--caomei-radius-lg));
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    box-shadow: var(--caomei-dialog-shadow, var(--caomei-shadow-lg));
    transform: translate(-50%, -50%);
}

/* 支持动态视口单位时改用 `dvh` 跟随地址栏收起 / 展开；不支持的环境沿用上面的 `vh` 值 */
@supports (max-height: 85dvh) {
    .caomei-dialog__content {
        max-height: 85dvh;
    }
}

:where(.caomei-dialog__content--sm) {
    --caomei-dialog-width: 360px;
}

:where(.caomei-dialog__content--md) {
    --caomei-dialog-width: 480px;
}

:where(.caomei-dialog__content--lg) {
    --caomei-dialog-width: 640px;
}

.caomei-dialog__header {
    display: flex;
    flex-shrink: 0;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--caomei-space-2);
}

.caomei-dialog__heading {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-1);
    min-width: 0;
}

.caomei-dialog__title {
    margin: 0;
    font-size: var(--caomei-font-size-lg);
    font-weight: 600;
}

.caomei-dialog__description {
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-md);
}

/*
  `title` 缺省 / `showHeader="false"` 时标题（与描述）仍需留在 DOM 中供 Reka 关联
  `aria-labelledby` / `aria-describedby`，故转为视觉隐藏而非不渲染。
*/
.caomei-dialog__title--hidden,
.caomei-dialog__description--hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    padding: 0;
    border: 0;
    margin: -1px;
    clip-path: inset(50%);
    white-space: nowrap;
}

.caomei-dialog__body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    font-size: var(--caomei-font-size-md);
}

.caomei-dialog__footer {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--caomei-space-2);
}

.caomei-dialog__actions {
    display: flex;
    flex-shrink: 0;
    gap: var(--caomei-space-1);
}

.caomei-dialog__maximize,
.caomei-dialog__close {
    display: inline-flex;
    flex-shrink: 0;
    padding: var(--caomei-space-1);
    border: 0;
    border-radius: var(--caomei-radius-sm);
    background: transparent;
    color: var(--caomei-color-text-muted);
    cursor: pointer;
}

.caomei-dialog__maximize:hover,
.caomei-dialog__close:hover {
    color: var(--caomei-color-text);
}

.caomei-dialog__maximize:focus-visible,
.caomei-dialog__close:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

.caomei-dialog__content.caomei-dialog__content--maximized {
    top: 0;
    left: 0;
    width: 100%;
    max-width: none;
    height: 100vh;
    max-height: none;
    padding:
        calc(var(--caomei-space-4) + var(--caomei-safe-area-top, 0px))
        calc(var(--caomei-space-4) + var(--caomei-safe-area-right, 0px))
        calc(var(--caomei-space-4) + var(--caomei-safe-area-bottom, 0px))
        calc(var(--caomei-space-4) + var(--caomei-safe-area-left, 0px));
    border-radius: 0;
    transform: none;
}

@supports (height: 100dvh) {
    .caomei-dialog__content.caomei-dialog__content--maximized {
        height: 100dvh;
    }
}

/*
  动效优先模式下的进出场：缺省 `minimal` 保持既有的「无动画」行为；
  `data-motion="expressive"` 才挂载以下 keyframes（退场需 Presence 保留 DOM 至动画结束）。
*/
@keyframes caomei-dialog-overlay-in {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

@keyframes caomei-dialog-overlay-out {
    from {
        opacity: 1;
    }

    to {
        opacity: 0;
    }
}

@keyframes caomei-dialog-content-in {
    from {
        opacity: 0;
        transform: translate(-50%, calc(-50% + var(--caomei-motion-distance-md))) scale(var(--caomei-motion-scale-from));
    }

    to {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
    }
}

@keyframes caomei-dialog-content-out {
    from {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
    }

    to {
        opacity: 0;
        transform: translate(-50%, calc(-50% + var(--caomei-motion-distance-md))) scale(var(--caomei-motion-scale-from));
    }
}

:where([data-motion='expressive']) .caomei-dialog__overlay[data-state='open'] {
    animation: caomei-dialog-overlay-in var(--caomei-motion-duration-base) var(--caomei-motion-ease-out);
}

:where([data-motion='expressive']) .caomei-dialog__overlay[data-state='closed'] {
    animation: caomei-dialog-overlay-out var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out) forwards;
}

:where([data-motion='expressive']) .caomei-dialog__content[data-state='open'] {
    animation: caomei-dialog-content-in var(--caomei-motion-duration-base) var(--caomei-motion-ease-out);
}

:where([data-motion='expressive']) .caomei-dialog__content[data-state='closed'] {
    animation: caomei-dialog-content-out var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out) forwards;
}

@media (width <= 640px) {
    .caomei-dialog__content {
        width: calc(100vw - 2 * var(--caomei-space-4));
    }
}

@media (prefers-reduced-motion: reduce) {
    :where([data-motion='expressive']) .caomei-dialog__overlay[data-state],
    :where([data-motion='expressive']) .caomei-dialog__content[data-state] {
        animation: none;
    }
}
</style>
