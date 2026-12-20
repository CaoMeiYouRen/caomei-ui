<script setup lang="ts">
import {
    ComboboxAnchor,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxPortal,
    ComboboxRoot,
    ComboboxTrigger,
    ComboboxViewport,
    type AcceptableValue,
} from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import { ComboboxPanelIdrefBridge, panelControlsAttr, panelControlsBinds, usePanelIdrefState } from '../_shared/panel-idref'
import {
    EMPTY_OPTION_TOKEN,
    fromPanelValue,
    isEmptyOptionValue,
    isReservedEmptyToken,
    warnEmptyOptionValue,
} from '../_shared/option'
import { warnDev } from '../../_shared/dev-warn'
import { useAttrForwarding } from '../_shared/use-attr-forwarding'
import { labelAttrs } from '../_shared/use-label-attrs'
import { useOpenStateIsolation } from '../_shared/use-open-state-isolation'
import type {
    AutoCompleteEmits,
    AutoCompleteOption,
    AutoCompleteProps,
} from './types'
import { useOverlayStyle } from '../../_shared/overlay-layer'

defineOptions({ name: 'CaomeiAutoComplete', inheritAttrs: false })

const overlayStyle = useOverlayStyle('dropdown')

const icons = useInternalIcons()

const props = withDefaults(defineProps<AutoCompleteProps>(), {
    options: () => [],
    multiple: false,
    dropdown: false,
    placeholder: '',
    size: 'md',
    disabled: false,
    invalid: false,
    required: false,
    bodyLock: false,
    loading: false,
    debounce: 300,
    clearable: true,
    ignoreFilter: false,
    strict: false,
    allowEmptyValue: false,
})

/** 开启空值选项后表单值由隐藏输入承载，原生 `required` 校验不再生效，开发期提示改用提交前校验 */
function warnRequiredWithHiddenInputs(): void {
    if (props.allowEmptyValue && props.required && props.name) {
        warnDev(
            '[CaomeiAutoComplete] 开启 allowEmptyValue 后表单值由隐藏输入提交，原生 required 校验不生效；请在提交前自行校验。',
        )
    }
}

warnRequiredWithHiddenInputs()

const emit = defineEmits<AutoCompleteEmits>()

const model = defineModel<string | string[] | undefined>()

/** 面板 idref：关闭态省略 `aria-controls`、开启态指向面板 id（契约与理由见 `_shared/panel-idref`） */
const panelIdref = usePanelIdrefState(`caomei-auto-complete-panel-${useId()}`)

const { rootAttrs, controlAttrs } = useAttrForwarding()

const open = ref(false)
const inputValue = ref('')
const highlightedValue = ref<string | undefined>()

/** 用户按下建议项时置位；用于避免 blur 把输入文本误当作自由输入提交 */
let selectingFromList = false
let debounceTimer: ReturnType<typeof setTimeout> | undefined

/** 归一化建议项：`panelValue` 为送往 Reka 的面板值，空串项用内部 token 承载 */
interface NormalizedAutoCompleteOption extends AutoCompleteOption {
    panelValue: string
}

const normalizedOptions = computed<NormalizedAutoCompleteOption[]>(() => {
    const result: NormalizedAutoCompleteOption[] = []
    for (const [index, option] of props.options.entries()) {
        const normalized = typeof option === 'string' ? { label: option, value: option } : option
        if (isEmptyOptionValue(normalized.value)) {
            if (!props.allowEmptyValue) {
                warnEmptyOptionValue('CaomeiAutoComplete', index)
                continue
            }
        } else if (props.allowEmptyValue && isReservedEmptyToken(normalized.value)) {
            warnDev(
                `[CaomeiAutoComplete] 第 ${index + 1} 个建议项的 value 使用了保留字符串，该建议项不会渲染（allowEmptyValue 开启时该值由空值项占用）。`,
            )
            continue
        }
        result.push({
            ...normalized,
            panelValue: props.allowEmptyValue && normalized.value === '' ? EMPTY_OPTION_TOKEN : normalized.value,
        })
    }
    return result
})

/** 选项集中是否存在空值项（开启 allowEmptyValue 时 `''` 才是有值） */
const emptyOptionExists = computed(() => normalizedOptions.value.some((option) => option.value === ''))

/** 对外值 → 面板值：开启 allowEmptyValue 时空串换成内部 token */
function toPanelValue(value: string): string {
    return props.allowEmptyValue && value === '' ? EMPTY_OPTION_TOKEN : value
}

const optionMap = computed(() => new Map(normalizedOptions.value.map((option) => [option.panelValue, option])))

/**
 * 多选模式下规范化后的已选值数组。用类型判断而非真值判断：开启 allowEmptyValue 时
 * `''` 是真实选中值，真值判断会把它与 `undefined` 一起折叠成空数组。
 */
const selectedValues = computed<string[]>(() => {
    const value = model.value
    if (Array.isArray(value)) {
        return value
    }
    if (typeof value === 'string') {
        return value === '' && !props.allowEmptyValue ? [] : [value]
    }
    return []
})

/**
 * 单选模式下的当前值：`undefined` 表示未选择，`''` 表示选中空值项（仅 opt-in 下会同时出现）。
 * 多选时取首个值仅用于兼容 Reka 的单值形状。
 */
const singleValue = computed<string | undefined>(() => {
    const value = model.value
    if (Array.isArray(value)) {
        return value[0]
    }
    if (value === undefined) {
        return props.allowEmptyValue ? undefined : ''
    }
    return value
})

const hasValue = computed(() => {
    if (props.multiple) {
        const values = Array.isArray(model.value) ? model.value : []
        if (values.length === 0) {
            return false
        }
        if (!props.allowEmptyValue || emptyOptionExists.value) {
            return true
        }
        return values.some((value) => value !== '')
    }
    if (!props.allowEmptyValue) {
        return singleValue.value !== ''
    }
    const value = singleValue.value
    if (value === undefined) {
        return false
    }
    return value === '' ? emptyOptionExists.value : true
})

/** 仅多选模式渲染已选标签 */
const tagValues = computed<string[]>(() => (props.multiple ? selectedValues.value : []))

/**
 * 送往 Reka 的模型：直接从 `model` 派生，`undefined` 保持 `undefined`（未选择），
 * 空串经 `toPanelValue` 变 token；不经 `selectedValues` / `singleValue` 中转。
 */
const comboboxValue = computed<string | string[] | undefined>(() => {
    const value = model.value
    if (props.multiple) {
        const values = Array.isArray(value) ? value : []
        return values.map((item) => toPanelValue(item))
    }
    if (value === undefined) {
        return props.allowEmptyValue ? undefined : ''
    }
    if (Array.isArray(value)) {
        return value.length > 0 ? toPanelValue(value[0]) : undefined
    }
    return toPanelValue(value)
})

const rootClass = computed(() => [
    `caomei-auto-complete--${props.size}`,
    {
        'caomei-auto-complete--invalid': props.invalid,
        'caomei-auto-complete--disabled': props.disabled,
        'caomei-auto-complete--strict': props.strict,
    },
])

const inputPlaceholder = computed(() => {
    if (props.multiple && selectedValues.value.length > 0) {
        return undefined
    }
    return props.placeholder || undefined
})

const showClear = computed(
    () => props.clearable && !props.multiple && hasValue.value && !props.disabled,
)

/** 开启 allowEmptyValue 时由本组件渲染隐藏输入，避免内部 token 进入表单提交值 */
const panelName = computed<string | undefined>(() => (props.allowEmptyValue ? undefined : props.name))

const locale = useLocale()
const emptyLabel = computed(() => props.emptyLabel ?? locale.value.autoComplete.empty)
const clearLabel = computed(() => props.clearLabel ?? locale.value.input.clear)
const openLabel = computed(() => props.openLabel ?? locale.value.autoComplete.open)
const loadingLabel = computed(() => locale.value.progress.loading)

/** 高亮建议项是否与当前输入匹配；不匹配时回车应提交自由文本 */
const highlightedMatchesQuery = computed(() => {
    if (highlightedValue.value === undefined) {
        return false
    }
    const option = optionMap.value.get(highlightedValue.value)
    if (!option) {
        return false
    }
    const query = inputValue.value.trim().toLowerCase()
    if (!query) {
        return true
    }
    return option.label.toLowerCase().includes(query)
})

/**
 * 取值的显示文本：内部先映射成面板值再查表；未命中回退原值（自由文本回显）。
 * 入参处于模型域，不能是 `undefined`（未选择不进入该函数）。
 */
function labelFor(value: string): string {
    return optionMap.value.get(toPanelValue(value))?.label ?? value
}

function displayValue(value: unknown): string {
    // 多选由标签展示已选值，输入框保持空文本，避免把模型值拼成字符串回显
    if (props.multiple || value === undefined || value === null) {
        return ''
    }
    // 既有行为：按 JS 默认字符串化（原始类型即其字面量）
    // eslint-disable-next-line @typescript-eslint/no-base-to-string
    const key = String(value)
    const mapped = typeof value === 'string' ? toPanelValue(key) : key
    return optionMap.value.get(mapped)?.label ?? key
}

function onUpdateModel(value: unknown): void {
    if (props.multiple) {
        const list = Array.isArray(value)
            ? value.map((item) => String(props.allowEmptyValue ? fromPanelValue(item) : item))
            : []
        model.value = list
        return
    }
    if (value === undefined || value === null) {
        // 开启 allowEmptyValue 后未选择写 undefined，`''` 保留给空值项
        model.value = props.allowEmptyValue ? undefined : ''
        return
    }
    // 既有对外行为：按 JS 默认字符串化写回模型；仅在开启 allowEmptyValue 时还原 token
    model.value = String(props.allowEmptyValue ? fromPanelValue(value) : value)
}

function onItemSelect(event: CustomEvent<{ value?: AcceptableValue }>): void {
    const value = event.detail.value
    if (value !== undefined && value !== null) {
        // 既有对外行为：事件载荷按 JS 默认字符串化；开启 allowEmptyValue 时先还原面板值
        emit('select', String(props.allowEmptyValue ? fromPanelValue(value) : value))
    }
}

function onHighlight(payload: { value: AcceptableValue } | undefined): void {
    const value = payload?.value
    // 既有对外行为：高亮值按 JS 默认字符串化
    // eslint-disable-next-line @typescript-eslint/no-base-to-string
    highlightedValue.value = value === undefined || value === null ? undefined : String(value)
}

function scheduleComplete(query: string): void {
    if (debounceTimer !== undefined) {
        clearTimeout(debounceTimer)
    }
    debounceTimer = setTimeout(() => {
        debounceTimer = undefined
        emit('complete', query)
    }, Math.max(0, props.debounce))
}

function onInput(event: Event): void {
    const target = event.target as HTMLInputElement | null
    scheduleComplete(target?.value ?? '')
}

function commitFreeText(): void {
    if (props.disabled || props.multiple) {
        return
    }
    // 严格选项模式：自由文本不写入模型
    if (props.strict) {
        return
    }
    const text = inputValue.value
    // 守卫一：空输入不写入任何值（含 opt-in 下不得写入 `''`，否则等于「选中空值项」）
    if (!text.trim()) {
        return
    }
    const current = singleValue.value
    // 守卫二：存在已选值且文本等于该值或其 label 时跳过。
    // 输入框在选中建议后会回显该项的 label，需把 label 也视为「当前值」；
    // 未选择（`current === undefined`）不得进入该判断，否则 labelFor 会把空值项 label 当已选值吞掉自由文本。
    if (current !== undefined && (text === current || text === labelFor(current))) {
        return
    }
    model.value = text
    emit('select', text)
}

function isFocusInPanel(target: EventTarget | null): boolean {
    return target instanceof Element && target.closest('[role="listbox"]') !== null
}

function onItemMouseDown(): void {
    selectingFromList = true
    // mousedown 与随后的 blur 同属一个事件循环，用宏任务在 blur 之后复位，
    // 避免输入框未聚焦时点击选项导致标记长期残留
    window.setTimeout(() => {
        selectingFromList = false
    }, 0)
}

function onFocus(event: FocusEvent): void {
    emit('focus', event)
}

function onBlur(event: FocusEvent): void {
    emit('blur', event)
    if (selectingFromList || isFocusInPanel(event.relatedTarget)) {
        selectingFromList = false
        return
    }
    commitFreeText()
}

function onEnter(event: KeyboardEvent): void {
    if (props.multiple || props.disabled || event.defaultPrevented) {
        return
    }
    if (highlightedMatchesQuery.value) {
        return
    }
    commitFreeText()
}

function onClear(): void {
    // 开启 allowEmptyValue 后 `''` 是真实选中值，未选择必须写成 undefined
    model.value = props.multiple ? [] : (props.allowEmptyValue ? undefined : '')
    inputValue.value = ''
    emit('clear')
}

function removeValue(value: string): void {
    model.value = selectedValues.value.filter((item) => item !== value)
}

/** 点击字段空白处聚焦内部输入（参考原生输入框与 MultiSelect 的交互习惯） */
function onAnchorClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null
    if (target?.closest('button, input')) {
        return
    }
    ;(event.currentTarget as HTMLElement | null)?.querySelector('input')?.focus()
}

const contentRef = ref<{ $el?: unknown } | null>(null)
const anchorRef = ref<{ $el?: unknown } | null>(null)

/**
 * 打开态兄弟隔离：Reka 只用 `aria-hidden` 隐藏面板外的兄弟节点，背景里的可聚焦元素
 * 仍留在 Tab 序列里（axe `aria-hidden-focus`）。面板落位后补 `inert`，关闭时先于焦点
 * 归还输入框回退，避免背景因 `inert` 接收不到焦点。字段自身（含输入框）是 Combobox
 * 的交互面，必须留在隔离面之外。
 */
const { release } = useOpenStateIsolation(
    contentRef,
    () => [anchorRef.value?.$el],
    () => open.value,
)

/** 键盘关闭（Escape）时置位：Reka Combobox 非模态、不自动归还焦点，关闭后由本组件补 */
let restoreFocusOnClose = false

const inputRef = ref<{ $el?: unknown } | null>(null)

onMounted(() => {
    document.addEventListener('pointerdown', onDocumentPointerDown, true)
})

onBeforeUnmount(() => {
    if (debounceTimer !== undefined) {
        clearTimeout(debounceTimer)
    }
    document.removeEventListener('pointerdown', onDocumentPointerDown, true)
})

/** 非模态浮层：背景被隔离后点击会落在 `inert` 子树里，先解除隔离再让这次点击落到目标控件上 */
function onDocumentPointerDown(event: PointerEvent): void {
    if (!open.value) {
        return
    }
    const target = event.target
    if (!(target instanceof Node)) {
        return
    }
    const content = contentRef.value?.$el
    if (content instanceof HTMLElement && content.contains(target)) {
        return
    }
    const field = anchorRef.value?.$el
    if (field instanceof HTMLElement && field.contains(target)) {
        return
    }
    release()
}

/** 可聚焦候选：展开态按 Tab 时把焦点交给字段之后（Shift 时为之前）的下一个控件 */
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * 展开态按 Tab：先收起面板并解除隔离，再把焦点交给字段之后（Shift 时为之前）的下一个控件。
 * 不拦截时浏览器会在 `inert` 仍生效的瞬间算好下一个可聚焦元素，焦点因此落到 `body`
 * （APG Combobox 要求 Tab 关闭弹层并把焦点移到下一个元素）。
 */
function onFieldKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !open.value) {
        return
    }
    event.preventDefault()
    const backward = event.shiftKey
    open.value = false
    void nextTick(() => {
        const field = anchorRef.value?.$el
        if (!(field instanceof HTMLElement)) {
            return
        }
        const candidates = [...document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)]
            .filter((element) => element.tabIndex >= 0 && !field.contains(element))
        const target = backward
            ? [...candidates].reverse().find((element) => field.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING)
            : candidates.find((element) => field.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
        target?.focus()
    })
}

/** Escape 关闭标记：仅面板展开时置位，避免关闭态按键残留导致后续鼠标关闭抢焦点 */
function markEscapeClose(): void {
    if (open.value) {
        restoreFocusOnClose = true
    }
}

/**
 * 关闭后补焦点归还：隔离已由 `useOpenStateIsolation` 同步回退（先于此处执行的焦点归还）。
 */
watch(
    open,
    (isOpen) => {
        if (isOpen || !restoreFocusOnClose) {
            return
        }
        restoreFocusOnClose = false
        void nextTick(() => {
            const element = inputRef.value?.$el
            if (element instanceof HTMLElement) {
                element.focus()
            }
        })
    },
    { flush: 'sync' },
)

// 选项变化后，若当前高亮值已不存在则清空，避免回车误选已移除的建议
watch(normalizedOptions, () => {
    if (highlightedValue.value !== undefined && !optionMap.value.has(highlightedValue.value)) {
        highlightedValue.value = undefined
    }
})
</script>

<template>
    <ComboboxRoot
        v-model:open="open"
        :model-value="comboboxValue"
        :multiple="multiple"
        :disabled="disabled"
        :name="panelName"
        :required="required"
        :ignore-filter="ignoreFilter"
        :open-on-click="true"
        :open-on-focus="true"
        @update:model-value="onUpdateModel"
        @highlight="onHighlight"
    >
        <ComboboxPanelIdrefBridge :state="panelIdref" />
        <!-- 开启 allowEmptyValue 时由本组件提交表单值，避免内部 token 外泄 -->
        <template v-if="allowEmptyValue && name">
            <input
                v-for="(value, index) in (multiple ? selectedValues : [model ?? ''])"
                :key="`hidden-${index}`"
                type="hidden"
                :name="name"
                :value="value"
                :disabled="disabled || undefined"
            >
        </template>
        <ComboboxAnchor
            ref="anchorRef"
            v-bind="rootAttrs"
            class="caomei-auto-complete"
            :class="rootClass"
            :data-filled="hasValue ? 'true' : undefined"
            :data-has-placeholder="placeholder ? 'true' : undefined"
            @click="onAnchorClick"
            @keydown="onFieldKeydown"
            @keydown.escape="markEscapeClose"
        >
            <span
                v-for="value in tagValues"
                :key="value"
                class="caomei-auto-complete__tag"
            >
                <span class="caomei-auto-complete__tag-label">{{ labelFor(value) }}</span>
                <button
                    type="button"
                    class="caomei-auto-complete__tag-remove caomei-hit-target"
                    :disabled="disabled"
                    :aria-label="`${clearLabel} ${labelFor(value)}`"
                    @click.stop="removeValue(value)"
                >
                    <CaomeiIcon :icon="icons.dismiss" />
                </button>
            </span>
            <ComboboxInput
                v-bind="{...controlAttrs, ...labelAttrs(label), ...panelControlsBinds(panelIdref, controlAttrs)}"
                :id="id"
                ref="inputRef"
                v-model="inputValue"
                class="caomei-auto-complete__input"
                :placeholder="inputPlaceholder"
                :disabled="disabled"
                :aria-invalid="invalid || undefined"
                :aria-required="required || undefined"
                :display-value="displayValue"
                @input="onInput"
                @keydown.enter="onEnter"
                @focus="onFocus"
                @blur="onBlur"
            />
            <span
                v-if="loading"
                class="caomei-auto-complete__spinner"
                role="status"
                :aria-label="loadingLabel"
            >
                <CaomeiIcon :icon="icons.loading" />
            </span>
            <CaomeiIconTooltip
                v-else-if="showClear"
                :content="clearLabel"
            >
                <button
                    type="button"
                    class="caomei-auto-complete__clear caomei-hit-target"
                    :aria-label="clearLabel"
                    @click.stop="onClear"
                >
                    <CaomeiIcon :icon="icons.dismiss" />
                </button>
            </CaomeiIconTooltip>
            <ComboboxTrigger
                v-if="dropdown"
                class="caomei-auto-complete__trigger"
                :disabled="disabled"
                :aria-label="openLabel"
                :aria-controls="panelControlsAttr(panelIdref)"
            >
                <CaomeiIcon :icon="icons.chevronDown" />
            </ComboboxTrigger>
        </ComboboxAnchor>
        <ComboboxPortal>
            <ComboboxContent
                ref="contentRef"
                class="caomei-auto-complete__content"
                :style="overlayStyle"
                position="popper"
                :side-offset="4"
                :body-lock="bodyLock"
                @escape-key-down="markEscapeClose"
            >
                <ComboboxViewport class="caomei-auto-complete__viewport">
                    <ComboboxEmpty class="caomei-auto-complete__empty">
                        {{ emptyLabel }}
                    </ComboboxEmpty>
                    <ComboboxItem
                        v-for="option in normalizedOptions"
                        :key="option.panelValue"
                        class="caomei-auto-complete__item"
                        :value="option.panelValue"
                        :disabled="option.disabled"
                        :text-value="option.label"
                        @select="onItemSelect"
                        @mousedown="onItemMouseDown"
                    >
                        <span class="caomei-auto-complete__item-label">{{ option.label }}</span>
                        <ComboboxItemIndicator class="caomei-auto-complete__indicator">
                            <CaomeiIcon :icon="icons.check" />
                        </ComboboxItemIndicator>
                    </ComboboxItem>
                </ComboboxViewport>
            </ComboboxContent>
        </ComboboxPortal>
    </ComboboxRoot>
</template>

<style scoped>
/*
  `--caomei-auto-complete-*` 只作为覆盖钩子（消费处带默认回退值），基类不预声明默认值；
  档位选择器用 :where() 归零特异性，只声明 CSS 变量。
*/
.caomei-auto-complete {
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--caomei-space-1);

    /* 多行值片的行距 +2px：使 24px 不可见命中区在相邻行之间留出间隙（WCAG 2.5.8） */
    row-gap: calc(var(--caomei-space-1) + 2px);
    width: 100%;
    max-width: var(--caomei-auto-complete-max-width, var(--caomei-select-max-width));
    min-height: var(--caomei-auto-complete-min-height, var(--caomei-control-height-md));
    padding: var(--caomei-auto-complete-padding-block, var(--caomei-space-1)) var(--caomei-auto-complete-padding-inline, var(--caomei-space-3));
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-auto-complete-font-size, var(--caomei-font-size-md));
    cursor: text;
    transition: border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard), box-shadow var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-auto-complete:focus-within {
    border-color: var(--caomei-color-text);
    box-shadow: var(--caomei-focus-glow);
}

.caomei-auto-complete--invalid {
    border-color: var(--caomei-color-danger);
}

.caomei-auto-complete--invalid:focus-within {
    border-color: var(--caomei-color-danger);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--caomei-color-danger) 20%, transparent);
}

.caomei-auto-complete--disabled {
    cursor: not-allowed;
    background: var(--caomei-color-bg-elevated);
    opacity: var(--caomei-disabled-opacity);
}

/* 严格选项模式：仅作视觉标识，无额外样式 */
.caomei-auto-complete--strict {
    /* 保持默认样式，strict 模式通过逻辑控制而非视觉差异 */
}

:where(.caomei-auto-complete--sm) {
    --caomei-auto-complete-min-height: var(--caomei-control-height-sm);
    --caomei-auto-complete-padding-block: var(--caomei-space-1);
    --caomei-auto-complete-padding-inline: var(--caomei-space-2);
    --caomei-auto-complete-font-size: var(--caomei-font-size-sm);
}

:where(.caomei-auto-complete--lg) {
    --caomei-auto-complete-min-height: var(--caomei-control-height-lg);
    --caomei-auto-complete-padding-block: var(--caomei-space-2);
    --caomei-auto-complete-padding-inline: var(--caomei-space-4);
    --caomei-auto-complete-font-size: var(--caomei-font-size-lg);
}

.caomei-auto-complete__tag {
    display: inline-flex;
    align-items: center;
    gap: var(--caomei-space-1);
    max-width: 100%;
    padding: 0 var(--caomei-space-1) 0 var(--caomei-space-2);
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-color-bg-elevated);
    font-size: var(--caomei-font-size-sm);
    line-height: 1.6;
}

.caomei-auto-complete__tag-label {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.caomei-auto-complete__tag-remove {
    display: inline-flex;
    flex-shrink: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--caomei-color-text-muted);
    cursor: pointer;
}

.caomei-auto-complete__tag-remove:hover {
    color: var(--caomei-color-text);
}

.caomei-auto-complete__tag-remove:focus-visible {
    border-radius: var(--caomei-radius-sm);
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

.caomei-auto-complete__tag-remove:disabled {
    cursor: not-allowed;
}

.caomei-auto-complete__input {
    flex: 1;
    min-width: 4rem;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
}

.caomei-auto-complete__input::placeholder {
    color: var(--caomei-color-text-muted);
}

.caomei-auto-complete__input:disabled {
    cursor: not-allowed;
}

.caomei-auto-complete__clear,
.caomei-auto-complete__trigger,
.caomei-auto-complete__spinner {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--caomei-color-text-muted);
}

.caomei-auto-complete__clear,
.caomei-auto-complete__trigger {
    cursor: pointer;
}

.caomei-auto-complete__clear:hover,
.caomei-auto-complete__trigger:hover:not(:disabled) {
    color: var(--caomei-color-text);
}

.caomei-auto-complete__clear:focus-visible,
.caomei-auto-complete__trigger:focus-visible {
    border-radius: var(--caomei-radius-sm);
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

.caomei-auto-complete__trigger:disabled {
    cursor: not-allowed;
}

:where(.caomei-auto-complete__spinner) {
    --caomei-auto-complete-spin-duration: 0.8s;
}

.caomei-auto-complete__spinner {
    animation: caomei-auto-complete-spin var(--caomei-auto-complete-spin-duration) var(--caomei-motion-ease-linear) infinite;
}

@keyframes caomei-auto-complete-spin {
    to {
        transform: rotate(360deg);
    }
}

@keyframes caomei-auto-complete-tag-in {
    from {
        opacity: 0;
        transform: scale(var(--caomei-motion-scale-from));
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

/* 动效优先模式：选中标签入场 + 清除 / 下拉按钮颜色过渡与按下反馈 */
:where([data-motion='expressive']) .caomei-auto-complete__tag {
    animation: caomei-auto-complete-tag-in var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out);
}

:where([data-motion='expressive']) .caomei-auto-complete__tag-remove,
:where([data-motion='expressive']) .caomei-auto-complete__clear,
:where([data-motion='expressive']) .caomei-auto-complete__trigger {
    transition:
        color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        transform var(--caomei-motion-duration-fast) var(--caomei-motion-ease-standard);
}

:where([data-motion='expressive']) .caomei-auto-complete__tag-remove:active:not(:disabled),
:where([data-motion='expressive']) .caomei-auto-complete__clear:active,
:where([data-motion='expressive']) .caomei-auto-complete__trigger:active:not(:disabled) {
    transform: scale(var(--caomei-motion-scale-from));
}

@media (prefers-reduced-motion: reduce) {
    .caomei-auto-complete,
    .caomei-auto-complete__spinner {
        transition: none;
        animation-duration: 1.6s;
    }

    :where([data-motion='expressive']) .caomei-auto-complete__tag {
        animation: none;
    }

    :where([data-motion='expressive']) .caomei-auto-complete__tag-remove,
    :where([data-motion='expressive']) .caomei-auto-complete__clear,
    :where([data-motion='expressive']) .caomei-auto-complete__trigger {
        transition: none;
        transform: none;
    }

    :where([data-motion='expressive']) .caomei-auto-complete__tag-remove:active:not(:disabled),
    :where([data-motion='expressive']) .caomei-auto-complete__clear:active,
    :where([data-motion='expressive']) .caomei-auto-complete__trigger:active:not(:disabled) {
        transform: none;
    }
}
</style>

<!--
  Portal 面板样式说明：ComboboxContent 由 popper 包裹层挂载到 body，scoped 的 data-v 落在包裹层
  而非面板本体（同 Select / MultiSelect）。改用命名空间化的非 scoped 规则，保证可覆盖性与低特异性。
-->
<style>
.caomei-auto-complete__content {
    box-sizing: border-box;

    /* 层级同 Select：面板必须高于模态内容，否则在 Dialog / Drawer 内会被盖住 */
    z-index: var(--caomei-auto-complete-z-index, var(--caomei-z-dropdown));
    overflow: hidden;

    /*
    窄屏收敛：宽度上限取 popper 可用宽（与触发器宽同源，见 responsive.md §3 矩阵 #4）；
    min-width 同步用 min() 收敛，否则 min-width 会压过 max-width 导致越界。
    桌面下可用宽远大于自然宽度，无表现变化。
     */
    min-width: min(var(--reka-combobox-trigger-width), var(--reka-combobox-content-available-width));
    max-width: var(--reka-combobox-content-available-width, none);
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text);
    box-shadow: var(--caomei-shadow-md);
}

.caomei-auto-complete__viewport {
    max-height: 15rem;
    overflow-y: auto;
    padding: var(--caomei-space-1);
}

.caomei-auto-complete__empty {
    padding: var(--caomei-space-2);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-md);
}

.caomei-auto-complete__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--caomei-space-2);
    padding: var(--caomei-space-1) var(--caomei-space-2);
    border-radius: var(--caomei-radius-sm);
    font-size: var(--caomei-font-size-md);
    cursor: pointer;
    user-select: none;
    outline: none;
}

.caomei-auto-complete__item-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.caomei-auto-complete__item[data-highlighted] {
    background: var(--caomei-auto-complete-item-highlighted-bg, var(--caomei-color-bg-hover));
}

.caomei-auto-complete__item[data-state='checked'] {
    background: var(--caomei-auto-complete-item-selected-bg, var(--caomei-color-bg-selected));
    color: var(--caomei-auto-complete-item-selected-color, var(--caomei-color-primary-text));
}

.caomei-auto-complete__item[data-state='checked'][data-highlighted] {
    background: var(--caomei-auto-complete-item-selected-highlighted-bg, color-mix(in srgb, var(--caomei-color-primary) 16%, var(--caomei-color-bg-elevated)));
}

.caomei-auto-complete__item[data-disabled] {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-auto-complete__indicator {
    display: inline-flex;
    flex-shrink: 0;
    color: var(--caomei-color-primary-text);
}

@keyframes caomei-auto-complete-content-in {
    from {
        opacity: 0;
        transform: translateY(var(--caomei-motion-distance-sm)) scale(var(--caomei-motion-scale-from));
    }

    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

@keyframes caomei-auto-complete-indicator-in {
    from {
        opacity: 0;
        transform: scale(var(--caomei-motion-scale-from));
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

/* 动效优先模式：面板入场、条目高亮过渡、选中指示器入场；关闭态不命中，避免 Presence 等待无重放的退场 */
:where([data-motion='expressive']) .caomei-auto-complete__content[data-state='open'] {
    animation: caomei-auto-complete-content-in var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out);
}

:where([data-motion='expressive']) .caomei-auto-complete__item {
    transition:
        background-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

:where([data-motion='expressive']) .caomei-auto-complete__indicator {
    animation: caomei-auto-complete-indicator-in var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out);
}

@media (prefers-reduced-motion: reduce) {
    :where([data-motion='expressive']) .caomei-auto-complete__content[data-state='open'],
    :where([data-motion='expressive']) .caomei-auto-complete__indicator {
        animation: none;
    }

    :where([data-motion='expressive']) .caomei-auto-complete__item {
        transition: none;
    }
}
</style>
