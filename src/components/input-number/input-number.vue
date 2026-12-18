<script setup lang="ts">
import {
    NumberFieldDecrement,
    NumberFieldIncrement,
    NumberFieldInput,
    NumberFieldRoot,
} from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useLocale, useLocaleCode } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import { useAttrForwarding } from '../_shared/use-attr-forwarding'
import { useFocusControl } from '../_shared/use-focus-control'
import { labelAttrs } from '../_shared/use-label-attrs'
import type { InputNumberProps } from './types'

defineOptions({ name: 'CaomeiInputNumber', inheritAttrs: false })

const icons = useInternalIcons()

const props = withDefaults(defineProps<InputNumberProps>(), {
    size: 'md',
    step: 1,
    disabled: false,
    readonly: false,
    invalid: false,
    placeholder: '',
    controls: true,
    useGrouping: true,
})

const emit = defineEmits<{
    focus: [event: FocusEvent]
    blur: [event: FocusEvent]
    change: [value: number | null]
}>()

const model = defineModel<number | null>({ default: null })

/**
 * 传给 Reka 的模型值：先归一化 `-0` 为 `0`。
 * Vue 的属性 diff 用 `!==` 判等，`-0 !== 0` 为假，故仅在 emit 侧归一化不会触发重新渲染，
 * 展示会停留在 Intl 渲染出的 `"-0"`。
 */
const displayModel = computed(() => (Object.is(model.value, -0) ? 0 : model.value))

const { rootAttrs, controlAttrs } = useAttrForwarding()

const inputRef = ref<HTMLInputElement | null>(null)

const messages = useLocale()
const localeCode = useLocaleCode()
/** 数字分组 / 小数点的缺省语言；显式 `locale` 仍优先 */
const resolvedLocale = computed(() => props.locale ?? localeCode.value)
const increaseLabel = computed(() => props.increaseLabel ?? messages.value.inputNumber.increase)
const decreaseLabel = computed(() => props.decreaseLabel ?? messages.value.inputNumber.decrease)

/**
 * 步进按钮的提示停用条件：组件停用 / 只读、或当前值已到边界。
 *
 * 与 Reka 的停用判定同源（`disabled || readonly || 边界`）；边界按 `value <= min` / `value >= max`
 * 近似——`step` 吸附导致「下一步无位移」的取值（如 `min=0.5, value=1, step=2, precision=0`）
 * Reka 也会停用按钮，但本判定不会命中，此时提示挂在不可用按钮上（主流浏览器不派发指针事件，不可见）。
 * 仅用于提示——按钮自身的 `disabled` 仍由 primitive 承担，避免两套语义分叉。
 */
const decreaseBlocked = computed(() => props.disabled
    || props.readonly
    || (props.min !== undefined && model.value !== null && model.value <= props.min))
const increaseBlocked = computed(() => props.disabled
    || props.readonly
    || (props.max !== undefined && model.value !== null && model.value >= props.max))

/** 小数位参数上限：`precision` / `minFractionDigits` / `maxFractionDigits` 共用同一取值域 */
const DECIMAL_DIGITS_BOUND = 20

/**
 * 归一化小数位参数：仅接受 0–20 的整数，非法值按未提供处理。
 *
 * 上限取 20 的原因：该值会进入 `Intl.NumberFormat` 的小数位选项，>20 依赖 ES2023 Intl v3
 * （旧运行时抛 `RangeError`）；三者统一取值域后展示上限恒定 ≤ 20，可整类消除该运行时相关崩溃。
 */
function resolveDecimalDigits(value: number | undefined): number | undefined {
    if (
        typeof value !== 'number'
        || !Number.isInteger(value)
        || value < 0
        || value > DECIMAL_DIGITS_BOUND
    ) {
        return undefined
    }
    return value
}

/**
 * 展示格式：未显式设置 `maxFractionDigits` 时上限放宽到 20（避免 Reka 按更小上限格式化、
 * 失焦回读时把模型截断），分组默认开启。
 *
 * 展示上限取 `max(maxFractionDigits ?? 20, precision ?? 0)`：公开契约声明 `precision` 优先，
 * 若展示上限低于 `precision`，Reka 会先按上限格式化再由失焦回读覆盖模型，使 `precision` 失效。
 *
 * `minimumFractionDigits` 大于 `maximumFractionDigits` 会让 Intl 抛 RangeError，故冲突时丢弃最小值。
 */
const formatOptions = computed<Intl.NumberFormatOptions>(() => {
    const minimum = resolveDecimalDigits(props.minFractionDigits)
    const maximum = resolveDecimalDigits(props.maxFractionDigits)
    const precision = resolveDecimalDigits(props.precision)
    const conflict = minimum !== undefined && maximum !== undefined && minimum > maximum

    return {
        minimumFractionDigits: conflict ? undefined : minimum,
        maximumFractionDigits: Math.max(maximum ?? 20, precision ?? 0),
        useGrouping: props.useGrouping,
    }
})

const inputAttrs = computed<Record<string, unknown>>(() => {
    const merged = { ...controlAttrs.value }
    if (props.autocomplete) {
        merged.autocomplete = props.autocomplete
    }
    return merged
})

const rootClass = computed(() => [
    `caomei-field--${props.size}`,
    {
        'caomei-field--invalid': props.invalid,
        'caomei-field--disabled': props.disabled,
        'caomei-field--readonly': props.readonly,
        'caomei-input-number--controls': props.controls,
    },
])

const resolvedStep = computed(() =>
    typeof props.step === 'number' && props.step > 0 ? props.step : 1,
)

/** 先按精度取整（`precision` 优先于 `maxFractionDigits`），再钳制到 min/max */
function normalize(value: number): number {
    let next = value
    const roundingDigits = resolveDecimalDigits(props.precision) ?? resolveDecimalDigits(props.maxFractionDigits)

    if (roundingDigits !== undefined) {
        const factor = 10 ** roundingDigits
        const scaled = next * factor
        // 极大值乘以 factor 会溢出为 Infinity；此时保留原值，避免把模型污染成非有限数
        if (Number.isFinite(next) && Number.isFinite(scaled)) {
            next = Math.round(scaled) / factor
        }
    }
    if (props.min !== undefined) {
        next = Math.max(props.min, next)
    }
    if (props.max !== undefined) {
        next = Math.min(props.max, next)
    }
    // 归一化 -0（Intl 会把 -0 展示为 "-0"）
    return Object.is(next, -0) ? 0 : next
}

function onModelUpdate(value: number | null | undefined): void {
    if (value === undefined || value === null || Number.isNaN(value)) {
        model.value = null
        return
    }
    model.value = normalize(value)
}

let stepActive = false

function markStepStart(): void {
    if (props.disabled || props.readonly) {
        return
    }
    stepActive = true
}

function flushStepChange(): void {
    if (!stepActive) {
        return
    }
    stepActive = false
    // Reka 2.11 起触摸步进延后到上游 window 的 pointerup 监听里，本组件的 pointerup 先触发会读到旧模型
    void nextTick(() => {
        emit('change', model.value)
    })
}

function onWindowPointerEnd(): void {
    flushStepChange()
}

onMounted(() => {
    window.addEventListener('pointerup', onWindowPointerEnd)
    window.addEventListener('pointercancel', onWindowPointerEnd)
})

onBeforeUnmount(() => {
    window.removeEventListener('pointerup', onWindowPointerEnd)
    window.removeEventListener('pointercancel', onWindowPointerEnd)
})

function onFocus(event: FocusEvent): void {
    emit('focus', event)
}

function onBlur(event: FocusEvent): void {
    emit('blur', event)
    emit('change', model.value)
}

function onEnter(): void {
    emit('change', model.value)
}

function setInputRef(el: unknown): void {
    const element = (el as { $el?: unknown } | null)?.$el ?? el
    inputRef.value = (element as HTMLInputElement | null) ?? null
}

const { focus, blur } = useFocusControl(inputRef)

defineExpose({ focus, blur, inputRef })
</script>

<template>
    <NumberFieldRoot
        v-bind="rootAttrs"
        :id="id"
        :model-value="displayModel"
        :min="min"
        :max="max"
        :step="resolvedStep"
        :step-snapping="false"
        :format-options="formatOptions"
        :locale="resolvedLocale"
        :disabled="disabled"
        :readonly="readonly"
        :name="name"
        class="caomei-field caomei-input-number"
        :class="rootClass"
        :data-filled="model !== null && model !== undefined ? 'true' : undefined"
        @update:model-value="onModelUpdate"
    >
        <CaomeiIconTooltip
            v-if="controls"
            :content="decreaseLabel"
            :disabled="decreaseBlocked"
        >
            <NumberFieldDecrement
                class="caomei-input-number__button"
                :aria-label="decreaseLabel"
                @pointerdown="markStepStart"
                @pointerup="flushStepChange"
                @pointercancel="flushStepChange"
            >
                <CaomeiIcon :icon="icons.minus" />
            </NumberFieldDecrement>
        </CaomeiIconTooltip>
        <NumberFieldInput
            :ref="setInputRef"
            v-bind="{...inputAttrs, ...labelAttrs(label)}"
            class="caomei-field__control caomei-input-number__control"
            :placeholder="placeholder"
            :aria-invalid="invalid || undefined"
            @focus="onFocus"
            @blur="onBlur"
            @keydown.enter="onEnter"
        />
        <CaomeiIconTooltip
            v-if="controls"
            :content="increaseLabel"
            :disabled="increaseBlocked"
        >
            <NumberFieldIncrement
                class="caomei-input-number__button"
                :aria-label="increaseLabel"
                @pointerdown="markStepStart"
                @pointerup="flushStepChange"
                @pointercancel="flushStepChange"
            >
                <CaomeiIcon :icon="icons.plus" />
            </NumberFieldIncrement>
        </CaomeiIconTooltip>
    </NumberFieldRoot>
</template>

<style scoped>
/*
  InputNumber 组件特有样式：内联 flex 布局、左右步进按钮、居中文本输入。
  外壳样式（边框/圆角/背景/色值/聚焦/非法/禁用/只读/尺寸档位）由共享层 `field-shell.css`
  的 `.caomei-field` 基类提供。
*/
.caomei-input-number {
    display: inline-flex;
    align-items: center;

    /* width: 100% 由 .caomei-field 基类提供 */
    max-width: var(--caomei-input-number-max-width);
}

/*
  有步进按钮时取消外壳的左右内边距：按钮自身即为贴边目标，省下的宽度全部让给数值区
  （默认 12rem 宽下，数值区由 86px 增至 128px）。`controls="false"` 时保留原内边距。
*/
.caomei-input-number--controls {
    --caomei-field-padding-inline: 0;
}

.caomei-input-number__control {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0 var(--caomei-space-1);
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: center;
}

.caomei-input-number__control:disabled {
    cursor: not-allowed;
}

.caomei-input-number__control::placeholder {
    color: var(--caomei-color-text-muted);
}

.caomei-input-number__button {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: var(--caomei-input-number-button-width, var(--caomei-control-height-md));
    height: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--caomei-color-text-muted);
    cursor: pointer;
}

.caomei-input-number__button:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-input-number__button:hover:not(:disabled) {
    color: var(--caomei-color-text);
}

/*
  动效优先模式：步进按钮按下时轻微缩放、颜色过渡保留；缩放只作用于 transform，不触发布局。
  `minimal` 无对应规则，`reduce` 在末尾显式归零。
*/
:where([data-motion='expressive']) .caomei-input-number__button {
    transition:
        color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        transform var(--caomei-motion-duration-fast) var(--caomei-motion-ease-standard);
}

:where([data-motion='expressive']) .caomei-input-number__button:active:not(:disabled) {
    transform: scale(var(--caomei-motion-scale-from));
}

@media (prefers-reduced-motion: reduce) {
    :where([data-motion='expressive']) .caomei-input-number__button {
        transition: none;
        transform: none;
    }

    :where([data-motion='expressive']) .caomei-input-number__button:active:not(:disabled) {
        transform: none;
    }
}

/*
  尺寸档位仅声明按钮宽度变量（高度/字号由 .caomei-field 基类的变量控制）。
  宽度随组件可用宽度动态取值（14%）：窄容器时让位数值区，宽容器时放大点击目标。
  - 下限 24px（WCAG 2.5.8 目标尺寸；默认 12rem 上限下约 26.6px，仍以数值区优先）；
  - 上限 = min(控件高度, 44px)（桌面最高与控件等高，触摸密度放大高度时到 44px 封顶）。
*/
:where(.caomei-field--sm) {
    --caomei-input-number-button-width: clamp(24px, 14%, min(var(--caomei-control-height-sm), 44px));
}

:where(.caomei-field--md) {
    --caomei-input-number-button-width: clamp(24px, 14%, min(var(--caomei-control-height-md), 44px));
}

:where(.caomei-field--lg) {
    --caomei-input-number-button-width: clamp(24px, 14%, min(var(--caomei-control-height-lg), 44px));
}
</style>
