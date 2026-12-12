<script setup lang="ts" generic="T extends object">
import {
    ComboboxAnchor,
    ComboboxCancel,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxPortal,
    ComboboxRoot,
    ComboboxTrigger,
    ComboboxViewport,
} from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { warnDev } from '../../_shared/dev-warn'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import { ComboboxPanelIdrefBridge, panelControlsAttr, panelControlsBinds, usePanelIdrefState } from '../_shared/panel-idref'
import { useAttrForwarding } from '../_shared/use-attr-forwarding'
import {
    isEmptyOptionValue,
    isReservedEmptyToken,
    resolveOptionDisabled,
    resolveOptionField,
    resolveOptionValue,
    warnEmptyOptionValue,
    type OptionValue,
} from '../_shared/option'
import { labelAttrs } from '../_shared/use-label-attrs'
import { useOpenStateIsolation } from '../_shared/use-open-state-isolation'
import type { ComboboxProps } from './types'
import { useOverlayStyle } from '../../_shared/overlay-layer'

defineOptions({ name: 'CaomeiCombobox', inheritAttrs: false })

const overlayStyle = useOverlayStyle('dropdown')

const icons = useInternalIcons()

const props = withDefaults(defineProps<ComboboxProps<T>>(), {
    options: () => [],
    optionLabel: 'label',
    optionValue: 'value',
    placeholder: '',
    size: 'md',
    disabled: false,
    invalid: false,
    required: false,
    bodyLock: false,
    showClear: false,
    openOnFocus: true,
})

defineSlots<{
    /**
     * 自定义选项内容；`option` 为原始选项对象，`selected` 表示是否为当前选中项
     * @en Custom option content; `option` is the raw option object and `selected` marks the selected one
     */
    option?: (props: { option: T, selected: boolean }) => unknown
}>()

/** 单值模型；`null` / 空串均表示未选择（空串选项会被丢弃，不构成可选值） */
const model = defineModel<OptionValue | null>({ default: null })

/** 面板 idref：关闭态省略 `aria-controls`、开启态指向面板 id（契约与理由见 `_shared/panel-idref`） */
const panelIdref = usePanelIdrefState(`caomei-combobox-panel-${useId()}`)

const { rootAttrs, controlAttrs } = useAttrForwarding()

const locale = useLocale()
const openLabel = computed(() => props.openLabel ?? locale.value.multiSelect.open)
const emptyLabel = computed(() => props.emptyText ?? locale.value.multiSelect.empty)
const clearLabel = computed(() => props.clearLabel ?? locale.value.multiSelect.clear)

const rootClass = computed(() => [
    `caomei-combobox--${props.size}`,
    {
        'caomei-combobox--invalid': props.invalid,
        'caomei-combobox--disabled': props.disabled,
    },
])

interface NormalizedOption {
    /** 原始选项对象，供 `#option` 插槽使用 */
    raw: T
    value: OptionValue
    label: string | undefined
    disabled: boolean
    selected: boolean
}

/**
 * 归一化选项：映射字段、丢弃空串与保留 token 项（与 Select 的默认口径一致，
 * 单值字段没有「空串有值」的第二态，故不提供 `allowEmptyValue`）。
 */
const normalizedOptions = computed<NormalizedOption[]>(() => {
    const result: NormalizedOption[] = []
    for (const [index, option] of props.options.entries()) {
        const value = resolveOptionValue(option, props.optionValue, 'value')
        if (value === undefined) {
            continue
        }
        if (isEmptyOptionValue(value)) {
            warnEmptyOptionValue('CaomeiCombobox', index)
            continue
        }
        if (isReservedEmptyToken(value)) {
            warnDev(
                `[CaomeiCombobox] 第 ${index + 1} 个选项的 value 使用了保留字符串，该选项不会渲染。`,
            )
            continue
        }
        result.push({
            raw: option,
            value,
            label: resolveOptionField(option, props.optionLabel, 'label'),
            disabled: resolveOptionDisabled(option),
            selected: model.value === value,
        })
    }
    return result
})

/** 有值：模型非 `null` 且非空串（空串按未选择处理，与 Select 的「未选 = null」口径一致） */
const hasValue = computed(() => model.value !== null && model.value !== '')

/** Reka 回写：单值只接受字符串 / 数字，其余按「未选择」处理 */
function onModelUpdate(value: unknown): void {
    model.value = typeof value === 'string' || typeof value === 'number' ? value : null
}

/** 有选中项且未禁用时显示清除按钮（与 Select 的 `showClear` 口径一致） */
const clearable = computed(() => props.showClear && hasValue.value && !props.disabled)

const inputRef = ref<{ $el?: unknown } | null>(null)
const cancelRef = ref<{ $el?: unknown } | null>(null)

/**
 * 输入框的受控值（即 Reka 的过滤词）。
 *
 * 统一由本组件维护而不是只改 DOM：只改 DOM 会被 Reka 的内部 `modelValue` 在下次渲染时 patch 回来。
 * 关闭态显示选中项文本（`displayValue`），展开态清空以立即筛选；清除时置空即同时复位过滤态。
 */
const inputModel = ref('')

/**
 * 复位输入框与 Reka 的过滤态。
 *
 * `ComboboxCancel` 是 Reka 提供的复位入口：清空 `filterSearch` 并聚焦输入框；
 * 同时把受控的 `inputModel` 置空，避免 ListboxFilter 的内部值在下次渲染时把旧搜索词 patch 回来。
 */
function resetSearch(): void {
    inputModel.value = ''
    const element = cancelRef.value?.$el
    if (element instanceof HTMLElement) {
        element.click()
    }
}

/** 清空模型与过滤态，并把焦点交回输入框 */
function clearValue(): void {
    const wasOpen = open.value
    model.value = null
    resetSearch()
    void nextTick(() => {
        if (!clearable.value) {
            const element = inputRef.value?.$el
            if (element instanceof HTMLElement) {
                element.focus()
            }
        }
        // 关闭态清除时焦点回到输入框会触发 `openOnFocus`：收回这次展开
        if (!wasOpen) {
            open.value = false
        }
    })
}

/** 点击字段空白处聚焦搜索输入框 */
function onAnchorClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null
    if (target?.closest('button, input')) {
        return
    }
    ;(event.currentTarget as HTMLElement | null)?.querySelector('input')?.focus()
}

/** 关闭态的输入显示值取自选中项文本；输入中的搜索词由 Reka 接管 */
function displayValue(value: unknown): string {
    if (typeof value !== 'string' && typeof value !== 'number') {
        return ''
    }
    return normalizedOptions.value.find((option) => option.value === value)?.label ?? String(value)
}

const contentRef = ref<{ $el?: unknown } | null>(null)
const anchorRef = ref<{ $el?: unknown } | null>(null)

/** 面板打开态：用于兄弟隔离与焦点归还 */
const open = ref(false)

/**
 * 展开时全选输入框文本：已选值下键入即替换（输入即筛选），而不清空输入——
 * 清空会让 Reka 的 `highlightFirstItem` 覆盖「已选项高亮」，回车会把值改成首项；
 * 合成 `input` 事件还会在关闭态点清除时把面板重新打开。
 */
watch(open, (isOpen) => {
    if (isOpen) {
        resetSearch()
        return
    }
    inputModel.value = displayValue(model.value)
})

/** 模型变化时同步关闭态显示（展开态由搜索词接管） */
watch(model, (value) => {
    if (!open.value) {
        inputModel.value = displayValue(value)
    }
}, { immediate: true })

/**
 * 打开态兄弟隔离：Reka 只用 `aria-hidden` 隐藏面板外的兄弟节点，背景里的可聚焦元素
 * 仍留在 Tab 序列里（axe `aria-hidden-focus`）。字段自身（含输入框）必须留在隔离面之外。
 */
const { release } = useOpenStateIsolation(
    contentRef,
    () => [anchorRef.value?.$el],
    () => open.value,
)

/** 键盘关闭（Escape）时置位：Reka Combobox 非模态、不自动归还焦点，关闭后由本组件补 */
let restoreFocusOnClose = false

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
 * 焦点必须同步移交：晚一步会留在输入框上，Reka 会因 `openOnFocus` 立刻重新打开面板。
 * 候选要排除 portal 面板内的元素（它们挂在 body 末尾，文档序上排在字段之后但不可 Tab 进入）。
 */
function onFieldKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !open.value) {
        return
    }
    event.preventDefault()
    const backward = event.shiftKey
    open.value = false
    release()
    const field = event.currentTarget
    if (!(field instanceof HTMLElement)) {
        return
    }
    const content = contentRef.value?.$el
    const candidates = [...document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)]
        .filter((element) => element.tabIndex >= 0
            && !field.contains(element)
            && !(content instanceof HTMLElement && content.contains(element)))
    const target = backward
        ? [...candidates].reverse().find((element) => field.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING)
        : candidates.find((element) => field.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
    target?.focus()
}

/** Escape 关闭标记：仅面板展开时置位，避免关闭态按键残留导致后续鼠标关闭抢焦点 */
function markEscapeClose(): void {
    if (open.value) {
        restoreFocusOnClose = true
    }
}

/** 关闭后补焦点归还：隔离已由 `useOpenStateIsolation` 同步回退 */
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

onMounted(() => {
    document.addEventListener('pointerdown', onDocumentPointerDown, true)
})

onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onDocumentPointerDown, true)
})
</script>

<template>
    <ComboboxRoot
        v-model:open="open"
        :model-value="model"
        :disabled="disabled"
        :name="name"
        :required="required"
        :open-on-click="true"
        :open-on-focus="openOnFocus"
        @update:model-value="onModelUpdate"
    >
        <ComboboxPanelIdrefBridge :state="panelIdref" />
        <!-- 过滤态复位入口：由展开 / 清除触发，不进入 Tab 序列与可访问树 -->
        <ComboboxCancel
            ref="cancelRef"
            class="caomei-combobox__cancel"
            aria-hidden="true"
        />
        <ComboboxAnchor
            ref="anchorRef"
            v-bind="rootAttrs"
            class="caomei-combobox"
            :class="[rootClass, {'caomei-combobox--clearable': clearable}]"
            :data-filled="hasValue ? 'true' : undefined"
            @click="onAnchorClick"
            @keydown="onFieldKeydown"
            @keydown.escape="markEscapeClose"
        >
            <ComboboxInput
                v-bind="{...controlAttrs, ...labelAttrs(label), ...panelControlsBinds(panelIdref, controlAttrs)}"
                :id="id"
                ref="inputRef"
                class="caomei-combobox__input"
                :model-value="inputModel"
                :display-value="displayValue"
                :placeholder="hasValue ? undefined : placeholder"
                :aria-invalid="invalid || undefined"
                :disabled="disabled"
                @update:model-value="inputModel = $event"
            />
            <CaomeiIconTooltip
                v-if="clearable"
                :content="clearLabel"
            >
                <button
                    type="button"
                    class="caomei-combobox__clear caomei-hit-target"
                    :aria-label="clearLabel"
                    @pointerdown.stop
                    @click.stop="clearValue"
                >
                    <CaomeiIcon :icon="icons.dismiss" />
                </button>
            </CaomeiIconTooltip>
            <ComboboxTrigger
                class="caomei-combobox__icon caomei-hit-target"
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
                class="caomei-combobox__content"
                :style="overlayStyle"
                position="popper"
                :side-offset="4"
                :body-lock="bodyLock"
                @escape-key-down="markEscapeClose"
            >
                <ComboboxViewport class="caomei-combobox__viewport">
                    <ComboboxEmpty class="caomei-combobox__empty">
                        {{ emptyLabel }}
                    </ComboboxEmpty>
                    <ComboboxItem
                        v-for="option in normalizedOptions"
                        :key="option.value"
                        class="caomei-combobox__item"
                        :value="option.value"
                        :disabled="option.disabled"
                        :text-value="option.label"
                    >
                        <span class="caomei-combobox__item-label">
                            <slot
                                name="option"
                                :option="option.raw"
                                :selected="option.selected"
                            >
                                {{ option.label }}
                            </slot>
                        </span>
                        <ComboboxItemIndicator class="caomei-combobox__indicator">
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
  `--caomei-combobox-*` 只作为覆盖钩子（消费处带默认回退值），基类不预声明默认值；
  档位选择器用 :where() 归零特异性，只声明 CSS 变量。
*/
.caomei-combobox {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--caomei-space-1);
    width: 100%;
    max-width: var(--caomei-combobox-max-width, var(--caomei-select-max-width));
    min-height: var(--caomei-combobox-min-height, var(--caomei-control-height-md));
    padding: var(--caomei-combobox-padding-block, var(--caomei-space-1)) var(--caomei-combobox-padding-inline, var(--caomei-space-3));
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-combobox-font-size, var(--caomei-font-size-md));
    cursor: text;
    transition: border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard), box-shadow var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-combobox:focus-within {
    border-color: var(--caomei-color-primary);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--caomei-color-primary) 20%, transparent);
}

.caomei-combobox--invalid {
    border-color: var(--caomei-color-danger);
}

.caomei-combobox--invalid:focus-within {
    border-color: var(--caomei-color-danger);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--caomei-color-danger) 20%, transparent);
}

.caomei-combobox--disabled {
    cursor: not-allowed;
    background: var(--caomei-color-bg-elevated);
    opacity: var(--caomei-disabled-opacity);
}

:where(.caomei-combobox--sm) {
    --caomei-combobox-min-height: var(--caomei-control-height-sm);
    --caomei-combobox-padding-block: var(--caomei-space-1);
    --caomei-combobox-padding-inline: var(--caomei-space-2);
    --caomei-combobox-font-size: var(--caomei-font-size-sm);
}

:where(.caomei-combobox--lg) {
    --caomei-combobox-min-height: var(--caomei-control-height-lg);
    --caomei-combobox-padding-block: var(--caomei-space-2);
    --caomei-combobox-padding-inline: var(--caomei-space-4);
    --caomei-combobox-font-size: var(--caomei-font-size-lg);
}

.caomei-combobox__input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
}

.caomei-combobox__input::placeholder {
    color: var(--caomei-color-text-muted);
}

.caomei-combobox__input:disabled {
    cursor: not-allowed;
}

.caomei-combobox__clear {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--caomei-color-text-muted);
    font: inherit;
    cursor: pointer;
}

.caomei-combobox__clear:hover {
    color: var(--caomei-color-text);
}

.caomei-combobox__clear:focus-visible {
    border-radius: var(--caomei-radius-sm);
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

.caomei-combobox__cancel {
    display: none;
}

.caomei-combobox__icon {
    display: inline-flex;
    flex-shrink: 0;
    color: var(--caomei-color-text-muted);
}

/*
 * 清除态下两个 icon 目标都要扩到 24×24：为让 clear 与触发器的方命中区不相交，
 * 只在触发器侧加 8px 起始间距（中心距 17.33 → 25.33），与 Password 方案 A 同口径。
 * 间距加在触发器的 margin 而非容器 gap：容器 gap 会同时撑开输入与 clear，代价翻倍。
 */
.caomei-combobox--clearable .caomei-combobox__icon {
    margin-inline-start: var(--caomei-combobox-clearable-gap, 8px);
}

/* 动效优先模式：清除按钮颜色过渡与按下反馈 */
:where([data-motion='expressive']) .caomei-combobox__clear {
    transition:
        color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        transform var(--caomei-motion-duration-fast) var(--caomei-motion-ease-standard);
}

:where([data-motion='expressive']) .caomei-combobox__clear:active {
    transform: scale(var(--caomei-motion-scale-from));
}

@media (prefers-reduced-motion: reduce) {
    .caomei-combobox {
        transition: none;
    }

    :where([data-motion='expressive']) .caomei-combobox__clear {
        transition: none;
        transform: none;
    }

    :where([data-motion='expressive']) .caomei-combobox__clear:active {
        transform: none;
    }
}
</style>

<!--
  Portal 面板样式说明：ComboboxContent 由 popper 包裹层挂载到 body，scoped 的 data-v 落在包裹层
  而非面板本体（同 Select）。改用命名空间化的非 scoped 规则，保证可覆盖性与低特异性。
-->
<style>
.caomei-combobox__content {
    box-sizing: border-box;
    z-index: var(--caomei-combobox-z-index, var(--caomei-z-dropdown));
    overflow: hidden;
    min-width: min(var(--reka-combobox-trigger-width), var(--reka-combobox-content-available-width));
    max-width: var(--reka-combobox-content-available-width, none);
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text);
    box-shadow: var(--caomei-shadow-md);
}

.caomei-combobox__viewport {
    max-height: 15rem;
    overflow-y: auto;
    padding: var(--caomei-space-1);
}

.caomei-combobox__item {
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

.caomei-combobox__item[data-highlighted] {
    background: var(--caomei-combobox-item-highlighted-bg, var(--caomei-color-bg-hover));
}

.caomei-combobox__item[data-state='checked'] {
    background: var(--caomei-combobox-item-selected-bg, var(--caomei-color-bg-selected));
    color: var(--caomei-combobox-item-selected-color, var(--caomei-color-primary-text));
}

.caomei-combobox__item[data-state='checked'][data-highlighted] {
    background: var(--caomei-combobox-item-selected-highlighted-bg, color-mix(in srgb, var(--caomei-color-primary) 16%, var(--caomei-color-bg-elevated)));
}

.caomei-combobox__item[data-disabled] {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-combobox__item-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.caomei-combobox__indicator {
    display: inline-flex;
    flex-shrink: 0;
    color: var(--caomei-color-primary-text);
}

.caomei-combobox__empty {
    padding: var(--caomei-space-2);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-md);
}
</style>
