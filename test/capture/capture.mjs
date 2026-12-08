#!/usr/bin/env node

/**
 * 计算样式等价采集运行器（样式治理的浏览器侧回归装置）。
 *
 * 为什么需要它：`:where()` 归一化、声明去重、触发器收敛、token 归并这类改动不改变任何
 * 单测可断言的 DOM / 事件契约，其正确性只能由「真实浏览器计算样式逐属性等价」证明。
 * 单测跑在 happy-dom 上（无布局引擎、不算 scoped CSS），故该装置是这类改动的唯一回归载体。
 *
 * 用法：
 *   node test/capture/capture.mjs            # 采集 → 与冻结基线比对（有差异 exit 1）
 *   node test/capture/capture.mjs --freeze   # 采集 → 覆盖冻结基线（基线须随装置同提交）
 *
 * 比对任意两份快照：`node test/capture/diff.mjs <基线.json> <快照.json>`。
 * 采集改动前的基线（A/B 取证）：`CAOMEI_SRC=<HEAD worktree>/src node test/capture/capture.mjs`。
 *
 * 采样面与「未纳入面」的登记见 docs/design/governance/ 下的采集装置交付记录；
 * 命令与运行环境说明见 docs/standards/testing.md。
 *
 * 两个必须遵守的采样纪律（此前一次性装置的实测教训）：
 * 1. 参与 transition 的属性（`box-shadow` / `background-color`）须在状态稳定后再读，否则
 *    取到插值中间态，基线 / 后测「双错同形」会得到 0 差异的假证据；
 * 2. 需交互的采样（触发器开合、浮层开合）必须排在纯静态采样之后，模态遮罩会拦截点击。
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution, parseCliOptions } from '../../scripts/shared/cli.mjs'
import { DEFAULT_BASELINE_FILE, DEFAULT_SNAPSHOT_FILE, diffEntries, formatDiffs, readEntries } from './diff.mjs'

const dirname = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(dirname, '..', '..')
const FIXTURE_DIR = path.join(dirname, 'fixture')
const CONFIG_FILE = path.join(FIXTURE_DIR, 'vite.config.mjs')

/** 固定端口：避开 playground（4400）、常驻 E2E（4501）与文档站预览（4173）。 */
const PORT = 4521
const BASE_URL = `http://127.0.0.1:${PORT}/`
/** 固定视口：档位几何与文本排版对视口敏感，冻结基线绑定单一视口。 */
const VIEWPORT = { width: 1280, height: 800 }
/** 状态类采样的稳定等待：`box-shadow` / `border-color` 参与 transition。 */
const SETTLE_MS = 250
/**
 * 剔除无语义的易变属性取值：Vue scoped 哈希（`data-v-*`，跨构建必变）与 Reka 的实例计数器
 * （`…-v-<n>`，随夹具组件数量 / 顺序漂移）。两者都不承载语义，留着会让基线因无关改动误报。
 * 计数器以外的 id 名称保留，从而「`aria-controls` 指向哪一类面板」仍可断言。
 */
const VOLATILE_ATTR_PATTERN = '-v-\\d+'

/**
 * 不进快照的属性名：`aria-describedby` 指向仅在提示打开期挂载的浮层内容，存在与否取决于
 * focus / hover 定时器（同一关合态快照里时有时无，曾使 `trigger.split-button-menu.closed`
 * 间歇报差异）。触发器与提示的接线由 `aria-controls` / `data-state` 与组件单测覆盖，
 * 该瞬时属性不作为触发器属性快照的契约。
 */
const VOLATILE_ATTR_NAMES = ['aria-describedby']

const SIZES = ['sm', 'md', 'lg']
const TONES = ['neutral', 'primary', 'success', 'warning', 'danger']
const BUTTON_VARIANTS = ['primary', 'secondary', 'ghost']
const BUTTON_TONES = ['none', 'neutral', 'primary', 'success', 'warning', 'danger']
const MESSAGE_VARIANTS = ['soft', 'solid', 'outline', 'simple']
const BOX_VARIANTS = ['soft', 'solid', 'outline']
const TOAST_TONES = ['neutral', 'primary', 'success', 'warning', 'danger']

const SIZE_PROPS = [
    'min-height', 'height', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'font-size', 'border-top-left-radius',
]
const VARIANT_PROPS = [
    'background-color', 'color', 'border-top-color', 'border-left-color',
    'border-top-width', 'border-left-width',
]
const BUTTON_PROPS = [
    'background-color', 'color', 'border-top-color', 'font-size', 'height', 'padding-left',
    'outline-color', 'outline-style', 'outline-width',
]
/**
 * 纯图标按钮的几何集合：方形契约（宽度等于高度、内边距与间距归零）只能由计算样式证明——
 * happy-dom 不算布局与 scoped CSS，类名断言对选择器拼写错误不敏感。
 */
const ICON_ONLY_PROPS = ['width', 'height', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'gap']
/**
 * 纯图标按钮的图标盒：锁定该形态下图标盒的外边距归零。
 *
 * 不采样 `width` / `height`：图标盒尺寸由消费者传入的图标（夹具为 `@lucide/vue` 的 svg）决定，
 * 不属组件契约，采样会把夹具固有尺寸当成契约冻结。
 */
const ICON_ONLY_ICON_PROPS = ['margin-top', 'margin-right', 'margin-bottom', 'margin-left']
const FOCUS_PROPS = ['box-shadow', 'border-top-color']
const TRIGGER_PROPS = ['height', 'padding-left', 'border-top-width', 'border-top-left-radius', 'background-color', 'color', 'font-size']
const DRAWER_PROPS = ['width', 'height', 'animation-duration', 'transition-duration', 'z-index', 'background-color']
const DIALOG_PROPS = ['width', 'z-index', 'background-color']
const Z_PROPS = ['z-index']
/**
 * Switch 轨道与滑块：档位几何（宽高 / 内边距 / 圆角 / 边框）与回退 token 的解析值。
 * `--caomei-switch-*` 只作覆盖钩子（基类不预声明默认值），故「回退到 `--caomei-color-*` / 尺寸默认值」
 * 只能由计算样式证明；滑块 `transform` 锁定选中态的位移契约。
 */
const SWITCH_TRACK_PROPS = ['width', 'height', 'padding-top', 'padding-bottom', 'border-top-width', 'border-top-left-radius', 'background-color', 'border-top-color']
const SWITCH_THUMB_PROPS = ['width', 'height', 'border-top-left-radius', 'background-color', 'transform']
/**
 * Toast 视口与提示项：视口层级 / 停靠几何 + 各语气的强调色（`--caomei-toast-accent`）。
 * 不采样图标盒尺寸——其尺寸由夹具传入的 `@lucide/vue` svg 固有属性决定，属夹具固有值而非组件契约。
 */
const TOAST_VIEWPORT_PROPS = ['position', 'z-index', 'gap', 'flex-direction', 'width', 'max-height']
const TOAST_ROOT_PROPS = ['background-color', 'color', 'border-top-color', 'border-left-color', 'border-left-width', 'border-top-left-radius', 'box-shadow']

/**
 * 锚定浮层面板（浮层视觉契约固化）：锁定面板背景 token（`bg-elevated`）、
 * Popover 面板圆角（`radius-lg`）与 AutoComplete / DatePicker 面板阴影（`shadow-md`）。
 * 面板由采样脚本点击触发器逐个开合（排在 Toast 之前、模态浮层之前）。
 */
const PANEL_BG_PROPS = ['background-color']
const PANEL_POPOVER_PROPS = ['background-color', 'border-top-left-radius']
const PANEL_SHADOW_PROPS = ['background-color', 'box-shadow']
const PANEL_DATE_PICKER_PROPS = ['background-color', 'box-shadow', 'border-top-left-radius']
const COLOR_PICKER_PANEL_PROPS = ['background-color', 'border-top-left-radius', 'box-shadow', 'width']
const COLOR_PICKER_TRIGGER_PROPS = ['width', 'height', 'border-top-left-radius']
const SPLIT_BUTTON_MAIN_PROPS = ['border-top-left-radius', 'border-top-right-radius', 'border-right-width', 'border-top-width']
const SPLIT_BUTTON_MENU_PROPS = ['border-top-left-radius', 'border-left-width', 'border-top-width']
const CALENDAR_SELECTED_PROPS = ['background-color', 'color']
const CALENDAR_TODAY_PROPS = ['border-top-width', 'border-top-color']
const CHECKBOX_CONTROL_PROPS = ['width', 'height', 'border-top-left-radius']

/**
 * 多值字段值片与 P0 命中区（见 docs/design/governance/2026-11-03-phase27-m1-3-mobile-matrix-baseline.md）：
 * - 字段容器：`row-gap` 固定折行行距（4 → 6px），`column-gap` 固定列间距；
 * - 值片：高度与内边距（折行后相邻值片不重叠的布局基础）；
 * - 删除 / 清空按钮：`width` / `height` 锁定**视觉盒不变**（13.33 / 17.33 / 20px）；
 * - 删除按钮 `::after`：`position` / `width` / `height` 锁定不可见命中区 ≥24×24。
 * 伪元素计算样式是该命中区唯一的声明式断言面。
 */
const HIT_FIELD_PROPS = ['row-gap', 'column-gap', 'min-height']
const HIT_ITEM_PROPS = ['height', 'padding-left', 'padding-right']
const HIT_VISUAL_BOX_PROPS = ['width', 'height']
const HIT_PSEUDO_PROPS = ['position', 'width', 'height']

/**
 * 表单组合层：Form 根 / FormItem / label / 必填标记 / hint / error / 失败态 label。
 * 只取布局与文本 token，不采样输入控件的边框（由字段族基线覆盖）。
 */
const FORM_PROPS = ['display', 'flex-direction', 'gap', 'width', 'font-size', 'color']
const FORM_ITEM_PROPS = ['display', 'flex-direction', 'gap', 'width']
const FORM_LABEL_PROPS = ['font-size', 'font-weight', 'color', 'gap', 'line-height']
const FORM_MESSAGE_PROPS = ['font-size', 'color', 'line-height']

/**
 * 折行前置守卫：三个多值字段的值片必须跨 ≥2 行。
 *
 * 否则 `row-gap` 仍是 6px（单行时不可见），基线比对无法区分「多行行距生效」与
 * 「字段根本没折行」，采样面会静默失去判别力。
 */
export const HIT_TARGET_WRAP_FIELDS = [
    { name: 'tags', item: '.caomei-tags-input__tag' },
    { name: 'multi', item: '.caomei-multi-select__tag' },
    { name: 'auto', item: '.caomei-auto-complete__tag' },
]

/** 折行前置清单下界：删项即失败，避免少查的字段静默失去判别力。 */
export const MIN_HIT_TARGET_WRAP_FIELDS = 3


/**
 * Tabs：指示条几何与列表分隔线。
 *
 * - 指示条 = 触发器的 `border-bottom`（横向）/ `border-right`（纵向），激活态 2px 主色；
 * - 列表以内边距盒的 1px 内阴影表达分隔线，并以 `padding-bottom: 1px` 让激活指示条整行盖住它
 *   （`overflow` 非 `visible` 时在**内边距盒**处裁剪，故指示条越出的 1px 必须落在此内边距内）。
 *
 * 不采样瞬态动画属性；`color` / `border-*-color` 虽参与 `transition`，但初始渲染即为终值，
 * 采集前 250ms 稳定等待已覆盖（无状态变更触发过渡）。声明层契约见
 * `test/contracts/tabs-list-overflow.test.ts` / `tabs-list-separator.test.ts`，像素级对照见
 * `test/e2e/tabs-indicator.e2e.ts`。
 */
const TABS_HORIZONTAL_LIST_PROPS = ['overflow', 'padding-bottom', 'box-shadow', 'border-bottom-width']
const TABS_HORIZONTAL_ACTIVE_PROPS = ['border-bottom-width', 'border-bottom-color', 'color', 'font-weight']
const TABS_HORIZONTAL_INACTIVE_PROPS = ['border-bottom-width', 'border-bottom-color', 'color']
const TABS_VERTICAL_LIST_PROPS = ['overflow', 'padding-bottom', 'box-shadow', 'border-right-width']
const TABS_VERTICAL_ACTIVE_PROPS = ['border-right-width', 'border-right-color', 'border-bottom-width', 'color', 'font-weight']
const TABS_VERTICAL_INACTIVE_PROPS = ['border-right-width', 'border-right-color', 'border-bottom-width', 'color']

/** 组件设计 §6 P1 约定采样（Card / Tag / Message simple / Password / DataTable）。 */
const CARD_PROPS = ['background-color', 'border-top-left-radius', 'border-top-color', 'border-top-width', 'box-shadow']
const CARD_BODY_PROPS = ['padding-top', 'padding-left']
const PASSWORD_METER_PROPS = ['height', 'border-top-left-radius']
/**
 * 强度条填充只采信三档语义色（`danger` / `warning` / `success`，即 §6 契约）。
 * **有意不采样 `width`**：其解析值为百分比（33.333% / 66.666% / 100%）派生的亚像素
 * （`79.9844px` 等），冻结基线按精确字符串比较，跨 Chromium 版本渲染差异会引入 flaky，
 * 非组件契约的可靠载体。
 */
const PASSWORD_FILL_PROPS = ['background-color']
const DATA_TABLE_CELL_PROPS = ['border-bottom-color']
/** DataTable 密度 / 选择列覆盖钩子：块级与行内内边距、选择列宽度与选择格行内距。 */
const DATA_TABLE_PADDING_PROPS = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left']
const DATA_TABLE_SELECT_PROPS = ['width', 'padding-left', 'padding-right']
const DATA_TABLE_EMPTY_PROPS = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left']
const CARD_VARIANTS = ['outlined', 'elevated', 'filled']
const PASSWORD_LEVELS = ['weak', 'medium', 'strong']

/** 栅格行：`gap` 承载 gutter（精确 px，非百分比派生，跨版本稳定）。 */
const ROW_PROPS = ['display', 'column-gap', 'row-gap']
/** 栅格列：定位与排序均为整数 / `span n`，不含亚像素。 */
const COL_PROPS = ['grid-column-start', 'grid-column-end', 'order']

/**
 * 采样面声明：`{ key, selector, props }`，逐条对应夹具中的 `data-cap` 标记。
 *
 * 该表是「受检范围」的唯一事实源——采集结束按它自检（见 `verifyCoverage`），删除 / 重命名
 * 采样项会让自检失败，从而避免受检面被静默收窄。
 */
function buildStaticSamples() {
    const samples = []
    const add = (key, selector, props, options = {}) => samples.push({ key, selector, props, ...options })

    // 尺寸档位：既有矩阵
    for (const size of SIZES) {
        add(`size.auto-complete.${size}`, `[data-cap="size:auto-complete:${size}"] .caomei-auto-complete`, SIZE_PROPS)
        add(`size.multi-select.${size}`, `[data-cap="size:multi-select:${size}"] .caomei-multi-select`, SIZE_PROPS)
        add(`size.message.${size}`, `[data-cap="size:message:${size}"] .caomei-message`, SIZE_PROPS)
        add(`size.select.${size}`, `[data-cap="size:select:${size}"] .caomei-select`, SIZE_PROPS)
        add(`size.select-field.${size}`, `[data-cap="size:select:${size}"] .caomei-select__field`, ['font-size'])
        add(`size.select-button.${size}`, `[data-cap="size:select-button:${size}"] .caomei-select-button`, ['height', 'min-height', 'border-top-left-radius'])
        add(`size.select-button-item.${size}`, `[data-cap="size:select-button:${size}"] .caomei-select-button__item`, ['padding-left', 'padding-right', 'font-size', 'min-height'])
    }

    // 尺寸档位：基类 `var(…, fallback)` 消费 + 档位块只声明变量
    for (const size of SIZES) {
        add(`tier.input.${size}`, `[data-cap="tier:input:${size}"] .caomei-input`, SIZE_PROPS)
        add(`tier.textarea.${size}`, `[data-cap="tier:textarea:${size}"] .caomei-textarea`, SIZE_PROPS)
        add(`tier.textarea-control.${size}`, `[data-cap="tier:textarea:${size}"] .caomei-textarea__control`, ['padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'font-size'])
        add(`tier.input-number.${size}`, `[data-cap="tier:input-number:${size}"] .caomei-input-number`, SIZE_PROPS)
        add(`tier.input-number-button.${size}`, `[data-cap="tier:input-number:${size}"] .caomei-input-number__button`, ['width', 'height'])
        add(`tier.date-picker.${size}`, `[data-cap="tier:date-picker:${size}"] .caomei-date-picker`, SIZE_PROPS)
        add(`tier.tag.${size}`, `[data-cap="tier:tag:${size}"] .caomei-tag`, SIZE_PROPS)
        add(`tier.badge.${size}`, `[data-cap="tier:badge:${size}"] .caomei-badge`, SIZE_PROPS)
    }
    for (const size of ['md', 'lg']) {
        add(`tier.badge-dot.${size}`, `[data-cap="tier:badge-dot:${size}"] .caomei-badge`, ['width', 'height', 'min-width', 'padding-left', 'padding-right'])
    }

    // 变体与语气
    for (const tone of TONES) {
        for (const variant of MESSAGE_VARIANTS) {
            add(`variant.message.${tone}.${variant}`, `[data-cap="variant:message:${tone}:${variant}"] .caomei-message`, VARIANT_PROPS)
        }
        for (const variant of BOX_VARIANTS) {
            add(`variant.badge.${tone}.${variant}`, `[data-cap="variant:badge:${tone}:${variant}"] .caomei-badge`, VARIANT_PROPS)
            add(`variant.tag.${tone}.${variant}`, `[data-cap="variant:tag:${tone}:${variant}"] .caomei-tag`, VARIANT_PROPS)
        }
    }

    // 按钮矩阵
    for (const variant of BUTTON_VARIANTS) {
        for (const tone of BUTTON_TONES) {
            for (const size of SIZES) {
                add(`button.${variant}.${tone}.${size}`, `[data-cap="button:${variant}:${tone}:${size}"] .caomei-button`, BUTTON_PROPS)
            }
        }
    }

    // 纯图标按钮矩阵：方形几何（宽度 = 高度、padding / gap 归零）+ 图标盒外边距归零
    for (const size of SIZES) {
        add(`button-icon-only.${size}`, `[data-cap="button-icon-only:${size}"] .caomei-button`, ICON_ONLY_PROPS)
        add(`button-icon-only-icon.${size}`, `[data-cap="button-icon-only:${size}"] .caomei-button__icon`, ICON_ONLY_ICON_PROPS)
    }

    // 局部层叠与被覆盖的边框色
    add('radio-group-invalid.indicator', '[data-cap="stack:radio-group-invalid"] .caomei-radio-button:nth-child(2) .caomei-radio-button__indicator', ['border-top-color'])
    add('z.float-label.label', '[data-cap="stack:float-label"] .caomei-float-label > label', Z_PROPS)
    add('z.data-table.th-pinned-start', '[data-cap="stack:data-table"] .caomei-data-table__th.caomei-data-table__cell--pinned-start', Z_PROPS)
    add('z.data-table.td-pinned-start', '[data-cap="stack:data-table"] .caomei-data-table__td.caomei-data-table__cell--pinned-start', Z_PROPS)

    // Switch 开关：开 / 关两态的轨道与滑块几何 + 回退 token 解析值；禁用态另测不透明度与光标
    for (const state of ['off', 'on']) {
        add(`switch.${state}.track`, `[data-cap="switch:${state}"] .caomei-switch`, SWITCH_TRACK_PROPS)
        add(`switch.${state}.thumb`, `[data-cap="switch:${state}"] .caomei-switch__thumb`, SWITCH_THUMB_PROPS)
    }
    add('switch.disabled.track', '[data-cap="switch:disabled"] .caomei-switch', ['background-color', 'opacity', 'cursor'])
    add('switch.disabled.thumb', '[data-cap="switch:disabled"] .caomei-switch__thumb', ['background-color'])

    // 组件设计 §6 P1 约定：Card 三变体 / Tag rounded / Message simple 内边距 / Password 强度条 / DataTable 排序
    for (const variant of CARD_VARIANTS) {
        add(`card.${variant}`, `[data-cap="card:${variant}"] .caomei-card`, CARD_PROPS)
        add(`card.${variant}.body`, `[data-cap="card:${variant}"] .caomei-card__body`, CARD_BODY_PROPS)
    }
    add('tag.rounded', '[data-cap="tag:rounded"] .caomei-tag', ['border-top-left-radius'])
    for (const tone of TONES) {
        add(`variant.message.${tone}.simple.padding`, `[data-cap="variant:message:${tone}:simple"] .caomei-message`, ['padding-top', 'padding-left'])
    }
    for (const level of PASSWORD_LEVELS) {
        add(`password.${level}.meter`, `[data-cap="password:${level}"] .caomei-password__meter`, PASSWORD_METER_PROPS)
        add(`password.${level}.fill`, `[data-cap="password:${level}"] .caomei-password__meter-fill`, PASSWORD_FILL_PROPS)
    }
    add('data-table.th', '[data-cap="data-table:sort"] .caomei-data-table__th', DATA_TABLE_CELL_PROPS)
    add('data-table.td', '[data-cap="data-table:sort"] .caomei-data-table__td', DATA_TABLE_CELL_PROPS)
    add('data-table.sort-icon', '[data-cap="data-table:sort"] .caomei-data-table__sort-icon', ['color'])

    // 密度与选择列 token：默认值 / 覆盖值 / 空态（覆盖值须逐项命中，证明钩子接对）
    add('data-table.tokens.th', '[data-cap="data-table:tokens"] .caomei-data-table__th:not(.caomei-data-table__select-cell)', DATA_TABLE_PADDING_PROPS)
    add('data-table.tokens.td', '[data-cap="data-table:tokens"] .caomei-data-table__td:not(.caomei-data-table__select-cell)', DATA_TABLE_PADDING_PROPS)
    add('data-table.tokens.select', '[data-cap="data-table:tokens"] .caomei-data-table__select-cell', DATA_TABLE_SELECT_PROPS)
    add('data-table.tokens.empty', '[data-cap="data-table:empty"] .caomei-data-table__empty', DATA_TABLE_EMPTY_PROPS)
    add('data-table.override.th', '[data-cap="data-table:tokens-override"] .caomei-data-table__th:not(.caomei-data-table__select-cell)', DATA_TABLE_PADDING_PROPS)
    add('data-table.override.td', '[data-cap="data-table:tokens-override"] .caomei-data-table__td:not(.caomei-data-table__select-cell)', DATA_TABLE_PADDING_PROPS)
    add('data-table.override.select', '[data-cap="data-table:tokens-override"] .caomei-data-table__select-cell', DATA_TABLE_SELECT_PROPS)
    add('data-table.override.empty', '[data-cap="data-table:tokens-override"] .caomei-data-table__empty', DATA_TABLE_EMPTY_PROPS)

    // 登记点名项：Button rounded / Calendar 选中与今日 / ColorPicker 触发器方形 / SplitButton 拼接
    add('button.rounded', '[data-cap="button-rounded"] .caomei-button', ['border-top-left-radius'])
    add('calendar.selected', '[data-cap="calendar"] .caomei-calendar__day[data-selected]', CALENDAR_SELECTED_PROPS)
    add('calendar.today', '[data-cap="calendar"] .caomei-calendar__day[data-today]:not([data-selected])', CALENDAR_TODAY_PROPS)
    add('color-picker.trigger', '[data-cap="trigger:color-picker"] .caomei-color-picker__trigger', COLOR_PICKER_TRIGGER_PROPS)
    add('split-button.main', '[data-cap="trigger:split-button"] .caomei-split-button__main', SPLIT_BUTTON_MAIN_PROPS)
    add('split-button.menu', '[data-cap="trigger:split-button"] .caomei-split-button__menu', SPLIT_BUTTON_MENU_PROPS)

    // Checkbox：三档指示器几何 + 分组间距
    for (const size of SIZES) {
        add(`checkbox.${size}`, `[data-cap="checkbox:${size}"] .caomei-checkbox__control`, CHECKBOX_CONTROL_PROPS)
    }
    add('checkbox-group.gap', '[data-cap="checkbox-group"] .caomei-checkbox-group', ['gap'])
    add('checkbox-group.options.gap', '[data-cap="checkbox-group"] .caomei-checkbox-group__options', ['gap'])

    // Tabs：指示条几何与列表分隔线（横向 / 纵向各 3 项，激活态静态指定）
    add('tabs.horizontal.list', '[data-cap="tabs:horizontal"] .caomei-tabs__list', TABS_HORIZONTAL_LIST_PROPS)
    add('tabs.horizontal.trigger-active', '[data-cap="tabs:horizontal"] .caomei-tabs__trigger[data-state="active"]', TABS_HORIZONTAL_ACTIVE_PROPS)
    add('tabs.horizontal.trigger-inactive', '[data-cap="tabs:horizontal"] .caomei-tabs__trigger:not([data-state="active"])', TABS_HORIZONTAL_INACTIVE_PROPS)
    add('tabs.vertical.list', '[data-cap="tabs:vertical"] .caomei-tabs__list', TABS_VERTICAL_LIST_PROPS)
    add('tabs.vertical.trigger-active', '[data-cap="tabs:vertical"] .caomei-tabs__trigger[data-state="active"]', TABS_VERTICAL_ACTIVE_PROPS)
    add('tabs.vertical.trigger-inactive', '[data-cap="tabs:vertical"] .caomei-tabs__trigger:not([data-state="active"])', TABS_VERTICAL_INACTIVE_PROPS)

    /*
     * 栅格：行承载 gutter（gap）与 24 栏轨道，列承载定位（offset + 1 起始线）与排序。
     * `grid-template-columns` 单列一档：取无 gutter + 定宽（480px → 24 × 20px）形态，
     * 解析值为整数 px，规避百分比派生亚像素的跨版本 flaky；带 gutter 形态另测 gap。
     */
    add('grid.row', '[data-cap="grid:basic"] .caomei-row', ROW_PROPS)
    add('grid.col.first', '[data-cap="grid:basic"] .caomei-col:nth-child(1)', COL_PROPS)
    add('grid.col.offset', '[data-cap="grid:basic"] .caomei-col:nth-child(2)', COL_PROPS)
    add('grid.col.order', '[data-cap="grid:basic"] .caomei-col:nth-child(3)', COL_PROPS)
    add('grid.tracks', '[data-cap="grid:tracks"] .caomei-row', ['grid-template-columns'])

    // 多值字段值片与 P0 命中区（见 docs/design/governance/2026-11-03-phase27-m1-3-mobile-matrix-baseline.md）：折行行距 / 值片几何 / 视觉盒 / ::after 命中区
    const hitTargetFields = [
        { name: 'tags', root: '.caomei-tags-input', item: '.caomei-tags-input__tag', remove: '.caomei-tags-input__tag-remove' },
        { name: 'multi', root: '.caomei-multi-select', item: '.caomei-multi-select__tag', remove: '.caomei-multi-select__tag-remove' },
        { name: 'auto', root: '.caomei-auto-complete', item: '.caomei-auto-complete__tag', remove: '.caomei-auto-complete__tag-remove' },
    ]
    for (const field of hitTargetFields) {
        const cap = `[data-cap="hit-target:${field.name}"]`
        add(`hit-target.${field.name}.field`, `${cap} ${field.root}`, HIT_FIELD_PROPS)
        add(`hit-target.${field.name}.item`, `${cap} ${field.item}`, HIT_ITEM_PROPS)
        add(`hit-target.${field.name}.remove`, `${cap} ${field.remove}`, HIT_VISUAL_BOX_PROPS)
        add(`hit-target.${field.name}.remove-hit`, `${cap} ${field.remove}`, HIT_PSEUDO_PROPS, { pseudo: '::after' })
    }

    // 其余 P0 目标族：密码清除 / Tag 关闭 / Message 关闭（视觉盒不变 + 24px 命中区）
    const singleHitTargets = [
        { key: 'password.clear', cap: 'hit-target:password', selector: '.caomei-input__clear' },
        { key: 'tag.close', cap: 'hit-target:tag', selector: '.caomei-tag__close' },
        { key: 'message.close', cap: 'hit-target:message', selector: '.caomei-message__close' },
    ]
    for (const target of singleHitTargets) {
        const selector = `[data-cap="${target.cap}"] ${target.selector}`
        add(`hit-target.${target.key}`, selector, HIT_VISUAL_BOX_PROPS)
        add(`hit-target.${target.key}-hit`, selector, HIT_PSEUDO_PROPS, { pseudo: '::after' })
    }

    /*
     * P1 命中区（表单控件盒）：视觉盒保持原尺寸 + `::after` 扩展到 ≥24×24。
     *
     * RadioButton 单独处理：命中区宿主是含标签并集的根节点，宽随标签文本、高取标签行盒
     * （`line-height: normal`，随运行环境字体度量变化），不构成可冻结的视觉盒契约——
     * 冻结它会在字体解析不同的机器上误报（曾冻结 68×18，另一环境读作 68×20）。
     * 只冻结 `::after` 的 24×24 命中区；控件本体 18px 由指示器键锁定。
     */
    const formHitTargets = [
        { key: 'checkbox', cap: 'checkbox:md', selector: '.caomei-checkbox__control' },
        /** `hitOnly`：宿主盒子由内容决定，只冻结 `::after` 命中区，不冻结视觉盒 */
        { key: 'radio', cap: 'stack:radio-group-invalid', selector: '.caomei-radio-button', hitOnly: true },
        { key: 'switch', cap: 'switch:off', selector: '.caomei-switch' },
        { key: 'slider', cap: 'hit-form:slider', selector: '.caomei-slider__thumb' },
        { key: 'color-area', cap: 'hit-form:color', selector: '.caomei-color-picker__area-thumb' },
        { key: 'color-hue', cap: 'hit-form:color', selector: '.caomei-color-picker__hue-thumb' },
    ]
    for (const target of formHitTargets) {
        const selector = `[data-cap="${target.cap}"] ${target.selector}`
        if (!target.hitOnly) {
            add(`hit-form.${target.key}`, selector, HIT_VISUAL_BOX_PROPS)
        }
        add(`hit-form.${target.key}-hit`, selector, HIT_PSEUDO_PROPS, { pseudo: '::after' })
    }
    add('hit-form.radio-indicator', '[data-cap="stack:radio-group-invalid"] .caomei-radio-button__indicator', HIT_VISUAL_BOX_PROPS)

    // 表单组合层：Form 根 / FormItem / label / required / hint / error / 失败态 label
    add('form.root', '[data-cap="form:default"] .caomei-form', FORM_PROPS)
    add('form.item', '[data-cap="form:default"] .caomei-form-item', FORM_ITEM_PROPS)
    add('form.label', '[data-cap="form:default"] .caomei-form-item__label', FORM_LABEL_PROPS)
    add('form.required', '[data-cap="form:default"] .caomei-form-item__required', ['color'])
    add('form.hint', '[data-cap="form:default"] .caomei-form-item__hint', FORM_MESSAGE_PROPS)
    add('form.error', '[data-cap="form:error"] .caomei-form-item__error', FORM_MESSAGE_PROPS)
    add('form.invalid-label', '[data-cap="form:error"] .caomei-form-item__label', ['color'])

    return samples
}

export const STATIC_SAMPLES = buildStaticSamples()

/** 按钮聚焦态采样：强制 `:focus-visible` 后读描边三属性（与 `button.*` 的未聚焦态同选择器）。 */
export const BUTTON_FOCUS_SAMPLES = BUTTON_VARIANTS.flatMap((variant) =>
    BUTTON_TONES.flatMap((tone) =>
        SIZES.map((size) => ({
            key: `button-focus.${variant}.${tone}.${size}`,
            selector: `[data-cap="button:${variant}:${tone}:${size}"] .caomei-button`,
            props: ['outline-color', 'outline-style', 'outline-width'],
        })),
    ),
)

/** 状态采样：先聚焦（可选强制 `:focus-visible`）再读，覆盖 `:focus-within` / `[aria-invalid]` 分支。 */
export const STATE_SAMPLES = [
    { cap: 'state:input:focus', root: '.caomei-input', inner: 'input' },
    { cap: 'state:input:invalid', root: '.caomei-input', inner: 'input' },
    { cap: 'state:textarea:focus', root: '.caomei-textarea', inner: 'textarea' },
    { cap: 'state:textarea:invalid', root: '.caomei-textarea', inner: 'textarea' },
    { cap: 'state:input-number:focus', root: '.caomei-input-number', inner: 'input' },
    { cap: 'state:input-number:invalid', root: '.caomei-input-number', inner: 'input' },
    { cap: 'state:select:focus', root: '.caomei-select', inner: '.caomei-select', focusVisible: true },
    { cap: 'state:select:invalid', root: '.caomei-select', inner: '.caomei-select', focusVisible: true },
].map((entry) => ({ ...entry, key: entry.cap.split(':').join('.'), selector: `[data-cap="${entry.cap}"] ${entry.root}` }))

/** 触发器采样：属性快照（过滤无句义的 scoped 哈希）+ 外观计算样式，含闭合 / 开合两态。 */
export const TRIGGER_SAMPLES = [
    { name: 'date-picker', selector: '[data-cap="trigger:date-picker"] .caomei-date-picker', panel: '.caomei-date-picker__content' },
    { name: 'color-picker', selector: '[data-cap="trigger:color-picker"] .caomei-color-picker__trigger', panel: '.caomei-color-picker__panel:not(.caomei-color-picker__panel--inline)' },
    { name: 'split-button-menu', selector: '[data-cap="trigger:split-button"] .caomei-split-button__menu', panel: '.caomei-dropdown-menu__content' },
]

/** 需先聚焦的局部层叠采样（`:focus-within` 生效后才写 z-index；`focus` 为目标元素，默认与 `selector` 同）。 */
export const FOCUS_WITHIN_SAMPLES = [
    { key: 'z.button-group.focus-within', selector: '[data-cap="stack:button-group"] .caomei-button', props: Z_PROPS },
    { key: 'z.input-group.focus-within', selector: '[data-cap="stack:input-group"] .caomei-input-group > *', props: Z_PROPS, focus: '[data-cap="stack:input-group"] input' },
]

/** 浮层尺寸档位与层级：最后采样，避免模态遮罩拦截前面的交互采样。 */
export const OVERLAY_SAMPLES = [
    ...SIZES.map((size) => ({ key: `drawer.${size}.content`, selector: `.caomei-drawer__content--${size}`, props: DRAWER_PROPS })),
    { key: 'drawer.overlay', selector: '.caomei-drawer__overlay', props: ['animation-duration', 'transition-duration', 'z-index'] },
    ...SIZES.map((size) => ({ key: `dialog.${size}.content`, selector: `.caomei-dialog__content--${size}`, props: DIALOG_PROPS })),
    { key: 'dialog.overlay', selector: '.caomei-dialog__overlay', props: Z_PROPS },
]

/**
 * Toast 采样：视口层级 + 各语气强调色。
 *
 * 提示由采样脚本在交互采样之后经 `window.__ui.showToasts` 入队（`duration: 0` 常驻）。
 * 不变量：**点击类交互必须排在 Toast 之前**——提示视口固定右上角且逐条 `pointer-events: auto`，
 * 先入队会遮挡后续点击；本段之后无点击类交互（浮层经 `window.__ui` 程序化开合），故置于其前。
 */
export const TOAST_SAMPLES = [
    { key: 'toast.viewport', selector: '[data-cap="toast:viewport"] .caomei-toast-viewport', props: TOAST_VIEWPORT_PROPS },
    /**
     * 逐语气覆盖钩子的解析链：4 个语气各自就地覆盖 4 个钩子，计算样式必须逐项命中覆盖值。
     * 单一语气取样无法区分「钩子接错变量」与「回退默认值」，故按语气逐项冻结。
     */
    ...['primary', 'success', 'warning', 'danger'].map((tone) => ({
        key: `toast.tokens.${tone}`,
        selector: `[data-cap="toast:tokens"] .caomei-toast--${tone}`,
        props: TOAST_ROOT_PROPS,
    })),
    ...TOAST_TONES.flatMap((tone) => [
        { key: `toast.${tone}.root`, selector: `[data-cap="toast:viewport"] .caomei-toast--${tone}`, props: TOAST_ROOT_PROPS },
        { key: `toast.${tone}.icon`, selector: `[data-cap="toast:viewport"] .caomei-toast--${tone} .caomei-toast__icon`, props: ['color'] },
    ]),
]

/**
 * 锚定浮层面板采样：逐个点击触发器 → 读面板计算样式 → Escape 关闭。
 * 选择器对应夹具 `[data-cap="panel:<name>"]`；`props` 按面板契约区分（背景 / 圆角 / 阴影）。
 * 不采样面板尺寸 / 位置——由内容与视口决定，非本批契约。
 */
export const PANEL_SAMPLES = [
    { name: 'select', trigger: '[data-cap="panel:select"] .caomei-select', panel: '.caomei-select__content', props: PANEL_BG_PROPS },
    { name: 'multi-select', trigger: '[data-cap="panel:multi-select"] .caomei-multi-select', panel: '.caomei-multi-select__content', props: PANEL_BG_PROPS },
    { name: 'auto-complete', trigger: '[data-cap="panel:auto-complete"] .caomei-auto-complete', panel: '.caomei-auto-complete__content', props: PANEL_SHADOW_PROPS },
    { name: 'date-picker', trigger: '[data-cap="panel:date-picker"] .caomei-date-picker', panel: '.caomei-date-picker__content', props: PANEL_DATE_PICKER_PROPS },
    { name: 'color-picker', trigger: '[data-cap="panel:color-picker"] .caomei-color-picker__trigger', panel: '.caomei-color-picker__panel:not(.caomei-color-picker__panel--inline)', props: COLOR_PICKER_PANEL_PROPS },
    { name: 'popover', trigger: '[data-cap="panel:popover"] .caomei-popover__trigger', panel: '.caomei-popover__content', props: PANEL_POPOVER_PROPS },
    { name: 'dropdown-menu', trigger: '[data-cap="panel:dropdown-menu"] .caomei-dropdown-menu__trigger', panel: '.caomei-dropdown-menu__content', props: PANEL_BG_PROPS },
]

/**
 * 菜单项状态采样：展开菜单后高亮首个条目、并读取选中项，覆盖 `[data-highlighted]` 与 `[aria-checked]`。
 * 选择器对应夹具 `[data-cap="panel:dropdown-states"]`。
 */
export const PANEL_ITEM_STATE_SAMPLES = [
    {
        key: 'menu.item.highlighted',
        trigger: '[data-cap="panel:dropdown-states"] .caomei-dropdown-menu__trigger',
        panel: '.caomei-dropdown-menu__content',
        item: '.caomei-dropdown-menu__item[data-highlighted]',
        hover: '.caomei-dropdown-menu__item',
        props: ['background-color', 'color'],
    },
    // 选中态的唯一视觉线索是单选指示器图标：直接采图标，缺失即 __missing
    {
        key: 'menu.item.checked-indicator',
        trigger: '[data-cap="panel:dropdown-states"] .caomei-dropdown-menu__trigger',
        panel: '.caomei-dropdown-menu__content',
        item: '.caomei-dropdown-menu__item[aria-checked="true"] .caomei-dropdown-menu__indicator svg',
        props: ['width', 'height', 'color'],
    },
    {
        key: 'select.item.highlighted',
        trigger: '[data-cap="panel:select"] .caomei-select',
        panel: '.caomei-select__content',
        item: '.caomei-select__item[data-highlighted]',
        hover: '.caomei-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'select.item.checked',
        trigger: '[data-cap="panel:select"] .caomei-select',
        panel: '.caomei-select__content',
        item: '.caomei-select__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'multi-select.item.highlighted',
        trigger: '[data-cap="panel:multi-select"] .caomei-multi-select',
        panel: '.caomei-multi-select__content',
        item: '.caomei-multi-select__item[data-highlighted]',
        hover: '.caomei-multi-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'multi-select.item.checked',
        trigger: '[data-cap="panel:multi-select"] .caomei-multi-select',
        panel: '.caomei-multi-select__content',
        item: '.caomei-multi-select__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-multi-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'combobox.item.highlighted',
        trigger: '[data-cap="panel:combobox"] .caomei-combobox',
        panel: '.caomei-combobox__content',
        item: '.caomei-combobox__item[data-highlighted]',
        hover: '.caomei-combobox__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'combobox.item.checked',
        trigger: '[data-cap="panel:combobox"] .caomei-combobox',
        panel: '.caomei-combobox__content',
        item: '.caomei-combobox__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-combobox__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'auto-complete.item.highlighted',
        trigger: '[data-cap="panel:auto-complete"] .caomei-auto-complete',
        panel: '.caomei-auto-complete__content',
        item: '.caomei-auto-complete__item[data-highlighted]',
        hover: '.caomei-auto-complete__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'auto-complete.item.checked',
        trigger: '[data-cap="panel:auto-complete"] .caomei-auto-complete',
        panel: '.caomei-auto-complete__content',
        item: '.caomei-auto-complete__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-auto-complete__item',
        props: ['background-color', 'color'],
    },
]

/**
 * 按钮 hover / active 计算样式采样：只取 `md` 档（颜色不随尺寸变化），覆盖 **3 变体 × 6 语气**。
 *
 * 采这两个态的原因：`:hover` / `:active` 的取值由 `color-mix()` 在浏览器内派生，happy-dom 既不算
 * scoped CSS 也不算 `color-mix()`，只有真实 Chromium 的计算样式能证明「与默认态不同」且颜色落在预期档位。
 * 采样前经 CDP `CSS.forcePseudoState` 强制伪类，状态稳定后再读（`background-color` / `color` 参与过渡）。
 */
export const BUTTON_STATE_PROPS = [
    'background-color', 'color', 'border-top-color', 'border-left-color',
]
/*
  本不变量假定状态反馈落在上面这些颜色属性上；若将来改由 `box-shadow` / `transform` / `filter` 承载，
  必须同步扩展该数组，否则会以「active 无独立反馈」的误导性错误收场。
*/
export const BUTTON_STATE_SAMPLES = BUTTON_VARIANTS.flatMap((variant) =>
    BUTTON_TONES.flatMap((tone) => [
        {
            key: `button-hover.${variant}.${tone}`,
            selector: `[data-cap="button:${variant}:${tone}:md"] .caomei-button`,
            props: BUTTON_STATE_PROPS,
            forcedPseudoClasses: ['hover'],
        },
        {
            key: `button-active.${variant}.${tone}`,
            selector: `[data-cap="button:${variant}:${tone}:md"] .caomei-button`,
            props: BUTTON_STATE_PROPS,
            forcedPseudoClasses: ['hover', 'active'],
        },
    ]),
)

/**
 * 状态反馈不变量：`hover` 必须与默认态不同、`active` 必须与 `hover` 不同。
 *
 * 为什么必须单独守卫：`--freeze` 会把「规则没生效、三个态取值完全相同」的现状一并冻结成基线，
 * 于是基线比对从此永远通过——这类静默失效只能靠三态之间的**相对差异**拦住。
 *
 * @param {Record<string, Record<string, string>>} entries 采集结果
 * @returns {{ ok: boolean, failures: string[] }}
 */
export function verifyButtonStates(entries) {
    const failures = []
    for (const sample of BUTTON_STATE_SAMPLES) {
        const [prefix, variant, tone] = sample.key.split('.')
        const state = prefix.replace('button-', '')
        const defaultKey = `button.${variant}.${tone}.md`
        const baseline = entries[defaultKey]
        const current = entries[sample.key]
        if (!baseline || !current) {
            failures.push(`${sample.key}: 缺少可比对的采样（${defaultKey} 或本条缺失）`)
            continue
        }
        const differs = (left, right) => Object.keys(right).some((prop) => left[prop] !== right[prop])
        if (!differs(baseline, current)) {
            failures.push(`${sample.key}: 与默认态 ${defaultKey} 完全一致（状态规则未生效）`)
            continue
        }
        const hoverKey = `button-hover.${variant}.${tone}`
        if (state === 'active' && entries[hoverKey] && !differs(entries[hoverKey], current)) {
            failures.push(`${sample.key}: 与 ${hoverKey} 完全一致（active 无独立反馈）`)
        }
    }
    return { ok: failures.length === 0, failures }
}

/** 全部声明式采样项（静态 + 按钮聚焦态 + 状态 + 焦点层叠 + Toast + 锚定面板 + 浮层）；触发器属性快照另按 `TRIGGER_SAMPLES` 生成。 */
export function declaredKeys() {
    return [
        ...STATIC_SAMPLES.map((item) => item.key),
        ...BUTTON_FOCUS_SAMPLES.map((item) => item.key),
        ...BUTTON_STATE_SAMPLES.map((item) => item.key),
        ...STATE_SAMPLES.map((item) => item.key),
        ...FOCUS_WITHIN_SAMPLES.map((item) => item.key),
        ...TOAST_SAMPLES.map((item) => item.key),
        ...PANEL_SAMPLES.map((item) => `panel.${item.name}`),
        ...PANEL_ITEM_STATE_SAMPLES.map((item) => item.key),
        'confirm-dialog.content',
        ...OVERLAY_SAMPLES.map((item) => item.key),
        ...TRIGGER_SAMPLES.flatMap((item) => [`trigger.${item.name}.attrs`, `trigger.${item.name}.style`, `trigger.${item.name}.open`, `trigger.${item.name}.closed`]),
    ]
}

/**
 * 受检面不变量：每条声明的采样都必须在结果里出现，且选择器命中。
 *
 * @param {Record<string, unknown>} entries 采集结果
 * @param {string[]} keys 声明的采样键（默认取 `declaredKeys()`）
 * @returns {{ ok: boolean, missing: string[], unmatched: string[] }} `missing` = 未采集到；`unmatched` = 选择器未命中
 */
export function verifyCoverage(entries, keys = declaredKeys()) {
    const missing = keys.filter((key) => entries[key] === undefined)
    const unmatched = keys.filter((key) => {
        const value = entries[key]
        return typeof value === 'object' && value !== null && '__missing' in value
    })
    return { ok: missing.length === 0 && unmatched.length === 0, missing, unmatched }
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

async function waitForServer(timeoutMs = 60_000) {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
        try {
            const response = await fetch(BASE_URL)
            if (response.ok) {
                return
            }
        } catch {
            // 未就绪，重试
        }
        await sleep(250)
    }
    throw new Error(`夹具服务未就绪：${BASE_URL}`)
}

/** 构造 Chromium 启动参数（root 容器内必须关闭沙箱与 zygote，见测试规范 §7）。 */
export function chromiumArgs({ isRoot = typeof process.getuid === 'function' && process.getuid() === 0, isCI = Boolean(process.env.CI) } = {}) {
    return [
        '--disable-dev-shm-usage',
        ...(isCI || isRoot ? ['--no-sandbox'] : []),
        ...(isRoot ? ['--no-zygote'] : []),
    ]
}

async function collect(page, cdp, rootNodeId) {
    const entries = {}
    const errors = []

    const readStyle = async (key, selector, props, pseudo = null) => {
        try {
            entries[key] = await page.evaluate(
                ([target, properties, pseudoElement]) => {
                    const element = document.querySelector(target)
                    if (!element) {
                        return { __missing: target }
                    }
                    const computed = getComputedStyle(element, pseudoElement)
                    const output = {}
                    for (const property of properties) {
                        output[property] = computed.getPropertyValue(property)
                    }
                    return output
                },
                [selector, props, pseudo],
            )
        } catch (error) {
            errors.push(`${key}: ${String(error)}`)
        }
    }

    const readAttrs = async (key, selector) => {
        try {
            entries[key] = await page.evaluate(
                ([target, volatilePattern, volatileNames]) => {
                    const element = document.querySelector(target)
                    if (!element) {
                        return { __missing: target }
                    }
                    // 过滤无语义的 scoped 哈希（`data-v-*` 跨构建必然变化）；序列化为单属性对象，
                    // 否则 diff 会按字符串下标展开成上百条假差异。
                    const volatile = new RegExp(volatilePattern, 'g')
                    const names = element.getAttributeNames()
                        .filter((name) => !name.startsWith('data-v-') && !volatileNames.includes(name))
                        .sort()
                    const dump = names
                        .map((name) => `${name}="${String(element.getAttribute(name)).replace(volatile, '-v-*')}"`)
                        .join(' ')
                    return { dump: `${element.tagName} ${dump}` }
                },
                [selector, VOLATILE_ATTR_PATTERN, VOLATILE_ATTR_NAMES],
            )
        } catch (error) {
            errors.push(`${key}: ${String(error)}`)
        }
    }

    const forceSiblingPseudo = async (selector, pseudoClasses) => {
        const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: rootNodeId, selector })
        if (!nodeId) {
            // 不静默：强制伪类未生效会让「已聚焦 / 已悬停」的采样退回默认态，与基线「双错同形」时给出假通过
            errors.push(`force-pseudo: 选择器未命中 ${selector}`)
            return false
        }
        await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: pseudoClasses })
        return true
    }

    /** 聚焦后断言焦点确实落在目标或其内部（防止把 `focus()` 打在不可聚焦的包装层上而静默采到未聚焦值）。 */
    const assertFocusedInside = async (key, selector) => {
        const focused = await page.evaluate(
            (target) => {
                const element = document.querySelector(target)
                return Boolean(element) && (document.activeElement === element || element.contains(document.activeElement))
            },
            selector,
        )
        if (!focused) {
            errors.push(`${key}: 聚焦未落到 ${selector}（:focus-within 不会生效）`)
        }
    }

    // ── 静态计算样式 ────────────────────────────────────────────────
    for (const sample of STATIC_SAMPLES) {
        await readStyle(sample.key, sample.selector, sample.props, sample.pseudo)
    }

    // 多值字段折行前置：值片须跨 ≥2 行，否则「多行行距」采样面失去判别力
    for (const field of HIT_TARGET_WRAP_FIELDS) {
        const lines = await page.locator(`[data-cap="hit-target:${field.name}"] ${field.item}`).evaluateAll((elements) =>
            new Set(elements.map((element) => Math.round(element.getBoundingClientRect().top))).size)
        if (lines < 2) {
            errors.push(`hit-target.${field.name}: 值片仅 ${lines} 行，多行行距采样失去判别力`)
        }
    }
    for (const sample of TRIGGER_SAMPLES) {
        await readAttrs(`trigger.${sample.name}.attrs`, sample.selector)
        await readStyle(`trigger.${sample.name}.style`, sample.selector, TRIGGER_PROPS)
    }

    // ── 按钮聚焦态：强制 `:focus-visible` 后读描边 ───────────────────
    for (const sample of BUTTON_FOCUS_SAMPLES) {
        await forceSiblingPseudo(sample.selector, ['focus-visible'])
        await readStyle(sample.key, sample.selector, sample.props)
        await forceSiblingPseudo(sample.selector, [])
    }

    // ── 按钮 hover / active 态：强制伪类后读状态色（与 `button.*` 的默认态逐属性比对）──
    for (const sample of BUTTON_STATE_SAMPLES) {
        await forceSiblingPseudo(sample.selector, sample.forcedPseudoClasses)
        await sleep(SETTLE_MS)
        await readStyle(sample.key, sample.selector, sample.props)
        await forceSiblingPseudo(sample.selector, [])
    }

    // ── 状态与几何：聚焦 / 非法态 ────────────────────────────────────
    for (const sample of STATE_SAMPLES) {
        await page.locator(`[data-cap="${sample.cap}"] ${sample.inner}`).first().focus()
        if (sample.focusVisible) {
            await forceSiblingPseudo(sample.selector, ['focus-visible'])
        }
        await sleep(SETTLE_MS)
        await readStyle(sample.key, sample.selector, FOCUS_PROPS)
        if (sample.focusVisible) {
            await forceSiblingPseudo(sample.selector, [])
        }
    }

    // ── 局部层叠（需 `:focus-within`）────────────────────────────────
    for (const sample of FOCUS_WITHIN_SAMPLES) {
        const focusTarget = sample.focus ?? sample.selector
        await page.locator(focusTarget).first().focus()
        await assertFocusedInside(sample.key, focusTarget)
        await readStyle(sample.key, sample.selector, sample.props)
    }

    // ── 触发器开合态：闭合态属性快照不足以证明接线等价 ────────────────
    for (const sample of TRIGGER_SAMPLES) {
        await page.locator(sample.selector).first().click()
        await page.waitForSelector(sample.panel, { state: 'visible' })
        await readAttrs(`trigger.${sample.name}.open`, sample.selector)
        await page.keyboard.press('Escape')
        await page.waitForSelector(sample.panel, { state: 'detached' })
        await readAttrs(`trigger.${sample.name}.closed`, sample.selector)
    }

    // ── 锚定浮层面板：背景 / 圆角 / 阴影（浮层视觉契约固化；点击类交互须排在 Toast 之前）──
    for (const sample of PANEL_SAMPLES) {
        await page.locator(sample.trigger).first().click()
        await page.waitForSelector(sample.panel, { state: 'visible' })
        await sleep(SETTLE_MS)
        await readStyle(`panel.${sample.name}`, sample.panel, sample.props)
        await page.keyboard.press('Escape')
        await page.waitForSelector(sample.panel, { state: 'detached' })
    }

    // ── 菜单项状态：展开一次菜单，先测高亮态再测选中态 ────────────────
    for (const sample of PANEL_ITEM_STATE_SAMPLES) {
        await page.locator(sample.trigger).first().click()
        await page.waitForSelector(sample.panel, { state: 'visible' })
        await sleep(SETTLE_MS)
        if (sample.hover) {
            await page.locator(sample.hover).first().hover()
            await page.waitForSelector(sample.item, { state: 'visible' })
            await sleep(SETTLE_MS)
        }
        await readStyle(sample.key, sample.item, sample.props)
        await page.keyboard.press('Escape')
        await page.waitForSelector(sample.panel, { state: 'detached' })
    }

    // ── Toast：入队常驻提示后读视口层级与各语气强调色 ────────────────
    // 不变量：点击类交互必须排在 Toast 之前（提示视口固定右上角、逐条 pointer-events: auto）。
    await page.evaluate(() => {
        window.__ui.showToasts()
    })
    await page.waitForSelector('.caomei-toast', { state: 'visible' })
    await sleep(SETTLE_MS)
    for (const sample of TOAST_SAMPLES) {
        await readStyle(sample.key, sample.selector, sample.props)
    }

    // ── 浮层尺寸档位与层级（模态遮罩会拦截点击，故排最后）────────────
    await page.evaluate(() => {
        for (const size of ['sm', 'md', 'lg']) {
            window.__ui.setDrawer(size, true)
            window.__ui.setDialog(size, true)
        }
    })
    await page.waitForSelector('.caomei-drawer__content', { state: 'visible' })
    await page.waitForSelector('.caomei-dialog__content', { state: 'visible' })
    await sleep(SETTLE_MS)
    for (const sample of OVERLAY_SAMPLES) {
        await readStyle(sample.key, sample.selector, sample.props)
    }

    // ── ConfirmDialog 面板：命令式打开，与模态同属最后一段 ──────────────
    await page.evaluate(() => {
        window.__ui.confirm()
    })
    await page.waitForSelector('.caomei-confirm-dialog__content', { state: 'visible' })
    await sleep(SETTLE_MS)
    await readStyle('confirm-dialog.content', '.caomei-confirm-dialog__content', ['background-color'])

    return { entries, errors }
}

export async function capture({ freeze = false } = {}) {
    // 动态 import：装置的单测（happy-dom）只需纯函数，不应拉起 Playwright。
    const { chromium } = await import('@playwright/test')

    const vite = spawn('pnpm', ['exec', 'vite', '--config', path.relative(REPO_ROOT, CONFIG_FILE)], {
        cwd: REPO_ROOT,
        stdio: 'ignore',
    })

    let browser
    try {
        await waitForServer()
        browser = await chromium.launch({ args: chromiumArgs() })
        const page = await browser.newPage({ viewport: VIEWPORT })
        const pageErrors = []
        page.on('pageerror', (error) => pageErrors.push(String(error)))
        await page.goto(BASE_URL, { waitUntil: 'networkidle' })
        // 首帧就绪判定：夹具第一个采样段的首个标记
        await page.waitForSelector('[data-cap="size:auto-complete:md"]')
        await page.evaluate(() => document.fonts.ready)
        await sleep(SETTLE_MS)

        const cdp = await page.context().newCDPSession(page)
        await cdp.send('DOM.enable')
        await cdp.send('CSS.enable')
        const { root } = await cdp.send('DOM.getDocument', { depth: -1 })

        const { entries, errors } = await collect(page, cdp, root.nodeId)
        errors.push(...pageErrors.map((error) => `pageerror: ${error}`))

        const coverage = verifyCoverage(entries)
        const payload = {
            capturedAt: new Date().toISOString(),
            chromiumVersion: browser.version(),
            viewport: `${VIEWPORT.width}x${VIEWPORT.height}`,
            entries,
            errors,
        }

        if (!coverage.ok) {
            errors.push(
                `受检面不变量失败：未采集 ${coverage.missing.length} 项${coverage.missing.length > 0 ? `（${coverage.missing.join(', ')}）` : ''}`
                + `、选择器未命中 ${coverage.unmatched.length} 项${coverage.unmatched.length > 0 ? `（${coverage.unmatched.join(', ')}）` : ''}`,
            )
        }

        if (errors.length > 0) {
            for (const error of errors) {
                console.error(`[capture][error] ${error}`)
            }
            throw new Error(`采集失败：${errors.length} 个错误（不写入结果）`)
        }

        const states = verifyButtonStates(entries)
        if (!states.ok) {
            for (const failure of states.failures) {
                console.error(`[capture][state] ${failure}`)
            }
            throw new Error(`状态反馈不变量失败：${states.failures.length} 项（不写入结果）`)
        }

        const items = Object.keys(entries).length
        if (freeze) {
            mkdirSync(dirname, { recursive: true })
            writeFileSync(DEFAULT_BASELINE_FILE, `${JSON.stringify(payload, null, 4)}\n`)
            console.info(`[capture] 冻结基线写入 ${path.relative(REPO_ROOT, DEFAULT_BASELINE_FILE)}（${items} 项，chromium ${payload.chromiumVersion}）`)
            return { ok: true, items, freeze: true }
        }

        mkdirSync(path.dirname(DEFAULT_SNAPSHOT_FILE), { recursive: true })
        writeFileSync(DEFAULT_SNAPSHOT_FILE, `${JSON.stringify(payload, null, 4)}\n`)

        const baseline = readEntries(DEFAULT_BASELINE_FILE)
        const diffs = diffEntries(baseline, entries)
        if (diffs.length === 0) {
            console.info(`[capture] 0 差异：${items} 项逐属性与冻结基线一致`)
            return { ok: true, items, freeze: false, diffs }
        }

        console.error(`[capture] ${diffs.length} 处差异（相对冻结基线）：`)
        for (const line of formatDiffs(diffs)) {
            console.error(line)
        }
        return { ok: false, items, freeze: false, diffs }
    } finally {
        if (browser) {
            await browser.close()
        }
        vite.kill('SIGTERM')
    }
}

export async function main(argv = process.argv.slice(2)) {
    try {
        // 严格解析：未知参数即失败，避免 '--freeze' 拼错时静默落入比对模式并报「0 差异」
        const { freeze } = parseCliOptions(argv, { defaults: { freeze: false }, flags: { '--freeze': { key: 'freeze' } } })
        const result = await capture({ freeze })
        return result.ok ? 0 : 1
    } catch (error) {
        console.error(`[capture][error] ${error instanceof Error ? error.message : String(error)}`)
        return 1
    }
}

if (isDirectExecution(import.meta.url)) {
    process.exitCode = await main()
}
