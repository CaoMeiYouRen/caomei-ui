<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { useAttrForwarding } from '../_shared/use-attr-forwarding'
import { useFocusControl } from '../_shared/use-focus-control'
import { labelAttrs } from '../_shared/use-label-attrs'
import type { InputProps } from './types'

defineOptions({ name: 'CaomeiInput', inheritAttrs: false })

const icons = useInternalIcons()

const props = withDefaults(defineProps<InputProps>(), {
    size: 'md',
    type: 'text',
    disabled: false,
    readonly: false,
    invalid: false,
    placeholder: '',
    clearable: false,
})

const emit = defineEmits<{
    focus: [event: FocusEvent]
    blur: [event: FocusEvent]
    change: [event: Event]
    clear: []
    enter: [event: KeyboardEvent]
}>()

defineSlots<{
    prefix?: () => unknown
    suffix?: () => unknown
}>()

const model = defineModel<string>({ default: '' })

const inputRef = ref<HTMLInputElement | null>(null)

const { rootAttrs, controlAttrs } = useAttrForwarding()

const locale = useLocale()
const clearLabel = computed(() => props.clearLabel ?? locale.value.input.clear)

const showClear = computed(
    () => props.clearable && Boolean(model.value) && !props.disabled && !props.readonly,
)

const rootClass = computed(() => [
    `caomei-field--${props.size}`,
    {
        'caomei-field--invalid': props.invalid,
        'caomei-field--disabled': props.disabled,
        'caomei-field--readonly': props.readonly,
    },
])

function onClear(): void {
    model.value = ''
    emit('clear')
    inputRef.value?.focus()
}

function onEnter(event: KeyboardEvent): void {
    emit('enter', event)
}

const { focus, blur } = useFocusControl(inputRef)

defineExpose({ focus, blur, inputRef })
</script>

<template>
    <div
        v-bind="rootAttrs"
        class="caomei-field caomei-input"
        :class="rootClass"
        :data-filled="model ? 'true' : undefined"
    >
        <span v-if="$slots.prefix" class="caomei-input__prefix">
            <slot name="prefix" />
        </span>
        <input
            :id="id"
            ref="inputRef"
            v-model="model"
            v-bind="{...controlAttrs, ...labelAttrs(label)}"
            class="caomei-field__control caomei-input__control"
            :type="type"
            :disabled="disabled"
            :readonly="readonly"
            :placeholder="placeholder"
            :name="name"
            :autocomplete="autocomplete"
            :aria-invalid="invalid || undefined"
            @focus="emit('focus', $event)"
            @blur="emit('blur', $event)"
            @change="emit('change', $event)"
            @keydown.enter="onEnter"
        >
        <button
            v-if="showClear"
            type="button"
            class="caomei-hit-target caomei-input__clear"
            :aria-label="clearLabel"
            @click="onClear"
        >
            <CaomeiIcon :icon="icons.dismiss" />
        </button>
        <span v-if="$slots.suffix" class="caomei-input__suffix">
            <slot name="suffix" />
        </span>
    </div>
</template>

<style scoped>
/*
  Input 组件特有样式：仅包含布局结构（inline-flex + gap）、前缀/后缀/清除按钮对齐、
  以及控件内部细节。外壳样式（边框/圆角/背景/色值/聚焦/非法/禁用/只读/尺寸档位）由
  共享层 `field-shell.css` 的 `.caomei-field` 基类提供。
*/
.caomei-input {
    /* 表面覆盖钩子：与 Button / Select 的 *-bg* / *-border* 同型；默认回退到字段外壳既有变量。 */
    --caomei-field-bg: var(--caomei-input-bg, var(--caomei-color-bg));
    --caomei-field-border-color: var(--caomei-input-border, var(--caomei-color-control-border));
    --caomei-field-border-radius: var(--caomei-input-radius, var(--caomei-radius-md));
    --caomei-field-disabled-bg: var(--caomei-input-disabled-bg, var(--caomei-color-bg-elevated));

    display: inline-flex;
    align-items: center;
    gap: var(--caomei-input-gap, var(--caomei-space-1));

    /* width: 100% 由 .caomei-field 基类提供 */
    padding-inline-end: var(--caomei-input-padding-end, var(--caomei-field-padding-inline));
}

/*
  字段表面反馈：默认在既有字段外壳之上叠加极轻的文本色混合；
  `:not(:focus-within)` 避免覆盖字段的聚焦描边，disabled / readonly 保持既有语义。
*/
.caomei-field.caomei-input:hover:not(:focus-within, .caomei-field--disabled, .caomei-field--readonly) {
    background: var(--caomei-input-bg-hover, color-mix(in srgb, var(--caomei-color-text) 4%, var(--caomei-input-bg, var(--caomei-color-bg))));
    border-color: var(--caomei-input-border-hover, color-mix(in srgb, var(--caomei-color-text) 16%, var(--caomei-input-border, var(--caomei-color-control-border))));
}

.caomei-field.caomei-input:active:not(:focus-within, .caomei-field--disabled, .caomei-field--readonly) {
    background: var(--caomei-input-bg-active, color-mix(in srgb, var(--caomei-color-text) 8%, var(--caomei-input-bg, var(--caomei-color-bg))));
    border-color: var(--caomei-input-border-active, color-mix(in srgb, var(--caomei-color-text) 24%, var(--caomei-input-border, var(--caomei-color-control-border))));
}

/*
  命中区：输入框自身即指针目标（根容器没有 click-to-focus），而 16px 的行盒低于 24px 下限。
  以 `align-self: stretch` 让控件盒填满外壳内容高（md 34px），文字仍垂直居中、视觉盒不变。
*/
.caomei-input__control {
    flex: 1;
    min-width: 0;
    align-self: stretch;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
}

.caomei-input__control:disabled {
    cursor: not-allowed;
}

.caomei-input__control::placeholder {
    color: var(--caomei-color-text-muted);
}

.caomei-input__prefix,
.caomei-input__suffix,
.caomei-input__clear {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--caomei-color-text-muted);
}

.caomei-input__clear {
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
}

.caomei-input__clear:hover {
    color: var(--caomei-color-text);
}
</style>
