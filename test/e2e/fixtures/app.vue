<script setup lang="ts">
import { computed, defineComponent, h, onMounted, ref, shallowRef, watch } from 'vue'
import { Compass, Home, Settings, User, X } from '@lucide/vue'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'
import 'vue-echarts/style.css'
import type { EditorKernel } from '@/components/rich-text-editor'
import type { DataTablePageEvent } from '@/components/data-table'
import {
    CaomeiAccordion,
    CaomeiAccordionItem,
    CaomeiActionSheet,
    CaomeiCell,
    CaomeiCellGroup,
    CaomeiEditable,
    CaomeiEditableArea,
    CaomeiEditableInput,
    CaomeiEditablePreview,
    CaomeiEmpty,
    CaomeiTreeVirtualizer,
    CaomeiVirtualList,
    CaomeiTagGroup,
    CaomeiTagGroupItem,
    CaomeiTagGroupItemDelete,
    CaomeiTagGroupItemText,
    CaomeiTabbar,
    CaomeiTabbarItem,
    CaomeiAlert,
    CaomeiAnchor,
    CaomeiAutoComplete,
    CaomeiAvatar,
    CaomeiBackTop,
    CaomeiBadge,
    CaomeiButton,
    CaomeiButtonGroup,
    CaomeiCalendar,
    CaomeiCascader,
    CaomeiCard,
    CaomeiCarousel,
    CaomeiCarouselSlide,
    CaomeiChart,
    CaomeiCheckbox,
    CaomeiCheckboxGroup,
    CaomeiCol,
    CaomeiCollapsible,
    CaomeiColorPicker,
    CaomeiConfirmDialog,
    CaomeiContextMenu,
    CaomeiContextMenuContent,
    CaomeiContextMenuTrigger,
    CaomeiDataTable,
    CaomeiDataView,
    CaomeiDatePicker,
    CaomeiDescriptions,
    CaomeiDescriptionsItem,
    CaomeiDialog,
    CaomeiDivider,
    CaomeiDragSort,
    CaomeiDrawer,
    CaomeiDropdownMenu,
    CaomeiDropdownMenuContent,
    CaomeiDropdownMenuItem,
    CaomeiMenubar,
    CaomeiNavigationMenu,
    CaomeiNavigationMenuContent,
    CaomeiNavigationMenuLink,
    CaomeiNavigationMenuTrigger,
    CaomeiMenubarContent,
    CaomeiMenubarItem,
    CaomeiMenubarMenu,
    CaomeiMenubarTrigger,
    CaomeiDropdownMenuTrigger,
    CaomeiFileUpload,
    CaomeiForm,
    CaomeiFormItem,
    CaomeiHoverCard,
    CaomeiHoverCardContent,
    CaomeiHoverCardTrigger,
    CaomeiImage,
    CaomeiIcon,
    CaomeiInput,
    CaomeiInputGroup,
    CaomeiInputNumber,
    CaomeiInputOtp,
    CaomeiList,
    CaomeiMessage,
    CaomeiCombobox,
    CaomeiMultiSelect,
    CaomeiNavBar,
    CaomeiNoticeBar,
    CaomeiSearchBar,
    CaomeiPageHeader,
    CaomeiPaginator,
    CaomeiPassword,
    CaomeiPicker,
    CaomeiPinchZoom,
    CaomeiNotificationPanel,
    CaomeiPopover,
    CaomeiPopoverContent,
    CaomeiPopoverTrigger,
    CaomeiPullRefresh,
    CaomeiPopconfirm,
    CaomeiRadioButton,
    CaomeiRadioGroup,
    CaomeiRating,
    CaomeiRow,
    CaomeiSelect,
    CaomeiRichTextEditor,
    CaomeiResult,
    CaomeiSelectButton,
    CaomeiSlider,
    CaomeiSplitButton,
    CaomeiSplitter,
    CaomeiSplitterPanel,
    CaomeiSplitterResizeHandle,
    CaomeiStepper,
    CaomeiSticky,
    CaomeiStepperDescription,
    CaomeiStepperIndicator,
    CaomeiStepperItem,
    CaomeiStepperList,
    CaomeiStepperSeparator,
    CaomeiStepperTitle,
    CaomeiStepperTrigger,
    CaomeiSwipeAction,
    CaomeiSwitch,
    CaomeiTagsInput,
    CaomeiTabs,
    CaomeiTabList,
    CaomeiTabTrigger,
    CaomeiTabContent,
    CaomeiTag,
    CaomeiTextarea,
    CaomeiTimePicker,
    CaomeiTree,
    CaomeiTreeSelect,
    CaomeiWatermark,
    CaomeiToastProvider,
    CaomeiToggleButton,
    CaomeiToolbar,
    CaomeiToolbarButton,
    CaomeiToolbarLink,
    CaomeiTooltip,
    CaomeiTooltipContent,
    CaomeiTooltipProvider,
    CaomeiTooltipText,
    CaomeiTooltipTrigger,
    CaomeiTour,
    CaomeiBreadcrumb,
    CaomeiBreadcrumbItem,
    CaomeiMenu,
    CaomeiMenuItem,
    CaomeiSubMenu,
    useConfirm,
} from '@/index'
import CollabNestedDriver from './collab-nested-driver.vue'
import CollabToastDriver from './collab-toast-driver.vue'
import ToastContrastDriver from './toast-contrast-driver.vue'

/*
 * E2E 夹具：为响应式设计 §4 的断言提供可复现的被测形态。
 * 用例口径见 test/e2e/responsive.e2e.ts；标签取现实 UI 文案长度，
 * 不引入响应式设计 §3 矩阵 #8 登记的超长选项边界（单个约 35 字）。
 *
 * 新增 section 一律追加在末尾：`ScrollCase.entryFrom` 依赖 DOM 顺序（ButtonGroup 之前
 * 紧邻 Dialog 触发器），中间插入会破坏键盘用例。
 */

/** 内联 SVG 占位图：夹具不依赖外部资源与构建期静态资源 */
const noticeBarClosed = ref(0)

const searchBarValue = ref('')
const searchBarSubmitted = ref('')
const searchBarState = ref<'idle' | 'empty' | 'done'>('idle')
const searchBarCancelCount = ref(0)
function onSearchBarSearch(value: string): void {
    searchBarSubmitted.value = value
    searchBarState.value = value.trim() ? 'done' : 'empty'
}
function onSearchBarReset(): void {
    searchBarSubmitted.value = ''
    searchBarState.value = 'idle'
}
function onSearchBarCancel(): void {
    searchBarCancelCount.value += 1
    onSearchBarReset()
}

const pinchZoomSrc = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#93c5fd"/><circle cx="200" cy="150" r="80" fill="#1d4ed8"/></svg>')}`

/**
 * 浮层面板用例：触发器定宽（section 的 `width: min(20rem, 100%)`，与组件的
 * `--caomei-select-max-width` 一致），选项文本**短于**触发器。
 *
 * 该组合是 `expectPanelNotNarrowerThanTrigger` 的判别场景：面板宽度由
 * `min-width: min(触发器宽, 可用宽)` 决定，规则失效（如 Reka 可用宽变量重命名导致
 * `var()` 计算值无效、回落到 `min-width: auto`）时面板会退化为内容宽（≈160px），断言即失败。
 */
const panelOptions = [
    { label: '按创建时间倒序排列', value: 'created-desc' },
    { label: '按最后更新时间排序', value: 'updated-desc' },
    { label: '按浏览量从高到低', value: 'views-desc' },
    { label: '按点赞数量从高到低', value: 'likes-desc' },
    { label: '按评论数量从高到低', value: 'comments-desc' },
    { label: '按标题拼音首字母排序', value: 'title-asc' },
]

const overlayCascadeOptions = [
    {
        label: '生产环境',
        value: 'prod',
        children: [
            { label: '主仓库', value: 'main' },
            { label: '镜像仓库', value: 'mirror' },
        ],
    },
    {
        label: '测试环境',
        value: 'test',
        children: [{ label: '沙箱', value: 'sandbox' }],
    },
]

const selectValue = ref<string | null>(null)

/** 首击穿透用例：背景按钮的点击计数（浮层展开态点一次就应加一） */
const firstClickCount = ref(0)

/** 行内编辑用例：受控值与被提交的值 */
const editableTitle = ref('季度经营分析')
const editableSubmitted = ref('')
/** 只读 / 禁用夹具值：用于验证「可看不可改」「不可进入写回」 */
const editableReadonly = ref('只读标题')

/** 标签组用例：标签列表、选中集合与最近被移除的值 */
const tagGroupTags = ref(['Vue', 'TypeScript', 'CSS'])
const tagGroupSelected = ref<string[]>(['Vue'])
const tagGroupRemoved = ref('')

/** 虚拟树用例：200 个分组 × 5 个子节点（共 1200 个节点），只应渲染可视区附近的行 */
const virtualTreeItems = Array.from({ length: 200 }, (_, index) => ({
    id: `vg-${index}`,
    label: `分组 ${index + 1}`,
    children: Array.from({ length: 5 }, (_, childIndex) => ({
        id: `vg-${index}-${childIndex}`,
        label: `条目 ${index + 1}-${childIndex + 1}`,
    })),
}))
const virtualTreeExpanded = ref<string[]>(['vg-0', 'vg-1'])
const virtualTreeSelected = ref<string[]>([])

/** 滚轮选择器用例：两列 + 循环，键盘与点击都写回同一个模型 */
const pickerColumns = [
    {
        label: '省份',
        options: [
            { label: '浙江', value: 'zj' },
            { label: '江苏', value: 'js' },
            { label: '广东', value: 'gd' },
        ],
    },
    {
        label: '城市',
        options: [
            { label: '杭州', value: 'hz' },
            { label: '南京', value: 'nj' },
        ],
    },
]
const pickerValue = ref<(string | number)[]>(['zj', 'hz'])

/** 有界自动行数：8 个选项（自动封顶 7 行）与 minVisibleCount=5 的 3 选项列 */
const pickerAutoColumns = [
    {
        label: '选项',
        options: Array.from({ length: 8 }, (_, index) => ({
            label: `选项 ${index + 1}`,
            value: `opt-${index + 1}`,
        })),
    },
]
const pickerBoundsColumns = [
    {
        label: '城市',
        options: [
            { label: '杭州', value: 'hz' },
            { label: '南京', value: 'nj' },
            { label: '苏州', value: 'sz' },
        ],
    },
]
const pickerAutoValue = ref<(string | number)[]>(['opt-1'])
const pickerBoundsValue = ref<(string | number)[]>(['hz'])

/** 吸顶用例：内层滚动容器 + 吸顶条，记录 change 事件状态 */
const stickyOffset = ref(8)
const stickyState = ref('idle')

function onStickyChange(next: { stuck: boolean, constrained: boolean }): void {
    if (next.constrained) {
        stickyState.value = 'constrained'
        return
    }
    stickyState.value = next.stuck ? 'stuck' : 'idle'
}

/** 移除即从列表移除，验证「列表由调用方维护」的语义 */
function onTagGroupRemove(value: string): void {
    tagGroupRemoved.value = value
    tagGroupTags.value = tagGroupTags.value.filter((tag) => tag !== value)
}
const editableDisabled = ref('禁用标题')
const multiSelectValue = ref<string[]>([])
const autoCompleteValue = ref<string>()

/** 换行类用例：成员总宽在 390 / 768 下明确超出容器可用宽（留出可判定的余量） */
const toolbarActions = [
    '新建文章并保存为草稿',
    '编辑当前选中的文章内容',
    '复制为新的草稿副本',
    '移动到回收站文件夹中',
    '批量导出所选文章数据',
    '删除所选文章内容',
]

const selectButtonOptions = [
    { label: '按创建时间排序', value: 'created' },
    { label: '按更新时间排序', value: 'updated' },
    { label: '按浏览量排序', value: 'views' },
    { label: '按点赞数量排序', value: 'likes' },
    { label: '按评论数量排序', value: 'comments' },
]

const segmentValue = ref<string>('created')

const selectButtonLongOptions = [
    { label: '按最近一次审核通过并同步到正式环境的发布时间排序（含手动回填）', value: 'reviewed' },
    { label: '按浏览量排序', value: 'views' },
]

const segmentLongValue = ref<string>('reviewed')

const narrowSlider = ref(40)

const dialogFooterActions = [
    '取消此次发布操作',
    '仅保存为草稿',
    '保存并继续编辑内容',
    '保存并立即发布上线',
]

const dialogOpen = ref(false)

/** 滚动类用例：内容总宽明确超出 390 / 768 的容器可用宽，桌面（1280）放得下 */
const versionActions = [
    '查看当前文章的变更历史记录',
    '对比当前版本与上一版本的差异',
    '还原到选中的历史版本并发布',
    '导出为纯文本文件并下载',
    '分享给协作者查看详情',
    '删除这一条历史版本记录',
]

const splitButtonItems = [
    { label: '导出为 Markdown' },
    { label: '导出为纯文本' },
]

/**
 * 含日历面板用例（响应式设计 §3 矩阵 #6）：DatePicker 的 portal 面板内容定宽（`width: max-content`），
 * 内联 Calendar 为内容驱动宽度。触发器/容器同样定宽，用于观察面板与触发的相对几何。
 */
const datePickerValue = ref<Date | null>(null)
const datePickerEdgeValue = ref<Date | null>(null)
const calendarValue = ref<Date | null>(null)
/** 区间选择夹具：固定 2026-09 初始区间，使面板打开即落在可确定断言的月份 */
const datePickerRangeValue = ref<[Date, Date] | null>([new Date(2026, 8, 1), new Date(2026, 8, 7)])
const datePickerRangeMin = new Date(2026, 0, 1)
const datePickerRangeMax = new Date(2026, 11, 31)

/**
 * 浮层断点宽度用例（响应式设计 §3 矩阵 #17）：断点键取迁移期实测值（1199 / 575），
 * 三档验收视口分别命中「不命中 / 1199 档 / 575 档」三条路径。
 */
const dialogBreakpointsOpen = ref(false)
const dialogBreakpoints = { '1199px': '85vw', '575px': '95vw' }

/** 栅格断点夹具：列 B 在 lg 档的完整覆盖（`span` + `offset` + `order` 三字段齐备，offset 取非 0 使运行时也判别 offset 覆盖） */
const gridColumnBLg = { span: 12, offset: 12, order: 2 }

/** 无头部用例：`showHeader=false` 时头部与关闭按钮不渲染，标题转为视觉隐藏的可访问名 */
const dialogHeaderlessOpen = ref(false)

/**
 * Textarea 字段几何用例：`rows` 决定字段高度，内部控件必须完整落在边框内。
 * `overflowText` 在 `20rem` 容器下必然折行超过 2 行，用于验证滚动条出现在框内而非越出边框。
 */
const textareaRows2 = ref('')
const textareaRows4 = ref('')
const textareaOverflow = ref(
    '这是一段足够长的多行文本，用于验证内容折行超过可见行数时，内部控件及滚动条仍完整落在字段边框内，不会溢出圆角范围。',
)

/**
 * 字段族溢出扫描用例（见 `test/e2e/field-overflow.e2e.ts`）：以「内容高度可超过单行」的
 * 压力内容驱动各字段组件，验证组件边框内不出现越界的 in-flow 内容。
 * `fieldLongLabel` 用于 Select 的值截断路径（长文本须由 ellipsis 裁切、而非越出边框）。
 */
const fieldOptions = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
    { label: '樱桃', value: 'cherry' },
    { label: '榴莲', value: 'durian' },
    { label: '接骨木', value: 'elderberry' },
    { label: '无花果', value: 'fig' },
    { label: '葡萄', value: 'grape' },
    { label: '蜜瓜', value: 'honeydew' },
    { label: '猕猴桃', value: 'kiwi' },
    { label: '柠檬', value: 'lemon' },
]
const fieldLongLabel = '这是一段足够长的选中文本，用于验证超长取值在字段内被省略号截断而不是越出边框范围。'
const fieldLongOptions = [{ label: fieldLongLabel, value: 'long' }, ...fieldOptions]
const fieldMultiTags = ref(fieldOptions.slice(0, 8).map((item) => item.value))
const fieldAutoMultiple = ref(fieldOptions.slice(0, 8).map((item) => item.value))
const fieldTags = ref(fieldOptions.map((item) => item.value))
const fieldSelectLong = ref<string>('long')
const fieldInputLong = ref(fieldLongLabel)
const fieldGroupInput = ref('输入')
const fieldGroupSelect = ref<string>('apple')
const fieldGroupTextarea = ref(textareaOverflow)

/**
 * 模态内浮层用例（见 `test/e2e/overlay-stacking.e2e.ts`）：在 Dialog 内部打开的浮层面板
 * 必须渲染在模态内容之上。**全部 7 个 portal 浮层面板**（Select / MultiSelect / AutoComplete /
 * ColorPicker / DatePicker / Popover / DropdownMenu）同列为受检面——它们同源（Reka 的 popper
 * 包裹层承载面板 z-index），任一类回退到遮罩层档位都会被模态内容盖住。
 */
const overlayDialogOpen = ref(false)
const anchorItems = [
    { key: 'anchor-a', title: '第一节' },
    { key: 'anchor-b', title: '第二节' },
    { key: 'anchor-c', title: '第三节' },
]

const contextMenuLog = ref('')
const splitterLog = ref('')
const splitterHorizontalLog = ref('')
const carouselIndex = ref(0)
const watermarkVisible = ref(true)
const watermarkDark = ref(false)

watch(watermarkDark, (value) => {
    if (value) {
        document.documentElement.dataset.theme = 'dark'
    } else {
        document.documentElement.removeAttribute('data-theme')
    }
})
const contextMenuItems = [
    { label: '查看详情' },
    { label: '复制链接', shortcut: '⌘C' },
    { separator: true },
    { label: '无权限', disabled: true },
    { label: '删除', danger: true },
]

function runContextMenuCommand(event: { item: { label?: string } }) {
    contextMenuLog.value = event.item.label ?? ''
}

const overlayNotificationItems = [
    { id: 'scan-1', title: '扫描完成', description: '12 个仓库无高危告警' },
]

const overlayContextMenuItems = [
    { label: '查看详情' },
    { label: '复制链接', shortcut: '⌘C' },
    { separator: true },
    { label: '删除', danger: true },
]
const overlaySelectValue = ref<string | null>(null)
const overlayMultiValue = ref<string[]>([])
const overlayComboboxValue = ref<string | null>(null)
const comboboxSm = ref<string | null>(null)
const comboboxMd = ref<string | null>(null)
const comboboxLg = ref<string | null>(null)
const overlayAutoValue = ref<string>()
const overlayColorValue = ref('#60a5fa')
const overlayDateValue = ref<Date | null>(null)
const overlayCascaderValue = ref<(string | number)[]>([])
const overlayTimeValue = ref<Date | null>(new Date(2026, 0, 1, 9, 30, 0))
const overlayMenuItems = [{ label: '仅报告' }, { label: '修复并建 PR' }]
/**
 * Select 长列表可滚动用例（见 `test/e2e/select-long-list.e2e.ts`）：60 个选项使面板自然高度
 * 远超视口；视口必须带上限并在面板内滚动，否则模态锁滚动后超出部分不可达。
 */
const longListDialogOpen = ref(false)
const longListValue = ref<string | null>(null)
const longListOptions = Array.from({ length: 60 }, (_, index) => ({
    label: `国家 ${index + 1}`,
    value: `c${index + 1}`,
}))

/**
 * 遮罩协作夹具（见 `test/e2e/overlay-collaboration.e2e.ts`）：单层主链路的真实指针路径与多层
 * 滚动锁栈。
 * - `collabClickCount`：关闭遮罩后真实点击探针的计数，用于证明页面已重新可交互（指针事件残留）；
 * - `collab-*-value`：与 Select 的 `v-model` 同源的回显，用于证明选项点击真的更新了模型；
 * - `collab-geometry-probe`：全宽元素，用于量测滚动条补偿造成的几何位移；
 * - `collab-locked-select`：页面级 `bodyLock` 选择器，用于单独验证取锁一侧（不经模态父层）。
 */
const collabDialogOpen = ref(false)
const collabDialogValue = ref<string | null>(null)
const collabLockedValue = ref<string | null>(null)
const collabDrawerOpen = ref(false)
const collabDrawerValue = ref<string | null>(null)
const collabStackDrawerOpen = ref(false)
const collabPageLockedValue = ref<string | null>(null)
const collabClickCount = ref(0)

/** 色板键盘 / 选中态样式用例（见 `test/e2e/color-picker-swatches.e2e.ts`）。 */
const swatchPickerValue = ref('#e63946')

/** TimePicker 用例（供后续时间选择 E2E 使用）：受控值同时回显，便于断言 v-model。 */
const timePickerValue = ref<Date | null>(new Date(2026, 0, 1, 9, 30, 0))
/** 视觉基线用的固定时间（确定性、不含实时日期）。 */
const visualTimeValue = new Date(2026, 0, 1, 9, 30, 45)
/** 尺寸门禁夹具：固定时间 / 日期，保证跨次测量可复现。 */
const geometryTime = new Date(2026, 0, 1, 9, 30, 5)
const geometryDate = new Date(2026, 0, 15)
/** 12 小时制字段的独立受控值，便于断言日序切换后的回写。 */
const timePicker12Value = ref<Date | null>(new Date(2026, 0, 1, 9, 30, 0))
/** 滚轮模式与「输入 + 滚轮」模式的独立受控值。 */
const timePickerWheelValue = ref<Date | null>(new Date(2026, 0, 1, 9, 30, 0))
const timePickerBothValue = ref<Date | null>(new Date(2026, 0, 1, 9, 30, 0))

/** InputOtp 用例：受控值与完成事件回显，避免在示例 / 夹具中打印验证码。 */
const otpValue = ref('')
const otpComplete = ref('')

/** Popconfirm 用例：确认 / 取消结果回显与加载态、禁用态。 */
const popconfirmLog = ref('')
function onPopconfirmConfirm(): void {
    popconfirmLog.value = 'confirmed'
}
function onPopconfirmCancel(): void {
    popconfirmLog.value = 'cancelled'
}
const swatchPickerOptions = ['#e63946', '#22c55e', '#3b82f6']

/*
 * 图表内核的按需注册（使用方职责）：只注册受检用例用到的渲染器 / 图表类型 / 组件，
 * 以此证明封装层不代注册、也不把全量内核带进产物。用例见 `test/e2e/chart.e2e.ts`。
 *
 * SVG 渲染器不在本夹具注册：需要它的轴标签文本用例走独立入口 `/chart-theme.html`
 * （见 `chart-theme-app.vue`），以免通用夹具的渲染器注册被无关用例改变。
 */
use([CanvasRenderer, BarChart, GridComponent, TooltipComponent])

const chartOption = ref({
    xAxis: { type: 'category', data: ['一月', '二月', '三月'] },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: [12, 20, 15] }],
})

/* 对比度受检面：5 色调 × 3 变体（见 `test/e2e/alert-contrast.e2e.ts`）。 */
const alertTones = ['neutral', 'primary', 'success', 'warning', 'danger'] as const
const alertVariants = ['soft', 'solid', 'outline'] as const
const alertCombos = alertTones.flatMap((tone) => alertVariants.map((variant) => ({ tone, variant })))

/* 按钮状态对比度受检面：3 变体 × 6 语气（含 disabled 一条），见 `test/e2e/button-states.e2e.ts`。 */
const buttonContrastVariants = ['primary', 'secondary', 'ghost'] as const
const buttonContrastTones = ['none', 'neutral', 'primary', 'success', 'warning', 'danger'] as const
const treeSelectValue = ref<string[]>([])
const treeSelected = ref<string[]>([])
const treeExpanded = ref<string[]>([])
const treeItems = [
    { id: 'basic', label: '基础', children: [{ id: 'button', label: '按钮' }, { id: 'input', label: '输入框' }] },
    { id: 'display', label: '数据展示' },
]

const buttonContrastCombos = buttonContrastVariants.flatMap((variant) => buttonContrastTones.map((tone) => ({ variant, tone })))

/* 预设对比度矩阵受检面：5 语气 × soft / outline × Tag / Message，见 `test/e2e/preset-contrast.e2e.ts`。 */
const presetContrastTones = ['neutral', 'primary', 'success', 'warning', 'danger'] as const

/**
 * 预设对比度矩阵的 Calendar / RTE 边界项：RTE 内核体积大、控制台噪声高，只在
 * `?rte=1` 时挂载（`preset-contrast.e2e.ts` 专用），避免污染共享夹具的其余用例。
 */
const presetContrastDate = new Date(2026, 0, 15)
const presetContrastRte = ref('# 标题')
const includeRte = ref(false)
onMounted(() => {
    includeRte.value = new URLSearchParams(location.search).get('rte') === '1'
})

/** 图表内核直接注入（本夹具已静态引入 echarts 注册图表类型） */
const chartKernel = { VChart }

/** 富文本内核按需加载：只在 `?rte=1` 时导入，避免共享夹具常驻重型内核 */
const rteKernel = shallowRef<EditorKernel | null>(null)
onMounted(async () => {
    if (!includeRte.value) {
        return
    }
    const [module] = await Promise.all([
        import('md-editor-v3'),
        import('md-editor-v3/lib/style.css'),
    ])
    rteKernel.value = { MdEditor: module.MdEditor, config: module.config }
})

/**
 * 内联 ColorPicker 用例（见 `test/e2e/overlay-stacking.e2e.ts` 第二个用例）：`inline` 形态是
 * 页面内的静态 flex item，`z-index` 对其同样生效，必须**不参与**浮层层叠（不得被基类带上档位）。
 */
const inlineColorValue = ref('#60a5fa')

/**
 * DataTable 排序图标列宽用例（见 `test/e2e/data-table-sort-width.e2e.ts`）：三列均 `sortable`、
 * 内容短于表头可用宽，使列宽由内容决定（`table-layout: auto`）——排序指示条（图标 + 多列序号）
 * 必须在**未排序态也占位**，否则点击排序会让该列变宽、其余列被压缩。
 */
interface SortWidthRow {
    dept: string
    name: string
    score: number
}

const sortWidthColumns = [
    { key: 'dept', header: '部门', sortable: true },
    { key: 'name', header: '姓名', sortable: true },
    { key: 'score', header: '评分', sortable: true, align: 'right' as const },
]

const resizeColumns = [
    { key: 'dept', header: '部门', width: '120px' },
    { key: 'name', header: '姓名', width: '140px' },
    { key: 'score', header: '评分', width: '100px' },
]

const resizeColumnSizing = ref<Record<string, number>>({ dept: 160, name: 140, score: 100 })

/** 冻结列手柄吸边用例：首列 `frozen` + px 宽度之和撑出横向滚动 */
const resizeFrozenColumns = [
    { key: 'dept', header: '部门', width: '140px', frozen: 'left' as const },
    { key: 'name', header: '姓名', width: '140px' },
    { key: 'score', header: '评分', width: '120px' },
    { key: 'note', header: '备注', width: '180px' },
]

const resizeFrozenSizing = ref<Record<string, number>>({})

const resizeLog = ref('')

function onResizeEnd(event: { key: string, width: number }): void {
    resizeLog.value = `${event.key}:${event.width}`
}

const resizeFrozenData = [
    { dept: '研发', name: '张三', score: 88, note: '长期有效' },
    { dept: '研发', name: '李四', score: 92, note: '按季度复核' },
    { dept: '设计', name: '王五', score: 75, note: '待确认' },
    { dept: '设计', name: '赵六', score: 81, note: '已归档' },
]

/**
 * DataTable 表头行高守卫（见 `test/e2e/data-table-header-height.e2e.ts`）：
 * 三张结构相同的表，列宽都受限（5rem），只改「表头文本如何承载」：
 * - `wrapped`：默认路径，表头经 `CaomeiTooltipText` 包装（受检对象）；
 * - `slot`：`#header-*` 插槽直接渲染文本，不经过包装（1.3.0 等价基线）；
 * - `no-tip`：`:cell-tooltips="false"`，单元格走 `.caomei-data-table__cell-box` 降级盒
 *   （该开关只影响默认单元格，表头恒走提示包装）。
 * `wrapped` 与 `slot` 的表头行高应一致；包装盒若对齐到行盒基线，`wrapped` 会高出数像素。
 */
const headerHeightColumns = [
    { key: 'truncated', header: '受限列宽的表头文本', width: '5rem' },
    { key: 'plain', header: '不受限表头' },
]

const headerHeightData = [
    { truncated: '甲', plain: '乙' },
]

const sortWidthData: SortWidthRow[] = [
    { dept: '研发', name: '张三', score: 88 },
    { dept: '研发', name: '李四', score: 92 },
    { dept: '设计', name: '王五', score: 75 },
    { dept: '设计', name: '赵六', score: 81 },
]

/**
 * DataTable 根滚动容器键盘可达用例（见 `test/e2e/data-table-keyboard-scroll.e2e.ts`）：
 * 8 列窄表配合夹具侧的 `min-width: 720px`，使 375px 视口下根容器必然横向溢出——
 * 断言 `tabindex="0"` 可 Tab 进入、方向键可横向滚动，且 `caption` 同时作为容器可访问名。
 */
const keyboardScrollColumns = Array.from({ length: 8 }, (_, index) => ({
    key: `column${index + 1}`,
    header: `列 ${index + 1}`,
}))

const keyboardScrollData = Array.from({ length: 3 }, (_, rowIndex) =>
    Object.fromEntries(
        keyboardScrollColumns.map((column, columnIndex) => [
            column.key,
            `R${rowIndex + 1}C${columnIndex + 1}`,
        ]),
    ),
)

/**
 * DataTable 固定表头与滚动夹具（见 `test/e2e/data-table-scroll.e2e.ts`）：行数足够多，
 * 240px 限高下必然纵向溢出；一张用数字 `scrollHeight`、一张用 CSS 长度字符串。
 */
const dataTableScrollColumns = [
    { key: 'name', header: '姓名', width: '160px' },
    { key: 'city', header: '城市', width: '160px' },
    { key: 'score', header: '分数', align: 'right' as const },
]
const dataTableScrollData = Array.from({ length: 40 }, (_, index) => ({
    name: `用户 ${index + 1}`,
    city: index % 2 === 0 ? '杭州' : '上海',
    score: (index * 7) % 100,
    extra: index % 3 === 0 ? '加急' : '普通',
}))
/** 逐格提示接线开销实测：同一份 60 × 8 数据，默认单元格（逐格提示）与自定义 cell（无提示）成对 */
const cellTooltipPerfColumns = [
    { key: 'c1', header: '列 1', width: '80px' },
    ...Array.from({ length: 7 }, (_, index) => ({ key: `c${index + 2}`, header: `列 ${index + 2}` })),
]
const cellTooltipPerfData = Array.from({ length: 60 }, (_, rowIndex) =>
    Object.fromEntries(cellTooltipPerfColumns.map((column, columnIndex) => [
        column.key,
        columnIndex === 0 ? `第${rowIndex + 1}行第1列的超长内容示例用于截断` : `R${rowIndex + 1}C${columnIndex + 1}`,
    ])),
)
/** 无提示对照：列全部走 `cell` 渲染函数，绕过默认单元格的提示包装 */
const cellTooltipPlainColumns = cellTooltipPerfColumns.map((column) => ({
    ...column,
    cell: ({ value }: { value: unknown }) => (typeof value === 'string' ? value : ''),
}))
const cellTooltipPerfMode = ref<'idle' | 'default' | 'plain' | 'off'>('idle')

/** 受控列宽：预设切换驱动 columnSizing */
const sizingColumns = [
    { key: 'name', header: '姓名', width: '120px' },
    { key: 'note', header: '备注' },
]
const sizingData = Array.from({ length: 3 }, (_, index) => ({
    name: `成员 ${index + 1}`,
    note: `第 ${index + 1} 行的备注内容用于验证列宽与截断上限同步`,
}))
const sizingValue = ref<Record<string, number>>({ name: 200, note: 260 })

/** 评分组件夹具：可交互 / 只读 / 半星 / 视觉静态态 */
const ratingValue = ref(0)
const ratingHalf = ref(0)

/**
 * 冻结首列：验证吸顶表头与冻列表头同时存在时的层叠顺序（冻结表头必须画在上面）。
 * 列宽之和 48 + 400 + 400 + 400 + 320 = 1568px，超过最宽常驻视口的容器宽，横向必然溢出。
 */
const dataTableScrollFrozenColumns = [
    { key: 'expand', expander: true, width: '48px', frozen: 'left' as const },
    { key: 'name', header: '姓名', width: '400px', frozen: 'left' as const, sortable: true },
    { key: 'city', header: '城市', width: '400px' },
    { key: 'score', header: '分数', width: '400px', align: 'right' as const },
    { key: 'extra', header: '备注', width: '320px' },
]

/**
 * DataTable 全选作用域夹具（见 `test/e2e/data-table-select-all-scope.e2e.ts`）：
 * 5 行、每页 2 行，足以区分「当前页」与「全部行」两种作用域。
 */
const dataTableSelectColumns = [
    { key: 'name', header: '姓名', width: '160px' },
]
const dataTableSelectData = Array.from({ length: 5 }, (_, index) => ({
    id: index + 1,
    name: `成员 ${index + 1}`,
}))

/**
 * 数据展示动效夹具（见 `test/e2e/data-display-motion.e2e.ts`）：同时提供可排序列、`expander`
 * 列与 `#expansion` 插槽，使行悬浮 / 选中 / 排序 / 展开四类状态面都能在夹具页内触发。
 */
const dataDisplayMotionColumns = [
    { key: 'expand', expander: true, width: '48px' },
    { key: 'name', header: '姓名', sortable: true },
    { key: 'score', header: '评分', sortable: true, align: 'right' as const },
]

const dataDisplayMotionData = [
    { name: '张三', score: 88 },
    { name: '李四', score: 92 },
    { name: '王五', score: 75 },
]

/**
 * 命中区夹具：可折叠分组 + 多选，用于验证分组切换按钮的 24×24 命中区与选择框不重叠。
 */
const hitDatatableGroupColumns = [
    { key: 'name', header: '姓名' },
    { key: 'dept', header: '部门' },
]

const hitDatatableGroupData = [
    { id: 1, name: '张三', dept: '研发' },
    { id: 2, name: '李四', dept: '研发' },
    { id: 3, name: '王五', dept: '设计' },
]

/** DataView 状态 / 布局切换用例：透明度入场在状态键或布局键变化时重放。 */
const dataViewMotionLoading = ref(false)
const dataViewMotionLayout = ref<'list' | 'grid'>('list')
const dataViewMotionItems = [{ id: 1, name: '条目一' }, { id: 2, name: '条目二' }]

/**
 * 禁用态尺寸不变用例（见 `test/e2e/disabled-size.e2e.ts`）：默认态与禁用态成对，
 * 档位 / 内容 / 宽度宿主完全一致，仅 `disabled` 不同——两者的外盒几何必须逐值相等。
 */
const dsInput = ref('')
const dsSelect = ref<string | null>(null)
const dsTextarea = ref('')
const dsNumber = ref<number | null>(2)
const dsCheckbox = ref(false)
const dsSwitch = ref(false)
const dsOptions = [{ label: '选项一', value: 'a' }, { label: '选项二', value: 'b' }]
/** 禁用态几何扩面的预置状态：默认 / 禁用两侧同档位、同内容、同宿主，仅 disabled 不同。 */
const dsSegment = ref('a')
const dsRadio = ref('a')
const dsSlider = ref(40)
const dsMulti = ref<string[]>([])
const dsAuto = ref<string>()
const dsTags = ref<string[]>([])
const dsDate = ref<Date | null>(new Date(2026, 0, 15))
const dsPassword = ref('')

/**
 * 视觉基线字体路径用例（见 `test/visual/components.visual.ts`）：纯拉丁文本与 CJK + 拉丁混排，
 * 覆盖首批受检面（文本全为 CJK）之外的拉丁字形 / 跨字体回退路径。
 */
const fontLatinInput = ref('')

/** Drawer 收敛用例：`lg` 档（560px）与 90vw / 90vh 取小。 */
const drawerRightOpen = ref(false)
const drawerBottomOpen = ref(false)

/**
 * 安全区接入用例（见 `test/e2e/safe-area-fixed.e2e.ts`）：补齐左 / 上两向抽屉与长内容抽屉，
 * 用例运行期把四个安全区 token 覆盖为 34px 后逐件断言内边距与停靠偏移。
 */
const saDrawerLeftOpen = ref(false)
const saDrawerTopOpen = ref(false)
const saDrawerLongOpen = ref(false)

/**
 * 焦点可见扩面用例（见 `test/e2e/focus-visible-expansion.e2e.ts`）：静态可驱动组件的预置状态。
 * 覆盖非字段 / 非按钮组件中「无需交互开合即可渲染出焦点目标」的形态；需交互 / 遥测闭包的形态
 * 不在本批（边界见治理记录）。
 */
const fvRadio = ref('a')
const fvSlider = ref(40)
const fvStep = ref(1)
const fvItemsPerPage = ref(10)
const fvSteps = ['账户', '资料', '完成']

/** 窄屏 Stepper 夹具：标题 + 描述，用于验证 3em 最小宽度不塌成单字列。 */
const stepperNarrowStep = ref(1)
const stepperNarrowSteps = [
    { title: '账户', description: '填写登录信息' },
    { title: '资料', description: '补充个人资料' },
    { title: '完成', description: '确认并提交' },
]
const fvColor = ref('#60a5fa')
const fvPassword = ref('Abcdefg1')
const fvMulti = ref<string[]>(['a'])
const fvAuto = ref<string>('选项一')
const fvTags = ref<string[]>(['苹果'])
const fvSelect = ref<string | null>('a')
const fvMenuItems = [{ label: '菜单项一' }]
const fvFieldOptions = [
    { label: '选项一', value: 'a' },
    { label: '选项二', value: 'b' },
]

/**
 * 触摸密度轴用例（见 `test/e2e/density.e2e.ts`）：同一容器内放按钮 / 数值框 / 选择器，
 * 由用例在 `#density-axis` 上增删 `data-density="touch"`，`#density-outside` 作为不继承的对照。
 */
const densitySelect = ref<string | null>('a')
const densityOptions = [
    { label: '选项一', value: 'a' },
    { label: '选项二', value: 'b' },
]

/**
 * P0 命中区用例（见 `test/e2e/hit-target.e2e.ts`）：值片删除按钮 11 / 9 / 10 个、清空按钮 3 个、
 * 密码 3 个、Tag / Message 各 1 个；值必须预置，否则 `clear` / 删除按钮不渲染。
 * `#hit-negative` 为 20px 普通按钮，作为「探针有判别力」的负向对照。
 */
const htTags = ref<string[]>(Array.from({ length: 11 }, (_, index) => `标签${index + 1}`))
const htMulti = ref<string[]>(Array.from({ length: 9 }, (_, index) => `m${index + 1}`))
const htAuto = ref<string[]>(Array.from({ length: 10 }, (_, index) => `值${index + 1}`))
const htPassword = ref('Abcdefg1')
const htMultiOptions = Array.from({ length: 9 }, (_, index) => ({
    label: `多选${index + 1}`,
    value: `m${index + 1}`,
}))
const htAutoOptions = Array.from({ length: 10 }, (_, index) => ({
    label: `值${index + 1}`,
    value: `值${index + 1}`,
}))

/**
 * P1 命中区夹具（见 `test/e2e/hit-target.e2e.ts`）：表单控件盒共 17 个目标——
 * Checkbox 2 / RadioButton 6 / Switch 2 / Slider 3（单值 1 + 区间 2）/ ColorPicker 滑柄 4
 * （两块内联面板各含区域 / 色相 2 个）。区间滑块取 20 / 80，使两个滑柄的 24px 方命中区不相交。
 */
/** P2 夹具（行高受限 + 内联行）：Select 清除需要非空值，Breadcrumb 需要带 href 的链接项。 */
const htP2Select = ref<string | null>('选项一')
const htP2SelectOptions = [
    { label: '选项一', value: '选项一' },
    { label: '选项二', value: '选项二' },
]
const htP2Input = ref('')
const htP2Tags = ref(['标签一'])
const htP2Multi = ref(['选项一'])
const htP2Auto = ref('')
const htP2Combobox = ref<string | null>('选项一')
const virtualListItems = Array.from({ length: 10_000 }, (_, index) => `row-${index}`)
/** 分组模式基准：10 组 × 100 条 = 1000 条（见 test/e2e/virtual-list-grouped.e2e.ts） */
const virtualGroupedGroups = Array.from({ length: 10 }, (_, groupIndex) => ({
    key: `group-${groupIndex}`,
    label: `分组 ${groupIndex + 1}`,
    items: Array.from({ length: 100 }, (_, itemIndex) => `row-${groupIndex * 100 + itemIndex}`),
}))
const virtualGroupedRowHeight = 32
const virtualGroupedHeaderHeight = 36
/** 视觉基线用的小列表：行数固定、内容确定，避免基线与 e2e 大列表耦合 */
const visualListItems = Array.from({ length: 40 }, (_, index) => `item-${index}`)
const virtualListDense = ref(false)
const virtualListRowHeight = computed(() => (virtualListDense.value ? 48 : 32))
const virtualListHeight = ref(288)

const htFormCheckA = ref(false)
const htFormCheckB = ref(true)
const htFormRadio = ref('选项一')
const htFormRadioOptions = ['选项一', '选项二', '选项三', '选项四', '选项五', '选项六']
const htFormSwitchA = ref(false)
const htFormSwitchB = ref(true)
const htFormSlider = ref(40)
const htFormRange = ref([20, 80])
const htFormColorA = ref('#2563eb')
const htFormColorB = ref('#dc2626')

/**
 * 表单组合层用例（见 `test/e2e/form.e2e.ts` 与视觉基线）：
 * 空名称提交后展示错误态与 `aria-invalid`；`#form-submitted` 记录提交结果。
 */
const navBackLog = ref(0)

function onNavBack(): void {
    navBackLog.value += 1
}

const granularMonth = ref<Date | null>(new Date(2026, 8, 1))
const granularMonthMin = new Date(2026, 5, 1)
const granularYear = ref<Date | null>(new Date(2026, 0, 1))
const monthRangeValue = ref<[Date, Date] | null>([new Date(2026, 0, 1), new Date(2026, 2, 1)])
const yearRangeValue = ref<[Date, Date] | null>([new Date(2024, 0, 1), new Date(2025, 0, 1)])

/** 月 / 年区间的夹具输出：按粒度截断到 `YYYY-MM` 或 `YYYY`，空值为 `null` */
function formatGranularRange(value: [Date, Date] | null, granularity: 'month' | 'year'): string {
    if (!value) {
        return 'null'
    }
    const format = (date: Date) => granularity === 'year'
        ? String(date.getFullYear())
        : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    return `${format(value[0])}~${format(value[1])}`
}
const formName = ref('')
const formFruit = ref<string>('a')
const formRoles = ref<string[]>(['reader'])
const formNotify = ref(true)
const formSubmitted = ref(false)
const formSubmittedName = ref('')
const formError = computed(() => (formSubmitted.value && !formName.value.trim() ? '名称不能为空' : ''))
const formFruitOptions = [
    { label: '选项一', value: 'a' },
    { label: '选项二', value: 'b' },
]
const formRoleOptions = [
    { label: '读者', value: 'reader' },
    { label: '编辑', value: 'editor' },
]

function onSubmitForm(): void {
    formSubmitted.value = true
    formSubmittedName.value = formName.value
}

/**
 * 内建校验用例（见 `test/e2e/form.e2e.ts`）：必填 `validate`、提交聚焦首个无效字段、
 * 服务端 `errors` 回填与「值变更即让位」。
 */
const builtinName = ref('')
const builtinEmail = ref('')
const builtinErrors = ref<Record<string, string>>({})
const builtinLog = ref('未提交')

function builtinValidateName(value: unknown): string {
    const text = typeof value === 'string' ? value.trim() : ''
    return text ? '' : '名称不能为空'
}

function onSubmitBuiltin(): void {
    builtinLog.value = `已提交：${builtinName.value}`
    builtinErrors.value = { email: '邮箱已被占用' }
}

/**
 * 动效夹具（见 `test/e2e/form-motion.e2e.ts` / `basic-layout-motion.e2e.ts`）：
 * 表单输入与基础布局的 `data-motion` 状态采样。图片用内联 SVG，避免外网依赖。
 */
const FORM_MOTION_IMAGE = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect width='64' height='64' fill='%232563eb'/%3E%3C/svg%3E`
const formMotionRoles = ref<string[]>([])
const formMotionInput = ref('')
const formMotionNumber = ref(1)
const formMotionSlider = ref(30)
const formMotionError = ref(false)
const formMotionAvatarSrc = ref('')
const formMotionImageSrc = ref('')
const formMotionTagSelected = ref(false)

/**
 * 浮层交互用例（见 `test/e2e/overlay-interaction.e2e.ts`）：Dialog 与 ConfirmDialog 的焦点落位 /
 * 滚动锁复位。确认框走命令式 `useConfirm()`，驱动按钮渲染在 `<CaomeiConfirmDialog>` 后代内。
 */
const interactionDialogOpen = ref(false)
const interactionDialogInput = ref('')

const overlayOuterOpen = ref(false)
const overlayInnerOpen = ref(false)
const overlayInner2Open = ref(false)
const overlayDrawerOpen = ref(false)
const overlayDrawerDialogOpen = ref(false)
const overlaySiblingMainOpen = ref(false)
const overlaySiblingPreviewOpen = ref(false)
const ConfirmDriver = defineComponent({
    name: 'E2eConfirmDriver',
    props: {
        buttonId: { type: String, default: 'confirm-open' },
        title: { type: String, default: '确认操作' },
        description: { type: String, default: '是否继续？' },
    },
    setup(props) {
        const confirm = useConfirm()
        return () =>
            h(
                'button',
                {
                    id: props.buttonId,
                    type: 'button',
                    onClick: () => {
                        void confirm.confirm({ title: props.title, description: props.description })
                    },
                },
                '打开确认框',
            )
    },
})

/**
 * 移动壳与空态用例（见 `test/e2e/mobile-shell.e2e.ts`）：
 * Tabbar 只做展示层（不接路由），ActionSheet 以底部 Drawer 组合。
 */
const tabbarValue = ref<'home' | 'explore' | 'me'>('home')
const actionSheetOpen = ref(false)
/** 高度档位夹具：size 三档 + 自定义 60vh（见 test/e2e/action-sheet-heights.e2e.ts）。 */
const actionSheetTierOpen = ref(false)
const actionSheetTierSize = ref<'sm' | 'md' | 'lg'>('md')
const actionSheetTierHeight = ref<string | number | undefined>(undefined)
const actionSheetTierLabel = ref('md')

function openActionSheetTier(size: 'sm' | 'md' | 'lg', height?: string | number): void {
    actionSheetTierSize.value = size
    actionSheetTierHeight.value = height
    actionSheetTierLabel.value = height === undefined ? size : `${size} + ${height}`
    actionSheetTierOpen.value = true
}
const actionSheetLog = ref('')

/**
 * Tour 用例（见 `test/e2e/tour.e2e.ts`）：选择器目标、缺失目标降级、滚动跟随与遮罩几何。
 * 第二个目标与第一个之间留出长距离，用于验证 scrollIntoView 与滚动跟随。
 */
const tourOpen = ref(false)
const tourCurrent = ref(0)
const tourMissingOpen = ref(false)
const tourSteps = [
    { target: '#tour-target-a', title: '第一步：目标 A', description: '用于验证挖空高亮与卡片定位。' },
    { target: '#tour-target-b', title: '第二步：目标 B', description: '用于验证步骤切换后的滚动跟随。' },
]
const tourMissingSteps = [
    { target: '#tour-missing-target', title: '目标不存在', description: '应降级为居中卡片与整屏遮罩。' },
]

/**
 * Collapsible 用例（见 `test/e2e/collapsible.e2e.ts`）：非受控开合、受控回写、禁用与卸载语义。
 */
const collapsibleOpen = ref(false)
const collapsibleUpdates = ref(0)

/**
 * SwipeAction 用例（见 `test/e2e/swipe-action.e2e.ts`）：
 * 基本开合、阈值回弹、取消、键盘聚焦展开与动作事件。
 */
const swipeOpen = ref(false)
const swipeSide = ref<'start' | 'end' | null>(null)
const swipeAction = ref('')
const swipeOpenUpdates = ref(0)
const swipeInnerClicks = ref(0)

/**
 * DragSort 用例（见 `test/e2e/drag-sort.e2e.ts`）：键盘上移 / 下移与触屏长按拖拽。
 */
const dragSortItems = ref([
    { id: 'a', title: '任务 A' },
    { id: 'b', title: '任务 B' },
    { id: 'c', title: '任务 C' },
])
const dragSortOrder = computed(() => dragSortItems.value.map((item) => item.id).join(','))

/**
 * PullRefresh 用例（见 `test/e2e/pull-refresh.e2e.ts`）：触屏下拉 / 滚动边界 / 回弹。
 */
const pullRefreshRefreshing = ref(false)
const pullRefreshCount = ref(0)
const pullRefreshScrollTop = ref(0)

function onPullRefresh(): void {
    pullRefreshCount.value += 1
    pullRefreshRefreshing.value = false
}

function onPullRefreshScroll(event: Event): void {
    pullRefreshScrollTop.value = (event.currentTarget as HTMLElement | null)?.scrollTop ?? 0
}

function startTour(): void {
    tourCurrent.value = 0
    tourOpen.value = true
}

function startMissingTour(): void {
    tourMissingOpen.value = true
}
const actionSheetGroups = [
    {
        label: '项目操作',
        items: [
            { label: '分享给成员', value: 'share' },
            { label: '复制链接', value: 'copy' },
            { label: '移动到文件夹', value: 'move' },
            { label: '导出为压缩包', value: 'export' },
            { label: '归档项目', value: 'archive' },
            { label: '转移所有权', value: 'transfer' },
            { label: '查看操作日志', value: 'logs' },
            { label: '删除项目', value: 'delete', danger: true, description: '不可撤销' },
        ],
    },
]

function onActionSheetSelect(value: unknown): void {
    actionSheetLog.value = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

const EMPTY_IMAGE = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='72'%3E%3Crect width='96' height='72' rx='8' fill='%23e2e8f0'/%3E%3C/svg%3E`

/**
 * DataTable 分页切换每页条数（见 `test/e2e/data-table-pagination.e2e.ts`）：
 * 父级 v-model:rows 回写不应导致同一轮切换重复触发 page 事件。
 */
const dataTablePaginationRows = ref(2)
const dataTablePaginationPages = ref<string[]>([])
const dataTablePaginationData = Array.from({ length: 13 }, (_, index) => ({ name: `P${index + 1}`, age: index + 1 }))
const dataTablePaginationColumns = [
    { key: 'name', header: '名称' },
    { key: 'age', header: '年龄' },
]

function onDataTablePaginationPage(event: DataTablePageEvent): void {
    dataTablePaginationPages.value = [...dataTablePaginationPages.value, `${event.page}/${event.rows}/${event.first}/${event.pageCount}`]
}
</script>

<template>
    <main class="fixture">
        <section id="panel-select" class="fixture__case">
            <CaomeiSelect
                v-model="selectValue"
                :options="panelOptions"
                placeholder="按创建时间倒序排列"
                label="排序方式"
            />
        </section>

        <section id="first-click" class="fixture__case">
            <p class="fixture__hint">
                浮层展开时点击下面的按钮：第一次点击就应计数（不得只关面板）。
            </p>
            <CaomeiButton
                id="first-click-target"
                @click="firstClickCount += 1"
            >
                背景操作
            </CaomeiButton>
            <output id="first-click-count">{{ firstClickCount }}</output>
        </section>

        <section id="panel-editable" class="fixture__case">
            <CaomeiEditable
                v-model="editableTitle"
                submit-mode="enter"
                @submit="editableSubmitted = $event ?? ''"
            >
                <CaomeiEditableArea>
                    <CaomeiEditablePreview />
                    <CaomeiEditableInput label="文档标题" />
                </CaomeiEditableArea>
            </CaomeiEditable>
            <output id="editable-value">{{ editableTitle }}</output>
            <output id="editable-submitted">{{ editableSubmitted }}</output>
        </section>

        <section id="panel-editable-readonly" class="fixture__case">
            <CaomeiEditable
                v-model="editableReadonly"
                readonly
            >
                <CaomeiEditableArea>
                    <CaomeiEditablePreview />
                    <CaomeiEditableInput label="只读标题" />
                </CaomeiEditableArea>
            </CaomeiEditable>
            <output id="editable-readonly-value">{{ editableReadonly }}</output>
        </section>

        <section id="panel-editable-disabled" class="fixture__case">
            <CaomeiEditable
                v-model="editableDisabled"
                disabled
            >
                <CaomeiEditableArea>
                    <CaomeiEditablePreview />
                    <CaomeiEditableInput label="禁用标题" />
                </CaomeiEditableArea>
            </CaomeiEditable>
            <output id="editable-disabled-value">{{ editableDisabled }}</output>
        </section>

        <section id="panel-tag-group" class="fixture__case">
            <CaomeiTagGroup
                v-model="tagGroupSelected"
                selection-mode="multiple"
                aria-label="技能标签"
                @remove="onTagGroupRemove"
            >
                <CaomeiTagGroupItem
                    v-for="skill in tagGroupTags"
                    :key="skill"
                    :value="skill"
                >
                    <CaomeiTagGroupItemText>{{ skill }}</CaomeiTagGroupItemText>
                    <CaomeiTagGroupItemDelete :label="`移除 ${skill}`">
                        <CaomeiIcon :icon="X" />
                    </CaomeiTagGroupItemDelete>
                </CaomeiTagGroupItem>
            </CaomeiTagGroup>
            <output id="tag-group-selected">{{ tagGroupSelected.join(',') }}</output>
            <output id="tag-group-removed">{{ tagGroupRemoved }}</output>
        </section>

        <section id="panel-tree-virtualizer" class="fixture__case">
            <CaomeiTreeVirtualizer
                v-model="virtualTreeSelected"
                v-model:expanded="virtualTreeExpanded"
                :items="virtualTreeItems"
                label="虚拟树"
                height="12rem"
                :overscan="4"
            />
            <output id="virtual-tree-selected">{{ virtualTreeSelected.join(',') }}</output>
        </section>

        <section id="panel-picker" class="fixture__case">
            <CaomeiPicker
                v-model="pickerValue"
                :columns="pickerColumns"
                loop
                label="选择地区"
            />
            <output id="picker-value">{{ pickerValue.join(',') }}</output>
        </section>

        <section id="panel-sticky" class="fixture__case">
            <div
                id="sticky-scroller"
                class="fixture__sticky-scroller"
            >
                <p class="fixture__sticky-line">
                    容器标题（滚动前位于吸顶条上方）
                </p>
                <div class="fixture__sticky-card">
                    <CaomeiSticky
                        id="sticky-bar"
                        class="fixture__sticky-bar"
                        :offset="stickyOffset"
                        @change="onStickyChange"
                    >
                        <span>吸顶工具栏</span>
                    </CaomeiSticky>
                    <p
                        v-for="index in 4"
                        :key="index"
                        class="fixture__sticky-line"
                    >
                        卡片内第 {{ index }} 段
                    </p>
                </div>
                <p
                    v-for="index in 10"
                    :key="`tail-${index}`"
                    class="fixture__sticky-line"
                >
                    卡片之后第 {{ index }} 段（用于把卡片滚出容器）
                </p>
            </div>
            <output id="sticky-state">{{ stickyState }}</output>
        </section>

        <section id="panel-multi-select" class="fixture__case">
            <CaomeiMultiSelect
                v-model="multiSelectValue"
                :options="panelOptions"
                placeholder="按创建时间倒序排列"
                label="筛选条件"
            />
        </section>

        <section id="panel-auto-complete" class="fixture__case">
            <CaomeiAutoComplete
                v-model="autoCompleteValue"
                :options="panelOptions"
                placeholder="按创建时间倒序排列"
                label="搜索条件"
            />
        </section>

        <section id="wrap-toolbar" class="fixture__case">
            <CaomeiToolbar label="文章操作">
                <CaomeiButton
                    v-for="action in toolbarActions"
                    :key="action"
                    variant="ghost"
                    size="sm"
                >
                    {{ action }}
                </CaomeiButton>
            </CaomeiToolbar>
        </section>

        <section id="wrap-select-button" class="fixture__case">
            <CaomeiSelectButton
                v-model="segmentValue"
                :options="selectButtonOptions"
                label="排序依据"
            />
        </section>

        <section id="wrap-select-button-long" class="fixture__case">
            <CaomeiSelectButton
                v-model="segmentLongValue"
                :options="selectButtonLongOptions"
                label="长选项排序依据"
            />
        </section>

        <section id="wrap-slider-narrow" class="fixture__case">
            <div class="fixture__narrow-slider">
                <CaomeiSlider v-model="narrowSlider" label="极窄容器滑块" />
            </div>
        </section>

        <section id="wrap-dialog-footer" class="fixture__case">
            <CaomeiButton @click="dialogOpen = true">
                打开对话框
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="dialogOpen"
                title="发布确认"
                description="用于验证页脚在窄屏下的换行与纵向裁切。"
            >
                <p>发布后文章将立即对读者可见。</p>
                <template #footer>
                    <CaomeiButton
                        v-for="action in dialogFooterActions"
                        :key="action"
                        variant="secondary"
                        size="sm"
                    >
                        {{ action }}
                    </CaomeiButton>
                </template>
            </CaomeiDialog>
        </section>

        <section id="scroll-button-group" class="fixture__case">
            <CaomeiButtonGroup>
                <CaomeiButton
                    v-for="action in versionActions"
                    :key="action"
                    variant="secondary"
                    size="sm"
                >
                    {{ action }}
                </CaomeiButton>
            </CaomeiButtonGroup>
        </section>

        <section id="toast-contrast" class="fixture__case">
            <CaomeiToastProvider>
                <ToastContrastDriver />
            </CaomeiToastProvider>
        </section>

        <section id="scroll-split-button" class="fixture__case">
            <CaomeiSplitButton :model="splitButtonItems">
                导出当前版本记录
            </CaomeiSplitButton>
        </section>

        <section id="panel-date-picker" class="fixture__case">
            <CaomeiDatePicker
                v-model="datePickerValue"
                label="发布日期"
                placeholder="请选择发布日期"
            />
        </section>

        <section id="panel-date-picker-edge" class="fixture__case">
            <CaomeiDatePicker
                v-model="datePickerEdgeValue"
                label="截止日期"
                placeholder="截止"
            />
        </section>

        <section id="panel-date-picker-range" class="fixture__case">
            <CaomeiDatePicker
                v-model="datePickerRangeValue"
                selection-mode="range"
                date-format="yy-mm-dd"
                :min-value="datePickerRangeMin"
                :max-value="datePickerRangeMax"
            />
        </section>

        <section id="calendar-inline" class="fixture__case">
            <CaomeiCalendar
                v-model="calendarValue"
                label="内联日历"
            />
        </section>

        <section id="dialog-breakpoints" class="fixture__case">
            <CaomeiButton @click="dialogBreakpointsOpen = true">
                打开断点对话框
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="dialogBreakpointsOpen"
                title="断点宽度"
                size="lg"
                :breakpoints="dialogBreakpoints"
            >
                <p>视口 ≤1199px 时面板宽 85vw，≤575px 时 95vw。</p>
            </CaomeiDialog>
        </section>

        <!--
            栅格断点夹具：断点取值按「宽 → 窄」覆盖，`sm`（≤640）/ `md`（≤768）/ `lg`（≤1024）三档
            在窄视口同时命中时由**最窄档**最终生效；列 B 的 `md` 只声明 `span`，用于回归
            「断点对象部分字段回退到基础档取值」的契约（非逐档级联）。
            gutter 取 8：横向间距总宽 23 × 8 = 184px，窄于移动端档的容器宽，避免夹具自身
            因「`23 × gutter` 宽于容器」而撑出横向溢出（该约束见组件页与类型 JSDoc）。
        -->
        <section id="grid-breakpoint" class="fixture__case">
            <CaomeiRow :gutter="[8, 8]">
                <CaomeiCol
                    id="grid-col-a"
                    :span="24"
                    :lg="12"
                    :md="8"
                    :sm="24"
                >
                    A
                </CaomeiCol>
                <CaomeiCol
                    id="grid-col-b"
                    :span="24"
                    :lg="gridColumnBLg"
                    :md="8"
                    :sm="24"
                >
                    B
                </CaomeiCol>
            </CaomeiRow>
        </section>

        <section id="dialog-headerless" class="fixture__case">
            <CaomeiButton @click="dialogHeaderlessOpen = true">
                打开无头部对话框
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="dialogHeaderlessOpen"
                title="无头部对话框"
                :show-header="false"
                :close-on-overlay="false"
                :close-on-esc="false"
            >
                <p>头部与关闭按钮不渲染，需通过下方按钮关闭。</p>
                <template #footer>
                    <CaomeiButton @click="dialogHeaderlessOpen = false">
                        关闭
                    </CaomeiButton>
                </template>
            </CaomeiDialog>
        </section>

        <section id="textarea-layout" class="fixture__case">
            <div id="textarea-rows-2">
                <CaomeiTextarea
                    v-model="textareaRows2"
                    :rows="2"
                    placeholder="两行文本域"
                    label="两行文本域"
                />
            </div>
            <div id="textarea-rows-4">
                <CaomeiTextarea
                    v-model="textareaRows4"
                    :rows="4"
                    placeholder="四行文本域"
                    label="四行文本域"
                />
            </div>
            <div id="textarea-overflow">
                <CaomeiTextarea
                    v-model="textareaOverflow"
                    :rows="2"
                    label="溢出文本域"
                />
            </div>
        </section>

        <section id="field-overflow" class="fixture__case">
            <div id="field-multiselect">
                <CaomeiMultiSelect
                    v-model="fieldMultiTags"
                    :options="fieldOptions"
                    label="多行多选"
                />
            </div>
            <div id="field-autocomplete">
                <CaomeiAutoComplete
                    v-model="fieldAutoMultiple"
                    :options="fieldOptions"
                    multiple
                    label="多选自动补全"
                />
            </div>
            <div id="field-tags-input">
                <CaomeiTagsInput
                    v-model="fieldTags"
                    label="多标签录入"
                />
            </div>
            <div id="field-select-long">
                <CaomeiSelect
                    v-model="fieldSelectLong"
                    :options="fieldLongOptions"
                    label="超长选中项"
                />
            </div>
            <div id="field-input-long">
                <CaomeiInput
                    v-model="fieldInputLong"
                    label="超长输入"
                />
            </div>
            <div id="field-input-group">
                <CaomeiInputGroup orientation="horizontal">
                    <CaomeiInput
                        v-model="fieldGroupInput"
                        label="组内输入"
                    />
                    <CaomeiSelect
                        v-model="fieldGroupSelect"
                        :options="fieldOptions"
                        label="组内选择"
                    />
                    <CaomeiTextarea
                        v-model="fieldGroupTextarea"
                        :rows="2"
                        label="组内文本域"
                    />
                </CaomeiInputGroup>
            </div>
        </section>

        <section id="overlay-in-dialog" class="fixture__case">
            <CaomeiButton @click="overlayDialogOpen = true">
                打开浮层对话框
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="overlayDialogOpen"
                title="批量扫描"
                description="验证模态内打开的浮层面板是否渲染在模态内容之上。"
            >
                <div class="fixture__overlay-stack">
                    <div id="overlay-context-menu">
                        <CaomeiContextMenu>
                            <CaomeiContextMenuTrigger>
                                <div
                                    id="overlay-context-menu-target"
                                    class="fixture__state"
                                >
                                    右键打开菜单
                                </div>
                            </CaomeiContextMenuTrigger>
                            <CaomeiContextMenuContent
                                :model="overlayContextMenuItems"
                            />
                        </CaomeiContextMenu>
                    </div>
                    <div id="overlay-select">
                        <CaomeiSelect
                            v-model="overlaySelectValue"
                            :options="panelOptions"
                            placeholder="仅报告"
                            label="扫描模式"
                        />
                    </div>
                    <div id="overlay-multi-select">
                        <CaomeiMultiSelect
                            v-model="overlayMultiValue"
                            :options="panelOptions"
                            placeholder="全部仓库"
                            label="扫描仓库"
                        />
                    </div>
                    <div id="overlay-combobox">
                        <CaomeiCombobox
                            v-model="overlayComboboxValue"
                            :options="panelOptions"
                            placeholder="全部仓库"
                            label="扫描仓库"
                        />
                    </div>
                    <div id="overlay-auto-complete">
                        <CaomeiAutoComplete
                            v-model="overlayAutoValue"
                            :options="panelOptions"
                            placeholder="按仓库名搜索"
                            label="仓库搜索"
                        />
                    </div>
                    <div id="overlay-cascader">
                        <CaomeiCascader
                            v-model="overlayCascaderValue"
                            :options="overlayCascadeOptions"
                            placeholder="选择扫描范围"
                            label="扫描范围"
                        />
                    </div>
                    <div id="overlay-color-picker">
                        <CaomeiColorPicker
                            v-model="overlayColorValue"
                            label="标记颜色"
                        />
                    </div>
                    <div id="overlay-date-picker">
                        <CaomeiDatePicker
                            v-model="overlayDateValue"
                            placeholder="选择扫描日期"
                            label="扫描日期"
                        />
                    </div>
                    <div id="overlay-time-picker">
                        <CaomeiTimePicker
                            v-model="overlayTimeValue"
                            label="提醒时间"
                            mode="wheel"
                        />
                    </div>
                    <div id="overlay-popover">
                        <CaomeiPopover>
                            <CaomeiPopoverTrigger>
                                扫描说明
                            </CaomeiPopoverTrigger>
                            <CaomeiPopoverContent>
                                扫描范围为所选仓库的全部开放依赖告警。
                            </CaomeiPopoverContent>
                        </CaomeiPopover>
                    </div>
                    <div id="overlay-notification-panel">
                        <CaomeiNotificationPanel
                            :items="overlayNotificationItems"
                            title="通知"
                            label="通知中心"
                            mark-all-label="全部已读"
                        />
                    </div>
                    <div id="overlay-hover-card">
                        <CaomeiHoverCard :open-delay="0" :close-delay="0">
                            <CaomeiHoverCardTrigger>悬停卡片</CaomeiHoverCardTrigger>
                            <CaomeiHoverCardContent>
                                卡片说明内容
                            </CaomeiHoverCardContent>
                        </CaomeiHoverCard>
                    </div>
                    <div id="overlay-navigation-menu">
                        <CaomeiNavigationMenu aria-label="浮层导航">
                            <CaomeiNavigationMenuTrigger value="docs">
                                文档
                                <template #content>
                                    <CaomeiNavigationMenuContent>
                                        <CaomeiNavigationMenuLink href="#guide">
                                            快速上手
                                        </CaomeiNavigationMenuLink>
                                    </CaomeiNavigationMenuContent>
                                </template>
                            </CaomeiNavigationMenuTrigger>
                            <CaomeiNavigationMenuTrigger value="blog">
                                博客
                                <template #content>
                                    <CaomeiNavigationMenuContent>
                                        <CaomeiNavigationMenuLink href="#latest">
                                            最新文章
                                        </CaomeiNavigationMenuLink>
                                    </CaomeiNavigationMenuContent>
                                </template>
                            </CaomeiNavigationMenuTrigger>
                        </CaomeiNavigationMenu>
                    </div>
                    <div id="overlay-menubar">
                        <CaomeiMenubar>
                            <CaomeiMenubarMenu value="file">
                                <CaomeiMenubarTrigger>文件</CaomeiMenubarTrigger>
                                <CaomeiMenubarContent>
                                    <CaomeiMenubarItem>新建</CaomeiMenubarItem>
                                </CaomeiMenubarContent>
                            </CaomeiMenubarMenu>
                            <CaomeiMenubarMenu value="edit">
                                <CaomeiMenubarTrigger>编辑</CaomeiMenubarTrigger>
                                <CaomeiMenubarContent>
                                    <CaomeiMenubarItem>撤销</CaomeiMenubarItem>
                                </CaomeiMenubarContent>
                            </CaomeiMenubarMenu>
                        </CaomeiMenubar>
                    </div>
                    <div id="overlay-dropdown-menu">
                        <CaomeiDropdownMenu>
                            <CaomeiDropdownMenuTrigger>
                                更多操作
                            </CaomeiDropdownMenuTrigger>
                            <CaomeiDropdownMenuContent :model="overlayMenuItems" />
                        </CaomeiDropdownMenu>
                    </div>
                    <!--
                      工具提示用例：**打开走 hover 路径**——Playwright 的 `click()` 会先派发 `pointermove`，
                      Reka 的 `handlePointerMove` → 触发器进入 → 按 `delay-duration` 展开（夹具取 0 ⇒ 立即）；
                      `disable-closing-trigger` 只负责让随后的 click / pointerdown **不关闭**已展开的面板
                      （Reka 缺省为「展开态点击触发器即收起」）。即 click 本身从不开面板，与其余浮层的
                      click 开合用例不同源；其余用例的交互路径不受影响。
                    -->
                    <div id="overlay-tooltip">
                        <CaomeiTooltipProvider>
                            <CaomeiTooltip
                                :delay-duration="0"
                                disable-closing-trigger
                            >
                                <CaomeiTooltipTrigger>
                                    扫描范围
                                </CaomeiTooltipTrigger>
                                <CaomeiTooltipContent>
                                    扫描范围为所选仓库的全部开放依赖告警。
                                </CaomeiTooltipContent>
                            </CaomeiTooltip>
                        </CaomeiTooltipProvider>
                    </div>
                </div>
            </CaomeiDialog>
        </section>

        <!--
          导航骨架用例（见 `test/e2e/menu-navigation.e2e.ts`）：纵向菜单 = 两个顶层项 + 一个含两项的
          子菜单，用于回归方向键导航与子菜单开合；`current` 项用于回归 `aria-current`。
        -->
        <section id="menu-navigation" class="fixture__case">
            <CaomeiMenu label="主导航">
                <CaomeiMenuItem
                    href="#menu-navigation"
                    current
                >
                    概览
                </CaomeiMenuItem>
                <CaomeiSubMenu label="设置">
                    <CaomeiMenuItem href="#menu-navigation">
                        账户
                    </CaomeiMenuItem>
                    <CaomeiMenuItem href="#menu-navigation">
                        通知
                    </CaomeiMenuItem>
                </CaomeiSubMenu>
                <CaomeiMenuItem>退出</CaomeiMenuItem>
            </CaomeiMenu>
            <CaomeiBreadcrumb label="面包屑">
                <CaomeiBreadcrumbItem href="#menu-navigation">
                    首页
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem href="#menu-navigation">
                    内容管理
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem current>
                    当前页
                </CaomeiBreadcrumbItem>
            </CaomeiBreadcrumb>
        </section>

        <!--
          组件对齐用例（见 `test/e2e/component-alignment.e2e.ts`）：宿主文档常带
          `li + li { margin-top }`（如 `.prose` / `.vp-doc`），组件若不复位相邻项间距，
          面包屑首项与其余项、菜单项与子菜单触发器会错位。此处的 `.alignment-prose`
          复刻该宿主规则，作为常驻回归。
        -->
        <section
            id="component-alignment"
            class="alignment-prose fixture__case"
        >
            <CaomeiBreadcrumb label="对齐面包屑">
                <CaomeiBreadcrumbItem href="#component-alignment">
                    首页
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem href="#component-alignment">
                    内容管理
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem current>
                    文章详情
                </CaomeiBreadcrumbItem>
            </CaomeiBreadcrumb>
            <CaomeiMenu label="对齐菜单">
                <CaomeiMenuItem
                    href="#component-alignment"
                    current
                >
                    概览
                </CaomeiMenuItem>
                <CaomeiSubMenu label="内容管理">
                    <CaomeiMenuItem href="#component-alignment">
                        文章
                    </CaomeiMenuItem>
                    <CaomeiMenuItem href="#component-alignment">
                        评论
                    </CaomeiMenuItem>
                </CaomeiSubMenu>
                <CaomeiMenuItem href="#component-alignment">
                    帮助
                </CaomeiMenuItem>
                <CaomeiMenuItem
                    href="#component-alignment"
                    disabled
                >
                    归档（禁用）
                </CaomeiMenuItem>
                <CaomeiMenuItem>退出登录</CaomeiMenuItem>
            </CaomeiMenu>
        </section>

        <section id="inline-color-picker" class="fixture__case">
            <CaomeiColorPicker
                v-model="inlineColorValue"
                inline
                label="内联颜色"
            />
        </section>

        <!--
          TabList 滚动轴对用例（见 `test/e2e/tabs-list-overflow.e2e.ts`）：容器定宽 `20rem`、
          触发器取现实文案长度，使横向滚动在三档视口下都必然可用；而**纵向不得出现滚动条**
          （触发器 `margin-bottom: -1px` 的越界既不能变成滚动条、也不应被裁掉）。纵向列表同列，
          用于回归 `:where(.caomei-tabs--vertical)` 的 `overflow: visible` 覆盖。
        -->
        <section id="tabs-list-overflow" class="fixture__case">
            <div id="tabs-horizontal">
                <CaomeiTabs model-value="account">
                    <CaomeiTabList aria-label="内容分区">
                        <CaomeiTabTrigger value="account">
                            账户与个人资料设置
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="password">
                            密码与安全验证方式
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="team">
                            团队成员与协作权限
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="notice">
                            通知偏好与订阅管理
                        </CaomeiTabTrigger>
                    </CaomeiTabList>
                    <CaomeiTabContent value="account">
                        账户信息面板
                    </CaomeiTabContent>
                    <CaomeiTabContent value="password">
                        密码信息面板
                    </CaomeiTabContent>
                    <CaomeiTabContent value="team">
                        团队信息面板
                    </CaomeiTabContent>
                    <CaomeiTabContent value="notice">
                        通知信息面板
                    </CaomeiTabContent>
                </CaomeiTabs>
            </div>
            <div id="tabs-vertical">
                <CaomeiTabs
                    model-value="account"
                    orientation="vertical"
                >
                    <CaomeiTabList aria-label="纵向分区">
                        <CaomeiTabTrigger value="account">
                            账户与个人资料设置
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="password">
                            密码与安全验证方式
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="team">
                            团队成员与协作权限
                        </CaomeiTabTrigger>
                    </CaomeiTabList>
                    <CaomeiTabContent value="account">
                        账户信息面板
                    </CaomeiTabContent>
                    <CaomeiTabContent value="password">
                        密码信息面板
                    </CaomeiTabContent>
                    <CaomeiTabContent value="team">
                        团队信息面板
                    </CaomeiTabContent>
                </CaomeiTabs>
            </div>
        </section>
        <!--
          Accordion 触发器可开合用例（见 `test/e2e/accordion-trigger-toggle.e2e.ts`）：
          ① `#trigger` 自定义触发器（图标 + 文字）在 `collapsible` 单开模式下必须**可开可合**——
             用户 2026-10-02 报告的「自定义触发器展开后无法关闭」实为文档示例漏传 `collapsible`；
          ② 同页并列默认单开模式（`collapsible=false`）作为对照：二次点击**保持展开**属既有契约
             （与 PrimeVue single 模式恒可收起的差异已登记），用于把两者区分钉死在测试里。
        -->
        <section id="accordion-trigger-toggle" class="fixture__case">
            <div id="accordion-collapsible-custom">
                <CaomeiAccordion collapsible>
                    <CaomeiAccordionItem value="custom">
                        <template #trigger>
                            <Settings :size="16" />
                            自定义触发器
                        </template>
                        <p class="fixture__note">
                            自定义触发器面板内容。
                        </p>
                    </CaomeiAccordionItem>
                </CaomeiAccordion>
            </div>
            <div id="accordion-single-default">
                <CaomeiAccordion>
                    <CaomeiAccordionItem value="plain" title="默认单开">
                        <p class="fixture__note">
                            默认单开模式下已展开项不可再次收起。
                        </p>
                    </CaomeiAccordionItem>
                </CaomeiAccordion>
            </div>
        </section>

        <!--
          DataTable 排序指示条占位用例（见 `test/e2e/data-table-sort-width.e2e.ts`）：
          三列均可排序、内容短于表头可用宽（列宽由内容决定），断言「未排序 / 升序 / 降序」三态的
          各列宽度逐值一致——缺占位时排序列会因图标 + 序号出现而变宽、其余列被压缩。
        -->
        <!--
          DataTable 列宽拖拽用例（见 `test/e2e/data-table-resize.e2e.ts`）：
          `resizable-columns` 开启后表头渲染手柄；选择列 / 展开列不渲染，冻结列手柄随表头吸边。
        -->
        <section id="panel-data-table-resize" class="fixture__case">
            <CaomeiDataTable
                v-model:column-sizing="resizeColumnSizing"
                :data="sortWidthData"
                :columns="resizeColumns"
                row-key="name"
                selection-mode="multiple"
                resizable-columns
                caption="列宽拖拽"
            />
        </section>

        <section id="data-table-sort-width" class="fixture__case">
            <CaomeiDataTable
                :data="sortWidthData"
                :columns="sortWidthColumns"
                row-key="name"
                sort-mode="multiple"
                caption="排序列宽"
            />
        </section>

        <!--
          DataTable 键盘横向滚动用例（见 `test/e2e/data-table-keyboard-scroll.e2e.ts`）：
          焦点锚点紧邻表格容器之前，便于断言「Tab 的下一站是滚动容器」；表格最小宽见样式块。
        -->
        <section id="data-table-keyboard-scroll" class="fixture__case">
            <button
                id="data-table-keyboard-scroll-before"
                type="button"
            >
                表格前焦点锚点
            </button>
            <CaomeiDataTable
                :data="keyboardScrollData"
                :columns="keyboardScrollColumns"
                caption="键盘横向滚动"
            />
        </section>

        <!--
          数据展示动效夹具（见 `test/e2e/data-display-motion.e2e.ts`）：行悬浮 / 选中 / 排序 /
          展开四类状态面；`expander` 列与 `#expansion` 插槽同时提供以渲染展开区。
        -->
        <section id="data-display-motion" class="fixture__case">
            <CaomeiDataTable
                :data="dataDisplayMotionData"
                :columns="dataDisplayMotionColumns"
                row-key="name"
                hoverable
                striped
                selection-mode="multiple"
                sort-mode="multiple"
                caption="数据展示动效"
            >
                <template #expansion="{data}">
                    <div class="ddm-expansion">
                        展开内容：{{ data.name }}
                    </div>
                </template>
            </CaomeiDataTable>
            <div id="data-display-motion-view" class="fixture__state">
                <CaomeiDataView
                    :value="dataViewMotionItems"
                    :loading="dataViewMotionLoading"
                    :layout="dataViewMotionLayout"
                >
                    <template #list="{items}">
                        <span class="ddm-view-item">列表：{{ items.length }} 条数据</span>
                    </template>
                    <template #grid="{items}">
                        <span class="ddm-view-item">网格：{{ items.length }} 条数据</span>
                    </template>
                </CaomeiDataView>
                <button
                    id="data-display-motion-view-toggle"
                    type="button"
                    @click="dataViewMotionLoading = !dataViewMotionLoading"
                >
                    切换 DataView 加载态
                </button>
                <button
                    id="data-display-motion-layout-toggle"
                    type="button"
                    @click="dataViewMotionLayout = dataViewMotionLayout === 'list' ? 'grid' : 'list'"
                >
                    切换 DataView 布局
                </button>
            </div>
        </section>

        <!-- 禁用态尺寸不变：默认态 / 禁用态成对，档位与内容一致，仅 disabled 不同 -->
        <section id="disabled-size" class="fixture__case">
            <div id="ds-button-default" class="fixture__state">
                <CaomeiButton>提交操作</CaomeiButton>
            </div>
            <div id="ds-button-disabled" class="fixture__state">
                <CaomeiButton disabled>
                    提交操作
                </CaomeiButton>
            </div>
            <div id="ds-input-default" class="fixture__state">
                <CaomeiInput v-model="dsInput" placeholder="请输入内容" />
            </div>
            <div id="ds-input-disabled" class="fixture__state">
                <CaomeiInput
                    v-model="dsInput"
                    disabled
                    placeholder="请输入内容"
                />
            </div>
            <div id="ds-select-default" class="fixture__state">
                <CaomeiSelect
                    v-model="dsSelect"
                    :options="dsOptions"
                    placeholder="请选择"
                />
            </div>
            <div id="ds-select-disabled" class="fixture__state">
                <CaomeiSelect
                    v-model="dsSelect"
                    :options="dsOptions"
                    disabled
                    placeholder="请选择"
                />
            </div>
            <div id="ds-textarea-default" class="fixture__state">
                <CaomeiTextarea
                    v-model="dsTextarea"
                    :rows="3"
                    placeholder="请输入内容"
                />
            </div>
            <div id="ds-textarea-disabled" class="fixture__state">
                <CaomeiTextarea
                    v-model="dsTextarea"
                    :rows="3"
                    disabled
                    placeholder="请输入内容"
                />
            </div>
            <div id="ds-input-number-default" class="fixture__state">
                <CaomeiInputNumber v-model="dsNumber" />
            </div>
            <div id="ds-input-number-disabled" class="fixture__state">
                <CaomeiInputNumber v-model="dsNumber" disabled />
            </div>
            <div id="ds-checkbox-default" class="fixture__state">
                <CaomeiCheckbox v-model="dsCheckbox" label="选项" />
            </div>
            <div id="ds-checkbox-disabled" class="fixture__state">
                <CaomeiCheckbox
                    v-model="dsCheckbox"
                    disabled
                    label="选项"
                />
            </div>
            <div id="ds-switch-default" class="fixture__state">
                <CaomeiSwitch v-model="dsSwitch" />
            </div>
            <div id="ds-switch-disabled" class="fixture__state">
                <CaomeiSwitch v-model="dsSwitch" disabled />
            </div>
            <div id="ds-select-button-default" class="fixture__state">
                <CaomeiSelectButton
                    v-model="dsSegment"
                    :options="dsOptions"
                    label="分段"
                />
            </div>
            <div id="ds-select-button-disabled" class="fixture__state">
                <CaomeiSelectButton
                    v-model="dsSegment"
                    :options="dsOptions"
                    disabled
                    label="分段"
                />
            </div>
            <div id="ds-radio-button-default" class="fixture__state">
                <CaomeiRadioGroup v-model="dsRadio" label="单选">
                    <CaomeiRadioButton value="a">
                        选项一
                    </CaomeiRadioButton>
                    <CaomeiRadioButton value="b">
                        选项二
                    </CaomeiRadioButton>
                </CaomeiRadioGroup>
            </div>
            <div id="ds-radio-button-disabled" class="fixture__state">
                <CaomeiRadioGroup
                    v-model="dsRadio"
                    disabled
                    label="单选"
                >
                    <CaomeiRadioButton value="a">
                        选项一
                    </CaomeiRadioButton>
                    <CaomeiRadioButton value="b">
                        选项二
                    </CaomeiRadioButton>
                </CaomeiRadioGroup>
            </div>
            <div id="ds-toggle-button-default" class="fixture__state">
                <CaomeiToggleButton>切换</CaomeiToggleButton>
            </div>
            <div id="ds-toggle-button-disabled" class="fixture__state">
                <CaomeiToggleButton disabled>
                    切换
                </CaomeiToggleButton>
            </div>
            <div id="ds-slider-default" class="fixture__state">
                <CaomeiSlider v-model="dsSlider" label="滑块" />
            </div>
            <div id="ds-slider-disabled" class="fixture__state">
                <CaomeiSlider
                    v-model="dsSlider"
                    disabled
                    label="滑块"
                />
            </div>
            <div id="ds-tag-default" class="fixture__state">
                <CaomeiTag>标签</CaomeiTag>
            </div>
            <div id="ds-tag-disabled" class="fixture__state">
                <CaomeiTag disabled>
                    标签
                </CaomeiTag>
            </div>
            <div id="ds-multi-select-default" class="fixture__state">
                <CaomeiMultiSelect
                    v-model="dsMulti"
                    :options="dsOptions"
                    placeholder="多选"
                />
            </div>
            <div id="ds-multi-select-disabled" class="fixture__state">
                <CaomeiMultiSelect
                    v-model="dsMulti"
                    :options="dsOptions"
                    disabled
                    placeholder="多选"
                />
            </div>
            <div id="ds-auto-complete-default" class="fixture__state">
                <CaomeiAutoComplete
                    v-model="dsAuto"
                    :options="dsOptions"
                    placeholder="搜索"
                />
            </div>
            <div id="ds-auto-complete-disabled" class="fixture__state">
                <CaomeiAutoComplete
                    v-model="dsAuto"
                    :options="dsOptions"
                    disabled
                    placeholder="搜索"
                />
            </div>
            <div id="ds-tags-input-default" class="fixture__state">
                <CaomeiTagsInput v-model="dsTags" placeholder="标签" />
            </div>
            <div id="ds-tags-input-disabled" class="fixture__state">
                <CaomeiTagsInput
                    v-model="dsTags"
                    disabled
                    placeholder="标签"
                />
            </div>
            <div id="ds-date-picker-default" class="fixture__state">
                <CaomeiDatePicker v-model="dsDate" />
            </div>
            <div id="ds-date-picker-disabled" class="fixture__state">
                <CaomeiDatePicker v-model="dsDate" disabled />
            </div>
            <div id="ds-password-default" class="fixture__state">
                <CaomeiPassword v-model="dsPassword" placeholder="密码" />
            </div>
            <div id="ds-password-disabled" class="fixture__state">
                <CaomeiPassword
                    v-model="dsPassword"
                    disabled
                    placeholder="密码"
                />
            </div>
            <div id="ds-file-upload-default" class="fixture__state">
                <CaomeiFileUpload />
            </div>
            <div id="ds-file-upload-disabled" class="fixture__state">
                <CaomeiFileUpload disabled />
            </div>
        </section>

        <!-- Button 角标外扩：角标不得改变按钮外盒几何 -->
        <section id="badge-layout" class="fixture__case">
            <div id="badge-plain" class="fixture__state">
                <CaomeiButton>操作</CaomeiButton>
            </div>
            <div id="badge-badged" class="fixture__state">
                <CaomeiButton badge="5">
                    操作
                </CaomeiButton>
            </div>
        </section>

        <!-- Drawer 收敛：lg 档（560px）与 90vw / 90vh 取小；开合 200ms，reduced-motion 关闭动画 -->
        <section id="drawer-convergence" class="fixture__case">
            <CaomeiButton id="drawer-open-right" @click="drawerRightOpen = true">
                打开右侧抽屉
            </CaomeiButton>
            <CaomeiButton id="drawer-open-bottom" @click="drawerBottomOpen = true">
                打开底部抽屉
            </CaomeiButton>
            <CaomeiDrawer
                v-model:open="drawerRightOpen"
                position="right"
                size="lg"
                title="右侧抽屉"
            >
                <p>抽屉内容</p>
            </CaomeiDrawer>
            <CaomeiDrawer
                v-model:open="drawerBottomOpen"
                position="bottom"
                size="lg"
                title="底部抽屉"
            >
                <p>抽屉内容</p>
                <CaomeiButton id="drawer-bottom-submit">
                    保存
                </CaomeiButton>
            </CaomeiDrawer>
        </section>

        <!--
          安全区接入（见 `test/e2e/safe-area-fixed.e2e.ts`）：左 / 上两向抽屉与长内容底部抽屉。
          长内容抽屉用于验证底部安全区内边距不会让内容无法滚到末段。
        -->
        <section id="safe-area-fixed" class="fixture__case">
            <CaomeiButton
                id="sa-drawer-open-left"
                @click="saDrawerLeftOpen = true"
            >
                打开左侧抽屉
            </CaomeiButton>
            <CaomeiButton
                id="sa-drawer-open-top"
                @click="saDrawerTopOpen = true"
            >
                打开顶部抽屉
            </CaomeiButton>
            <CaomeiButton
                id="sa-drawer-open-long"
                @click="saDrawerLongOpen = true"
            >
                打开长内容抽屉
            </CaomeiButton>
            <CaomeiDrawer
                v-model:open="saDrawerLeftOpen"
                position="left"
                title="左侧抽屉"
            >
                <p>抽屉内容</p>
            </CaomeiDrawer>
            <CaomeiDrawer
                v-model:open="saDrawerTopOpen"
                position="top"
                title="顶部抽屉"
            >
                <p>抽屉内容</p>
            </CaomeiDrawer>
            <CaomeiDrawer
                v-model:open="saDrawerLongOpen"
                position="bottom"
                size="lg"
                title="长内容抽屉"
            >
                <p
                    v-for="index in 40"
                    :key="index"
                >
                    段落 {{ index }}
                </p>
                <p id="sa-drawer-long-tail">
                    末段内容
                </p>
            </CaomeiDrawer>
        </section>

        <!--
          焦点可见扩面用例（见 `test/e2e/focus-visible-expansion.e2e.ts`）：把「无需交互开合即可
          静态渲染焦点目标」的组件纳入常驻断言（CDP 强制 `:focus-visible`）。需交互开合 / 遥测
          闭包 / box-shadow 焦点环的形态不在本批（边界见治理记录）。
        -->
        <section id="focus-visible-expansion" class="fixture__case">
            <div id="fv-toggle-button">
                <CaomeiToggleButton>切换</CaomeiToggleButton>
            </div>
            <div id="fv-radio">
                <CaomeiRadioGroup v-model="fvRadio" label="单选">
                    <CaomeiRadioButton value="a">
                        选项一
                    </CaomeiRadioButton>
                    <CaomeiRadioButton value="b">
                        选项二
                    </CaomeiRadioButton>
                </CaomeiRadioGroup>
            </div>
            <div id="fv-slider">
                <CaomeiSlider v-model="fvSlider" label="滑块" />
            </div>
            <div id="fv-stepper">
                <CaomeiStepper v-model="fvStep" :linear="false">
                    <template #default="stepperProps">
                        <CaomeiStepperList>
                            <CaomeiStepperItem
                                v-for="(step, index) in fvSteps"
                                :key="step"
                                :step="index + 1"
                            >
                                <CaomeiStepperTrigger>
                                    <CaomeiStepperIndicator>{{ index + 1 }}</CaomeiStepperIndicator>
                                    <CaomeiStepperTitle>{{ step }}</CaomeiStepperTitle>
                                </CaomeiStepperTrigger>
                                <CaomeiStepperSeparator v-if="index < fvSteps.length - 1" />
                            </CaomeiStepperItem>
                        </CaomeiStepperList>
                        <span class="fixture__note">{{ stepperProps.isNextDisabled ? '末尾' : '可前进' }}</span>
                    </template>
                </CaomeiStepper>
            </div>
            <div id="fv-paginator">
                <CaomeiPaginator
                    v-model:items-per-page="fvItemsPerPage"
                    :total="40"
                    :rows-per-page-options="[10, 20, 50, 100]"
                    label="分页"
                />
            </div>
            <div id="fv-toolbar">
                <CaomeiToolbar label="工具">
                    <CaomeiToolbarButton>按钮</CaomeiToolbarButton>
                    <CaomeiToolbarLink href="#fv-toolbar">
                        链接
                    </CaomeiToolbarLink>
                </CaomeiToolbar>
            </div>
            <div id="fv-popover">
                <CaomeiPopover>
                    <CaomeiPopoverTrigger>说明</CaomeiPopoverTrigger>
                    <CaomeiPopoverContent>浮层内容</CaomeiPopoverContent>
                </CaomeiPopover>
            </div>
            <div id="fv-dropdown">
                <CaomeiDropdownMenu>
                    <CaomeiDropdownMenuTrigger>更多</CaomeiDropdownMenuTrigger>
                    <CaomeiDropdownMenuContent :model="fvMenuItems" />
                </CaomeiDropdownMenu>
            </div>
            <div id="fv-color-picker">
                <CaomeiColorPicker
                    v-model="fvColor"
                    :swatches="['#2563eb', '#dc2626', '#16a34a']"
                    label="颜色"
                />
            </div>
            <div id="fv-file-upload-advanced">
                <CaomeiFileUpload label="上传文件" />
            </div>
            <div id="fv-file-upload-basic">
                <CaomeiFileUpload
                    mode="basic"
                    label="上传文件"
                />
            </div>
            <div id="fv-password">
                <CaomeiPassword v-model="fvPassword" label="密码" />
            </div>
            <div id="fv-tags">
                <CaomeiTag closable>
                    可关闭标签
                </CaomeiTag>
                <CaomeiTag selectable>
                    可选择标签
                </CaomeiTag>
            </div>
            <div id="fv-message">
                <CaomeiMessage title="提示" closable />
            </div>
            <div id="fv-tabs-content">
                <CaomeiTabs model-value="a">
                    <CaomeiTabList aria-label="分区">
                        <CaomeiTabTrigger value="a">
                            一
                        </CaomeiTabTrigger>
                    </CaomeiTabList>
                    <CaomeiTabContent value="a">
                        面板
                    </CaomeiTabContent>
                </CaomeiTabs>
            </div>
            <div id="fv-multi-select">
                <CaomeiMultiSelect
                    v-model="fvMulti"
                    :options="fvFieldOptions"
                    show-clear
                    label="多选"
                />
            </div>
            <div id="fv-auto-complete">
                <CaomeiAutoComplete
                    v-model="fvAuto"
                    :options="fvFieldOptions"
                    clearable
                    dropdown
                    label="搜索"
                />
            </div>
            <div id="fv-tags-input">
                <CaomeiTagsInput
                    v-model="fvTags"
                    show-clear
                    label="标签"
                />
            </div>
            <div id="fv-select">
                <CaomeiSelect
                    v-model="fvSelect"
                    :options="fvFieldOptions"
                    show-clear
                    label="选择"
                />
            </div>
        </section>

        <!--
          浮层交互用例（见 `test/e2e/overlay-interaction.e2e.ts`）：Dialog / ConfirmDialog 的
          焦点落位与滚动锁复位。确认框经 `useConfirm()` 命令式打开，驱动按钮在该组件后代内。
        -->
        <section id="overlay-interaction" class="fixture__case">
            <CaomeiButton id="dialog-open" @click="interactionDialogOpen = true">
                打开对话框
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="interactionDialogOpen"
                title="对话框标题"
                description="浮层交互用例。"
            >
                <p>对话框内容</p>
                <CaomeiInput
                    id="dialog-input"
                    v-model="interactionDialogInput"
                    placeholder="对话框输入"
                />
            </CaomeiDialog>
            <CaomeiConfirmDialog>
                <ConfirmDriver />
            </CaomeiConfirmDialog>
        </section>

        <!--
          浮层层级用例（见 test/e2e/overlay-layers.e2e.ts）：外层 Dialog → 内层 Dialog /
          Select / DropdownMenu / Tooltip / ConfirmDialog；Drawer → Dialog。
        -->
        <section id="overlay-layers" class="fixture__case">
            <div
                id="overlay-global-floater"
                class="fixture-global-floater"
                aria-hidden="true"
            />
            <CaomeiButton id="overlay-outer-open" @click="overlayOuterOpen = true">
                打开外层对话框
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="overlayOuterOpen"
                title="外层对话框"
                description="用于验证自动层级。"
            >
                <div class="overlay-stack">
                    <CaomeiSelect
                        id="overlay-select"
                        v-model="overlaySelectValue"
                        :options="fvFieldOptions"
                        label="选择"
                    />
                    <CaomeiDropdownMenu>
                        <CaomeiDropdownMenuTrigger as-child>
                            <CaomeiButton id="overlay-dropdown-trigger" variant="secondary">
                                更多操作
                            </CaomeiButton>
                        </CaomeiDropdownMenuTrigger>
                        <CaomeiDropdownMenuContent>
                            <CaomeiDropdownMenuItem>编辑</CaomeiDropdownMenuItem>
                            <CaomeiDropdownMenuItem>复制</CaomeiDropdownMenuItem>
                        </CaomeiDropdownMenuContent>
                    </CaomeiDropdownMenu>
                    <CaomeiTooltipProvider>
                        <CaomeiTooltip>
                            <CaomeiTooltipTrigger as-child unstyled>
                                <CaomeiButton id="overlay-tooltip-trigger" variant="secondary">
                                    悬停查看提示
                                </CaomeiButton>
                            </CaomeiTooltipTrigger>
                            <CaomeiTooltipContent>
                                提示应高于外层对话框。
                            </CaomeiTooltipContent>
                        </CaomeiTooltip>
                    </CaomeiTooltipProvider>
                    <CaomeiButton id="overlay-inner-open" @click="overlayInnerOpen = true">
                        再开一层
                    </CaomeiButton>
                    <CaomeiConfirmDialog>
                        <ConfirmDriver
                            button-id="overlay-confirm-open"
                            title="层级确认"
                            description="确认框应高于外层对话框。"
                        />
                    </CaomeiConfirmDialog>
                </div>

                <CaomeiDialog
                    v-model:open="overlayInnerOpen"
                    class="overlay-inner-dialog"
                    title="内层对话框"
                    size="sm"
                    description="关闭后回到外层。"
                >
                    <p
                        id="overlay-inner-content"
                        class="overlay-inner-content"
                        @click="overlayInner2Open = true"
                    >
                        内层内容
                    </p>
                    <CaomeiDialog
                        v-model:open="overlayInner2Open"
                        class="overlay-inner2-dialog"
                        title="第三层对话框"
                        size="sm"
                        description="验证三层嵌套层级。"
                    >
                        <p>第三层内容</p>
                    </CaomeiDialog>
                </CaomeiDialog>
            </CaomeiDialog>

            <CaomeiButton id="overlay-drawer-open" @click="overlayDrawerOpen = true">
                打开抽屉
            </CaomeiButton>
            <CaomeiDrawer
                v-model:open="overlayDrawerOpen"
                title="抽屉"
                description="用于验证抽屉内对话框。"
            >
                <CaomeiButton id="overlay-drawer-dialog-open" @click="overlayDrawerDialogOpen = true">
                    抽屉内打开对话框
                </CaomeiButton>
                <CaomeiDialog
                    v-model:open="overlayDrawerDialogOpen"
                    title="抽屉内对话框"
                    size="sm"
                >
                    <p>抽屉内对话框</p>
                </CaomeiDialog>
            </CaomeiDrawer>
        </section>

        <!--
          视觉基线字体路径用例（见 `test/visual/components.visual.ts`）：首批受检面文本全为 CJK，
          拉丁字形与跨字体回退路径零覆盖。三段采样：
          ① `ds-font-latin` 纯拉丁按钮文本；② `ds-font-latin-input` 纯拉丁占位符；
          ③ `ds-font-mixed` 同一文本流内 CJK + 拉丁混排（跨字体回退）。
          追加在模板末尾，不改动既有 DOM 顺序约定（既有用例不按顺序定位）。
        -->
        <section id="visual-font-path" class="fixture__case">
            <div id="ds-font-latin" class="fixture__state">
                <CaomeiButton>Save changes</CaomeiButton>
            </div>
            <div id="ds-font-latin-input" class="fixture__state">
                <CaomeiInput v-model="fontLatinInput" placeholder="Enter your email" />
            </div>
            <div id="ds-font-mixed" class="fixture__state">
                <CaomeiButton>保存 Save changes 取消 Cancel</CaomeiButton>
            </div>
        </section>

        <!--
          视口轴采样（见 `test/visual/components.visual.ts`）：行宽 100%（随视口变化）+ 折行，
          覆盖窄视口（768）下的比例布局与换行路径。12 个 3 字按钮的自然宽介于 768 与 1280
          可用宽之间——768 下折为多行、1280 下为单行（用例内有折行前置守卫）。
        -->
        <section id="visual-viewport" class="fixture__case">
            <div id="ds-viewport-row" class="fixture__state">
                <CaomeiButton>保存</CaomeiButton>
                <CaomeiButton>取消</CaomeiButton>
                <CaomeiButton>删除</CaomeiButton>
                <CaomeiButton>导出</CaomeiButton>
                <CaomeiButton>重试</CaomeiButton>
                <CaomeiButton>提交</CaomeiButton>
                <CaomeiButton>关闭</CaomeiButton>
                <CaomeiButton>重置</CaomeiButton>
                <CaomeiButton>复制</CaomeiButton>
                <CaomeiButton>粘贴</CaomeiButton>
                <CaomeiButton>刷新</CaomeiButton>
                <CaomeiButton>分享</CaomeiButton>
            </div>
        </section>

        <!--
          对比度受检面（见 `test/e2e/alert-contrast.e2e.ts`）：5 色调 × 3 变体 = 15 条 Alert，
          用于在真实 Chromium 中按 WCAG 相对亮度计算「文本 / 实际合成背景」对比度（亮色 + 暗色两档）。
          **置于夹具末尾并采用紧凑网格**：新增受检面不得改变既有用例元素的绝对位置——页面高度
          增长会推移其后元素，使 `overlay-stacking` 等对滚动位置敏感的用例失去几何前置。
        -->
        <section id="alert-contrast" class="fixture__case">
            <CaomeiAlert
                v-for="combo in alertCombos"
                :key="`${combo.tone}-${combo.variant}`"
                :tone="combo.tone"
                :variant="combo.variant"
                title="环境提示"
                description="当前为沙箱环境，数据不会写入生产库。"
                :data-alert-tone="combo.tone"
                :data-alert-variant="combo.variant"
                :data-contrast-key="`${combo.tone}/${combo.variant}`"
            />
        </section>
        <!--
          图表用例（见 `test/e2e/chart.e2e.ts`）：内核按需加载 + 画布实际绘制 + 容器尺寸变化后的自动 resize。
          与对比度受检面同属「追加在模板末尾」的约定，不改动既有元素绝对位置。
        -->
        <section id="chart" class="fixture__case">
            <div id="chart-resize-host" class="fixture__state">
                <CaomeiChart
                    id="chart-basic"
                    label="月度趋势"
                    :option="chartOption"
                    :kernel="chartKernel"
                />
            </div>
        </section>
        <!--
          按钮状态对比度受检面（见 `test/e2e/button-states.e2e.ts`）：3 变体 × 6 语气 + 1 条禁用态，
          用于在真实 Chromium 中强制 `:hover` / `:active` 后复算「文字 / 实际合成背景」对比度。
          与其它受检面同属「追加在模板末尾」的约定，不改动既有元素绝对位置。
        -->
        <section id="button-contrast" class="fixture__case">
            <CaomeiButton
                v-for="combo in buttonContrastCombos"
                :key="`${combo.variant}-${combo.tone}`"
                :variant="combo.variant"
                :tone="combo.tone === 'none' ? undefined : combo.tone"
                :data-contrast-key="`${combo.variant}/${combo.tone}`"
            >
                {{ combo.variant }}-{{ combo.tone }}
            </CaomeiButton>
            <CaomeiButton
                variant="primary"
                disabled
                data-contrast-key="disabled/primary"
                data-button-disabled="true"
            >
                disabled
            </CaomeiButton>
        </section>
        <!--
          预设对比度矩阵（见 `test/e2e/preset-contrast.e2e.ts`）：5 语气 × soft / outline × Tag / Message，
          另加输入 / 复选框 / 开关 / 滑块 / Calendar 导航 / RTE 容器的控件边界（WCAG 1.4.11 3:1）
          与 5 语气实底按钮（`-solid` 配对，默认 / hover / active 三态）。RTE 仅在 `?rte=1` 挂载。
          与其它受检面同属「追加在模板末尾」的约定。
        -->
        <section id="preset-contrast" class="fixture__case">
            <CaomeiButton
                v-for="tone in presetContrastTones"
                :key="`solid-${tone}`"
                variant="primary"
                :tone="tone"
                :data-contrast-key="`solid/${tone}`"
            >
                solid-{{ tone }}
            </CaomeiButton>
            <template v-for="tone in presetContrastTones" :key="`preset-${tone}`">
                <CaomeiTag
                    :tone="tone"
                    variant="soft"
                    :data-contrast-key="`tag/${tone}/soft`"
                >
                    {{ tone }}
                </CaomeiTag>
                <CaomeiTag
                    :tone="tone"
                    variant="outline"
                    :data-contrast-key="`tag/${tone}/outline`"
                >
                    {{ tone }}
                </CaomeiTag>
                <CaomeiMessage
                    :tone="tone"
                    variant="soft"
                    :data-contrast-key="`message/${tone}/soft`"
                    title="标题"
                    description="预设对比度矩阵文本。"
                />
                <CaomeiMessage
                    :tone="tone"
                    variant="outline"
                    :data-contrast-key="`message/${tone}/outline`"
                    title="标题"
                    description="预设对比度矩阵文本。"
                />
            </template>
            <div data-nontext="input">
                <CaomeiInput placeholder="输入" />
            </div>
            <div data-nontext="checkbox">
                <CaomeiCheckbox>同意</CaomeiCheckbox>
            </div>
            <div data-nontext="switch">
                <CaomeiSwitch />
            </div>
            <div data-nontext="slider">
                <CaomeiSlider :model-value="40" />
            </div>
            <div data-nontext="calendar">
                <CaomeiCalendar :model-value="presetContrastDate" />
            </div>
            <div v-if="includeRte" data-nontext="rte">
                <CaomeiRichTextEditor
                    v-if="rteKernel"
                    v-model="presetContrastRte"
                    placeholder="富文本"
                    :kernel="rteKernel"
                />
            </div>
            <p
                class="fixture-muted"
                data-contrast-key="muted/text"
            >
                次要文字
            </p>
        </section>

        <!--
          触摸密度轴用例（见 `test/e2e/density.e2e.ts`）：`data-density="touch"` 由用例动态增删，
          `#density-outside` 作为不继承该属性的对照。
        -->
        <section id="density-axis" class="fixture__case">
            <div id="density-inside">
                <CaomeiButton size="sm">
                    小号按钮
                </CaomeiButton>
                <CaomeiButton>密度按钮</CaomeiButton>
                <CaomeiButton size="lg">
                    大号按钮
                </CaomeiButton>
                <CaomeiInputNumber :model-value="1" />
                <CaomeiSelect
                    v-model="densitySelect"
                    :options="densityOptions"
                    show-clear
                    label="密度选择器"
                />
            </div>
        </section>

        <section id="density-outside" class="fixture__case">
            <CaomeiButton>默认按钮</CaomeiButton>
        </section>

        <!--
          P0 命中区用例（见 `test/e2e/hit-target.e2e.ts`）：值片删除 / 清空 / 密码 / Tag / Message；
          `#hit-negative` 为 20px 普通按钮，作为「探针有判别力」的负向对照。
        -->
        <section id="hit-target" class="fixture__case">
            <div id="hit-tags">
                <CaomeiTagsInput
                    v-model="htTags"
                    show-clear
                    label="标签"
                />
            </div>
            <div id="hit-multi">
                <CaomeiMultiSelect
                    v-model="htMulti"
                    :options="htMultiOptions"
                    show-clear
                    label="多选"
                />
            </div>
            <div id="hit-auto">
                <CaomeiAutoComplete
                    v-model="htAuto"
                    :options="htAutoOptions"
                    multiple
                    clearable
                    label="自动完成"
                />
            </div>
            <div id="hit-password">
                <CaomeiPassword
                    v-model="htPassword"
                    clearable
                    size="sm"
                    label="密码一"
                />
                <CaomeiPassword
                    v-model="htPassword"
                    clearable
                    size="md"
                    label="密码二"
                />
                <CaomeiPassword
                    v-model="htPassword"
                    clearable
                    size="lg"
                    label="密码三"
                />
            </div>
            <div id="hit-tag">
                <CaomeiTag closable>
                    可关闭标签
                </CaomeiTag>
            </div>
            <div id="hit-message">
                <CaomeiMessage title="提示" closable />
            </div>
            <button
                id="hit-negative"
                class="fixture-hit-negative"
                type="button"
            >
                ×
            </button>
        </section>

        <!--
          P1 命中区用例（见 `test/e2e/hit-target.e2e.ts`）：表单控件盒 17 个目标的不可见命中区。
          视觉盒维持原尺寸，仅命中范围扩到 ≥24×24；各族目标在同一交互族内纵向间距 ≥24。
        -->
        <section id="hit-target-form" class="fixture__case">
            <div id="hit-form-checkbox" class="hit-form-stack">
                <CaomeiCheckbox v-model="htFormCheckA" label="复选框一" />
                <CaomeiCheckbox v-model="htFormCheckB" label="复选框二" />
            </div>
            <CaomeiRadioGroup
                id="hit-form-radio"
                v-model="htFormRadio"
                label="单选组"
                class="hit-form-stack"
            >
                <CaomeiRadioButton
                    v-for="item in htFormRadioOptions"
                    :key="item"
                    :value="item"
                >
                    {{ item }}
                </CaomeiRadioButton>
            </CaomeiRadioGroup>
            <div id="hit-form-switch" class="hit-form-stack">
                <CaomeiSwitch v-model="htFormSwitchA" label="开关一" />
                <CaomeiSwitch v-model="htFormSwitchB" label="开关二" />
            </div>
            <div id="hit-form-slider" class="hit-form-stack">
                <CaomeiSlider v-model="htFormSlider" label="单值滑块" />
                <CaomeiSlider v-model="htFormRange" label="区间滑块" />
            </div>
            <div id="hit-form-color" class="hit-form-stack">
                <CaomeiColorPicker
                    v-model="htFormColorA"
                    inline
                    label="内联颜色一"
                />
                <CaomeiColorPicker
                    v-model="htFormColorB"
                    inline
                    label="内联颜色二"
                />
            </div>
        </section>

        <!--
          表单组合层用例（见 `test/e2e/form.e2e.ts`、视觉基线与响应式矩阵）：
          四种继承面各一；空名称提交后展示错误态与 aria-invalid。
        -->
        <section id="form" class="fixture__case">
            <CaomeiForm
                class="fixture-form"
                @submit="onSubmitForm"
            >
                <CaomeiFormItem
                    label="名称"
                    name="name"
                    hint="请输入名称"
                    :error="formError"
                    required
                >
                    <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                        <CaomeiInput
                            :id="id"
                            v-model="formName"
                            :name="fieldName"
                            :invalid="invalid"
                            placeholder="请输入名称"
                            v-bind="aria"
                        />
                    </template>
                </CaomeiFormItem>
                <CaomeiFormItem
                    label="水果"
                    name="fruit"
                    hint="单选选择器"
                >
                    <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                        <CaomeiSelect
                            :id="id"
                            v-model="formFruit"
                            :name="fieldName"
                            :invalid="invalid"
                            :options="formFruitOptions"
                            v-bind="aria"
                        />
                    </template>
                </CaomeiFormItem>
                <CaomeiFormItem
                    label="角色"
                    name="roles"
                    hint="组型控件用 aria-labelledby"
                >
                    <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                        <CaomeiCheckboxGroup
                            :id="id"
                            v-model="formRoles"
                            :name="fieldName"
                            :invalid="invalid"
                            :options="formRoleOptions"
                            v-bind="aria"
                        />
                    </template>
                </CaomeiFormItem>
                <CaomeiFormItem
                    label="通知"
                    name="notify"
                    hint="Switch 没有校验状态通道"
                >
                    <template #default="{id, name: fieldName, required: _required, 'aria-required': _ariaRequired, ...aria}">
                        <CaomeiSwitch
                            :id="id"
                            v-model="formNotify"
                            :name="fieldName"
                            v-bind="aria"
                        />
                    </template>
                </CaomeiFormItem>
                <CaomeiButton type="submit">
                    提交
                </CaomeiButton>
            </CaomeiForm>
            <p id="form-submitted">
                {{ formSubmitted ? `已提交：${formSubmittedName || '（空）'}` : '未提交' }}
            </p>
        </section>

        <!--
          表单动效夹具（见 `test/e2e/form-motion.e2e.ts`）：勾选 / 聚焦 / 步进 / 滑块 / invalid
          五类状态各一个可采样目标；初始态不触发动画，由用例显式切换。
        -->
        <section id="form-motion" class="fixture__case">
            <div id="form-motion-checkbox-group" class="fixture__state">
                <CaomeiCheckboxGroup
                    v-model="formMotionRoles"
                    :options="formRoleOptions"
                />
            </div>
            <div id="form-motion-input-group" class="fixture__state">
                <CaomeiInputGroup orientation="horizontal">
                    <CaomeiInput
                        v-model="formMotionInput"
                        label="动效组内输入"
                    />
                    <CaomeiInputNumber
                        v-model="formMotionNumber"
                        label="动效组内步进"
                    />
                </CaomeiInputGroup>
            </div>
            <div id="form-motion-input-number" class="fixture__state">
                <CaomeiInputNumber
                    v-model="formMotionNumber"
                    label="动效步进"
                />
            </div>
            <div id="form-motion-slider" class="fixture__state">
                <CaomeiSlider
                    v-model="formMotionSlider"
                    label="动效滑块"
                />
            </div>
            <div id="form-motion-form">
                <CaomeiForm>
                    <CaomeiFormItem
                        label="动效字段"
                        :error="formMotionError ? '动效错误提示' : ''"
                    >
                        <template #default="{id, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                            <CaomeiInput
                                :id="id"
                                v-model="formMotionInput"
                                :invalid="invalid"
                                v-bind="aria"
                            />
                        </template>
                    </CaomeiFormItem>
                </CaomeiForm>
            </div>
            <button
                id="form-motion-error-toggle"
                type="button"
                @click="formMotionError = !formMotionError"
            >
                切换错误
            </button>
        </section>

        <!--
          基础与布局动效夹具（见 `test/e2e/basic-layout-motion.e2e.ts`）：
          Avatar / Image 以按钮切换空 src 与内联 SVG，采样加载入场；Tag / Card 采样状态过渡；
          Divider / Row / Col 作为静态对照（不应产生位移 / 缩放）。
        -->
        <section id="basic-layout-motion" class="fixture__case">
            <div id="basic-layout-avatar" class="fixture__state">
                <CaomeiAvatar
                    :src="formMotionAvatarSrc"
                    alt="动效头像"
                    fallback="动"
                />
            </div>
            <button
                id="basic-layout-avatar-toggle"
                type="button"
                @click="formMotionAvatarSrc = formMotionAvatarSrc ? '' : FORM_MOTION_IMAGE"
            >
                切换头像
            </button>
            <div id="basic-layout-tag" class="fixture__state">
                <CaomeiTag
                    v-model:selected="formMotionTagSelected"
                    selectable
                >
                    可选标签
                </CaomeiTag>
            </div>
            <CaomeiDivider id="basic-layout-divider">
                分隔
            </CaomeiDivider>
            <div id="basic-layout-grid" class="fixture__state">
                <CaomeiRow :gutter="[8, 8]">
                    <CaomeiCol :span="12">
                        栅格 A
                    </CaomeiCol>
                    <CaomeiCol :span="12">
                        栅格 B
                    </CaomeiCol>
                </CaomeiRow>
            </div>
            <div id="basic-layout-card" class="fixture__state">
                <CaomeiCard
                    variant="elevated"
                    hoverable
                >
                    动效卡片
                </CaomeiCard>
            </div>
            <div id="basic-layout-image" class="fixture__state">
                <CaomeiImage
                    :src="formMotionImageSrc"
                    alt="动效图片"
                    :ratio="1"
                    preview
                />
            </div>
            <button
                id="basic-layout-image-toggle"
                type="button"
                @click="formMotionImageSrc = formMotionImageSrc ? '' : FORM_MOTION_IMAGE"
            >
                切换图片
            </button>
            <div id="basic-layout-badge" class="fixture__state">
                <CaomeiBadge :value="5" />
            </div>
        </section>

        <!--
          P2 夹具（见 `test/e2e/hit-target.e2e.ts`）：行高受限目标（Breadcrumb 链接 / DataTable 排序 /
          Select 清除）与字段族内联行（普通 Input）。追加在模板末尾，不改变既有受检元素的绝对位置。
        -->
        <section id="hit-target-p2" class="fixture__case">
            <div id="hit-p2-input">
                <CaomeiInput v-model="htP2Input" placeholder="内联输入行" />
            </div>
            <div id="hit-p2-tags">
                <CaomeiTagsInput v-model="htP2Tags" placeholder="标签输入" />
            </div>
            <div id="hit-p2-multi">
                <CaomeiMultiSelect
                    v-model="htP2Multi"
                    :options="htP2SelectOptions"
                    placeholder="多选输入"
                />
            </div>
            <div id="hit-p2-auto">
                <CaomeiAutoComplete
                    v-model="htP2Auto"
                    :options="htP2SelectOptions"
                    placeholder="自动完成输入"
                />
            </div>
            <div id="hit-p2-limited" class="hit-form-stack">
                <CaomeiBreadcrumb id="hit-p2-breadcrumb">
                    <CaomeiBreadcrumbItem href="#hit-p2-breadcrumb">
                        首页
                    </CaomeiBreadcrumbItem>
                    <CaomeiBreadcrumbItem href="#hit-p2-breadcrumb">
                        组件总览
                    </CaomeiBreadcrumbItem>
                    <CaomeiBreadcrumbItem current>
                        面包屑
                    </CaomeiBreadcrumbItem>
                </CaomeiBreadcrumb>
                <div id="hit-p2-select">
                    <CaomeiSelect
                        v-model="htP2Select"
                        :options="htP2SelectOptions"
                        show-clear
                        aria-label="可清除选择"
                    />
                </div>
                <CaomeiDataTable
                    id="hit-p2-table"
                    :data="sortWidthData"
                    :columns="sortWidthColumns"
                    row-key="name"
                    caption="排序目标"
                />
            </div>
        </section>
        <section id="select-long-list" class="fixture__case">
            <CaomeiButton id="select-long-list-trigger" @click="longListDialogOpen = true">
                打开长列表对话框
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="longListDialogOpen"
                title="长列表选择"
            >
                <div id="long-select-host" style="height: 320px">
                    <CaomeiSelect
                        v-model="longListValue"
                        :options="longListOptions"
                        placeholder="选择国家"
                    />
                </div>
            </CaomeiDialog>
        </section>
        <!--
          遮罩协作夹具（见 `test/e2e/overlay-collaboration.e2e.ts`）：单层主链路的真实指针路径、
          残留负向对照与多层滚动锁栈共用。**追加在夹具末尾**：新增受检面不得改变既有用例元素的
          绝对位置（页面增高会推移其后元素，使对滚动位置敏感的用例失去几何前置）。
        -->
        <section id="overlay-collaboration" class="fixture__case">
            <div class="fixture__collab-row">
                <CaomeiButton id="collab-dialog-open" @click="collabDialogOpen = true">
                    打开协作对话框
                </CaomeiButton>
                <CaomeiButton id="collab-drawer-open" @click="collabDrawerOpen = true">
                    打开协作抽屉
                </CaomeiButton>
                <CaomeiButton id="collab-click-probe" @click="collabClickCount += 1">
                    点击探针
                </CaomeiButton>
                <span id="collab-click-count">{{ collabClickCount }}</span>
            </div>
            <div id="collab-geometry-probe" class="fixture__collab-probe">
                几何探针
            </div>
            <!-- 页面级 bodyLock：不经模态父层，单独验证「取锁」一侧 -->
            <CaomeiSelect
                id="collab-locked-select"
                v-model="collabPageLockedValue"
                :options="panelOptions"
                body-lock
                placeholder="页面级锁定选择"
                label="页面级锁定"
            />

            <CaomeiDialog
                v-model:open="collabDialogOpen"
                title="协作对话框"
                description="用于验证遮罩协作。"
            >
                <div class="fixture__collab-stack">
                    <!--
                      面板打开时点击该区域只应关闭面板（上游会把模态内容置为 pointer-events: none，
                      物理命中落在遮罩；断言只判「面板关闭 / 对话框存活」）
                    -->
                    <div id="collab-dialog-blank" class="fixture__collab-blank">
                        对话框空白区
                    </div>
                    <CaomeiSelect
                        id="collab-dialog-select"
                        v-model="collabDialogValue"
                        :options="panelOptions"
                        placeholder="选择排序"
                        label="排序方式"
                    />
                    <span id="collab-dialog-value" class="fixture__note">{{ collabDialogValue ?? '空' }}</span>
                    <!-- 多层滚动锁栈：bodyLock 与对话框的滚动锁按 owner 计数叠加 -->
                    <CaomeiSelect
                        id="collab-dialog-select-locked"
                        v-model="collabLockedValue"
                        :options="panelOptions"
                        body-lock
                        placeholder="叠加锁定选择"
                        label="叠加锁定"
                    />
                    <CaomeiButton id="collab-dialog-open-drawer" @click="collabStackDrawerOpen = true">
                        打开叠加抽屉
                    </CaomeiButton>
                </div>
            </CaomeiDialog>

            <CaomeiDrawer
                v-model:open="collabDrawerOpen"
                position="right"
                size="lg"
                title="协作抽屉"
            >
                <div id="collab-drawer-select-host" style="height: 320px">
                    <CaomeiSelect
                        id="collab-drawer-select"
                        v-model="collabDrawerValue"
                        :options="longListOptions"
                        placeholder="选择国家"
                        label="国家"
                    />
                </div>
                <span id="collab-drawer-value" class="fixture__note">{{ collabDrawerValue ?? '空' }}</span>
            </CaomeiDrawer>

            <CaomeiDrawer
                v-model:open="collabStackDrawerOpen"
                position="right"
                size="lg"
                title="叠加抽屉"
            >
                <p>叠加抽屉内容</p>
            </CaomeiDrawer>
        </section>
        <!--
          Toast × Dialog 层叠协作（见 test/e2e/overlay-collaboration.e2e.ts 的 C7）：
          provider 必须包住驱动组件，驱动内部的提示触发键位于对话框内（模态下页面其余部分不可点）。
        -->
        <section id="collab-toast" class="fixture__case">
            <CaomeiToastProvider>
                <CollabToastDriver />
            </CaomeiToastProvider>
        </section>
        <!-- 嵌套遮罩协作（见 test/e2e/overlay-collaboration.e2e.ts 的 C6）：Dialog → 二次确认、Drawer → Dialog -->
        <section id="collab-nested" class="fixture__case">
            <CaomeiConfirmDialog>
                <CollabNestedDriver />
            </CaomeiConfirmDialog>
        </section>
        <!--
          DataTable 固定表头与滚动（见 `test/e2e/data-table-scroll.e2e.ts`）：
          数字 `scrollHeight` 与 CSS 长度字符串两态，断言限高、表头吸顶、表体可滚动。
        -->
        <section id="data-table-scroll" class="fixture__case">
            <CaomeiDataTable
                id="data-table-scroll-number"
                :data="dataTableScrollData"
                :columns="dataTableScrollColumns"
                caption="限高（数字）"
                scrollable
                :scroll-height="240"
            />
            <CaomeiDataTable
                id="data-table-scroll-string"
                :data="dataTableScrollData"
                :columns="dataTableScrollColumns"
                caption="限高（字符串）"
                scrollable
                scroll-height="18rem"
                paginator
                :rows="10"
            />
            <CaomeiDataTable
                id="data-table-scroll-frozen"
                :data="dataTableScrollData"
                :columns="dataTableScrollFrozenColumns"
                row-key="name"
                caption="限高 + 冻结列"
                scrollable
                :scroll-height="240"
                selection-mode="multiple"
                sort-mode="multiple"
            >
                <template #expansion="{data}">
                    <div class="fixture__state">
                        {{ data.name }} 的展开区
                    </div>
                </template>
            </CaomeiDataTable>
        </section>
        <!--
          DataTable 全选作用域（见 `test/e2e/data-table-select-all-scope.e2e.ts`）：
          同一份数据两张表——默认 `page` 与 `selectAllScope="all"`，验证跨页选中差异。
        -->
        <section id="data-table-select-all" class="fixture__case">
            <CaomeiDataTable
                id="data-table-select-page"
                :data="dataTableSelectData"
                :columns="dataTableSelectColumns"
                row-key="id"
                caption="全选当前页"
                selection-mode="multiple"
                paginator
                :rows="2"
            />
            <CaomeiDataTable
                id="data-table-select-all-table"
                :data="dataTableSelectData"
                :columns="dataTableSelectColumns"
                row-key="id"
                caption="全选全部行"
                selection-mode="multiple"
                select-all-scope="all"
                select-all-label="全选全部行"
                paginator
                :rows="2"
            />
        </section>
        <!--
          BackTop（供后续 E2E 使用）：元素目标 + 独立滚动容器，
          用于验证默认定位、层级与回顶行为。
        -->
        <section id="back-top" class="fixture__case">
            <div id="back-top-scroller" class="fixture__state">
                <div id="back-top-content" class="fixture__state">
                    可滚动内容
                </div>
            </div>
            <CaomeiBackTop
                id="back-top-button"
                label="回到顶部"
                target="#back-top-scroller"
                :threshold="50"
            />
        </section>
        <!--
          TimePicker（供后续时间选择 E2E 使用）：键盘编辑、12 / 24 小时制与 v-model 回显。
        -->
        <section id="time-picker" class="fixture__case">
            <CaomeiTimePicker
                id="time-picker-default"
                v-model="timePickerValue"
                label="时间"
                show-seconds
            />
            <CaomeiTimePicker
                id="time-picker-12"
                v-model="timePicker12Value"
                label="时间（12 小时制）"
                hour-format="12"
            />
            <CaomeiTimePicker
                id="time-picker-wheel"
                v-model="timePickerWheelValue"
                label="滚轮时间"
                mode="wheel"
                show-seconds
            />
            <CaomeiTimePicker
                id="time-picker-both"
                v-model="timePickerBothValue"
                label="输入与滚轮"
                mode="both"
            />
            <span id="time-picker-value">{{ timePickerValue?.toTimeString() }}</span>
            <span id="time-picker-12-value">{{ timePicker12Value?.toTimeString() }}</span>
            <span id="time-picker-wheel-value">{{ timePickerWheelValue?.toTimeString() }}</span>
            <span id="time-picker-both-value">{{ timePickerBothValue?.toTimeString() }}</span>
        </section>
        <!-- BackTop 视觉基线面（见 test/visual/components.visual.ts）：阈值 -1 让按钮常显，元素级截图 -->
        <section class="fixture__case">
            <CaomeiBackTop
                id="ds-back-top-button"
                label="回到顶部"
                :threshold="-1"
            />
        </section>
        <!-- TimePicker 视觉基线面（见 test/visual/components.visual.ts）：固定时间，元素级截图 -->
        <section id="ds-time-picker" class="fixture__case">
            <CaomeiTimePicker
                label="时间"
                show-seconds
                :model-value="visualTimeValue"
            />
        </section>
        <!-- 色板 radiogroup：真实浏览器键盘导航与选中态计算样式（见 test/e2e/color-picker-swatches.e2e.ts） -->
        <section id="color-picker-swatches" class="fixture__case">
            <CaomeiColorPicker
                v-model="swatchPickerValue"
                label="色板颜色"
                :swatches="swatchPickerOptions"
            />
        </section>
        <!--
          组件尺寸门禁（见 `test/e2e/component-geometry.e2e.ts`）：同一宿主宽度下并排 / 纵向放置
          TimePicker 三种模式、DatePicker、Select 与 Input，验证内容型默认宽度、字段几何与
          模式间一致性。宿主故意宽于各组件默认宽度，避免 100% 宽度掩盖默认上限。
        -->
        <section id="component-geometry" class="fixture__case">
            <CaomeiTimePicker
                id="geometry-time-input"
                :model-value="geometryTime"
                label="时间（输入）"
            />
            <CaomeiTimePicker
                id="geometry-time-wheel"
                :model-value="geometryTime"
                label="时间（滚轮）"
                mode="wheel"
            />
            <CaomeiTimePicker
                id="geometry-time-both"
                :model-value="geometryTime"
                label="时间（输入 + 滚轮）"
                mode="both"
            />
            <CaomeiTimePicker
                id="geometry-time-minute"
                :model-value="geometryTime"
                label="时间（分钟）"
                :show-seconds="false"
            />
            <CaomeiTimePicker
                id="geometry-time-unpadded"
                :model-value="geometryTime"
                label="时间（不补 0）"
                :pad="false"
            />
            <CaomeiTimePicker
                id="geometry-time-12"
                :model-value="geometryTime"
                label="时间（12 小时制）"
                hour-format="12"
            />
            <CaomeiTimePicker
                id="geometry-time-disabled"
                :model-value="geometryTime"
                label="时间（禁用）"
                disabled
            />
            <CaomeiDatePicker
                id="geometry-date"
                :model-value="geometryDate"
                label="日期"
            />
            <CaomeiDatePicker
                id="geometry-date-month"
                :model-value="geometryDate"
                selection-mode="month"
                label="月份"
            />
            <CaomeiDatePicker
                id="geometry-date-year"
                :model-value="geometryDate"
                selection-mode="year"
                label="年份"
            />
            <CaomeiDatePicker
                id="geometry-date-time"
                :model-value="geometryTime"
                label="日期时间"
                show-time
            />
            <CaomeiSelect
                id="geometry-select"
                v-model="dsSelect"
                :options="dsOptions"
                label="选择"
                placeholder="请选择"
            />
            <CaomeiInput
                id="geometry-input"
                v-model="dsInput"
                label="输入"
                placeholder="请输入内容"
            />
            <CaomeiInputNumber
                id="geometry-input-number"
                v-model="dsNumber"
                label="数值"
            />
            <CaomeiButton id="geometry-button">
                按钮
            </CaomeiButton>
        </section>
        <section id="tooltip-truncation" class="fixture__case">
            <CaomeiTooltipProvider :delay-duration="0">
                <div id="truncation-overflow" class="fixture__truncate-box">
                    <CaomeiTooltipText class="fixture__truncate-text">
                        超长文本用于验证截断配方下的悬停提示是否生效
                    </CaomeiTooltipText>
                </div>
                <div id="truncation-fit" class="fixture__truncate-box">
                    <CaomeiTooltipText class="fixture__truncate-text">
                        短文本
                    </CaomeiTooltipText>
                </div>
            </CaomeiTooltipProvider>
        </section>
        <!--
          DataTable 逐格提示接线开销实测与开关（见 `test/e2e/data-table-cell-tooltip.e2e.ts`）：
          同一份 60 × 8 数据三态挂载——默认单元格带逐格提示、`cell` 渲染不带提示、默认列关闭 `cellTooltips`。
        -->
        <section id="cell-tooltip-perf" class="fixture__case">
            <CaomeiButton id="cell-tooltip-perf-mount-default" @click="cellTooltipPerfMode = 'default'">
                挂载默认单元格表
            </CaomeiButton>
            <CaomeiButton id="cell-tooltip-perf-mount-plain" @click="cellTooltipPerfMode = 'plain'">
                挂载无提示表
            </CaomeiButton>
            <CaomeiButton id="cell-tooltip-perf-mount-off" @click="cellTooltipPerfMode = 'off'">
                挂载关闭提示表
            </CaomeiButton>
            <CaomeiButton id="cell-tooltip-perf-clear" @click="cellTooltipPerfMode = 'idle'">
                卸载
            </CaomeiButton>
            <div v-if="cellTooltipPerfMode === 'default'">
                <CaomeiDataTable
                    id="cell-tooltip-perf-table"
                    :data="cellTooltipPerfData"
                    :columns="cellTooltipPerfColumns"
                    caption="默认单元格（逐格提示）"
                />
            </div>
            <div v-else-if="cellTooltipPerfMode === 'plain'">
                <CaomeiDataTable
                    id="cell-tooltip-perf-table"
                    :data="cellTooltipPerfData"
                    :columns="cellTooltipPlainColumns"
                    caption="自定义单元格（无提示）"
                />
            </div>
            <div v-else-if="cellTooltipPerfMode === 'off'">
                <CaomeiDataTable
                    id="cell-tooltip-perf-table"
                    :data="cellTooltipPerfData"
                    :columns="cellTooltipPerfColumns"
                    :cell-tooltips="false"
                    caption="默认列关闭逐格提示"
                />
            </div>
        </section>
        <!--
          DataTable 受控列宽（见 `test/e2e/data-table-column-sizing.e2e.ts`）：
          预设切换只改 `columnSizing`，断言列宽与文本截断上限同步。
        -->
        <section id="data-table-column-sizing" class="fixture__case">
            <CaomeiButton id="sizing-default" @click="sizingValue = {name: 200, note: 260}">
                默认列宽
            </CaomeiButton>
            <CaomeiButton id="sizing-compact" @click="sizingValue = {name: 120, note: 180}">
                紧凑列宽
            </CaomeiButton>
            <CaomeiDataTable
                id="data-table-column-sizing-table"
                :data="sizingData"
                :columns="sizingColumns"
                :column-sizing="sizingValue"
                caption="受控列宽"
            />
        </section>
        <!--
          Rating（见 `test/e2e/rating.e2e.ts` 与视觉基线）：可交互 / 只读 / 半星 / 静态态。
        -->
        <section id="rating-interactive" class="fixture__case">
            <CaomeiRating v-model="ratingValue" label="满意度" />
            <p id="rating-value" class="fixture__state">
                {{ ratingValue }}
            </p>
        </section>
        <section id="rating-readonly" class="fixture__case">
            <CaomeiRating
                :model-value="3"
                label="只读评分"
                readonly
            />
        </section>
        <section id="rating-half" class="fixture__case">
            <CaomeiRating
                v-model="ratingHalf"
                label="半星评分"
                :step="0.5"
            />
            <p id="rating-half-value" class="fixture__state">
                {{ ratingHalf }}
            </p>
        </section>
        <section id="ds-rating" class="fixture__case">
            <CaomeiRating :model-value="3" label="评分" />
        </section>
        <!--
          DataTable 冻结列手柄吸边与可配置步进 / 结束事件用例（见 `test/e2e/data-table-resize.e2e.ts`）：
          首列冻结并声明 px 宽度，容器收窄到 20rem 迫使横向溢出；步进 20 / 最小列宽 120 覆盖可配置面，
          `#data-table-resize-log` 承载 `columnResizeEnd` 的 `key:width` 观测值。
        -->
        <section id="panel-data-table-resize-frozen" class="fixture__case">
            <CaomeiDataTable
                v-model:column-sizing="resizeFrozenSizing"
                :data="resizeFrozenData"
                :columns="resizeFrozenColumns"
                row-key="name"
                resizable-columns
                :column-resize-step="20"
                :column-resize-min-width="120"
                caption="冻结列宽拖拽"
                @column-resize-end="onResizeEnd"
            />
            <output id="data-table-resize-log">{{ resizeLog }}</output>
        </section>

        <!--
          页面级浮层隔离用例（见 `test/e2e/overlay-panel-isolation.e2e.ts`）：DropdownMenu 与 Popover
          打开后都应把背景补 `inert` 与 `aria-hidden`；`disable-outside-pointer-events` 的 Popover 用于
          「锁定背景」判定（两类浮层的模态性与 Tab 行为口径见交付记录 §3）。背景断言面取 `#wrap-toolbar`。
        -->
        <section id="panel-dropdown-menu-isolation" class="fixture__case">
            <CaomeiDropdownMenu>
                <CaomeiDropdownMenuTrigger>更多操作</CaomeiDropdownMenuTrigger>
                <CaomeiDropdownMenuContent :model="overlayMenuItems" />
            </CaomeiDropdownMenu>
        </section>

        <section id="panel-popover-isolation" class="fixture__case">
            <CaomeiPopover>
                <CaomeiPopoverTrigger>页面提示</CaomeiPopoverTrigger>
                <CaomeiPopoverContent>页面级浮层，Tab 不应进入背景。</CaomeiPopoverContent>
            </CaomeiPopover>
        </section>

        <section id="panel-popover-pointer-isolation" class="fixture__case">
            <CaomeiPopover>
                <CaomeiPopoverTrigger>锁定背景</CaomeiPopoverTrigger>
                <CaomeiPopoverContent :disable-outside-pointer-events="true">
                    锁定背景的页面级浮层。
                </CaomeiPopoverContent>
            </CaomeiPopover>
        </section>

        <section id="cell-group" class="fixture__case">
            <CaomeiCellGroup title="账户设置">
                <CaomeiCell
                    title="个人资料"
                    description="头像、昵称与简介"
                    value="已完善"
                    arrow
                />
                <CaomeiCell
                    as="button"
                    title="消息通知"
                    value="开启"
                />
                <CaomeiCell
                    as="a"
                    href="#tabbar"
                    title="帮助与反馈"
                    arrow
                />
            </CaomeiCellGroup>
        </section>

        <section id="tabbar" class="fixture__case">
            <CaomeiTabbar
                v-model="tabbarValue"
                label="主导航"
            >
                <CaomeiTabbarItem
                    value="home"
                    label="首页"
                    :icon="Home"
                />
                <CaomeiTabbarItem
                    value="explore"
                    label="发现"
                    :icon="Compass"
                    badge="5"
                />
                <CaomeiTabbarItem
                    value="me"
                    label="我的"
                    :icon="User"
                />
            </CaomeiTabbar>
        </section>

        <section id="action-sheet" class="fixture__case">
            <CaomeiButton
                id="action-sheet-open"
                variant="secondary"
                @click="actionSheetOpen = true"
            >
                打开操作面板
            </CaomeiButton>
            <CaomeiActionSheet
                v-model:open="actionSheetOpen"
                title="更多操作"
                description="选择要执行的操作"
                :groups="actionSheetGroups"
                @select="onActionSheetSelect"
            />
            <span id="action-sheet-log">{{ actionSheetLog }}</span>
        </section>

        <!-- 高度档位夹具（见 test/e2e/action-sheet-heights.e2e.ts）：四档入口共用同一条目表 -->
        <section id="action-sheet-tier" class="fixture__case">
            <CaomeiButton
                id="action-sheet-tier-sm"
                variant="secondary"
                @click="openActionSheetTier('sm')"
            >
                sm 档
            </CaomeiButton>
            <CaomeiButton
                id="action-sheet-tier-md"
                variant="secondary"
                @click="openActionSheetTier('md')"
            >
                md 档
            </CaomeiButton>
            <CaomeiButton
                id="action-sheet-tier-lg"
                variant="secondary"
                @click="openActionSheetTier('lg')"
            >
                lg 档
            </CaomeiButton>
            <CaomeiButton
                id="action-sheet-tier-custom"
                variant="secondary"
                @click="openActionSheetTier('md', '60vh')"
            >
                自定义 60vh
            </CaomeiButton>
            <CaomeiActionSheet
                v-model:open="actionSheetTierOpen"
                title="高度档位"
                :description="actionSheetTierLabel"
                :size="actionSheetTierSize"
                :height="actionSheetTierHeight"
                :groups="actionSheetGroups"
            />
        </section>

        <section id="descriptions" class="fixture__case">
            <CaomeiDescriptions
                id="descriptions-grid"
                :columns="3"
                label-width="6rem"
            >
                <CaomeiDescriptionsItem label="姓名">
                    草梅友仁
                </CaomeiDescriptionsItem>
                <CaomeiDescriptionsItem label="邮箱">
                    dev@example.com
                </CaomeiDescriptionsItem>
                <CaomeiDescriptionsItem label="角色">
                    管理员
                </CaomeiDescriptionsItem>
                <CaomeiDescriptionsItem
                    label="长内容"
                    :span="3"
                >
                    这是一段用于验证窄屏换行的长内容，包含一个超长连续字符串
                    AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
                </CaomeiDescriptionsItem>
                <CaomeiDescriptionsItem label="创建时间">
                    2026-11-21 09:30
                </CaomeiDescriptionsItem>
                <CaomeiDescriptionsItem label="状态">
                    正常
                </CaomeiDescriptionsItem>
            </CaomeiDescriptions>
            <CaomeiDescriptions
                id="descriptions-bordered"
                bordered
                layout="vertical"
                :columns="2"
            >
                <CaomeiDescriptionsItem label="项目">
                    组件库
                </CaomeiDescriptionsItem>
                <CaomeiDescriptionsItem label="版本">
                    1.3.0
                </CaomeiDescriptionsItem>
            </CaomeiDescriptions>
        </section>

        <section id="result" class="fixture__case">
            <div id="result-success">
                <CaomeiResult
                    status="success"
                    title="操作成功"
                    description="数据已保存，可以继续下一步。"
                >
                    <template #extra>
                        <CaomeiButton size="sm">
                            继续
                        </CaomeiButton>
                    </template>
                </CaomeiResult>
            </div>
            <div id="result-404">
                <CaomeiResult
                    status="404"
                    title="页面不存在"
                    description="链接可能已失效，请返回上一页。"
                />
            </div>
            <div id="result-danger">
                <CaomeiResult
                    status="danger"
                    size="lg"
                    title="提交失败"
                    description="服务暂时不可用，请稍后重试。"
                />
            </div>
        </section>

        <section id="popconfirm" class="fixture__case">
            <div id="popconfirm-basic">
                <CaomeiPopconfirm
                    title="删除该项目？"
                    description="删除后无法恢复，请确认。"
                    @confirm="onPopconfirmConfirm"
                    @cancel="onPopconfirmCancel"
                >
                    <template #trigger>
                        删除
                    </template>
                </CaomeiPopconfirm>
            </div>
            <div id="popconfirm-danger">
                <CaomeiPopconfirm
                    title="清除全部数据？"
                    description="此操作不可撤销。"
                    tone="danger"
                    confirm-label="清除"
                    cancel-label="返回"
                    @confirm="onPopconfirmConfirm"
                >
                    <template #trigger>
                        清除
                    </template>
                </CaomeiPopconfirm>
            </div>
            <div id="popconfirm-loading">
                <CaomeiPopconfirm
                    title="正在保存"
                    description="请稍候。"
                    loading
                >
                    <template #trigger>
                        保存
                    </template>
                </CaomeiPopconfirm>
            </div>
            <div id="popconfirm-disabled">
                <CaomeiPopconfirm
                    title="不可用"
                    description="当前不可操作。"
                    disabled
                >
                    <template #trigger>
                        不可用
                    </template>
                </CaomeiPopconfirm>
            </div>
            <span id="popconfirm-log">{{ popconfirmLog }}</span>
        </section>

        <section id="input-otp" class="fixture__case">
            <div id="otp-basic">
                <CaomeiInputOtp
                    v-model="otpValue"
                    label="验证码"
                    :length="4"
                    @complete="otpComplete = $event"
                />
            </div>
            <span id="otp-value">{{ otpValue }}</span>
            <span id="otp-complete">{{ otpComplete }}</span>
            <div id="otp-alpha">
                <CaomeiInputOtp
                    model-value="AB12"
                    label="字母验证码"
                    :length="4"
                    type="alphanumeric"
                />
            </div>
            <div id="otp-disabled">
                <CaomeiInputOtp
                    model-value="123456"
                    label="禁用验证码"
                    disabled
                />
            </div>
            <div id="otp-readonly">
                <CaomeiInputOtp
                    model-value="123456"
                    label="只读验证码"
                    readonly
                />
            </div>
        </section>

        <section id="empty" class="fixture__case">
            <CaomeiEmpty
                title="还没有任何项目"
                description="创建第一个项目后，它会出现在这里。"
                :image="EMPTY_IMAGE"
                image-alt=""
            >
                <template #action>
                    <CaomeiButton size="sm">
                        新建项目
                    </CaomeiButton>
                </template>
            </CaomeiEmpty>
        </section>
        <section id="form-builtin" class="fixture__case">
            <CaomeiForm
                :errors="builtinErrors"
                @submit="onSubmitBuiltin"
            >
                <CaomeiFormItem
                    label="名称"
                    name="name"
                    hint="必填；提交时校验"
                    :model-value="builtinName"
                    :validate="builtinValidateName"
                    required
                >
                    <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                        <CaomeiInput
                            :id="id"
                            v-model="builtinName"
                            :name="fieldName"
                            :invalid="invalid"
                            placeholder="请输入名称"
                            v-bind="aria"
                        />
                    </template>
                </CaomeiFormItem>
                <CaomeiFormItem
                    label="邮箱"
                    name="email"
                    hint="提交后由服务端回填错误"
                    :model-value="builtinEmail"
                >
                    <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                        <CaomeiInput
                            :id="id"
                            v-model="builtinEmail"
                            :name="fieldName"
                            :invalid="invalid"
                            placeholder="请输入邮箱"
                            v-bind="aria"
                        />
                    </template>
                </CaomeiFormItem>
                <CaomeiButton type="submit">
                    提交
                </CaomeiButton>
            </CaomeiForm>
            <p id="form-builtin-log">
                {{ builtinLog }}
            </p>
        </section>
        <section id="date-picker-granular" class="fixture__case">
            <CaomeiDatePicker
                id="dp-month"
                v-model="granularMonth"
                selection-mode="month"
                :min-value="granularMonthMin"
            />
            <CaomeiDatePicker
                id="dp-year"
                v-model="granularYear"
                selection-mode="year"
            />
        </section>
        <section id="nav-bar" class="fixture__case">
            <CaomeiNavBar
                id="navbar-basic"
                title="设置"
                @back="onNavBack"
            />
            <CaomeiNavBar
                id="navbar-long"
                title="这是一个明显超过一行宽度的页面标题用于验证省略号并且确保在三百二十到七百六十八像素的视口下都会发生截断而不是换行"
                sticky
                @back="onNavBack"
            >
                <template #end>
                    <CaomeiButton
                        size="sm"
                        variant="ghost"
                    >
                        保存
                    </CaomeiButton>
                </template>
            </CaomeiNavBar>
            <CaomeiNavBar
                id="navbar-plain"
                title="无安全区"
                :safe-area="false"
            />
            <p id="nav-bar-log">
                {{ navBackLog }}
            </p>
        </section>
        <section id="mobile-shell-sticky" class="fixture__case">
            <div class="shell-fixture">
                <div class="shell-fixture__scroll">
                    <CaomeiNavBar
                        id="shell-nav"
                        title="项目列表"
                        sticky
                        label="页面导航"
                    />
                    <div class="shell-fixture__body">
                        <p
                            v-for="index in 12"
                            :key="index"
                            class="shell-fixture__row"
                        >
                            项目 {{ index }}
                        </p>
                    </div>
                </div>
            </div>
        </section>
        <section id="data-table-header-height" class="fixture__case">
            <CaomeiDataTable
                id="header-height-wrapped"
                :data="headerHeightData"
                :columns="headerHeightColumns"
                row-key="plain"
                caption="表头行高：提示包装"
            />
            <CaomeiDataTable
                id="header-height-slot"
                :data="headerHeightData"
                :columns="headerHeightColumns"
                row-key="plain"
                caption="表头行高：插槽"
            >
                <template #header-truncated="{column}">
                    {{ typeof column.header === 'string' ? column.header : '' }}
                </template>
                <template #header-plain="{column}">
                    {{ typeof column.header === 'string' ? column.header : '' }}
                </template>
            </CaomeiDataTable>
            <CaomeiDataTable
                id="header-height-no-tip"
                :data="headerHeightData"
                :columns="headerHeightColumns"
                row-key="plain"
                :cell-tooltips="false"
                caption="表头行高：关闭提示"
            />
        </section>
        <!--
          树形控件受检面：展开 / 选中 / 键盘导航（Reka alpha primitive 的真实渲染）。
        -->
        <section
            id="tree"
            class="fixture__case"
        >
            <CaomeiTree
                v-model="treeSelected"
                v-model:expanded="treeExpanded"
                label="组件目录"
                :items="treeItems"
            />
        </section>
        <!--
          树选择器受检面：键盘开关、选中回显、清空、窄屏浮层几何。
        -->
        <section
            id="tree-select"
            class="fixture__case"
        >
            <CaomeiTreeSelect
                v-model="treeSelectValue"
                label="所属模块"
                placeholder="请选择模块"
                clearable
                :items="treeItems"
            />
            <div class="fixture-tree-select__narrow">
                <CaomeiTreeSelect
                    v-model="treeSelectValue"
                    label="窄屏所属模块"
                    placeholder="请选择模块"
                    :items="treeItems"
                />
            </div>
        </section>
        <!--
          按钮内容换行（`wrap`）受检面：默认单行截断与换行档的几何对照。
          长串取 ja / ko 无空格文本——它们在 `white-space: normal` 下按字（音节）断行，
          `overflow-wrap: anywhere` 另兜长英文单词 / URL 这类不可断串。
        -->
        <section
            id="button-wrap"
            class="fixture__case"
        >
            <CaomeiButton
                class="fixture-button-wrap__narrow"
                data-wrap-case="truncate"
            >
                アカウントの設定を開いて続行する
            </CaomeiButton>
            <CaomeiButton
                class="fixture-button-wrap__narrow"
                data-wrap-case="wrap-ja"
                wrap
            >
                アカウントの設定を開いて続行する
            </CaomeiButton>
            <CaomeiButton
                class="fixture-button-wrap__narrow"
                data-wrap-case="wrap-ko"
                variant="secondary"
                wrap
            >
                계정설정을열어계속진행하기
            </CaomeiButton>
            <CaomeiButton
                data-wrap-case="wrap-wide"
                wrap
            >
                宽度充裕时不折行，高度保持档位高度
            </CaomeiButton>
            <CaomeiButton
                data-wrap-case="wrap-icon"
                icon-only
                label="设置"
                wrap
            >
                <template #icon>
                    <span aria-hidden="true">*</span>
                </template>
            </CaomeiButton>
            <div class="fixture-button-wrap__narrow">
                <CaomeiButton
                    data-wrap-case="wrap-block"
                    block
                    wrap
                >
                    ブロック幅で折り返される長いラベルのボタン
                </CaomeiButton>
            </div>
            <div class="fixture-button-wrap__narrow">
                <CaomeiButton
                    data-wrap-case="wrap-loading"
                    loading
                    wrap
                >
                    読み込み中でも折り返される長いラベルのボタン
                </CaomeiButton>
            </div>
        </section>
        <!--
          Tour（供后续引导 E2E 使用）：选择器目标 + 缺失目标降级，
          两个目标之间留出长距离以覆盖 scrollIntoView 与滚动跟随。
        -->
        <section id="tour" class="fixture__case">
            <button
                id="tour-start"
                type="button"
                @click="startTour"
            >
                开始引导
            </button>
            <div
                id="tour-target-a"
                class="fixture__state"
            >
                目标 A
            </div>
            <div
                id="tour-spacer"
                class="fixture__state"
            />
            <div
                id="tour-target-b"
                class="fixture__state"
            >
                目标 B
            </div>
            <button
                id="tour-missing-start"
                type="button"
                @click="startMissingTour"
            >
                缺失目标
            </button>
            <CaomeiTour
                v-model:open="tourOpen"
                v-model:current="tourCurrent"
                :steps="tourSteps"
            />
            <CaomeiTour
                v-model:open="tourMissingOpen"
                :steps="tourMissingSteps"
            />
        </section>
        <!--
          ContextMenu（供右键菜单 E2E 使用）：右键打开、命令回调、禁用项与危险项。
        -->
        <section id="context-menu" class="fixture__case">
            <button
                id="context-menu-before"
                type="button"
            >
                先聚焦这里
            </button>
            <CaomeiContextMenu>
                <CaomeiContextMenuTrigger>
                    <div
                        id="context-menu-target"
                        class="fixture__state"
                    >
                        右键打开菜单
                    </div>
                </CaomeiContextMenuTrigger>
                <CaomeiContextMenuContent :model="contextMenuItems.map((item) => ({...item, command: runContextMenuCommand}))" />
            </CaomeiContextMenu>
            <div id="context-menu-log">
                {{ contextMenuLog }}
            </div>
        </section>
        <!--
          Splitter（供分栏 E2E 使用）：水平、垂直与禁用分隔条。
        -->
        <section id="splitter" class="fixture__case">
            <div id="splitter-horizontal" class="fixture__state">
                <CaomeiSplitter
                    style="height: 160px"
                    @layout="splitterHorizontalLog = $event.map((value) => value.toFixed(0)).join(',')"
                >
                    <CaomeiSplitterPanel :default-size="30" :min-size="10">
                        左
                    </CaomeiSplitterPanel>
                    <CaomeiSplitterResizeHandle />
                    <CaomeiSplitterPanel :default-size="70">
                        右
                    </CaomeiSplitterPanel>
                </CaomeiSplitter>
            </div>
            <div id="splitter-vertical" class="fixture__state">
                <CaomeiSplitter
                    direction="vertical"
                    style="height: 180px"
                >
                    <CaomeiSplitterPanel>上</CaomeiSplitterPanel>
                    <CaomeiSplitterResizeHandle />
                    <CaomeiSplitterPanel>下</CaomeiSplitterPanel>
                </CaomeiSplitter>
            </div>
            <div id="splitter-disabled" class="fixture__state">
                <CaomeiSplitter style="height: 120px">
                    <CaomeiSplitterPanel>一</CaomeiSplitterPanel>
                    <CaomeiSplitterResizeHandle disabled />
                    <CaomeiSplitterPanel>二</CaomeiSplitterPanel>
                </CaomeiSplitter>
            </div>
            <div id="splitter-collapsible" class="fixture__state">
                <CaomeiSplitter
                    style="height: 140px"
                    @layout="splitterLog = $event.map((value) => value.toFixed(0)).join(',')"
                >
                    <CaomeiSplitterPanel
                        collapsible
                        :collapsed-size="0"
                        :min-size="15"
                    >
                        可折叠左
                    </CaomeiSplitterPanel>
                    <CaomeiSplitterResizeHandle />
                    <CaomeiSplitterPanel>
                        右
                    </CaomeiSplitterPanel>
                </CaomeiSplitter>
            </div>
            <div id="splitter-horizontal-log">
                {{ splitterHorizontalLog }}
            </div>
            <div id="splitter-log">
                {{ splitterLog }}
            </div>
        </section>
        <!--
          HoverCard（供悬停卡片 E2E 使用）：普通、禁用与延迟三张卡片。
        -->
        <section id="hover-card" class="fixture__case">
            <CaomeiHoverCard :open-delay="0" :close-delay="0">
                <CaomeiHoverCardTrigger>术语</CaomeiHoverCardTrigger>
                <CaomeiHoverCardContent>无障碍名称的解释</CaomeiHoverCardContent>
            </CaomeiHoverCard>
            <CaomeiHoverCard :open-delay="0" :close-delay="0">
                <CaomeiHoverCardTrigger disabled>
                    禁用卡片
                </CaomeiHoverCardTrigger>
                <CaomeiHoverCardContent>禁用卡片不应出现</CaomeiHoverCardContent>
            </CaomeiHoverCard>
            <CaomeiHoverCard :open-delay="400" :close-delay="0">
                <CaomeiHoverCardTrigger>延迟卡片</CaomeiHoverCardTrigger>
                <CaomeiHoverCardContent>延迟后出现的内容</CaomeiHoverCardContent>
            </CaomeiHoverCard>
        </section>
        <!--
          NavigationMenu（供导航菜单 E2E 使用）：站点导航、两组触发器与内容面板。
        -->
        <section id="navigation-menu" class="fixture__case">
            <CaomeiNavigationMenu aria-label="导航夹具">
                <CaomeiNavigationMenuTrigger value="docs">
                    文档
                    <template #content>
                        <CaomeiNavigationMenuContent>
                            <CaomeiNavigationMenuLink href="#guide">
                                快速上手
                            </CaomeiNavigationMenuLink>
                            <CaomeiNavigationMenuLink href="#api">
                                组件 API
                            </CaomeiNavigationMenuLink>
                        </CaomeiNavigationMenuContent>
                    </template>
                </CaomeiNavigationMenuTrigger>
                <CaomeiNavigationMenuTrigger value="blog">
                    博客
                    <template #content>
                        <CaomeiNavigationMenuContent>
                            <CaomeiNavigationMenuLink href="#latest">
                                最新文章
                            </CaomeiNavigationMenuLink>
                        </CaomeiNavigationMenuContent>
                    </template>
                </CaomeiNavigationMenuTrigger>
            </CaomeiNavigationMenu>
        </section>
        <!--
          Menubar（供菜单栏 E2E 使用）：独立菜单栏、两组菜单与禁用条目。
        -->
        <section id="menubar" class="fixture__case">
            <CaomeiMenubar>
                <CaomeiMenubarMenu value="file">
                    <CaomeiMenubarTrigger>文件</CaomeiMenubarTrigger>
                    <CaomeiMenubarContent>
                        <CaomeiMenubarItem shortcut="⌘N">
                            新建
                        </CaomeiMenubarItem>
                        <CaomeiMenubarItem disabled>
                            保存
                        </CaomeiMenubarItem>
                    </CaomeiMenubarContent>
                </CaomeiMenubarMenu>
                <CaomeiMenubarMenu value="edit">
                    <CaomeiMenubarTrigger>编辑</CaomeiMenubarTrigger>
                    <CaomeiMenubarContent>
                        <CaomeiMenubarItem>撤销</CaomeiMenubarItem>
                        <CaomeiMenubarItem>重做</CaomeiMenubarItem>
                    </CaomeiMenubarContent>
                </CaomeiMenubarMenu>
            </CaomeiMenubar>
        </section>
        <!--
          Watermark（供水印 E2E 使用）：文本水印、卸载开关与暗色切换。
        -->
        <section id="watermark" class="fixture__case">
            <div id="watermark-host">
                <CaomeiWatermark
                    v-if="watermarkVisible"
                    content="caomei-ui 内部资料"
                    :gap="60"
                    :opacity="0.2"
                >
                    <div class="watermark-fixture__content">
                        可读正文内容
                    </div>
                </CaomeiWatermark>
            </div>
            <button
                id="watermark-unmount"
                type="button"
                @click="watermarkVisible = !watermarkVisible"
            >
                切换水印挂载
            </button>
            <button
                id="watermark-theme"
                type="button"
                @click="watermarkDark = !watermarkDark"
            >
                切换暗色
            </button>
            <div id="watermark-state">
                {{ watermarkDark ? 'dark' : 'light' }}
            </div>
        </section>
        <!--
          Carousel（供轮播 E2E 使用）：水平受控索引、每页 2 张（循环）与纵向高度链。
        -->
        <section id="carousel" class="fixture__case">
            <div id="carousel-horizontal">
                <CaomeiCarousel
                    v-model:index="carouselIndex"
                    label="轮播夹具"
                    style="max-width: 480px"
                >
                    <CaomeiCarouselSlide
                        v-for="page in ['第一页', '第二页', '第三页']"
                        :key="page"
                    >
                        <div class="carousel-fixture__slide">
                            {{ page }}
                        </div>
                    </CaomeiCarouselSlide>
                </CaomeiCarousel>
            </div>
            <div id="carousel-index">
                {{ carouselIndex }}
            </div>
            <div id="carousel-multi">
                <CaomeiCarousel
                    label="多图轮播"
                    :slides-per-view="2"
                    :gap="8"
                    loop
                    style="max-width: 480px"
                >
                    <CaomeiCarouselSlide
                        v-for="n in 5"
                        :key="n"
                    >
                        <div class="carousel-fixture__slide">
                            {{ n }}
                        </div>
                    </CaomeiCarouselSlide>
                </CaomeiCarousel>
            </div>
            <div id="carousel-vertical">
                <CaomeiCarousel
                    label="纵向轮播"
                    orientation="vertical"
                    style="height: 240px; max-width: 320px"
                >
                    <CaomeiCarouselSlide
                        v-for="page in ['上', '中', '下']"
                        :key="page"
                    >
                        <div class="carousel-fixture__slide">
                            {{ page }}
                        </div>
                    </CaomeiCarouselSlide>
                </CaomeiCarousel>
            </div>
        </section>
        <!--
          Anchor（供锚点导航 E2E 使用）：容器 scroll-spy、点击跳转与 hash 同步。
        -->
        <section id="anchor" class="fixture__case">
            <div id="anchor-nav">
                <CaomeiAnchor
                    container="#anchor-scroller"
                    :items="anchorItems"
                    :offset="12"
                />
            </div>
            <div id="anchor-scroller" class="fixture__state">
                <h2 id="anchor-a">
                    第一节
                </h2>
                <div class="anchor-space" />
                <h2 id="anchor-b">
                    第二节
                </h2>
                <div class="anchor-space" />
                <h2 id="anchor-c">
                    第三节
                </h2>
                <div class="anchor-space" />
            </div>
        </section>
        <!--
          Collapsible（供单面板折叠 E2E 使用）：非受控 / 受控 / 禁用三种形态。
          追加在 `<main>` 末尾，避免插入到既有受检面之前改变其亚像素偏移。
        -->
        <section id="collapsible" class="fixture__case">
            <CaomeiCollapsible
                id="collapsible-basic"
                label="基础折叠"
            >
                <template #trigger>
                    <span id="collapsible-basic-trigger">基础折叠</span>
                </template>
                <p id="collapsible-basic-content">
                    非受控内容
                </p>
            </CaomeiCollapsible>
            <div class="fixture__row">
                <button
                    id="collapsible-external"
                    type="button"
                    @click="collapsibleOpen = !collapsibleOpen"
                >
                    外部切换
                </button>
                <output id="collapsible-open">{{ collapsibleOpen }}</output>
                <output id="collapsible-updates">{{ collapsibleUpdates }}</output>
            </div>
            <CaomeiCollapsible
                id="collapsible-controlled"
                v-model:open="collapsibleOpen"
                label="受控折叠"
                @update:open="collapsibleUpdates += 1"
            >
                <template #trigger>
                    <span id="collapsible-controlled-trigger">受控折叠</span>
                </template>
                <p id="collapsible-controlled-content">
                    受控内容
                </p>
            </CaomeiCollapsible>
            <CaomeiCollapsible
                id="collapsible-disabled"
                disabled
                label="禁用折叠"
            >
                <template #trigger>
                    <span id="collapsible-disabled-trigger">禁用折叠</span>
                </template>
                <p id="collapsible-disabled-content">
                    禁用内容
                </p>
            </CaomeiCollapsible>
        </section>
        <!--
          DatePicker 月 / 年区间：与单值月 / 年夹具分开，避免改变既有 section 的偏移。
          追加在 `<main>` 末尾。
        -->
        <section id="date-picker-granular-range" class="fixture__case">
            <CaomeiDatePicker
                id="dp-month-range"
                v-model="monthRangeValue"
                selection-mode="month-range"
                locale="zh-CN"
            />
            <output id="dp-month-range-value">{{ formatGranularRange(monthRangeValue, 'month') }}</output>
            <CaomeiDatePicker
                id="dp-year-range"
                v-model="yearRangeValue"
                selection-mode="year-range"
                locale="zh-CN"
            />
            <output id="dp-year-range-value">{{ formatGranularRange(yearRangeValue, 'year') }}</output>
        </section>
        <!--
          可选 peer 回退面：不注入 kernel 的图表。浏览器无法解析裸说明符，应渲染失败占位而非白屏。
          追加在 `<main>` 末尾，避免改变既有受检面位置。
        -->
        <section id="chart-fallback" class="fixture__case">
            <CaomeiChart
                id="chart-no-kernel"
                label="无内核图表"
                :option="{}"
            />
        </section>
        <!--
          Combobox：三档尺寸 + 清除态 + 展开态 Tab 落点（追加在 `<main>` 末尾，
          避免插到既有受检面之前挪动它们的亚像素位置）。
        -->
        <section id="combobox-form" class="fixture__case">
            <div id="combobox-sm">
                <CaomeiCombobox
                    v-model="comboboxSm"
                    :options="panelOptions"
                    size="sm"
                    placeholder="排序：小"
                    label="排序：小"
                    show-clear
                />
            </div>
            <div id="combobox-md">
                <CaomeiCombobox
                    v-model="comboboxMd"
                    :options="panelOptions"
                    placeholder="排序：中"
                    label="排序：中"
                    show-clear
                />
            </div>
            <button id="combobox-next" type="button">
                下一项
            </button>
            <div id="combobox-lg">
                <CaomeiCombobox
                    v-model="comboboxLg"
                    :options="panelOptions"
                    size="lg"
                    placeholder="排序：大"
                    label="排序：大"
                    show-clear
                />
            </div>
            <div id="combobox-disabled">
                <CaomeiCombobox
                    :options="panelOptions"
                    label="排序：禁用"
                    placeholder="禁用"
                    disabled
                />
            </div>
        </section>
        <!--
          SwipeAction（供滑动操作 E2E 使用）：受控开合输出 + 两侧动作按钮。
          追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="swipe-action" class="fixture__case">
            <CaomeiSwipeAction
                id="swipe-action-basic"
                v-model:open="swipeOpen"
                :open-side="swipeSide ?? undefined"
                :threshold="40"
                :action-width="72"
                @update:open-side="swipeSide = $event"
                @action="swipeAction = $event.side"
                @update:open="swipeOpenUpdates += 1"
            >
                <div class="fixture__row">
                    <button
                        id="swipe-action-inner"
                        type="button"
                        @click="swipeInnerClicks += 1"
                    >
                        行内按钮
                    </button>
                    滑动操作任务行
                </div>
                <template #start>
                    <button
                        id="swipe-action-start"
                        class="swipe-action-fixture__action"
                        type="button"
                    >
                        完成
                    </button>
                </template>
                <template #end>
                    <button
                        id="swipe-action-end"
                        class="swipe-action-fixture__action"
                        type="button"
                    >
                        删除
                    </button>
                </template>
            </CaomeiSwipeAction>
            <div class="fixture__row">
                <output id="swipe-action-open">{{ swipeOpen }}</output>
                <output id="swipe-action-side">{{ swipeSide ?? '' }}</output>
                <output id="swipe-action-action">{{ swipeAction }}</output>
                <output id="swipe-action-updates">{{ swipeOpenUpdates }}</output>
                <output id="swipe-action-inner-count">{{ swipeInnerClicks }}</output>
            </div>
        </section>
        <!--
          DragSort（供拖拽排序 E2E 使用）：键盘按钮、触屏长按拖拽与顺序输出。
          追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="drag-sort" class="fixture__case">
            <CaomeiDragSort
                id="drag-sort-list"
                v-model="dragSortItems"
                :item-key="(item) => (item as {id: string}).id"
            >
                <template #default="{index}">
                    <div class="drag-sort-fixture__row">
                        {{ dragSortItems[index]?.title }}
                    </div>
                </template>
            </CaomeiDragSort>
            <output id="drag-sort-order">{{ dragSortOrder }}</output>
        </section>
        <!--
          PullRefresh（供触屏下拉 E2E 使用）：固定高度滚动容器 + 刷新计数。
          追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="pull-refresh" class="fixture__case">
            <CaomeiPullRefresh
                id="pull-refresh-host"
                v-model:refreshing="pullRefreshRefreshing"
                :threshold="60"
                class="pull-refresh-fixture"
                @refresh="onPullRefresh"
                @scroll="onPullRefreshScroll"
            >
                <div class="pull-refresh-fixture__body">
                    <div
                        v-for="index in 20"
                        :key="index"
                        class="pull-refresh-fixture__row"
                    >
                        任务 {{ index }}
                    </div>
                </div>
            </CaomeiPullRefresh>
            <output id="pull-refresh-count">{{ pullRefreshCount }}</output>
            <output id="pull-refresh-refreshing">{{ pullRefreshRefreshing }}</output>
            <output id="pull-refresh-scroll-top">{{ pullRefreshScrollTop }}</output>
        </section>
        <!--
          PinchZoom（供图片缩放 E2E 使用）：手势区 + 三个缩放控件。
          追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="pinch-zoom" class="fixture__case">
            <CaomeiPinchZoom
                id="pinch-zoom-basic"
                :src="pinchZoomSrc"
                alt="缩放示例图片"
                :max="4"
            />
        </section>
        <!--
          SearchBar（供搜索栏 E2E 使用）：基础态 + 禁用态，输出值与状态。
          追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="search-bar" class="fixture__case">
            <CaomeiSearchBar
                id="search-bar-basic"
                v-model="searchBarValue"
                placeholder="搜索任务"
                @search="onSearchBarSearch"
                @clear="onSearchBarReset"
                @cancel="onSearchBarCancel"
            >
                <template #empty>
                    <span id="search-bar-empty">暂无最近搜索</span>
                </template>
            </CaomeiSearchBar>
            <CaomeiSearchBar
                id="search-bar-disabled"
                model-value="禁用搜索"
                disabled
            />
            <output id="search-bar-value">{{ searchBarValue }}</output>
            <output id="search-bar-submitted">{{ searchBarSubmitted }}</output>
            <output id="search-bar-state">{{ searchBarState }}</output>
            <output id="search-bar-cancel-count">{{ searchBarCancelCount }}</output>
        </section>
        <!--
          List / NoticeBar（供移动列表与通告条 E2E 使用）：三种列表状态 + 两种通告语气。
          追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="list-notice-bar" class="fixture__case">
            <CaomeiList
                id="list-basic"
                title="最近任务"
            >
                <div class="fixture__row">
                    任务一
                </div>
                <div class="fixture__row">
                    任务二
                </div>
            </CaomeiList>
            <CaomeiList
                id="list-empty"
                title="空列表"
                empty
                empty-text="还没有任务"
            />
            <CaomeiList
                id="list-loading"
                title="加载中"
                loading
            />
            <CaomeiNoticeBar id="notice-info">
                系统维护通知
            </CaomeiNoticeBar>
            <CaomeiNoticeBar
                id="notice-warning"
                tone="warning"
                closable
                @close="noticeBarClosed += 1"
            >
                磁盘空间不足
            </CaomeiNoticeBar>
            <output id="notice-closed">{{ noticeBarClosed }}</output>
        </section>
        <!--
          真实用户内容压力（供 content-stress E2E 使用）：长文案 + 运行时伪本地化。
          追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="content-stress" class="fixture__case">
            <div class="content-stress">
                <CaomeiAlert
                    data-stress-key="alert"
                    tone="primary"
                    title="季度经营分析报告已生成，请在产品上线前完成最后复核"
                    description="本报告汇总了最近一个季度的收入、成本、活跃用户与留存数据，并附有异常项说明和下一步建议。"
                />
                <CaomeiNoticeBar
                    data-stress-key="notice"
                    tone="warning"
                    closable
                >
                    磁盘空间不足百分之十，请在产品上线前完成清理并重新同步数据。
                </CaomeiNoticeBar>
                <CaomeiList
                    data-stress-key="list"
                    title="最近任务"
                    empty
                    empty-text="还没有任务，创建第一个任务后会显示在这里"
                />
                <CaomeiSearchBar
                    data-stress-key="search"
                    placeholder="搜索任务、项目、成员或最近访问的记录"
                />
                <CaomeiButton
                    data-stress-key="button"
                    variant="secondary"
                    wrap
                >
                    生成季度经营分析报告并发送给所有项目成员
                </CaomeiButton>
                <CaomeiCell
                    data-stress-key="cell"
                    title="季度经营分析与移动端回归任务"
                    description="更新于十分钟前，包含收入、成本、活跃用户与留存数据"
                    arrow
                />
                <CaomeiTag data-stress-key="tag">
                    季度经营分析
                </CaomeiTag>
                <CaomeiPaginator
                    data-stress-key="paginator"
                    :total="12345"
                    :rows="10"
                    :page="123"
                />
            </div>
        </section>

        <!--
          命中区夹具：可折叠分组 + 多选。追加在 `<main>` 末尾，避免改变既有受检面的位置。
        -->
        <section id="hit-target-datatable" class="fixture__case">
            <CaomeiDataTable
                :data="hitDatatableGroupData"
                :columns="hitDatatableGroupColumns"
                row-key="id"
                row-group-mode="subheader"
                group-rows-by="dept"
                expandable-row-groups
                selection-mode="multiple"
                caption="分组命中区"
            />
        </section>

        <!--
          窄屏 Stepper 夹具：标题 + 描述，用于验证 3em 最小宽度不塌成单字列（追加在末尾）。
        -->
        <section id="stepper-narrow" class="fixture__case">
            <div class="fixture-step-narrow">
                <CaomeiStepper v-model="stepperNarrowStep" :linear="false">
                    <template #default>
                        <CaomeiStepperList>
                            <CaomeiStepperItem
                                v-for="(step, index) in stepperNarrowSteps"
                                :key="step.title"
                                :step="index + 1"
                            >
                                <CaomeiStepperTrigger>
                                    <CaomeiStepperIndicator>{{ index + 1 }}</CaomeiStepperIndicator>
                                    <div class="fixture-step-text">
                                        <CaomeiStepperTitle>{{ step.title }}</CaomeiStepperTitle>
                                        <CaomeiStepperDescription>{{ step.description }}</CaomeiStepperDescription>
                                    </div>
                                </CaomeiStepperTrigger>
                                <CaomeiStepperSeparator v-if="index < stepperNarrowSteps.length - 1" />
                            </CaomeiStepperItem>
                        </CaomeiStepperList>
                    </template>
                </CaomeiStepper>
            </div>
        </section>
        <!--
          Combobox 命中区夹具（见 `test/e2e/hit-target.e2e.ts`）：清除态同时出现 clear 与 trigger
          两个 icon 目标，用于断言两者命中区 ≥24 且不重叠。追加在 `<main>` 末尾。
        -->
        <section id="hit-target-combobox" class="fixture__case">
            <div id="hit-p2-combobox">
                <CaomeiCombobox
                    v-model="htP2Combobox"
                    :options="htP2SelectOptions"
                    label="可清除组合框"
                    show-clear
                />
            </div>
        </section>
        <!--
          虚拟列表夹具（见 `test/e2e/virtual-list.e2e.ts`）：10k 行 + 密度 / 高度切换，
          用于断言窗口有界、滚动到底、键盘与 resize。追加在 `<main>` 末尾。
        -->
        <section id="virtual-list" class="fixture__case">
            <div id="virtual-list-basic">
                <CaomeiVirtualList
                    :items="virtualListItems"
                    :item-height="virtualListRowHeight"
                    :height="virtualListHeight"
                    aria-label="虚拟列表夹具"
                >
                    <template #default="{item, index}">
                        <div
                            class="virtual-list-row"
                            :style="{height: `${virtualListRowHeight}px`}"
                        >
                            {{ index }} {{ item }}
                        </div>
                    </template>
                </CaomeiVirtualList>
            </div>
            <CaomeiButton
                id="virtual-list-density"
                @click="virtualListDense = !virtualListDense"
            >
                切换密度
            </CaomeiButton>
            <CaomeiButton
                id="virtual-list-resize"
                @click="virtualListHeight = virtualListHeight === 288 ? 384 : 288"
            >
                切换高度
            </CaomeiButton>
        </section>
        <!-- 分组虚拟列表夹具（见 test/e2e/virtual-list-grouped.e2e.ts 与视觉基线）：10 组 × 100 条 -->
        <section
            id="virtual-list-grouped"
            class="fixture__case"
        >
            <CaomeiVirtualList
                :groups="virtualGroupedGroups"
                :item-height="virtualGroupedRowHeight"
                :group-header-height="virtualGroupedHeaderHeight"
                :height="288"
                aria-label="分组虚拟列表夹具"
            >
                <template #default="{item, index}">
                    <div
                        class="virtual-grouped-row"
                        :style="{height: `${virtualGroupedRowHeight}px`}"
                    >
                        {{ index }} {{ item }}
                    </div>
                </template>
                <template #group-header="{group}">
                    <div
                        class="virtual-grouped-header"
                        :style="{height: `${virtualGroupedHeaderHeight}px`}"
                    >
                        {{ group.label }}
                    </div>
                </template>
            </CaomeiVirtualList>
        </section>
        <section id="ds-virtual-list" class="fixture__case">
            <CaomeiVirtualList
                :items="visualListItems"
                :item-height="28"
                :height="196"
                aria-label="虚拟列表示例"
            >
                <template #default="{item, index}">
                    <div class="visual-list-row">
                        {{ index }} · {{ item }}
                    </div>
                </template>
            </CaomeiVirtualList>
        </section>
        <!--
          宿主正文排版下的内部文本（见 `test/e2e/host-prose-typography.e2e.ts`）：文档站
          `.vp-doc p` / `.vp-doc h2` 与 Tailwind Typography 会把行高、上下留白与分隔线
          直接压到组件内部 `<p>` / `<h2>` 上，使图标与标题错行、标题上方多出分隔线。
          `.host-prose` 复刻这些宿主规则（含判别力对照段落），与其它受检面同属
          「追加在模板末尾」的约定，不改动既有元素绝对位置。
        -->
        <section id="host-prose-typography" class="fixture__case host-prose">
            <CaomeiMessage
                id="host-prose-message"
                tone="warning"
                title="环境提示"
                description="当前为沙箱环境，数据不会写入生产库。"
            />
            <CaomeiAlert
                id="host-prose-alert"
                tone="primary"
                title="计划内维护"
                description="本周日 02:00–04:00 暂停写入。"
                closable
            />
            <CaomeiCard
                id="host-prose-card"
                title="卡片标题"
                subtitle="卡片副标题"
            />
            <CaomeiResult
                id="host-prose-result"
                status="success"
                title="订单已提交"
                description="我们会在 1 个工作日内处理。"
            />
            <CaomeiPageHeader
                id="host-prose-page-header"
                title="页面标题"
                description="页面描述"
                :heading-level="2"
            />
            <p class="host-prose-control">
                宿主正文段落（判别力对照）
            </p>
        </section>
        <!--
          Button 表面状态覆盖钩子（见 `test/e2e/button-states.e2e.ts`）：
          内联 hook 覆盖 hover / active 的背景、边框与文字色，验证下游无需复制内部选择器。
        -->
        <section id="button-surface-hooks" class="fixture__case">
            <CaomeiButton
                id="button-surface-hook-secondary"
                variant="secondary"
                :style="{
                    '--caomei-button-bg-hover': 'rgb(1, 2, 3)',
                    '--caomei-button-bg-active': 'rgb(4, 5, 6)',
                    '--caomei-button-border-hover': 'rgb(7, 8, 9)',
                    '--caomei-button-text-hover': 'rgb(10, 11, 12)'
                }"
            >
                Hook
            </CaomeiButton>
        </section>
        <!--
          Select 表面状态覆盖钩子（见 `test/e2e/select-open-inert.e2e.ts`）：
          内联 hook 覆盖 hover 背景 / 边框、圆角、gap 与右侧内边距。
        -->
        <section id="select-surface-hooks" class="fixture__case">
            <CaomeiSelect
                id="select-surface-hook"
                :options="fieldOptions"
                :style="{
                    '--caomei-select-bg-hover': 'rgb(1, 2, 3)',
                    '--caomei-select-border-hover': 'rgb(4, 5, 6)',
                    '--caomei-select-radius': '12px',
                    '--caomei-select-gap': '0px',
                    '--caomei-select-padding-end': '20px'
                }"
            />
        </section>
        <!--
          Input 表面状态覆盖钩子（见 `test/e2e/field-overflow.e2e.ts`）：
          内联 hook 覆盖 hover 背景 / 边框、圆角、gap 与右侧内边距。
        -->
        <section id="input-surface-hooks" class="fixture__case">
            <CaomeiInput
                id="input-surface-hook"
                :style="{
                    '--caomei-input-bg-hover': 'rgb(1, 2, 3)',
                    '--caomei-input-border-hover': 'rgb(4, 5, 6)',
                    '--caomei-input-radius': '12px',
                    '--caomei-input-gap': '0px',
                    '--caomei-input-padding-end': '20px'
                }"
            />
        </section>
        <!--
          DataTable 视觉 token 覆盖（见 `test/e2e/data-table-scroll.e2e.ts`）：
          表头 / 行分隔 / 斑马纹 / 密度 / 分页对齐全部经公开 token 覆盖。
        -->
        <section id="data-table-visual-tokens" class="fixture__case">
            <CaomeiDataTable
                id="data-table-visual-tokens-table"
                :data="dataTableScrollData.slice(0, 3)"
                :columns="dataTableScrollColumns"
                striped
                paginator
                :rows="2"
                :style="{
                    '--caomei-data-table-head-bg': 'rgb(1, 2, 3)',
                    '--caomei-data-table-border': 'rgb(4, 5, 6)',
                    '--caomei-data-table-striped-bg': 'rgb(7, 8, 9)',
                    '--caomei-data-table-cell-padding-block': '4px',
                    '--caomei-data-table-cell-padding-inline': '8px',
                    '--caomei-data-table-pagination-justify': 'center'
                }"
            />
        </section>
        <section id="card-surface" class="fixture__case">
            <CaomeiCard id="card-filled-default" variant="filled">
                默认填充
            </CaomeiCard>
            <CaomeiCard
                id="card-filled-bg"
                variant="filled"
                :style="{'--caomei-card-bg': 'rgb(1, 2, 3)'}"
            >
                旧钩子
            </CaomeiCard>
            <CaomeiCard
                id="card-filled-hook"
                variant="filled"
                :style="{'--caomei-card-bg': 'rgb(1, 2, 3)', '--caomei-card-filled-bg': 'rgb(4, 5, 6)'}"
            >
                新钩子
            </CaomeiCard>
            <CaomeiCard id="card-outlined-default" variant="outlined">
                默认描边
            </CaomeiCard>
            <CaomeiCard
                id="card-outlined-hook"
                variant="outlined"
                :style="{'--caomei-card-filled-bg': 'rgb(7, 8, 9)'}"
            >
                描边加填充钩子
            </CaomeiCard>
        </section>
        <section id="overlay-siblings" class="fixture__case">
            <!-- 预览声明在主弹窗之前：验证默认层级按打开顺序，而非模板顺序 -->
            <CaomeiDialog
                v-model:open="overlaySiblingPreviewOpen"
                class="overlay-sibling-preview"
                title="预览弹窗"
                size="sm"
            >
                <p>预览内容</p>
            </CaomeiDialog>
            <CaomeiDialog
                v-model:open="overlaySiblingMainOpen"
                class="overlay-sibling-main"
                title="主弹窗"
            >
                <CaomeiButton
                    id="overlay-sibling-preview-open"
                    @click="overlaySiblingPreviewOpen = true"
                >
                    打开预览
                </CaomeiButton>
            </CaomeiDialog>
            <CaomeiButton
                id="overlay-sibling-main-open"
                @click="overlaySiblingMainOpen = true"
            >
                打开主弹窗
            </CaomeiButton>
        </section>
        <!--
          Rating 尺寸档命中区几何用例（追加在 `<main>` 末尾，避免改变既有受检面位置；见 `test/e2e/rating.e2e.ts`）。
          sm / md / lg 与 data-density="touch" 三档逐一纵向排布，避免相邻实例的 24px 命中区互相覆盖。
        -->
        <section id="rating-sizes" class="fixture__case">
            <CaomeiRating
                :model-value="3"
                label="小号评分"
                size="sm"
            />
            <CaomeiRating
                :model-value="3"
                label="中号评分"
                size="md"
            />
            <CaomeiRating
                :model-value="3"
                label="大号评分"
                size="lg"
            />
            <div data-density="touch">
                <CaomeiRating
                    :model-value="3"
                    label="触摸小号评分"
                    size="sm"
                />
                <CaomeiRating
                    :model-value="3"
                    label="触摸中号评分"
                    size="md"
                />
                <CaomeiRating
                    :model-value="3"
                    label="触摸大号评分"
                    size="lg"
                />
            </div>
            <div class="rating-sizes-half">
                <CaomeiRating
                    :model-value="3"
                    :step="0.5"
                    label="半星小号评分"
                    size="sm"
                />
                <CaomeiRating
                    :model-value="3"
                    :step="0.5"
                    label="半星中号评分"
                    size="md"
                />
                <CaomeiRating
                    :model-value="3"
                    :step="0.5"
                    label="半星大号评分"
                    size="lg"
                />
                <div data-density="touch">
                    <CaomeiRating
                        :model-value="3"
                        :step="0.5"
                        label="触摸半星小号评分"
                        size="sm"
                    />
                    <CaomeiRating
                        :model-value="3"
                        :step="0.5"
                        label="触摸半星中号评分"
                        size="md"
                    />
                    <CaomeiRating
                        :model-value="3"
                        :step="0.5"
                        label="触摸半星大号评分"
                        size="lg"
                    />
                </div>
            </div>
        </section>
        <!--
          Picker 有界自动行数 / minVisibleCount / maxVisibleCount（追加在 `<main>` 末尾；
          见 `test/e2e/picker.e2e.ts`）。
        -->
        <section id="picker-auto" class="fixture__case">
            <CaomeiPicker
                v-model="pickerAutoValue"
                :columns="pickerAutoColumns"
                label="自动行数"
            />
        </section>
        <section id="picker-bounds" class="fixture__case">
            <CaomeiPicker
                v-model="pickerBoundsValue"
                :columns="pickerBoundsColumns"
                :min-visible-count="5"
                :max-visible-count="7"
                label="限定下限"
            />
        </section>
        <!--
          DataTable 分页切换每页条数（追加在 `<main>` 末尾；见 `test/e2e/data-table-pagination.e2e.ts`）。
        -->
        <section id="data-table-pagination" class="fixture__case">
            <CaomeiDataTable
                id="data-table-pagination-table"
                v-model:rows="dataTablePaginationRows"
                :data="dataTablePaginationData"
                :columns="dataTablePaginationColumns"
                caption="分页每页条数回写"
                paginator
                :rows-per-page-options="[2, 5]"
                @page="onDataTablePaginationPage"
            />
            <output id="data-table-pagination-pages">{{ dataTablePaginationPages.join('|') }}</output>
            <output id="data-table-pagination-rows">{{ dataTablePaginationRows }}</output>
        </section>
    </main>
</template>

<style scoped>
/* PullRefresh 夹具：固定高度滚动容器 */
.pull-refresh-fixture {
    max-height: 160px;
    border: 1px solid var(--caomei-color-border);
}

.pull-refresh-fixture__body {
    display: grid;
    gap: 6px;
    padding: 8px;
}

.pull-refresh-fixture__row {
    padding: 6px 12px;
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-color-bg-elevated);
}

/* DragSort 夹具：行高与拖拽目标 */
.drag-sort-fixture__row {
    display: flex;
    align-items: center;
    min-height: 48px;
    padding: 0 12px;
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
}

/* SwipeAction 夹具：动作按钮保持移动端可操作尺寸（≥44×44） */
.swipe-action-fixture__action {
    min-width: 72px;
    min-height: 44px;
    border: 0;
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text);
    font: inherit;
    cursor: pointer;
}

.watermark-fixture__content {
    display: flex;
    align-items: center;
    min-height: 140px;
    padding: 16px;
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
}

.carousel-fixture__slide {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 140px;
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text);
    font-weight: 600;
}

#carousel-vertical .carousel-fixture__slide {
    height: 100%;
}

.fixture {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-4);
    min-height: 100vh;
    padding: var(--caomei-space-4);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
}

/* 对比度受检面：紧凑网格（15 条尽量同屏、降低页面增高幅度） */
#alert-contrast {
    display: grid;
    gap: var(--caomei-space-2);
    /*
      轨道最小宽用 `min(20rem, 100%)` 收敛：`20rem`（320px）在极窄档（如 320px 视口下 section 内宽
      272px）宽于可用宽，会让**夹具自身**成为页面横向溢出源（同 `.fixture__case` 下方注释的约定）；
      组件侧无此问题（`CaomeiMessage` 实测 min-content 远小于可用宽）。
    */
    grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
}

/*
  面板类用例的触发器定宽：当 `20rem`（组件自身的 `--caomei-select-max-width`）仍宽于
  可用宽时由 `max-width: 100%` 收敛，避免夹具自身成为页面横向溢出的来源。
*/
.fixture__case {
    box-sizing: border-box;
    max-width: 100%;
}

/* 极窄容器滑块：容器宽 100px 小于滑块默认最小宽 120px，用于验证组件侧收敛（不靠容器凑宽） */
.fixture__narrow-slider {
    box-sizing: border-box;
    width: 100px;
    max-width: 100%;
}

/* Rating 尺寸档几何用例：逐档纵向排开，避免相邻实例的 24px 命中区互相覆盖 */
#rating-sizes,
#rating-sizes .rating-sizes-half,
#rating-sizes [data-density='touch'] {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--caomei-space-3);
}

.content-stress {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--caomei-space-3);
    width: min(420px, 100%);
}

#panel-select,
#panel-multi-select,
#panel-auto-complete,
#panel-date-picker {
    width: min(20rem, 100%);
}

/*
  右缘窄触发器：面板在视口右侧的换位 / 收敛场景（与浮层面板的右缘用例同构，见
  `docs/design/responsive.md` §3 矩阵 #4 / #6）。触发器贴右缘，面板若不做碰撞收敛会在右侧越界。
*/
#panel-date-picker-edge {
    display: flex;
    justify-content: flex-end;
    width: 100%;
}

#panel-date-picker-edge > * {
    width: min(7.5rem, 100%);
}

/*
  Textarea 几何用例：容器定宽（与 `--caomei-select-max-width` 一致），使长文本必然折行超过
  可见行数，从而覆盖「滚动条出现在框内」的判定路径。
*/
#textarea-layout {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-4);
    width: min(20rem, 100%);
}

/* 字段族溢出扫描：定宽容器使压力内容必然折行 / 触发截断 */
#field-overflow {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-4);
    width: min(20rem, 100%);
}

/* 模态内浮层用例：字段纵向排列，面板向下展开后必然与模态内容区域重叠 */
.fixture__overlay-stack {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-4);
}

/* TabList 轴对用例：定宽容器使长触发器列表在三档视口下都横向溢出（横向滚动必须可用） */
#tabs-list-overflow {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-4);
    width: min(20rem, 100%);
}

/* Accordion 触发器可开合用例：两个面板纵向排列，各自独立定位 */
#accordion-trigger-toggle {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-4);
    width: min(20rem, 100%);
}

#overlay-collaboration {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
    width: 100%;
}

#overlay-collaboration .fixture__collab-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--caomei-space-2);
    align-items: center;
}

/* 全宽元素：滚动条补偿会改变 body 可用宽，位移量可在此量测 */
#collab-geometry-probe {
    width: 100%;
    padding: var(--caomei-space-1) 0;
    border: 1px dashed var(--caomei-color-border);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.fixture__collab-stack {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
}

/* 对话框内空白区：面板打开时点击此处应只关闭面板 */
.fixture__collab-blank {
    display: flex;
    align-items: center;
    min-height: 2rem;
    padding: 0 var(--caomei-space-2);
    border: 1px dashed var(--caomei-color-border);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.fixture__note {
    margin: 0;
    font-size: var(--caomei-font-size-sm);
}

/*
  禁用态尺寸不变 / 角标用例：成对定宽宿主，使组件外盒由自身决定且两侧可比。
  定宽 15rem 同时也让 `width: 100%` 的字段族（Input / Select / Textarea / InputNumber）获得确定宽度。
*/
#disabled-size,
#badge-layout {
    display: flex;
    flex-wrap: wrap;
    gap: var(--caomei-space-3);
}

/* 视口轴采样：行宽随视口变化 + 允许折行（窄视口下折为多行） */
#visual-viewport .fixture__state {
    width: 100%;
    flex-wrap: wrap;
    gap: var(--caomei-space-2);
}

/* 字体路径采样：三段纵向排列并定宽，避免混排文本在窄视口撑破页面 */
#visual-font-path {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
}

/* P0 命中区负向对照：20px 见方、无命中区扩展的普通按钮 */
.fixture-hit-negative {
    box-sizing: border-box;
    width: 20px;
    height: 20px;
    padding: 0;
    border: 1px solid var(--caomei-color-border);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    cursor: pointer;
}

.fixture-form {
    max-width: 420px;
}

/*
  宽屏视觉面（`test/visual` 的宽屏段）：仅在 ≥1536px 解禁 420px 上限，让表单字段拉伸，
  使「宽屏档」具有判别力。1280 视觉档不受影响；E2E 的 1536 / 1920 定向档会命中该媒体查询，
  只改变 `#form` 宽度（responsive 用例在该段仅断言无横向溢出）。
*/
@media (min-width: 1536px) {
    .fixture-form {
        max-width: none;
    }
}

.fixture__state {
    display: flex;
    box-sizing: border-box;
    width: 15rem;
    max-width: 100%;
}

/* 焦点可见扩面用例：静态可驱动组件纵向排列并定宽，避免长内容在窄视口撑破页面 */
#focus-visible-expansion {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
    width: min(20rem, 100%);
}

/*
  禁用态用例宿主允许收缩（`min-width: 0`）：否则字段族子元素的内禀最小宽会把文档宽度顶到
  视口之外，在移动端模拟的极窄探针视口下会改变布局视口宽度（影响浮层可用宽收敛的判别）。
*/
#disabled-size,
#badge-layout {
    min-width: 0;
}

#disabled-size .fixture__state,
#badge-layout .fixture__state,
#disabled-size .fixture__state > *,
#badge-layout .fixture__state > * {
    min-width: 0;
}

/* BackTop 用例：固定高度的滚动容器，内部内容足够高以产生滚动 */
#ds-time-picker {
    width: fit-content;
}

#ds-time-picker .caomei-time-picker {
    width: fit-content;
}

#ds-back-top-button {
    /* 视觉基线按钮用位移避开右上/右下同坐标的实际用例按钮；不改 right / bottom，安全区断言仍读默认值 */
    transform: translate(-5rem, -5rem);
}

#back-top-scroller {
    max-height: 8rem;
    overflow: auto;
    border: 1px solid var(--caomei-color-border);
}

#back-top-content {
    height: 24rem;
}

/* Anchor 用例：可滚动容器，标题之间留出距离 */
#anchor-scroller {
    display: block;
    box-sizing: border-box;
    width: auto;
    max-width: 100%;
    max-height: 240px;
    overflow: auto;
    border: 1px solid var(--caomei-color-border);
}

.anchor-space {
    height: 360px;
}

#anchor-scroller h2 {
    margin: 0;
}

/* Tour 用例：长距离目标，迫使步骤切换时发生页面滚动 */
#tour-spacer {
    height: 60rem;
}

#tour-target-b {
    margin-top: var(--caomei-space-4);
}

/*
  DataTable 键盘横向滚动用例：把表格最小宽固定为 720px，使 375px 视口下根容器必然横向溢出。
  溢出只发生在组件滚动容器内部，不构成页面级横向溢出。
*/
#data-table-keyboard-scroll :deep(.caomei-data-table__table) {
    min-width: 720px;
}

/*
  冻结列手柄吸边用例：容器收窄到 20rem，配合声明 px 宽度的冻结列（宽度之和 580px）迫使根容器横向溢出；
  `min()` 保证极窄档下不等于可用宽之外的溢出源（同 `.fixture__case` 的约定）。
*/
#panel-data-table-resize-frozen {
    width: min(20rem, 100%);
}

#data-table-resize-log {
    display: block;
    margin-top: var(--caomei-space-2);
    font-family: var(--caomei-font-mono, monospace);
}

/* 预设对比度矩阵的次要文字样本：颜色由 token 决定，不在这里写死 */
.fixture-muted {
    margin: 0;
    color: var(--caomei-color-text-muted);
}

/*
  P1 命中区用例：同一交互族的目标纵向排布。
  `space-3`（12px）与各控件自身高度相加后，相邻目标的中心距 ≥24（两个 24×24 方命中区不相交）。
*/
#hit-target-form {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-4);
}

.hit-form-stack {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
}

.fixture__sticky-scroller {
    height: 12rem;
    overflow-y: auto;
    padding: var(--caomei-space-2);
    border: 1px solid var(--caomei-color-border);
}

.fixture__sticky-card {
    /* sticky 的包含块：卡片底边到达时吸顶条被推走 */
    border: 1px dashed var(--caomei-color-border);
}

.fixture__sticky-bar {
    padding: var(--caomei-space-2);
    border-bottom: 1px solid var(--caomei-color-border);
}

.fixture__sticky-line {
    margin: var(--caomei-space-2) 0;
}
</style>

<style>
/*
  截断配方布局守卫：定宽容器 + 单行截断，使长文本必然 overflow、短文本必然不 overflow。
  配方本身是消费方责任（组件只提供可测量盒），此处按文档示例复刻。

  放在**非 scoped** 块：提示盒子的根元素位于组件链内部，接收不到夹具的 scoped 属性，
  scoped 规则无法命中（与 `documentation-site.md` 里对消费方配方的写法一致）。
*/
.fixture__truncate-box {
    width: min(8rem, 100%);
}

/* 换行受检面：固定窄宽，使长 ja / ko 文本必然需要折行 */
.fixture-button-wrap__narrow {
    width: 9rem;
}

/* 树选择器窄屏几何：容器 16rem，配合 320 / 390 视口观察面板碰撞收敛 */
.fixture-tree-select__narrow {
    width: min(16rem, 100%);
}

.fixture__truncate-text {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.shell-fixture {
    display: flex;
    flex-direction: column;
    width: 320px;
    /* 320px 视口下不能连同 section 内边距超出页面宽度，否则页面级横向溢出会污染无关用例的判据 */
    max-width: 100%;
    height: 320px;
    overflow: hidden;
    box-sizing: border-box;
    border: 1px solid var(--caomei-color-border);
}

.shell-fixture__scroll {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    overflow: auto;
}

.shell-fixture__body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
}

.shell-fixture__row {
    margin: 0;
    padding: 8px 12px;
    background: var(--caomei-color-bg-elevated);
    border-radius: var(--caomei-radius-md);
}

/* 窄屏 Stepper 夹具：300px 内容宽模拟移动端步骤条 */
.fixture-step-narrow {
    width: 300px;
    max-width: 100%;
    overflow-x: auto;
}

.fixture-step-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.visual-list-row {
    box-sizing: border-box;
    height: 28px;
    padding-inline: 8px;
    border-bottom: 1px solid var(--caomei-color-border);
    font-size: var(--caomei-font-size-sm);
    line-height: 28px;
}

.virtual-grouped-row {
    box-sizing: border-box;
    height: 32px;
    padding-inline: 12px;
    border-bottom: 1px solid var(--caomei-color-border);
    font-size: var(--caomei-font-size-sm);
    line-height: 32px;
}

.overlay-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.overlay-inner-content {
    cursor: pointer;
}

.fixture-global-floater {
    position: fixed;
    right: 0;
    bottom: 0;
    width: 1px;
    height: 1px;
    pointer-events: none;
    opacity: 0;
    z-index: var(--caomei-z-global);
}

.virtual-grouped-header {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    height: 36px;
    padding-inline: 12px;
    border-bottom: 1px solid var(--caomei-color-border);
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    font-weight: 600;
}
</style>
