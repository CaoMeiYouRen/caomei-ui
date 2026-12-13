<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'
import { computed, ref, useAttrs, useId } from 'vue'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { useLabelAttrs } from '../_shared/use-label-attrs'
import type { CollapsibleProps } from './types'

defineOptions({ name: 'CaomeiCollapsible', inheritAttrs: false })

const props = withDefaults(defineProps<CollapsibleProps>(), {
    // `open` 必须保持 undefined，布尔 prop 缺省会被 Vue 转成 false，导致误判为受控
    open: undefined as unknown as boolean,
    disabled: false,
    unmountOnHide: true,
})

/**
 * 受控 / 非受控开合：显式传入 `open` 即受控（只发 `update:open`，不自行改值），
 * 缺省由组件内部维护。不用 `defineModel` 的本地副本，避免上游 `useVModel` 在受控态下仍写回本地值。
 */
const emit = defineEmits<{
    'update:open': [value: boolean]
}>()

const icons = useInternalIcons()

const internalOpen = ref(false)
// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 布尔 prop 未传入时运行期为 undefined（withDefaults 显式置空）
const isControlled = computed(() => props.open !== undefined)
const open = computed<boolean>({
    get: () => (isControlled.value ? props.open : internalOpen.value),
    set: (value) => {
        if (!isControlled.value) {
            internalOpen.value = value
        }
        emit('update:open', value)
    },
})

const triggerId = useId()
const attrs = useAttrs()

/**
 * 根容器：显式 `label` 时授予 `role="group"` 并输出 `aria-label`；透传 `role` 优先。
 * ARIA 1.2 禁止在无角色的通用元素上命名，故两者皆空时不输出该属性。
 */
const rootAttrs = useLabelAttrs(
    () => props.label,
    computed(() => ({
        ...(props.label ? { role: 'group' } : {}),
        ...attrs,
    })),
)

/**
 * 折叠触发器**不输出** `aria-controls`：Reka 的 `Collapsible` 把内容 id 放在非响应式上下文字段、
 * 在内容挂载时才赋值，关闭态为空串、展开后收起会残留已卸载元素的旧 id。折叠模式中
 * `aria-controls` 为可选属性，触发器的 `aria-expanded` 与内容 `role="region"` 已完整表达关系，
 * 故统一省略（与 `CaomeiAccordionItem` 同口径）。
 */
const triggerAria = { 'aria-controls': null } as const
</script>

<template>
    <CollapsibleRoot
        v-bind="rootAttrs"
        v-model:open="open"
        :disabled="disabled"
        :unmount-on-hide="unmountOnHide"
        class="caomei-collapsible"
    >
        <CollapsibleTrigger
            :id="triggerId"
            v-bind="triggerAria"
            class="caomei-collapsible__trigger"
        >
            <span class="caomei-collapsible__title">
                <slot name="trigger" />
            </span>
            <CaomeiIcon
                :icon="icons.chevronDown"
                class="caomei-collapsible__chevron"
            />
        </CollapsibleTrigger>
        <CollapsibleContent
            class="caomei-collapsible__content"
            role="region"
            :aria-labelledby="triggerId"
        >
            <div class="caomei-collapsible__panel">
                <slot />
            </div>
        </CollapsibleContent>
    </CollapsibleRoot>
</template>

<style scoped>
.caomei-collapsible {
    box-sizing: border-box;
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-font-size-md);
}

.caomei-collapsible__trigger {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--caomei-collapsible-trigger-gap, var(--caomei-space-3));
    width: 100%;
    padding: var(--caomei-collapsible-trigger-padding-y, var(--caomei-space-3)) var(--caomei-collapsible-trigger-padding-x, var(--caomei-space-4));
    border: none;
    border-bottom: 1px solid var(--caomei-collapsible-border, var(--caomei-color-border));
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: 500;
    line-height: 1.4;
    text-align: start;
    cursor: pointer;
    transition: background-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-collapsible__title {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--caomei-collapsible-title-gap, var(--caomei-space-2));
    min-width: 0;
}

.caomei-collapsible__chevron {
    flex: none;
    color: var(--caomei-collapsible-chevron-color, var(--caomei-color-text-muted));
    transition: transform var(--caomei-motion-duration-slow) var(--caomei-motion-ease-standard);
}

.caomei-collapsible__trigger[data-state='open'] .caomei-collapsible__chevron {
    transform: rotate(180deg);
}

.caomei-collapsible__trigger:hover:not([data-disabled]) {
    background: var(--caomei-color-bg-elevated);
}

.caomei-collapsible__trigger:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, -2px);
}

.caomei-collapsible__trigger[data-disabled] {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-collapsible__content {
    overflow: hidden;
    line-height: 1.6;
}

.caomei-collapsible__panel {
    padding: var(--caomei-collapsible-panel-padding-y, var(--caomei-space-3)) var(--caomei-collapsible-panel-padding-x, var(--caomei-collapsible-trigger-padding-x, var(--caomei-space-4)));
}

.caomei-collapsible__content[data-state='open'] {
    animation: caomei-collapsible-slide-down var(--caomei-motion-duration-slow) var(--caomei-motion-ease-out), caomei-collapsible-fade-in var(--caomei-motion-duration-base) var(--caomei-motion-ease-out);
}

.caomei-collapsible__content[data-state='closed'] {
    /* 淡出时长不得短于高度动画：Reka 的 Presence 命中任意一条 animationend 即卸载内容，
       短时长会让高度动画被提前截断，面板越高跳变越大 */
    animation: caomei-collapsible-slide-up var(--caomei-motion-duration-slow) var(--caomei-motion-ease-out), caomei-collapsible-fade-out var(--caomei-motion-duration-slow) var(--caomei-motion-ease-standard);
}

@keyframes caomei-collapsible-slide-down {
    from {
        height: 0;
    }

    to {
        height: var(--reka-collapsible-content-height);
    }
}

@keyframes caomei-collapsible-slide-up {
    from {
        height: var(--reka-collapsible-content-height);
    }

    to {
        height: 0;
    }
}

@keyframes caomei-collapsible-fade-in {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

@keyframes caomei-collapsible-fade-out {
    from {
        opacity: 1;
    }

    to {
        opacity: 0;
    }
}

:where([data-motion='expressive']) .caomei-collapsible__content[data-state='open'] {
    animation: caomei-collapsible-slide-down var(--caomei-motion-duration-slower) var(--caomei-motion-ease-out), caomei-collapsible-fade-in var(--caomei-motion-duration-slow) var(--caomei-motion-ease-out);
}

:where([data-motion='expressive']) .caomei-collapsible__content[data-state='closed'] {
    animation: caomei-collapsible-slide-up var(--caomei-motion-duration-slower) var(--caomei-motion-ease-out), caomei-collapsible-fade-out var(--caomei-motion-duration-slower) var(--caomei-motion-ease-standard);
}

@media (prefers-reduced-motion: reduce) {
    .caomei-collapsible__trigger,
    .caomei-collapsible__chevron {
        transition: none;
    }

    .caomei-collapsible__content[data-state='open'],
    .caomei-collapsible__content[data-state='closed'] {
        animation: none;
    }
}
</style>
