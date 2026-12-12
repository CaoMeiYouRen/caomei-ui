<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch, watchEffect } from 'vue'
import { warnDev } from '../../_shared/dev-warn'
import { useLocale, useLocaleCode } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import { resolveHourFormat, resolveWeekdayFormat } from '../_shared/locale-defaults'
import { formatDate, formatTime } from '../_shared/date-format'
import { resolveLabelName } from '../_shared/use-label-attrs'
import { useOpenStateIsolation } from '../_shared/use-open-state-isolation'
import { CaomeiPopoverTrigger } from '../popover'
import CalendarPanel from '../calendar/calendar-panel.vue'
import CalendarRangePanel from '../calendar/calendar-range-panel.vue'
import MonthYearPanel from './month-year-panel.vue'
import PopoverTriggerId from './popover-trigger-id.vue'
import TimeInput from './time-input.vue'
import type { DatePickerModelValue, DatePickerProps, DatePickerRange, TimeParts } from './types'
import { useOverlayStyle } from '../../_shared/overlay-layer'

// 组合 Reka Popover + 内部 CalendarPanel / CalendarRangePanel：面板日历与本库 Calendar 共用接线与可访问名，
// 避免 Reka DatePicker / DateRangePicker 内建英文文案（Event Date）无法本地化。
defineOptions({ name: 'CaomeiDatePicker', inheritAttrs: false })

const overlayStyle = useOverlayStyle('dropdown')

const icons = useInternalIcons()

const props = withDefaults(defineProps<DatePickerProps>(), {
    selectionMode: 'single',
    disabled: false,
    readonly: false,
    invalid: false,
    size: 'md',
    placeholder: '',
    showIcon: true,
    showTime: false,
    showSeconds: false,
    closeOnSelect: true,
    fixedWeeks: false,
    preventDeselect: false,
})

const model = defineModel<DatePickerModelValue>({ default: null })
const open = defineModel<boolean>('open', { default: false })

const localeCode = useLocaleCode()
/** 缺省跟随注入语言；显式 prop 仍优先 */
const resolvedLocale = computed(() => props.locale ?? localeCode.value)
const resolvedWeekdayFormat = computed(() => resolveWeekdayFormat(resolvedLocale.value, props.weekdayFormat))
const resolvedHourFormat = computed(() => resolveHourFormat(resolvedLocale.value, props.hourFormat))

const contentRef = ref<{ $el?: unknown } | null>(null)
const triggerEl = ref<HTMLElement | null>(null)

/**
 * 打开态兄弟隔离：Reka 只用 `aria-hidden` 隐藏面板外的兄弟节点，背景里的可聚焦元素
 * 仍留在 Tab 序列里（axe `aria-hidden-focus`）。面板落位后补 `inert`，关闭时先于焦点
 * 归还触发器回退，避免背景因 `inert` 接收不到焦点；触发器是字段入口，须保留。
 */
const { release } = useOpenStateIsolation(
    contentRef,
    () => [triggerEl.value],
    () => open.value,
)

/** 键盘关闭（Escape）时置位：非模态浮层不保证自动归还焦点，关闭后由本组件补 */
let restoreFocusOnClose = false

/** 非模态浮层：背景被隔离后点击会落在 `inert` 子树里，先解除隔离再让这次点击落到目标上 */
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
    if (triggerEl.value?.contains(target)) {
        return
    }
    release()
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
            triggerEl.value?.focus()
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

const isRange = computed(() => props.selectionMode === 'range')
const isMonth = computed(() => props.selectionMode === 'month')
const isYear = computed(() => props.selectionMode === 'year')
const isMonthRange = computed(() => props.selectionMode === 'month-range')
const isYearRange = computed(() => props.selectionMode === 'year-range')
/** 月 / 年粒度的单值模式：值仍为 `Date`，但只保留到月或年 */
const isGranular = computed(() => isMonth.value || isYear.value)
/** 月 / 年粒度的区间模式：值为 `[Date, Date]`，两端按粒度归一化 */
const isGranularRange = computed(() => isMonthRange.value || isYearRange.value)
/** 月 / 年粒度面板的年份模式（单值与区间共用） */
const granularUsesYear = computed(() => isYear.value || isYearRange.value)

/** 单值模型（`single` / `month` / `year`）：模型为区间时视为未选择 */
const singleDate = computed<Date | null>(() => (model.value instanceof Date ? model.value : null))
/** 区间模型：仅 `range` 模式且模型为「两个原生 Date」时成立；异常形状按未选择处理 */
const rangeModel = computed<DatePickerRange | null>(() => {
    if (!isRange.value) {
        return null
    }

    const value = model.value
    if (!Array.isArray(value) || !(value[0] instanceof Date) || !(value[1] instanceof Date)) {
        return null
    }

    return [value[0], value[1]]
})

/** 月 / 年区间模型：两端按粒度归一化；异常形状按未选择处理 */
const granularRangeModel = computed<DatePickerRange | null>(() => {
    if (!isGranularRange.value) {
        return null
    }

    const value = model.value
    if (!Array.isArray(value) || !(value[0] instanceof Date) || !(value[1] instanceof Date)) {
        return null
    }

    const first = normalizeGranular(value[0])
    const second = normalizeGranular(value[1])
    return first.getTime() <= second.getTime() ? [first, second] : [second, first]
})

const messages = useLocale()

/** 月 / 年粒度的 Intl 格式化器缓存（键为 locale + 粒度） */
const granularFormatters = new Map<string, Intl.DateTimeFormat>()

function granularFormatter(): Intl.DateTimeFormat {
    const key = `${resolvedLocale.value}|${granularUsesYear.value ? 'year' : 'month'}`
    const cached = granularFormatters.get(key)
    if (cached) {
        return cached
    }
    const formatter = new Intl.DateTimeFormat(resolvedLocale.value, granularUsesYear.value
        ? { year: 'numeric' }
        : { year: 'numeric', month: 'long' })
    granularFormatters.set(key, formatter)
    return formatter
}

/** 月 / 年粒度的展示：显式 `dateFormat` 优先，否则按 locale 输出「年月」或「年」 */
function formatGranular(date: Date | null): string {
    if (!date) {
        return ''
    }
    if (props.dateFormat) {
        return formatDate(date, props.dateFormat, resolvedLocale.value)
    }
    return granularFormatter().format(date)
}

const displayText = computed(() => {
    if (isRange.value) {
        const range = rangeModel.value
        if (!range) {
            return ''
        }
        return `${formatDate(range[0], props.dateFormat, resolvedLocale.value)} – ${formatDate(range[1], props.dateFormat, resolvedLocale.value)}`
    }

    if (isGranularRange.value) {
        const range = granularRangeModel.value
        if (!range) {
            return ''
        }
        return `${formatGranular(range[0])} – ${formatGranular(range[1])}`
    }

    if (isGranular.value) {
        return formatGranular(singleDate.value)
    }

    const dateText = formatDate(singleDate.value, props.dateFormat, resolvedLocale.value)
    if (!props.showTime) {
        return dateText
    }

    return [dateText, formatTime(singleDate.value, {
        hourFormat: resolvedHourFormat.value,
        showSeconds: props.showSeconds,
        locale: resolvedLocale.value,
    })].filter(Boolean).join(' ')
})

// 面板日历只消费日期部分，时间另行编辑后合并回模型
const dateOnly = computed(() => {
    if (!singleDate.value) {
        return null
    }

    const next = new Date(singleDate.value)
    next.setHours(0, 0, 0, 0)
    return next
})
const timeParts = computed<TimeParts>(() => ({
    hour: singleDate.value?.getHours() ?? 0,
    minute: singleDate.value?.getMinutes() ?? 0,
    second: singleDate.value?.getSeconds() ?? 0,
}))

/**
 * 触发按钮兜底可访问名：单日期为「日期」；区间为「日期范围」。
 * 区间已选且未提供显式名称时**不输出** aria-label——可见区间文本即名称主体，另以隐藏文本补
 * 「开始 / 结束」语义，避免 aria-label 覆盖可见文本触发 Label in Name（WCAG 2.5.3）风险；
 * 显式 `label` / 透传 `aria-label` 仍按三级优先级优先。
 */
const fallbackLabel = computed(() =>
    isRange.value || isGranularRange.value ? messages.value.datePicker.range : messages.value.datePicker.label)
const attrs = useAttrs()
/**
 * 触发器可访问名优先级：显式 `label` > 透传 `aria-label` > 语言兜底文案；
 * 已有可见文本 / 占位文本时不额外声明可访问名（避免覆盖可见文案）。
 */
const triggerLabel = computed(() =>
    resolveLabelName(
        props.label,
        attrs['aria-label'],
        displayText.value || props.placeholder ? undefined : fallbackLabel.value,
    ),
)
/**
 * 面板（PopoverContent，role=dialog）的可访问名兜底：正常路径由 `aria-labelledby` 指向触发器
 * （名称取自触发器的可访问名）；仅当该 IDREF 无法解析时，本 `aria-label` 才生效。
 */
const panelLabel = computed(() =>
    resolveLabelName(props.label, attrs['aria-label'], fallbackLabel.value))

/** 区间已选时的隐藏语义后缀（进入可访问名，不进入可见布局） */
const rangeHint = computed(() => ((isRange.value && rangeModel.value) || (isGranularRange.value && granularRangeModel.value)
    ? `（${messages.value.datePicker.rangeStart} / ${messages.value.datePicker.rangeEnd}）`
    : ''))

const rootClass = computed(() => [
    `caomei-date-picker--${props.size}`,
    {
        'caomei-date-picker--invalid': props.invalid,
        'caomei-date-picker--disabled': props.disabled,
        'caomei-date-picker--readonly': props.readonly,
    },
])

function onDateUpdate(value: Date | null): void {
    if (!value) {
        model.value = null
        // 取消选择同样遵循 closeOnSelect；含时间选择时保持展开
        if (props.closeOnSelect && !props.showTime) {
            open.value = false
        }
        return
    }

    const next = new Date(value)
    const current = singleDate.value
    if (current) {
        next.setHours(current.getHours(), current.getMinutes(), current.getSeconds(), 0)
    }
    model.value = next

    // 含时间选择时保持面板展开，便于继续选时间
    if (props.closeOnSelect && !props.showTime) {
        open.value = false
    }
}

/** 按粒度归一化：月份 → 当月 1 日 00:00；年份 → 1 月 1 日 00:00（本地时区） */
function normalizeGranular(value: Date): Date {
    return granularUsesYear.value
        ? new Date(value.getFullYear(), 0, 1, 0, 0, 0, 0)
        : new Date(value.getFullYear(), value.getMonth(), 1, 0, 0, 0, 0)
}

function onGranularUpdate(value: Date): void {
    model.value = normalizeGranular(value)
    if (props.closeOnSelect) {
        open.value = false
    }
}

/** 月 / 年区间：两端按粒度归一化并排序；清除时写回 `null` */
function onGranularRangeUpdate(value: DatePickerRange | null): void {
    if (!value) {
        model.value = null
        if (props.closeOnSelect) {
            open.value = false
        }
        return
    }

    const first = normalizeGranular(value[0])
    const second = normalizeGranular(value[1])
    model.value = first.getTime() <= second.getTime() ? [first, second] : [second, first]
    if (props.closeOnSelect) {
        open.value = false
    }
}

/** 月 / 年面板统一出口：单值写回 `Date`，区间写回 `[Date, Date] | null` */
function onMonthYearPanelUpdate(value: Date | DatePickerRange | null): void {
    if (isGranularRange.value) {
        onGranularRangeUpdate(value as DatePickerRange | null)
        return
    }
    if (value instanceof Date) {
        onGranularUpdate(value)
    }
}

function onTimeUpdate(value: TimeParts): void {
    const next = singleDate.value ? new Date(singleDate.value) : new Date()
    next.setHours(value.hour, value.minute, value.second, 0)
    model.value = next
}

/** 范围面板只在两端齐全（或完全清空）时抛值；半开区间由面板内部保留，不会打断选择 */
function onRangeUpdate(value: DatePickerRange | null): void {
    model.value = value
    if (props.closeOnSelect) {
        open.value = false
    }
}

// `showTime` 与 range / month / year 不兼容：粒度不含时间层，忽略而非静默降级
let warnedTimeIgnored = false
watchEffect(() => {
    if (warnedTimeIgnored || !props.showTime || (!isRange.value && !isGranular.value && !isGranularRange.value)) {
        return
    }
    warnedTimeIgnored = true
    warnDev(`[CaomeiDatePicker] selectionMode="${props.selectionMode}" 不支持 showTime，时间部分将被忽略。`)
})
</script>

<template>
    <!--
      显式 id 先写入 Root 上下文，使触发器 DOM id 与面板 aria-labelledby 同源（不产生悬空引用）。
      `:key` 让 id 变更时重建 Root：Reka 的 triggerId 不是响应式值，仅改上下文不会触发重渲染。
    -->
    <PopoverRoot
        :key="id ?? 'auto-id'"
        v-model:open="open"
    >
        <PopoverTriggerId :id="id" />
        <!--
          触发器经本库 CaomeiPopoverTrigger（as-child + unstyled）：由本库触发器统一承载开合与无障碍接线（内部委托 Reka primitive），
          外观仍由下方自持 button 提供（`unstyled` 保证不合并内建触发器外观类）。
        -->
        <CaomeiPopoverTrigger
            as-child
            unstyled
            :disabled="disabled"
        >
            <button
                ref="triggerEl"
                v-bind="$attrs"
                type="button"
                class="caomei-date-picker"
                :class="rootClass"
                :data-range="isRange || isGranularRange || undefined"
                :data-granular="isGranular || undefined"
                :data-granular-range="isGranularRange || undefined"
                :data-show-time="showTime && !isRange && !isGranular && !isGranularRange || undefined"
                :aria-label="triggerLabel"
                :aria-invalid="invalid || undefined"
                :disabled="disabled"
            >
                <span
                    class="caomei-date-picker__text"
                    :data-empty="displayText ? undefined : 'true'"
                >{{ displayText || placeholder }}</span>
                <span
                    v-if="rangeHint"
                    class="caomei-date-picker__range-hint"
                >{{ rangeHint }}</span>
                <CaomeiIconTooltip
                    v-if="showIcon"
                    :content="triggerLabel"
                    :disabled="disabled"
                >
                    <CaomeiIcon
                        :icon="icons.calendar"
                        class="caomei-date-picker__icon"
                    />
                </CaomeiIconTooltip>
            </button>
        </CaomeiPopoverTrigger>
        <PopoverPortal>
            <PopoverContent
                ref="contentRef"
                class="caomei-date-picker__content"
                :style="overlayStyle"
                align="start"
                :side-offset="6"
                :aria-label="panelLabel"
                @escape-key-down="markEscapeClose"
            >
                <MonthYearPanel
                    v-if="isGranular || isGranularRange"
                    :mode="granularUsesYear ? 'year' : 'month'"
                    :range="isGranularRange"
                    :model-value="isGranularRange ? granularRangeModel : singleDate"
                    :min-value="minValue"
                    :max-value="maxValue"
                    :disabled="disabled"
                    :readonly="readonly"
                    :locale="resolvedLocale"
                    @update:model-value="onMonthYearPanelUpdate"
                />
                <CalendarPanel
                    v-else-if="!isRange"
                    :model-value="dateOnly"
                    :min-value="minValue"
                    :max-value="maxValue"
                    :disabled="disabled"
                    :readonly="readonly"
                    :locale="resolvedLocale"
                    :week-starts-on="weekStartsOn"
                    :weekday-format="resolvedWeekdayFormat"
                    :fixed-weeks="fixedWeeks"
                    :prevent-deselect="preventDeselect"
                    class="caomei-calendar"
                    @update:model-value="onDateUpdate"
                />
                <CalendarRangePanel
                    v-else
                    :model-value="rangeModel"
                    :min-value="minValue"
                    :max-value="maxValue"
                    :disabled="disabled"
                    :readonly="readonly"
                    :locale="resolvedLocale"
                    :week-starts-on="weekStartsOn"
                    :weekday-format="resolvedWeekdayFormat"
                    :fixed-weeks="fixedWeeks"
                    :prevent-deselect="preventDeselect"
                    class="caomei-calendar"
                    @update:model-value="onRangeUpdate"
                />
                <div
                    v-if="showTime && !isRange && !isGranular && !isGranularRange"
                    class="caomei-date-picker__time"
                >
                    <TimeInput
                        :model-value="timeParts"
                        :show-seconds="showSeconds"
                        :hour-format="resolvedHourFormat"
                        :locale="resolvedLocale"
                        :disabled="disabled || !singleDate"
                        :readonly="readonly"
                        @update:model-value="onTimeUpdate"
                    />
                </div>
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>

<style scoped>
/*
  宽度策略：日期文本长度可预见，默认只为日期留出合适宽度，不再继承选择器家族的 20rem 上限。
  含时间 / 区间时按内容档位放宽；需要与其它表单控件对齐时把 `--caomei-date-picker-max-width`
  覆盖为 `100%` 或 `none`。上限声明在触发器自身（本组件无字段包装层）。
*/
:where(.caomei-date-picker) {
    --caomei-date-picker-default-width: 12rem;
}

:where(.caomei-date-picker[data-show-time]) {
    --caomei-date-picker-default-width: 15rem;
}

:where(.caomei-date-picker[data-range]) {
    --caomei-date-picker-default-width: 18rem;
}

:where(.caomei-date-picker[data-granular]) {
    --caomei-date-picker-default-width: 13rem;
}

:where(.caomei-date-picker[data-granular-range]) {
    --caomei-date-picker-default-width: 18rem;
}

.caomei-date-picker {
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--caomei-space-2);
    width: 100%;
    max-width: var(--caomei-date-picker-max-width, var(--caomei-date-picker-default-width));
    height: var(--caomei-date-picker-height, var(--caomei-control-height-md));
    padding: 0 var(--caomei-date-picker-padding-x, var(--caomei-space-3));
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-date-picker-font-size, var(--caomei-font-size-md));
    text-align: start;
    cursor: pointer;
    transition: border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard), box-shadow var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-date-picker:focus-visible {
    border-color: var(--caomei-color-primary);
    outline: 0;
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--caomei-color-primary) 20%, transparent);
}

:where(.caomei-date-picker--sm) {
    --caomei-date-picker-height: var(--caomei-control-height-sm);
    --caomei-date-picker-padding-x: var(--caomei-space-2);
    --caomei-date-picker-font-size: var(--caomei-font-size-sm);
}

:where(.caomei-date-picker--md) {
    --caomei-date-picker-height: var(--caomei-control-height-md);
    --caomei-date-picker-padding-x: var(--caomei-space-3);
    --caomei-date-picker-font-size: var(--caomei-font-size-md);
}

:where(.caomei-date-picker--lg) {
    --caomei-date-picker-height: var(--caomei-control-height-lg);
    --caomei-date-picker-padding-x: var(--caomei-space-4);
    --caomei-date-picker-font-size: var(--caomei-font-size-lg);
}

.caomei-date-picker--invalid {
    border-color: var(--caomei-color-danger);
}

.caomei-date-picker--disabled {
    cursor: not-allowed;
    background: var(--caomei-color-bg-elevated);
    opacity: var(--caomei-disabled-opacity);
}

.caomei-date-picker--readonly {
    background: var(--caomei-color-bg-elevated);
}

.caomei-date-picker__text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.caomei-date-picker__text[data-empty] {
    color: var(--caomei-color-text-muted);
}

/* 区间语义后缀：只在可访问树中提供「开始 / 结束」，不参与布局 */
.caomei-date-picker__range-hint {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

.caomei-date-picker__icon {
    flex-shrink: 0;
    color: var(--caomei-color-text-muted);
}
</style>

<!-- Portal 面板：Portal 内元素不带父级 scoped 属性，样式集中为命名空间化的非 scoped 规则 -->
<style>
.caomei-date-picker__content {
    box-sizing: border-box;
    z-index: var(--caomei-date-picker-z-index, var(--caomei-z-dropdown));
    width: max-content;

    /*
      窄屏上限：面板不得超出 popper 可用宽 / 可用高（`--reka-popover-content-available-*` 由 Reka
      PopoverContentImpl 写入，回退 `none` 保持原行为）。日历为定宽定高内容（单月），上限只在可用
      空间小于内容时生效；此时 `overflow: auto` 让内容可滚动可达，避免面板越出视口后内容不可达
      （响应式设计 §2 降级原则、§3 矩阵 #6）。与浮层面板收敛同源，见 `docs/design/responsive.md` §3 矩阵 #6。
    */
    max-width: var(--reka-popover-content-available-width, none);
    max-height: var(--reka-popover-content-available-height, none);
    overflow: auto;
    padding: var(--caomei-space-3);
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text);
    box-shadow: var(--caomei-shadow-md);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-font-size-md);
    outline: none;
    transform-origin: var(--reka-popover-content-transform-origin);
    animation: caomei-date-picker-in var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out);
}

.caomei-date-picker__time {
    margin-top: var(--caomei-space-2);
    padding-top: var(--caomei-space-2);
    border-top: 1px solid var(--caomei-color-border);
}

@keyframes caomei-date-picker-in {
    from {
        opacity: 0;
        transform: scale(0.96);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

@media (prefers-reduced-motion: reduce) {
    .caomei-date-picker__content {
        animation: none;
    }
}
</style>
