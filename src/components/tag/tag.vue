<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { CaomeiTooltipText } from '../tooltip'
import type { TagProps } from './types'

defineOptions({ name: 'CaomeiTag' })

const icons = useInternalIcons()

const props = withDefaults(defineProps<TagProps>(), {
    tone: 'neutral',
    variant: 'soft',
    size: 'md',
    rounded: false,
    closable: false,
    disabled: false,
    selectable: false,
})

const selected = defineModel<boolean>('selected', { default: false })

const emit = defineEmits<{
    close: []
}>()

defineSlots<{
    default?: () => unknown
    icon?: () => unknown
}>()

const locale = useLocale()
const closeLabel = computed(() => props.closeLabel ?? locale.value.tag.close)

const rootClass = computed(() => [
    `caomei-tag--${props.tone}`,
    `caomei-tag--${props.variant}`,
    `caomei-tag--${props.size}`,
    {
        'caomei-tag--rounded': props.rounded,
        'caomei-tag--disabled': props.disabled,
        'caomei-tag--selectable': props.selectable,
        'caomei-tag--selected': props.selectable && selected.value,
    },
])

function onClose(): void {
    if (props.disabled) {
        return
    }
    emit('close')
}

function onToggle(): void {
    if (props.disabled || !props.selectable) {
        return
    }
    selected.value = !selected.value
}
</script>

<template>
    <span
        class="caomei-tag"
        :class="rootClass"
        :role="selectable ? 'button' : undefined"
        :tabindex="selectable && !disabled ? 0 : undefined"
        :aria-pressed="selectable ? selected : undefined"
        @click="onToggle"
        @keydown.enter="onToggle"
        @keydown.space.prevent="onToggle"
    >
        <span v-if="$slots.icon" class="caomei-tag__icon">
            <slot name="icon" />
        </span>
        <span class="caomei-tag__content">
            <CaomeiTooltipText
                class="caomei-tag__label"
                mode="auto"
            >
                <slot />
            </CaomeiTooltipText>
        </span>
        <button
            v-if="closable"
            type="button"
            class="caomei-hit-target caomei-tag__close"
            :disabled="disabled"
            :aria-label="closeLabel"
            @click.stop="onClose"
        >
            <CaomeiIcon :icon="icons.dismiss" />
        </button>
    </span>
</template>

<style scoped>
.caomei-tag {
    box-sizing: border-box;
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: var(--caomei-space-1);
    height: var(--caomei-tag-height, var(--caomei-control-height-md));
    padding: 0 var(--caomei-tag-padding-x, var(--caomei-space-3));
    border: 1px solid transparent;
    border-radius: var(--caomei-radius-sm);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-tag-font-size, var(--caomei-font-size-md));
    line-height: 1;
    white-space: nowrap;
    vertical-align: middle;
}

:where(.caomei-tag--primary) {
    --caomei-tag-tone: var(--caomei-color-primary);
    --caomei-tag-solid: var(--caomei-color-primary-solid);
    --caomei-tag-text: var(--caomei-color-primary-text);
}

:where(.caomei-tag--success) {
    --caomei-tag-tone: var(--caomei-color-success);
    --caomei-tag-solid: var(--caomei-color-success-solid);
    --caomei-tag-text: var(--caomei-color-success-text);
}

:where(.caomei-tag--warning) {
    --caomei-tag-tone: var(--caomei-color-warning);
    --caomei-tag-solid: var(--caomei-color-warning-solid);
    --caomei-tag-text: var(--caomei-color-warning-text);
}

:where(.caomei-tag--danger) {
    --caomei-tag-tone: var(--caomei-color-danger);
    --caomei-tag-solid: var(--caomei-color-danger-solid);
    --caomei-tag-text: var(--caomei-color-danger-text);
}

:where(.caomei-tag--neutral) {
    --caomei-tag-tone: var(--caomei-color-text-muted);
    --caomei-tag-solid: var(--caomei-color-neutral-solid);
    --caomei-tag-text: var(--caomei-color-neutral-text);
}

.caomei-tag--soft {
    /* soft 底取 8%：文本改用 `-text` 角色后，8% 底在 6 预设 × 明暗下均 ≥ 4.5:1（矩阵见 preset-contrast.e2e.ts） */
    background: color-mix(in srgb, var(--caomei-tag-tone) 8%, transparent);
    color: var(--caomei-tag-text);
}

.caomei-tag--solid {
    background: var(--caomei-tag-solid);
    color: var(--caomei-color-on-solid);
}

.caomei-tag--outline {
    border-color: var(--caomei-tag-text);
    color: var(--caomei-tag-text);
}

:where(.caomei-tag--sm) {
    --caomei-tag-height: var(--caomei-control-height-sm);
    --caomei-tag-padding-x: var(--caomei-space-2);
    --caomei-tag-font-size: var(--caomei-font-size-sm);
}

:where(.caomei-tag--md) {
    --caomei-tag-height: var(--caomei-control-height-md);
    --caomei-tag-padding-x: var(--caomei-space-3);
    --caomei-tag-font-size: var(--caomei-font-size-md);
}

:where(.caomei-tag--lg) {
    --caomei-tag-height: var(--caomei-control-height-lg);
    --caomei-tag-padding-x: var(--caomei-space-4);
    --caomei-tag-font-size: var(--caomei-font-size-lg);
}

.caomei-tag--disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-tag--rounded {
    border-radius: var(--caomei-radius-full);
}

.caomei-tag__icon,
.caomei-tag__content,
.caomei-tag__close {
    display: inline-flex;
    align-items: center;
}

/*
  截断前提：标签可被父容器压缩，内容超宽时单行省略。
  `overflow: hidden` 同时把内层的 `min-content` 归零——否则 `inline-flex` 的最小内容宽
  会等于整段文本，标签仍会按内容撑开、省略号永不出现（溢出检测亦无从成立）。
  宽度上限可经 `--caomei-tag-label-max-width` 收紧到固定值。
*/
.caomei-tag__content {
    min-width: 0;
}

/* 提示包装经多层组件渲染，父级 scope id 到不了内层 span，故用 `:deep()` 落到实际元素 */
.caomei-tag__content :deep(.caomei-tag__label) {
    max-width: var(--caomei-tag-label-max-width, 100%);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.caomei-tag__close {
    flex-shrink: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
}

.caomei-tag__close:disabled {
    cursor: not-allowed;
}

.caomei-tag__close:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
    border-radius: var(--caomei-radius-sm);
}

/* 可选中态 */
.caomei-tag--selectable {
    cursor: pointer;
    user-select: none;
}

.caomei-tag--selectable:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

/*
  动效优先模式：可选中标签在悬浮 / 选中切换时过渡底色、边框与文字色；
  悬浮只作用于未选中项，避免覆盖选中态的加深底色。`minimal` 无对应规则，`reduce` 在末尾压平。
*/
:where([data-motion='expressive']) .caomei-tag {
    transition:
        background-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

:where([data-motion='expressive']) .caomei-tag__close {
    transition: color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

@media (prefers-reduced-motion: no-preference) {
    :where([data-motion='expressive']) .caomei-tag--selectable:hover:not(.caomei-tag--disabled, .caomei-tag--selected) {
        background: color-mix(in srgb, var(--caomei-tag-tone) 12%, transparent);
    }
}

@media (prefers-reduced-motion: reduce) {
    :where([data-motion='expressive']) .caomei-tag,
    :where([data-motion='expressive']) .caomei-tag__close {
        transition: none;
    }
}

/* 选中态：边框 + 背景加深 */
.caomei-tag--selected {
    border-color: var(--caomei-tag-text);
    background: color-mix(in srgb, var(--caomei-tag-tone) 24%, transparent);
}
</style>
