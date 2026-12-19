<script setup lang="ts">
import { RatingItem, RatingItemIndicator, RatingRoot } from 'reka-ui'
import { computed, ref, useAttrs, watch } from 'vue'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { useLocale } from '../../composables/use-locale'
import { resolveLabelName, useLabelAttrs } from '../_shared/use-label-attrs'
import type { RatingProps } from './types'

defineOptions({ name: 'CaomeiRating', inheritAttrs: false })

const props = withDefaults(defineProps<RatingProps>(), {
    max: 5,
    step: 1,
    readonly: false,
    disabled: false,
    invalid: false,
    size: 'md',
    label: undefined,
    clearable: false,
})

const model = defineModel<number>({ default: 0 })

const icons = useInternalIcons()
const locale = useLocale()

/** 交互停用：`readonly` 与 `disabled` 都落到 primitive 的 `disabled`（不可聚焦、不可改值） */
const inactive = computed(() => props.disabled || props.readonly)

const items = computed(() => Array.from({ length: Math.max(1, Math.floor(props.max)) }, (_, index) => index + 1))

/** 分值网格：`0.5` 步进或整星 */
const grid = computed(() => (props.step === 0.5 ? 0.5 : 1))

/** 整星步进：每星一个目标，可安全扩展 24px 命中区；半星改为每星一个指针目标（指针 x 取半星） */
const isWholeStar = computed(() => grid.value === 1)

const rootClass = computed(() => [
    'caomei-rating',
    `caomei-rating--${props.size}`,
    {
        'caomei-rating--whole': isWholeStar.value,
        'caomei-rating--half': !isWholeStar.value,
        'caomei-rating--readonly': props.readonly,
        'caomei-rating--disabled': props.disabled,
    },
])

/** 指针悬停中的分值（用于预览）；离开评分区域即清空 */
const hovered = ref<number | null>(null)

/** 实际用于着色的分值：悬停预览优先，其次模型值，并按网格取整 */
const displayValue = computed(() => {
    const raw = hovered.value ?? model.value
    const value = Number.isFinite(raw) ? raw : 0
    const clamped = Math.min(Math.max(value, 0), items.value.length)
    return Math.round(clamped / grid.value) * grid.value
})

/**
 * 需要着色的 step 集合：每个星条只画「不超过当前分值的最右一格」。
 * 只画这一格是半星正确的前提——把 ≤ 当前分值的所有 step 都着色会叠成整星。
 */
const paintedSteps = computed(() => {
    const painted = new Set<string>()
    const value = displayValue.value
    for (const item of items.value) {
        const step = Math.min(value, item)
        if (step <= item - 1) {
            continue
        }
        painted.add(step.toFixed(2))
    }
    return painted
})

function isPainted(step: number): boolean {
    return paintedSteps.value.has(step.toFixed(2))
}

function hoverStep(step: number): void {
    if (inactive.value) {
        return
    }
    hovered.value = step
}

function resetHover(): void {
    hovered.value = null
}

/** 半星模式：由指针在单星内的水平位置决定左半 / 右半 */
function pointerValue(item: number, event: MouseEvent): number | null {
    const target = event.currentTarget
    if (!(target instanceof HTMLElement)) {
        return null
    }
    const rect = target.getBoundingClientRect()
    if (rect.width <= 0) {
        return null
    }
    const ratio = (event.clientX - rect.left) / rect.width
    return item - 1 + (ratio < 0.5 ? 0.5 : 1)
}

/**
 * 半星模式的指针点击：每星只有一个 24px 指针目标，按指针 x 取 0.5 / 1。
 * 键盘触发的 click（detail === 0）交还 primitive 的 step 级 radio 处理，保留读屏 / 方向键语义。
 */
function onItemClick(item: number, event: MouseEvent): void {
    if (isWholeStar.value || inactive.value || event.detail === 0) {
        return
    }
    const value = pointerValue(item, event)
    if (value === null) {
        return
    }
    event.preventDefault()
    event.stopPropagation()
    model.value = value
    hovered.value = null
}

function onItemMove(item: number, event: MouseEvent): void {
    if (isWholeStar.value || inactive.value) {
        return
    }
    const value = pointerValue(item, event)
    if (value !== null) {
        hovered.value = value
    }
}

// 运行期切到只读 / 禁用时清掉残留的悬停预览
watch(inactive, (value) => {
    if (value) {
        resetHover()
    }
})

const attrs = useAttrs()

/** 评分区域的可访问名：显式 `label` > 透传 `aria-label` > 按只读 / 可交互取语言兜底文案 */
const accessibleName = computed(() => resolveLabelName(
    props.label,
    attrs['aria-label'],
    props.readonly ? locale.value.rating.readonlyLabel : locale.value.rating.label,
))

/** 根即可访问控件：透传 attrs，并让显式可访问名优先于透传的 `aria-label` */
const rootAttrs = useLabelAttrs(accessibleName)

/** 每个 step 的可访问名按语言模板插值，避免硬编码文案 */
function stepLabel(step: number): string {
    return locale.value.rating.valueLabel.replaceAll('{value}', String(step))
}
</script>

<template>
    <RatingRoot
        :id="id"
        v-model="model"
        :length="items.length"
        :step="grid"
        :disabled="inactive"
        :clearable="clearable"
        :hoverable="!inactive"
        :name="name"
        v-bind="rootAttrs"
        :aria-invalid="invalid || undefined"
        :aria-readonly="readonly ? 'true' : undefined"
        :class="rootClass"
        @mouseleave="resetHover"
    >
        <RatingItem
            v-for="item in items"
            :key="item"
            :item="item"
            class="caomei-rating__item"
            :class="{'caomei-hit-target': !isWholeStar}"
            @click.capture="onItemClick(item, $event)"
            @mousemove="onItemMove(item, $event)"
        >
            <template #default="{steps}">
                <!-- 空星底：始终可见，不参与交互与可访问树 -->
                <span class="caomei-rating__backdrop" aria-hidden="true">
                    <CaomeiIcon :icon="icons.star" />
                </span>
                <!--
                  每个 step 一个可交互指示器：宽度 / 透明度 / 层级由 primitive 的 CSS 变量给出，
                  `overflow: hidden` 让填充星按宽度裁切（半星即 50% 宽的那层）；只有最右一格着色。
                -->
                <RatingItemIndicator
                    v-for="value in steps"
                    :key="value"
                    :step="value"
                    class="caomei-rating__step"
                    :class="{'caomei-hit-target': isWholeStar}"
                    :data-painted="isPainted(value) ? '' : undefined"
                    :aria-label="stepLabel(value)"
                    @mouseenter="hoverStep(value)"
                >
                    <CaomeiIcon :icon="icons.star" />
                </RatingItemIndicator>
            </template>
        </RatingItem>
    </RatingRoot>
</template>

<style>
/*
  非 scoped：`RatingItem` / `RatingItemIndicator` 的根元素由 Reka 的多层 primitive 渲染，
  scoped 属性不会落到这些节点上（实测 button 无 `data-v-*`），改用命名空间选择器。
*/
.caomei-rating {
    display: inline-flex;
    gap: var(--caomei-rating-gap, var(--caomei-space-1));
    vertical-align: middle;
}

/*
 * 整星与半星都按命中区反推默认间距：图标 + 间距留 1px 余量补足 24px 中心距，且不低于既有 space-1；
 * 半星每星一个 24px 指针目标（指针 x 取半星），因此与整星共用同一间距公式。
 */
.caomei-rating {
    gap: var(--caomei-rating-gap, max(var(--caomei-space-1), calc(var(--caomei-hit-target-min, 24px) - var(--caomei-rating-icon-size) + 1px)));
}

/* 尺寸档位的默认值：基类与三档都用 `:where()` 归零特异性，使用方可直接覆盖 */
:where(.caomei-rating) {
    --caomei-rating-icon-size: var(--caomei-font-size-lg);
}

:where(.caomei-rating--sm) {
    --caomei-rating-icon-size: var(--caomei-font-size-md);
}

:where(.caomei-rating--md) {
    --caomei-rating-icon-size: var(--caomei-font-size-lg);
}

:where(.caomei-rating--lg) {
    --caomei-rating-icon-size: calc(var(--caomei-font-size-lg) * 1.5);
}

.caomei-rating__item {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    width: var(--caomei-rating-icon-size);
    height: var(--caomei-rating-icon-size);
}

.caomei-rating__backdrop {
    display: inline-flex;
    color: var(--caomei-rating-empty-color, var(--caomei-color-control-border));
}

.caomei-rating__backdrop svg,
.caomei-rating__step svg {
    width: var(--caomei-rating-icon-size);
    height: var(--caomei-rating-icon-size);
}

.caomei-rating__step {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    display: inline-flex;
    width: var(--reka-rating-item-step-width, 100%);
    overflow: hidden;
    opacity: var(--reka-rating-item-step-opacity, 1);
    z-index: var(--reka-rating-item-step-z-index, 1);
    border: 0;
    padding: 0;
    background: transparent;

    /* 未着色：透明，露出底层的空星 */
    color: transparent;
    cursor: pointer;
    outline: none;
}

/*
 * 整星步进的命中区扩展：视觉盒保持图标尺寸，::after 扩到 24px（WCAG 2.5.8）。
 * - `.caomei-hit-target` 的 relative 不能覆盖步进的绝对定位；
 * - 整星不需要半星的 `overflow: hidden` 裁切，放开后 ::after 才不会被裁掉。
 */
.caomei-rating__step.caomei-hit-target {
    position: absolute;
    overflow: visible;
}

/* 只有「不超过当前分值的最右一格」着色，半星即该格被裁到 50% 宽；悬停预览时也强制可见 */
.caomei-rating__step[data-painted] {
    opacity: 1;
    color: var(--caomei-rating-fill-color, var(--caomei-color-primary-text));
}

.caomei-rating__step svg {
    flex-shrink: 0;
}

.caomei-rating__step:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
    border-radius: var(--caomei-radius-sm);
}

.caomei-rating--readonly .caomei-rating__step,
.caomei-rating--disabled .caomei-rating__step {
    cursor: default;
}

.caomei-rating--disabled {
    opacity: var(--caomei-disabled-opacity);
}

/* 动效优先模式：填充颜色过渡（reduce 归零） */
:where([data-motion='expressive']) .caomei-rating__step {
    transition: color var(--caomei-motion-duration-fast) var(--caomei-motion-ease-standard);
}

@media (prefers-reduced-motion: reduce) {
    :where([data-motion='expressive']) .caomei-rating__step {
        transition: none;
    }
}
</style>
