<script setup lang="ts">
import { computed } from 'vue'
import CaomeiPickerColumn from './picker-column.vue'
import { useLabelAttrs } from '../_shared/use-label-attrs'
import type { PickerProps } from './types'

defineOptions({ name: 'CaomeiPicker', inheritAttrs: false })

const DEFAULT_MIN_VISIBLE_COUNT = 3
const DEFAULT_MAX_VISIBLE_COUNT = 7

const props = withDefaults(defineProps<PickerProps>(), {
    disabled: false,
    readonly: false,
    loop: false,
    itemHeight: 36,
    minVisibleCount: DEFAULT_MIN_VISIBLE_COUNT,
    maxVisibleCount: DEFAULT_MAX_VISIBLE_COUNT,
})

function positiveNumber(value: number | undefined, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

const resolvedMinVisibleCount = computed(() => positiveNumber(props.minVisibleCount, DEFAULT_MIN_VISIBLE_COUNT))
const resolvedMaxVisibleCount = computed(() => Math.max(
    resolvedMinVisibleCount.value,
    positiveNumber(props.maxVisibleCount, DEFAULT_MAX_VISIBLE_COUNT),
))

/**
 * 实际可见行数：
 * - 显式合法 `visibleCount` 优先并固定该值（忽略自动与上下限）；
 * - 否则按所有列最大选项数有界自动 clamp(maxOptions, minVisibleCount, maxVisibleCount)，
 *   多列共用同一行数以保证列高与选中行对齐。
 */
const resolvedVisibleCount = computed(() => {
    if (typeof props.visibleCount === 'number' && Number.isFinite(props.visibleCount) && props.visibleCount > 0) {
        return props.visibleCount
    }
    const maxOptions = props.columns.reduce((max, column) => Math.max(max, column.options.length), 0)
    return Math.min(Math.max(maxOptions, resolvedMinVisibleCount.value), resolvedMaxVisibleCount.value)
})

/**
 * 选中值：数组长度与 `columns` 对齐。
 *
 * 初始为空时各列回退到自己的首项（`valueFor`），因此「未选中」与「选中首项」在视觉上一致，
 * 但与 `TimePicker` 同口径：模型不写入隐式默认值，只有用户交互才回写。
 */
const model = defineModel<(string | number)[]>({ default: () => [] })

/** 当前值：`defineModel` 已保证非空数组（默认 `[]`），无需再兜底 */
const effective = computed(() => model.value)

/** 根属性：显式 `label` 优先于透传的 `aria-label`，缺省时保留透传值 */
const forwardedAttrs = useLabelAttrs(() => props.label)

function valueFor(index: number): string | number {
    const values = effective.value
    if (index < values.length) {
        return values[index]
    }
    // 未选择时回退到该列首项：仅用于展示与落点计算，不回写模型
    const options = props.columns[index].options
    return options.length ? options[0].value : ''
}

function onColumnUpdate(index: number, value: string | number): void {
    const next = [...props.columns.map((_, columnIndex) => valueFor(columnIndex))]
    next[index] = value
    model.value = next
}
</script>

<template>
    <div
        v-bind="forwardedAttrs"
        class="caomei-picker"
        :class="{'caomei-picker--disabled': disabled}"
        role="group"
        :aria-disabled="disabled || undefined"
    >
        <CaomeiPickerColumn
            v-for="(column, index) in columns"
            :key="index"
            :label="column.label"
            :options="column.options"
            :model-value="valueFor(index)"
            :disabled="disabled"
            :readonly="readonly"
            :loop="loop"
            :item-height="itemHeight"
            :visible-count="resolvedVisibleCount"
            @update:model-value="onColumnUpdate(index, $event)"
        />
    </div>
</template>

<style scoped>
.caomei-picker {
    box-sizing: border-box;
    display: inline-flex;
    gap: var(--caomei-space-2);
    align-items: stretch;
    padding: var(--caomei-space-1) var(--caomei-space-2);
    border: 1px solid var(--caomei-picker-border, var(--caomei-color-control-border));
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-picker-bg, var(--caomei-color-bg));
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-font-size-md);
}

.caomei-picker--disabled {
    opacity: var(--caomei-disabled-opacity);
}
</style>
