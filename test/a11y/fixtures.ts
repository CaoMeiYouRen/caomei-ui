import { Bold } from '@lucide/vue'
import { defineComponent, h, ref } from 'vue'
import {
    CaomeiAccordion,
    CaomeiAccordionItem,
    CaomeiActionSheet,
    CaomeiAlert,
    CaomeiAnchor,
    CaomeiAutoComplete,
    CaomeiAvatar,
    CaomeiBackTop,
    CaomeiBadge,
    CaomeiBreadcrumb,
    CaomeiBreadcrumbItem,
    CaomeiButton,
    CaomeiButtonGroup,
    CaomeiCalendar,
    CaomeiCard,
    CaomeiCarousel,
    CaomeiCarouselSlide,
    CaomeiCascader,
    CaomeiCell,
    CaomeiCellGroup,
    CaomeiChart,
    CaomeiCheckbox,
    CaomeiCheckboxGroup,
    CaomeiCol,
    CaomeiCollapsible,
    CaomeiColorPicker,
    CaomeiCombobox,
    CaomeiConfirmDialog,
    CaomeiContextMenu,
    CaomeiContextMenuContent,
    CaomeiContextMenuGroup,
    CaomeiContextMenuItem,
    CaomeiContextMenuLabel,
    CaomeiContextMenuSeparator,
    CaomeiContextMenuTrigger,
    CaomeiCountdown,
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
    CaomeiDropdownMenuCheckboxItem,
    CaomeiDropdownMenuContent,
    CaomeiDropdownMenuGroup,
    CaomeiDropdownMenuItem,
    CaomeiDropdownMenuLabel,
    CaomeiDropdownMenuRadioGroup,
    CaomeiDropdownMenuRadioItem,
    CaomeiDropdownMenuSeparator,
    CaomeiDropdownMenuTrigger,
    CaomeiEditable,
    CaomeiEditableArea,
    CaomeiEditableCancelTrigger,
    CaomeiEditableEditTrigger,
    CaomeiEditableInput,
    CaomeiEditablePreview,
    CaomeiEditableSubmitTrigger,
    CaomeiEmpty,
    CaomeiFileUpload,
    CaomeiFloatLabel,
    CaomeiForm,
    CaomeiFormItem,
    CaomeiIcon,
    CaomeiImage,
    CaomeiHoverCard,
    CaomeiHoverCardArrow,
    CaomeiHoverCardContent,
    CaomeiHoverCardTrigger,
    CaomeiInfiniteScroll,
    CaomeiLanguageSwitcher,
    CaomeiList,
    CaomeiInput,
    CaomeiInputGroup,
    CaomeiInputNumber,
    CaomeiInputOtp,
    CaomeiMenu,
    CaomeiMenuItem,
    CaomeiMessage,
    CaomeiMenubar,
    CaomeiMenubarContent,
    CaomeiMenubarItem,
    CaomeiMenubarMenu,
    CaomeiMenubarTrigger,
    CaomeiNavigationMenu,
    CaomeiNavigationMenuContent,
    CaomeiNavigationMenuLink,
    CaomeiNavigationMenuTrigger,
    CaomeiMultiSelect,
    CaomeiNavBar,
    CaomeiNoticeBar,
    CaomeiNotificationPanel,
    CaomeiPageHeader,
    CaomeiSearchBar,
    CaomeiPaginator,
    CaomeiPassword,
    CaomeiPicker,
    CaomeiPickerColumn,
    CaomeiPopconfirm,
    CaomeiPopover,
    CaomeiPopoverArrow,
    CaomeiPopoverClose,
    CaomeiPopoverContent,
    CaomeiPopoverTrigger,
    CaomeiProgressBar,
    CaomeiPinchZoom,
    CaomeiPullRefresh,
    CaomeiProgressSpinner,
    CaomeiQRCode,
    CaomeiRadioButton,
    CaomeiRadioGroup,
    CaomeiRating,
    CaomeiResult,
    CaomeiRichTextEditor,
    CaomeiRow,
    CaomeiSelect,
    CaomeiSelectButton,
    CaomeiSelectGroup,
    CaomeiSkeleton,
    CaomeiStatistic,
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
    CaomeiSubMenu,
    CaomeiSwipeAction,
    CaomeiSwitch,
    CaomeiTabbar,
    CaomeiTabbarItem,
    CaomeiTabContent,
    CaomeiTabList,
    CaomeiTabTrigger,
    CaomeiTabs,
    CaomeiTag,
    CaomeiTagGroup,
    CaomeiTagGroupItem,
    CaomeiTagGroupItemDelete,
    CaomeiTagGroupItemText,
    CaomeiTagsInput,
    CaomeiTextarea,
    CaomeiTimePicker,
    CaomeiTimeline,
    CaomeiTimelineItem,
    CaomeiTransfer,
    CaomeiToastProvider,
    CaomeiToggleButton,
    CaomeiToolbar,
    CaomeiToolbarButton,
    CaomeiToolbarLink,
    CaomeiToolbarSeparator,
    CaomeiToolbarToggleGroup,
    CaomeiToolbarToggleItem,
    CaomeiTour,
    CaomeiTree,
    CaomeiTreeVirtualizer,
    CaomeiVirtualList,
    CaomeiTreeSelect,
    CaomeiWatermark,
    CaomeiTooltip,
    CaomeiTooltipArrow,
    CaomeiTooltipContent,
    CaomeiTooltipProvider,
    CaomeiTooltipText,
    CaomeiTooltipTrigger,
    useConfirm,
    useToast,
} from '../../src/index'

/** 图表夹具的配置对象（内核在 a11y 审计中被替换为桩，故只需形状合法）。 */
const chartOption = {
    xAxis: { type: 'category', data: ['一月', '二月', '三月'] },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: [12, 20, 15] }],
}

/** 夹具数据（选项 / 表格列）。 */
const options = [
    { label: '甲', value: 'a' },
    { label: '乙', value: 'b' },
]

const cascadeOptions = [
    { label: '甲', value: 'a', children: [{ label: '甲一', value: 'a1' }] },
    { label: '乙', value: 'b', children: [{ label: '乙一', value: 'b1' }] },
]

const columns = [
    { key: 'name', header: '名称' },
    { key: 'type', header: '类型' },
]
/** 行分组夹具数据：`type` 为分组字段，A 组两行 / B 组一行，折叠 toggle 随分组渲染 */
const rows = [
    { name: '甲', type: 'A' },
    { name: '乙', type: 'A' },
    { name: '丙', type: 'B' },
]

/** Toast 需在 Provider 后代中触发，故拆为「Provider 外壳 + 后代种子」。 */
const ToastSeed = defineComponent({
    setup() {
        const toast = useToast()
        toast.show({ title: '提示', description: '内容', duration: 3_600_000 })
        return () => h('span')
    },
})

const ToastHost = defineComponent({
    render: () => h(CaomeiToastProvider, { duration: 3_600_000 }, { default: () => h(ToastSeed) }),
})

/** ConfirmDialog 同理：`useConfirm` 必须在 `<CaomeiConfirmDialog>` 后代中调用。 */
const ConfirmSeed = defineComponent({
    setup() {
        const confirm = useConfirm()
        void confirm.open({ title: '确认', description: '内容' })
        return () => h('span')
    },
})

const ConfirmHost = defineComponent({
    render: () => h(CaomeiConfirmDialog, null, { default: () => h(ConfirmSeed) }),
})

/**
 * 受检面声明：受检单位是**审计单元**——默认（关闭）态的组件族根组件（`src/components/<dir>` 的对外主组件
 * + `CaomeiIcon`）各一个最小可用夹具（`A11Y_FIXTURES`），以及**展开态审计单元**（面板内导出以稳定可驱动的
 * 形态挂载：受控 `open` / `force-mount` / 独立渲染；逐项可驱动性判定见治理记录）。夹具名取该单元的主受检
 * 导出名（展开态单元取面板根导出），使导出穷尽性登记保持单一命名轴。
 *
 * 为什么取全量而非「挑几个关键组件」：a11y 违规与组件能力面不成正比（本轮实测命中的是
 * toast 的焦点哨兵与 calendar 的 `aria-label` 落点），按主观清单取舍等于给受检面开静默豁免口子。
 *
 * **对外导出的穷尽性**由 `a11y.test.ts` 对 `src/nuxt/components.ts` 的 `caomeiComponents` 机检：
 * 每个对外导出必须落在下列四组之一——夹具根组件（`A11Y_FIXTURES`）/ 由夹具组合渲染
 * （`COVERED_BY_FIXTURE`，运行期断言）/ 不可稳定驱动、维持登记 + 触发点（`INTERACTION_ONLY_EXPORTS`）/
 * 不渲染自有 DOM（`EXCLUDED_COMPONENTS`）。
 */
export interface A11yFixture {
    /** 组件族名（与对外导出名一致；展开态审计单元取该单元的主受检导出名） */
    name: string
    /** 该夹具的根组件：运行期断言「夹具确实渲染了它」，避免夹具漏渲染却仍打印清单 */
    root: unknown
    /** VTU 挂载定义（选项对象或组件）；保持宽松类型以容纳泛型 SFC（其 props 推断由组件自身单测承担） */
    definition: unknown
    /** 夹具必须渲染出的关键元素选择器（如内部交互控件 / 面板部件），使新增受检面进入审计 DOM 的事实可断言 */
    requiredSelectors?: string[]
}

/** 区间选择夹具：两端齐全，覆盖 `data-selection-*` 与区间内日期的可访问树 */
const range: [Date, Date] = [new Date(2026, 8, 10), new Date(2026, 8, 20)]

export const A11Y_FIXTURES: A11yFixture[] = [
    { name: 'CaomeiAlert', root: CaomeiAlert, definition: { components: { CaomeiAlert }, template: '<CaomeiAlert tone="warning" title="环境提示" description="当前为沙箱环境，数据不会写入生产库。" />' } },
    { name: 'CaomeiAccordion', root: CaomeiAccordion, definition: { components: { CaomeiAccordion, CaomeiAccordionItem }, template: '<CaomeiAccordion><CaomeiAccordionItem title="一">内容</CaomeiAccordionItem></CaomeiAccordion>' } },
    { name: 'CaomeiAutoComplete', root: CaomeiAutoComplete, definition: { components: { CaomeiAutoComplete }, template: '<CaomeiAutoComplete label="搜索" :options="options" />', setup: () => ({ options }) } },
    { name: 'CaomeiAvatar', root: CaomeiAvatar, definition: { components: { CaomeiAvatar }, template: '<CaomeiAvatar label="甲" />' } },
    // 阈值取 -1 让按钮在静态审计中可见（默认滚动前隐藏，见 BackTop 的 `v-show` 契约）
    { name: 'CaomeiBackTop', root: CaomeiBackTop, definition: { components: { CaomeiBackTop }, template: '<CaomeiBackTop label="回到顶部" :threshold="-1" />' } },
    { name: 'CaomeiBadge', root: CaomeiBadge, definition: { components: { CaomeiBadge }, template: '<CaomeiBadge :value="5" />' } },
    { name: 'CaomeiBreadcrumb', root: CaomeiBreadcrumb, definition: { components: { CaomeiBreadcrumb, CaomeiBreadcrumbItem }, template: '<CaomeiBreadcrumb label="面包屑"><CaomeiBreadcrumbItem href="/">首页</CaomeiBreadcrumbItem><CaomeiBreadcrumbItem current>当前页</CaomeiBreadcrumbItem></CaomeiBreadcrumb>' } },
    { name: 'CaomeiButton', root: CaomeiButton, definition: { components: { CaomeiButton }, template: '<CaomeiButton>确定</CaomeiButton>' } },
    { name: 'CaomeiButtonGroup', root: CaomeiButtonGroup, definition: { components: { CaomeiButtonGroup, CaomeiButton }, template: '<CaomeiButtonGroup><CaomeiButton>一</CaomeiButton><CaomeiButton>二</CaomeiButton></CaomeiButtonGroup>' } },
    { name: 'CaomeiCalendar', root: CaomeiCalendar, definition: { components: { CaomeiCalendar }, template: '<CaomeiCalendar label="日历" />' } },
    { name: 'CaomeiCascader', root: CaomeiCascader, definition: { components: { CaomeiCascader }, template: '<CaomeiCascader label="地区" :options="cascadeOptions" />', setup: () => ({ cascadeOptions }) } },
    { name: 'CaomeiCard', root: CaomeiCard, definition: { components: { CaomeiCard }, template: '<CaomeiCard title="卡片">内容</CaomeiCard>' } },
    { name: 'CaomeiCheckbox', root: CaomeiCheckbox, definition: { components: { CaomeiCheckbox }, template: '<CaomeiCheckbox label="同意" />' } },
    { name: 'CaomeiCheckboxGroup', root: CaomeiCheckboxGroup, definition: { components: { CaomeiCheckboxGroup }, template: '<CaomeiCheckboxGroup label="多选" :options="options" />', setup: () => ({ options }) } },
    { name: 'CaomeiCol', root: CaomeiCol, definition: { components: { CaomeiCol }, template: '<CaomeiCol :span="12">内容</CaomeiCol>' } },
    { name: 'CaomeiColorPicker', root: CaomeiColorPicker, definition: { components: { CaomeiColorPicker }, template: '<CaomeiColorPicker label="颜色" />' } },
    { name: 'CaomeiCombobox', root: CaomeiCombobox, requiredSelectors: ['[role="combobox"]'], definition: { components: { CaomeiCombobox }, template: '<CaomeiCombobox label="水果" :options="options" />', setup: () => ({ options }) } },
    { name: 'CaomeiConfirmDialog', root: CaomeiConfirmDialog, definition: ConfirmHost },
    { name: 'CaomeiDataTable', root: CaomeiDataTable, definition: { components: { CaomeiDataTable }, template: '<CaomeiDataTable :columns="columns" :data="rows" row-key="name" row-group-mode="subheader" group-rows-by="type" expandable-row-groups />', setup: () => ({ columns, rows }) }, requiredSelectors: ['.caomei-data-table__row-group-toggle'] },
    { name: 'CaomeiDataView', root: CaomeiDataView, definition: { components: { CaomeiDataView }, template: '<CaomeiDataView :items="[1, 2]"><template #list="{ items }"><p>{{ items.length }}</p></template></CaomeiDataView>' } },
    /*
     * 打开态的区间选择夹具：覆盖触发器（range 可访问名）与 portal 面板（dialog 名、日历名、端点属性）。
     * 单日期入口走 `CalendarRoot`（内联 `CaomeiCalendar` 夹具覆盖），区间入口走独立接线；
     * 单日期 DatePicker 面板与内联日历共用同一呈现层与可访问名接线，差异由组件单测覆盖。
     */
    {
        name: 'CaomeiDatePicker',
        root: CaomeiDatePicker,
        definition: { components: { CaomeiDatePicker }, template: '<CaomeiDatePicker selection-mode="range" :open="true" label="日期范围" :model-value="range" />', setup: () => ({ range }) },
        requiredSelectors: ['.caomei-date-picker__content', '[data-selection-start]'],
    },
    { name: 'CaomeiTimeline', root: CaomeiTimeline, definition: { components: { CaomeiTimeline, CaomeiTimelineItem }, template: '<CaomeiTimeline label="记录"><CaomeiTimelineItem title="一" content="内容" /></CaomeiTimeline>' } },
    { name: 'CaomeiTreeSelect', root: CaomeiTreeSelect, requiredSelectors: ['.caomei-tree-select__field'], definition: { components: { CaomeiTreeSelect }, template: '<CaomeiTreeSelect label="所属模块" :items="treeItems" />', setup: () => ({ treeItems: [{ id: 'a', label: '基础', children: [{ id: 'a-1', label: '按钮' }] }, { id: 'b', label: '数据展示' }] }) } },
    { name: 'CaomeiTree', root: CaomeiTree, requiredSelectors: ['[role="tree"]', '[role="treeitem"]', '[aria-expanded]', '[aria-disabled="true"]'], definition: { components: { CaomeiTree }, template: '<CaomeiTree label="组件目录" :items="treeItems" />', setup: () => ({ treeItems: [{ id: 'a', label: '基础', children: [{ id: 'a-1', label: '按钮' }] }, { id: 'b', label: '数据展示' }, { id: 'c', label: '禁用组', disabled: true }] }) } },
    { name: 'CaomeiTransfer', root: CaomeiTransfer, definition: { components: { CaomeiTransfer }, template: '<CaomeiTransfer label="权限" :data-source="options" />', setup: () => ({ options }) } },
    { name: 'CaomeiDescriptions', root: CaomeiDescriptions, definition: { components: { CaomeiDescriptions, CaomeiDescriptionsItem }, template: '<CaomeiDescriptions :columns="2" label-width="6rem"><CaomeiDescriptionsItem label="姓名">甲</CaomeiDescriptionsItem><CaomeiDescriptionsItem label="邮箱">a@example.com</CaomeiDescriptionsItem></CaomeiDescriptions>' } },
    { name: 'CaomeiDialog', root: CaomeiDialog, definition: { components: { CaomeiDialog }, template: '<CaomeiDialog :open="true" title="对话框"><p>内容</p></CaomeiDialog>' } },
    { name: 'CaomeiDivider', root: CaomeiDivider, definition: { components: { CaomeiDivider }, template: '<CaomeiDivider />' } },
    { name: 'CaomeiDrawer', root: CaomeiDrawer, definition: { components: { CaomeiDrawer }, template: '<CaomeiDrawer :open="true" title="抽屉"><p>内容</p></CaomeiDrawer>' } },
    { name: 'CaomeiDropdownMenu', root: CaomeiDropdownMenu, definition: { components: { CaomeiDropdownMenu, CaomeiDropdownMenuTrigger, CaomeiDropdownMenuContent }, template: '<CaomeiDropdownMenu><CaomeiDropdownMenuTrigger>菜单</CaomeiDropdownMenuTrigger><CaomeiDropdownMenuContent :model="[{ label: \'一\' }]" /></CaomeiDropdownMenu>' } },
    /*
     * 展开态审计单元：受控 `open` 驱动（实测展开后 500ms 内稳定保持）。覆盖面板内 8 个导出；
     * 分组内带 `CaomeiDropdownMenuLabel`（无标签分组已由组件层在槽内标签缺席时省略
     * `aria-labelledby`，见组件测试与治理记录）。
     * 不渲染触发器：触发器已由关闭态夹具覆盖，而 axe 对「`aria-haspopup` + `aria-controls`」
     * 恒判 needsReview（`controlsWithinPopup`，无法判定引用是否存在于页面），与取值正确与否无关。
     */
    {
        name: 'CaomeiDropdownMenuContent',
        root: CaomeiDropdownMenuContent,
        definition: {
            components: { CaomeiDropdownMenu, CaomeiDropdownMenuContent, CaomeiDropdownMenuGroup, CaomeiDropdownMenuItem, CaomeiDropdownMenuCheckboxItem, CaomeiDropdownMenuRadioGroup, CaomeiDropdownMenuRadioItem, CaomeiDropdownMenuLabel, CaomeiDropdownMenuSeparator },
            template: `<CaomeiDropdownMenu v-model:open="open">
              <CaomeiDropdownMenuContent>
                <CaomeiDropdownMenuLabel>标题</CaomeiDropdownMenuLabel>
                <CaomeiDropdownMenuItem>一</CaomeiDropdownMenuItem>
                <CaomeiDropdownMenuSeparator />
                <CaomeiDropdownMenuGroup>
                  <CaomeiDropdownMenuLabel>分组</CaomeiDropdownMenuLabel>
                  <CaomeiDropdownMenuCheckboxItem :model-value="true">勾选</CaomeiDropdownMenuCheckboxItem>
                </CaomeiDropdownMenuGroup>
                <CaomeiDropdownMenuRadioGroup model-value="a">
                  <CaomeiDropdownMenuLabel>单选组</CaomeiDropdownMenuLabel>
                  <CaomeiDropdownMenuRadioItem value="a">甲</CaomeiDropdownMenuRadioItem>
                  <CaomeiDropdownMenuRadioItem value="b">乙</CaomeiDropdownMenuRadioItem>
                </CaomeiDropdownMenuRadioGroup>
              </CaomeiDropdownMenuContent>
            </CaomeiDropdownMenu>`,
            setup: () => ({ open: ref(true) }),
        },
        requiredSelectors: ['[role="menu"]', '[role="menuitem"]', '[role="menuitemcheckbox"]', '[role="menuitemradio"]'],
    },
    { name: 'CaomeiFileUpload', root: CaomeiFileUpload, definition: { components: { CaomeiFileUpload }, template: '<CaomeiFileUpload label="上传" />' } },
    { name: 'CaomeiFloatLabel', root: CaomeiFloatLabel, definition: { components: { CaomeiFloatLabel, CaomeiInput }, template: '<CaomeiFloatLabel><CaomeiInput id="a11y-float" /><label for="a11y-float">名称</label></CaomeiFloatLabel>' } },
    { name: 'CaomeiForm', root: CaomeiForm, definition: { components: { CaomeiForm, CaomeiFormItem, CaomeiInput }, requiredSelectors: ['.caomei-form-item__error', '[role="alert"]'], template: '<CaomeiForm :errors="{ name: \'名称不能为空\' }"><CaomeiFormItem label="名称" name="name" hint="请输入名称" required><template #default="{ id, name, invalid, ...aria }"><CaomeiInput :id="id" :name="name" :invalid="invalid" v-bind="aria" /></template></CaomeiFormItem></CaomeiForm>' } },
    { name: 'CaomeiIcon', root: CaomeiIcon, definition: { components: { CaomeiIcon }, template: '<CaomeiIcon :icon="Bold" />', setup: () => ({ Bold }) } },
    { name: 'CaomeiImage', root: CaomeiImage, definition: { components: { CaomeiImage }, template: '<CaomeiImage src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="占位" />' } },
    { name: 'CaomeiInput', root: CaomeiInput, definition: { components: { CaomeiInput }, template: '<CaomeiInput label="姓名" placeholder="姓名" />' } },
    { name: 'CaomeiInputGroup', root: CaomeiInputGroup, definition: { components: { CaomeiInputGroup, CaomeiInput }, template: '<CaomeiInputGroup><CaomeiInput label="组合" /></CaomeiInputGroup>' } },
    { name: 'CaomeiInputNumber', root: CaomeiInputNumber, definition: { components: { CaomeiInputNumber }, template: '<CaomeiInputNumber label="数量" :model-value="2" controls />' } },
    { name: 'CaomeiInputOtp', root: CaomeiInputOtp, definition: { components: { CaomeiInputOtp }, template: '<CaomeiInputOtp label="验证码" :length="4" model-value="12" />' } },
    { name: 'CaomeiMenu', root: CaomeiMenu, definition: { components: { CaomeiMenu, CaomeiMenuItem, CaomeiSubMenu }, template: '<CaomeiMenu label="主导航"><CaomeiMenuItem href="#menu">概览</CaomeiMenuItem><CaomeiSubMenu label="设置"><CaomeiMenuItem href="#account">账户</CaomeiMenuItem></CaomeiSubMenu></CaomeiMenu>' } },
    { name: 'CaomeiMessage', root: CaomeiMessage, definition: { components: { CaomeiMessage }, template: '<CaomeiMessage title="提示" />' } },
    { name: 'CaomeiMultiSelect', root: CaomeiMultiSelect, definition: { components: { CaomeiMultiSelect }, template: '<CaomeiMultiSelect label="城市" :options="options" />', setup: () => ({ options }) } },
    { name: 'CaomeiNavBar', root: CaomeiNavBar, definition: { components: { CaomeiNavBar }, template: '<CaomeiNavBar title="设置" />' } },
    { name: 'CaomeiLanguageSwitcher', root: CaomeiLanguageSwitcher, definition: { components: { CaomeiLanguageSwitcher }, template: '<CaomeiLanguageSwitcher model-value="zh-CN" label="语言" :locales="[\'zh-CN\', \'en-US\']" />' } },
    { name: 'CaomeiNoticeBar', root: CaomeiNoticeBar, definition: { components: { CaomeiNoticeBar }, template: '<CaomeiNoticeBar tone="warning" closable>磁盘空间不足 10%</CaomeiNoticeBar>' } },
    {
        name: 'CaomeiNotificationPanel',
        root: CaomeiNotificationPanel,
        definition: {
            components: { CaomeiNotificationPanel },
            setup: () => ({ items: [{ id: 'n1', title: '构建完成', description: '主分支构建通过', time: '2 分钟前' }, { id: 'n2', title: '新的评论', time: '1 小时前', read: true }] }),
            template: '<CaomeiNotificationPanel :items="items" title="通知" label="通知中心" mark-all-label="全部已读" :open="true" />',
        },
        requiredSelectors: ['.caomei-notification-panel', '.caomei-notification-panel__item'],
    },
    { name: 'CaomeiPageHeader', root: CaomeiPageHeader, definition: { components: { CaomeiPageHeader }, template: '<CaomeiPageHeader title="项目概览" description="查看项目状态与最近动态"><template #breadcrumb>首页 / 项目</template><template #actions><button type="button">新建</button></template></CaomeiPageHeader>' } },
    { name: 'CaomeiSearchBar', root: CaomeiSearchBar, definition: { components: { CaomeiSearchBar }, template: '<CaomeiSearchBar model-value="季度报告" placeholder="搜索任务" />' } },
    { name: 'CaomeiPaginator', root: CaomeiPaginator, definition: { components: { CaomeiPaginator }, template: '<CaomeiPaginator :total="30" :rows="10" :page="1" />' } },
    { name: 'CaomeiPassword', root: CaomeiPassword, definition: { components: { CaomeiPassword }, template: '<CaomeiPassword label="密码" />' } },
    { name: 'CaomeiPopconfirm', root: CaomeiPopconfirm, definition: { components: { CaomeiPopconfirm }, template: '<CaomeiPopconfirm title="删除该项？" description="删除后无法恢复。" :open="true"><template #trigger>删除</template></CaomeiPopconfirm>' }, requiredSelectors: ['.caomei-popconfirm'] },
    { name: 'CaomeiPopover', root: CaomeiPopover, definition: { components: { CaomeiPopover, CaomeiPopoverTrigger, CaomeiPopoverContent }, template: '<CaomeiPopover><CaomeiPopoverTrigger>打开</CaomeiPopoverTrigger><CaomeiPopoverContent>面板</CaomeiPopoverContent></CaomeiPopover>' } },
    /*
     * 展开态审计单元：受控 `open` 在 happy-dom 下初始化即自关闭、不可稳定驱动（真实浏览器可开合），
     * 改以公开属性 `force-mount` 稳定渲染面板内容；面板三导出由此进入受检面（逐项判定见治理记录）。
     */
    {
        name: 'CaomeiPopoverContent',
        root: CaomeiPopoverContent,
        definition: {
            components: { CaomeiPopover, CaomeiPopoverTrigger, CaomeiPopoverContent, CaomeiPopoverArrow, CaomeiPopoverClose },
            template: `<CaomeiPopover>
              <CaomeiPopoverTrigger>打开</CaomeiPopoverTrigger>
              <CaomeiPopoverContent force-mount>
                <CaomeiPopoverArrow :width="8" :height="4" />
                面板
                <CaomeiPopoverClose>关闭</CaomeiPopoverClose>
              </CaomeiPopoverContent>
            </CaomeiPopover>`,
        },
        requiredSelectors: ['.caomei-popover__content'],
    },
    {
        name: 'CaomeiPicker',
        root: CaomeiPicker,
        definition: {
            components: { CaomeiPicker },
            template: '<CaomeiPicker label="地区选择" :columns="pickerColumns" :model-value="[\'zj\', \'hz\']" />',
            setup: () => ({
                pickerColumns: [
                    { label: '省份', options: [{ label: '浙江', value: 'zj' }, { label: '江苏', value: 'js' }] },
                    { label: '城市', options: [{ label: '杭州', value: 'hz' }, { label: '南京', value: 'nj' }] },
                ],
            }),
        },
        requiredSelectors: ['.caomei-picker', '.caomei-picker__column', '.caomei-picker__option'],
    },
    { name: 'CaomeiProgressBar', root: CaomeiProgressBar, definition: { components: { CaomeiProgressBar }, template: '<CaomeiProgressBar :value="40" />' } },
    { name: 'CaomeiProgressSpinner', root: CaomeiProgressSpinner, definition: { components: { CaomeiProgressSpinner }, template: '<CaomeiProgressSpinner />' } },
    { name: 'CaomeiRating', root: CaomeiRating, definition: { components: { CaomeiRating }, template: '<CaomeiRating label="评分" :model-value="3" />' } },
    { name: 'CaomeiResult', root: CaomeiResult, definition: { components: { CaomeiResult }, template: '<CaomeiResult status="success" title="操作完成" description="数据已保存。" />' } },
    { name: 'CaomeiRadioGroup', root: CaomeiRadioGroup, definition: { components: { CaomeiRadioGroup, CaomeiRadioButton }, template: '<CaomeiRadioGroup label="单选" model-value="a"><CaomeiRadioButton value="a">甲</CaomeiRadioButton><CaomeiRadioButton value="b">乙</CaomeiRadioButton></CaomeiRadioGroup>' } },
    { name: 'CaomeiChart', root: CaomeiChart, definition: { components: { CaomeiChart }, template: '<CaomeiChart label="月度趋势" height="12rem" :option="option" />', setup: () => ({ option: chartOption }) } },
    { name: 'CaomeiRichTextEditor', root: CaomeiRichTextEditor, definition: { components: { CaomeiRichTextEditor }, template: '<CaomeiRichTextEditor label="正文" :model-value="content" />', setup: () => ({ content: '# 标题' }) } },
    { name: 'CaomeiRow', root: CaomeiRow, definition: { components: { CaomeiRow, CaomeiCol }, template: '<CaomeiRow :gutter="16"><CaomeiCol :span="12">甲</CaomeiCol><CaomeiCol :span="12">乙</CaomeiCol></CaomeiRow>' } },
    { name: 'CaomeiSelect', root: CaomeiSelect, definition: { components: { CaomeiSelect }, template: '<CaomeiSelect label="城市" :options="options" />', setup: () => ({ options }) } },
    { name: 'CaomeiSelectButton', root: CaomeiSelectButton, definition: { components: { CaomeiSelectButton }, template: '<CaomeiSelectButton label="分段" :options="options" model-value="a" />', setup: () => ({ options }) } },
    /*
     * 展开态审计单元：Select 面板在 happy-dom 下无法稳定展开（点击不展开、无 `force-mount` 透传），
     * 但该导出可独立稳定渲染 → 以独立形态受检（逐项判定见治理记录）。
     */
    {
        name: 'CaomeiSelectGroup',
        root: CaomeiSelectGroup,
        definition: {
            components: { CaomeiSelectGroup },
            template: '<CaomeiSelectGroup label="热门">内容</CaomeiSelectGroup>',
        },
        requiredSelectors: ['.caomei-select-group'],
    },
    { name: 'CaomeiSkeleton', root: CaomeiSkeleton, definition: { components: { CaomeiSkeleton }, template: '<CaomeiSkeleton />' } },
    { name: 'CaomeiStatistic', root: CaomeiStatistic, definition: { components: { CaomeiStatistic }, template: '<CaomeiStatistic label="本月收入" :value="1234567.891" :precision="2" prefix="¥" suffix="元" />' }, requiredSelectors: ['.caomei-statistic__value[role="group"]', '.caomei-statistic__label'] },
    { name: 'CaomeiCountdown', root: CaomeiCountdown, definition: { components: { CaomeiCountdown }, template: '<CaomeiCountdown :target="target" label="距离结束" />', setup: () => ({ target: Date.now() + 3600_000 }) }, requiredSelectors: ['[role="timer"]'] },
    { name: 'CaomeiSlider', root: CaomeiSlider, definition: { components: { CaomeiSlider }, template: '<CaomeiSlider label="滑块" :model-value="3" />' } },
    { name: 'CaomeiSplitButton', root: CaomeiSplitButton, definition: { components: { CaomeiSplitButton }, template: '<CaomeiSplitButton label="操作" :items="[{ label: \'一\' }]" />' } },
    { name: 'CaomeiStepper', root: CaomeiStepper, definition: { components: { CaomeiStepper, CaomeiStepperList, CaomeiStepperItem, CaomeiStepperTrigger, CaomeiStepperIndicator, CaomeiStepperTitle, CaomeiStepperDescription, CaomeiStepperSeparator }, template: '<CaomeiStepper :model-value="1"><CaomeiStepperList><CaomeiStepperItem :step="1"><CaomeiStepperTrigger><CaomeiStepperIndicator>1</CaomeiStepperIndicator><CaomeiStepperTitle>账户</CaomeiStepperTitle><CaomeiStepperDescription>填写登录信息</CaomeiStepperDescription></CaomeiStepperTrigger><CaomeiStepperSeparator /></CaomeiStepperItem><CaomeiStepperItem :step="2"><CaomeiStepperTrigger><CaomeiStepperIndicator>2</CaomeiStepperIndicator><CaomeiStepperTitle>资料</CaomeiStepperTitle><CaomeiStepperDescription>补充个人资料</CaomeiStepperDescription></CaomeiStepperTrigger></CaomeiStepperItem></CaomeiStepperList></CaomeiStepper>' } },
    { name: 'CaomeiSticky', root: CaomeiSticky, definition: { components: { CaomeiSticky }, template: '<CaomeiSticky :offset="8"><span>吸顶工具栏</span></CaomeiSticky>' }, requiredSelectors: ['.caomei-sticky'] },
    { name: 'CaomeiSwitch', root: CaomeiSwitch, definition: { components: { CaomeiSwitch }, template: '<CaomeiSwitch label="开关" />' } },
    { name: 'CaomeiTabs', root: CaomeiTabs, definition: { components: { CaomeiTabs, CaomeiTabList, CaomeiTabTrigger, CaomeiTabContent }, template: '<CaomeiTabs model-value="a"><CaomeiTabList><CaomeiTabTrigger value="a">甲</CaomeiTabTrigger></CaomeiTabList><CaomeiTabContent value="a">内容</CaomeiTabContent></CaomeiTabs>' } },
    {
        name: 'CaomeiTreeVirtualizer',
        root: CaomeiTreeVirtualizer,
        definition: {
            components: { CaomeiTreeVirtualizer },
            template: '<CaomeiTreeVirtualizer label="虚拟树" height="12rem" :items="virtualItems" />',
            setup: () => ({
                virtualItems: Array.from({ length: 30 }, (_, index) => ({ id: `n-${index}`, label: `节点 ${index}` })),
            }),
        },
        requiredSelectors: ['.caomei-tree-virtualizer', '[data-reka-virtualizer]'],
    },
    {
        name: 'CaomeiVirtualList',
        root: CaomeiVirtualList,
        definition: {
            components: { CaomeiVirtualList },
            template: '<CaomeiVirtualList aria-label="虚拟列表" height="12rem" :items="virtualItems" :item-height="32"><template #default="{ item }"><span>{{ item }}</span></template></CaomeiVirtualList>',
            setup: () => ({
                virtualItems: Array.from({ length: 30 }, (_, index) => `条目 ${index}`),
            }),
        },
        requiredSelectors: ['.caomei-virtual-list', '[data-reka-virtualizer]'],
    },
    { name: 'CaomeiTag', root: CaomeiTag, definition: { components: { CaomeiTag }, template: '<CaomeiTag>标签</CaomeiTag>' } },
    {
        name: 'CaomeiTagGroup',
        root: CaomeiTagGroup,
        definition: {
            components: { CaomeiTagGroup, CaomeiTagGroupItem, CaomeiTagGroupItemText, CaomeiTagGroupItemDelete },
            template: '<CaomeiTagGroup :model-value="[\'前端\']" selection-mode="multiple"><CaomeiTagGroupItem value="前端"><CaomeiTagGroupItemText>前端</CaomeiTagGroupItemText><CaomeiTagGroupItemDelete label="移除 前端"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" fill="none" /></svg></CaomeiTagGroupItemDelete></CaomeiTagGroupItem><CaomeiTagGroupItem value="后端"><CaomeiTagGroupItemText>后端</CaomeiTagGroupItemText><CaomeiTagGroupItemDelete label="移除 后端"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" fill="none" /></svg></CaomeiTagGroupItemDelete></CaomeiTagGroupItem><CaomeiTagGroupItem value="设计" disabled><CaomeiTagGroupItemText>设计</CaomeiTagGroupItemText></CaomeiTagGroupItem></CaomeiTagGroup>',
        },
        requiredSelectors: ['.caomei-tag-group', '.caomei-tag-group__item', '.caomei-tag-group__text', '.caomei-tag-group__delete'],
    },
    { name: 'CaomeiTagsInput', root: CaomeiTagsInput, definition: { components: { CaomeiTagsInput }, template: '<CaomeiTagsInput label="标签" :model-value="tags" />', setup: () => ({ tags: ['React'] }) } },
    { name: 'CaomeiTextarea', root: CaomeiTextarea, definition: { components: { CaomeiTextarea }, template: '<CaomeiTextarea label="备注" placeholder="备注" />' } },
    { name: 'CaomeiTimePicker', root: CaomeiTimePicker, definition: { components: { CaomeiTimePicker }, template: '<CaomeiTimePicker label="时间" mode="both" :model-value="time" />', setup: () => ({ time: new Date(2026, 0, 1, 9, 30, 0) }) } },
    { name: 'CaomeiToastProvider', root: CaomeiToastProvider, definition: ToastHost },
    { name: 'CaomeiToggleButton', root: CaomeiToggleButton, definition: { components: { CaomeiToggleButton }, template: '<CaomeiToggleButton label="固定">固定</CaomeiToggleButton>' } },
    /* 移动端壳层 / 操作与空态：本批追加，位置保持在本批新增段内便于对照变更集 */
    { name: 'CaomeiCellGroup', root: CaomeiCellGroup, definition: { components: { CaomeiCellGroup, CaomeiCell }, template: '<CaomeiCellGroup title="账户设置"><CaomeiCell title="个人资料" description="头像、昵称与简介" value="已完善" arrow /><CaomeiCell as="button" title="消息通知" value="开启" /></CaomeiCellGroup>' } },
    { name: 'CaomeiCollapsible', root: CaomeiCollapsible, definition: { components: { CaomeiCollapsible }, template: '<CaomeiCollapsible label="高级设置" open><template #trigger>高级设置</template>面板内容</CaomeiCollapsible>' } },
    { name: 'CaomeiTabbar', root: CaomeiTabbar, definition: { components: { CaomeiTabbar, CaomeiTabbarItem }, template: '<CaomeiTabbar label="主导航"><CaomeiTabbarItem value="home" label="首页" /><CaomeiTabbarItem value="me" label="我的" badge="5" /></CaomeiTabbar>' } },
    {
        name: 'CaomeiActionSheet',
        root: CaomeiActionSheet,
        definition: {
            components: { CaomeiActionSheet },
            template: '<CaomeiActionSheet :open="true" title="更多操作" :groups="[{ items: [{ label: \'复制链接\', value: \'copy\' }, { label: \'删除项目\', value: \'delete\', danger: true }] }]" />',
        },
        requiredSelectors: ['.caomei-action-sheet', '.caomei-action-sheet__cancel'],
    },
    { name: 'CaomeiDragSort', root: CaomeiDragSort, definition: { components: { CaomeiDragSort }, setup: () => ({ items: ['A', 'B'] }), template: '<CaomeiDragSort :model-value="items"><template #default="{ item }">{{ item }}</template></CaomeiDragSort>' } },
    { name: 'CaomeiInfiniteScroll', root: CaomeiInfiniteScroll, definition: { components: { CaomeiInfiniteScroll }, template: '<CaomeiInfiniteScroll :finished="true"><p>列表内容</p></CaomeiInfiniteScroll>' } },
    { name: 'CaomeiList', root: CaomeiList, definition: { components: { CaomeiList }, template: '<CaomeiList title="最近任务"><p>任务一</p></CaomeiList>' } },
    { name: 'CaomeiPullRefresh', root: CaomeiPullRefresh, definition: { components: { CaomeiPullRefresh }, template: '<CaomeiPullRefresh><p>可滚动内容</p></CaomeiPullRefresh>' } },
    { name: 'CaomeiPinchZoom', root: CaomeiPinchZoom, definition: { components: { CaomeiPinchZoom }, template: '<CaomeiPinchZoom src="/demo.png" alt="示例图片" />' }, requiredSelectors: ['.caomei-pinch-zoom__stage', '.caomei-pinch-zoom__button'] },
    { name: 'CaomeiSwipeAction', root: CaomeiSwipeAction, definition: { components: { CaomeiSwipeAction }, template: '<CaomeiSwipeAction :open="true" :action-width="72"><div>任务内容</div><template #start><button type="button">完成</button></template><template #end><button type="button">删除</button></template></CaomeiSwipeAction>' } },
    { name: 'CaomeiEmpty', root: CaomeiEmpty, definition: { components: { CaomeiEmpty }, template: '<CaomeiEmpty title="还没有任何项目" description="创建第一个项目后，它会出现在这里。" />' } },
    {
        name: 'CaomeiEditable',
        root: CaomeiEditable,
        definition: {
            components: {
                CaomeiEditable,
                CaomeiEditableArea,
                CaomeiEditablePreview,
                CaomeiEditableInput,
                CaomeiEditableEditTrigger,
                CaomeiEditableSubmitTrigger,
                CaomeiEditableCancelTrigger,
            },
            template: '<CaomeiEditable :model-value="\'可编辑标题\'"><CaomeiEditableArea><CaomeiEditablePreview /><CaomeiEditableInput label="可编辑标题" /><CaomeiEditableEditTrigger>编辑</CaomeiEditableEditTrigger><CaomeiEditableSubmitTrigger>提交</CaomeiEditableSubmitTrigger><CaomeiEditableCancelTrigger>取消</CaomeiEditableCancelTrigger></CaomeiEditableArea></CaomeiEditable>',
        },
        requiredSelectors: ['.caomei-editable', '.caomei-editable__preview', '.caomei-editable__input'],
    },
    { name: 'CaomeiToolbar', root: CaomeiToolbar, definition: { components: { CaomeiToolbar, CaomeiToolbarButton, CaomeiToolbarLink, CaomeiToolbarSeparator, CaomeiToolbarToggleGroup, CaomeiToolbarToggleItem, CaomeiIcon }, template: '<CaomeiToolbar label="格式"><CaomeiToolbarButton label="加粗"><CaomeiIcon :icon="Bold" /></CaomeiToolbarButton><CaomeiToolbarSeparator /><CaomeiToolbarLink href="/guide/getting-started" label="帮助">帮助</CaomeiToolbarLink><CaomeiToolbarToggleGroup v-model="format" type="multiple" label="文本格式"><CaomeiToolbarToggleItem value="bold" label="加粗"><CaomeiIcon :icon="Bold" /></CaomeiToolbarToggleItem></CaomeiToolbarToggleGroup></CaomeiToolbar>', setup: () => ({ Bold, format: ref(['bold']) }) } },
    /* 工具提示：夹具自带 Provider，覆盖「Provider 存在时沿用上层配置」的主路径（缺失时由根组件内建兜底）。 */
    { name: 'CaomeiTooltip', root: CaomeiTooltip, definition: { components: { CaomeiTooltipProvider, CaomeiTooltip, CaomeiTooltipTrigger, CaomeiTooltipContent }, template: '<CaomeiTooltipProvider><CaomeiTooltip><CaomeiTooltipTrigger aria-label="扫描范围">扫描范围</CaomeiTooltipTrigger><CaomeiTooltipContent>扫描范围为所选仓库的全部开放依赖告警。</CaomeiTooltipContent></CaomeiTooltip></CaomeiTooltipProvider>' } },
    /*
     * 展开态审计单元：受控 `open` 在 happy-dom 下不可稳定驱动，改以公开属性 `force-mount`
     * 稳定渲染面板内容；面板内两导出（内容 / 箭头）由此进入受检面。可访问描述元素
     * （`role="tooltip"`，id 即触发器 `aria-describedby` 的指向）随之渲染。
     */
    {
        name: 'CaomeiTooltipContent',
        root: CaomeiTooltipContent,
        definition: {
            components: { CaomeiTooltipProvider, CaomeiTooltip, CaomeiTooltipTrigger, CaomeiTooltipContent, CaomeiTooltipArrow },
            template: '<CaomeiTooltipProvider><CaomeiTooltip><CaomeiTooltipTrigger aria-label="扫描范围">扫描范围</CaomeiTooltipTrigger><CaomeiTooltipContent force-mount><span>扫描范围</span><CaomeiTooltipArrow /></CaomeiTooltipContent></CaomeiTooltip></CaomeiTooltipProvider>',
        },
        requiredSelectors: ['.caomei-tooltip__content', '[role="tooltip"]'],
    },
    /*
      引导浮层经 Teleport 挂到 body：受检对象是遮罩根与卡片本身，
      步骤内容走默认插槽（与文档示例同形态），不依赖目标元素的真实布局。
    */
    {
        name: 'CaomeiTour',
        root: CaomeiTour,
        definition: {
            components: { CaomeiTour },
            template: '<CaomeiTour :steps="[{ title: \'欢迎\', description: \'先看这里再开始\' }, { title: \'第二步\' }]" />',
        },
        requiredSelectors: ['.caomei-tour', '[role="dialog"]', '.caomei-tour__card'],
    },
    /*
      二维码内核（直接依赖）按需加载：受检对象是容器与图片的可访问名，
      编码在挂载后异步完成，故关键元素只取容器（图片由组件单测覆盖）。
    */
    {
        name: 'CaomeiQRCode',
        root: CaomeiQRCode,
        definition: {
            components: { CaomeiQRCode },
            template: '<CaomeiQRCode value="https://example.com" label="示例二维码" />',
        },
        requiredSelectors: ['.caomei-qrcode'],
    },
    { name: 'CaomeiContextMenu', root: CaomeiContextMenu, definition: { components: { CaomeiContextMenu, CaomeiContextMenuTrigger, CaomeiContextMenuContent }, template: '<CaomeiContextMenu><CaomeiContextMenuTrigger>右键区域</CaomeiContextMenuTrigger><CaomeiContextMenuContent :model="[{ label: \'一\' }]" /></CaomeiContextMenu>' } },
    {
        name: 'CaomeiContextMenuContent',
        root: CaomeiContextMenuContent,
        definition: {
            components: { CaomeiContextMenu, CaomeiContextMenuContent, CaomeiContextMenuGroup, CaomeiContextMenuItem, CaomeiContextMenuLabel, CaomeiContextMenuSeparator },
            setup: () => ({ open: ref(true) }),
            template: `<CaomeiContextMenu v-model:open="open">
              <CaomeiContextMenuContent>
                <CaomeiContextMenuItem>查看</CaomeiContextMenuItem>
                <CaomeiContextMenuSeparator />
                <CaomeiContextMenuGroup>
                  <CaomeiContextMenuLabel>操作</CaomeiContextMenuLabel>
                  <CaomeiContextMenuItem shortcut="⌘C">复制</CaomeiContextMenuItem>
                  <CaomeiContextMenuItem danger>删除</CaomeiContextMenuItem>
                </CaomeiContextMenuGroup>
              </CaomeiContextMenuContent>
            </CaomeiContextMenu>`,
        },
        requiredSelectors: ['.caomei-context-menu__content', '.caomei-context-menu__separator'],
    },
    { name: 'CaomeiSplitter', root: CaomeiSplitter, definition: { components: { CaomeiSplitter, CaomeiSplitterPanel, CaomeiSplitterResizeHandle }, template: '<CaomeiSplitter style="height: 120px"><CaomeiSplitterPanel>左</CaomeiSplitterPanel><CaomeiSplitterResizeHandle /><CaomeiSplitterPanel>右</CaomeiSplitterPanel></CaomeiSplitter>' }, requiredSelectors: ['.caomei-splitter', '.caomei-splitter__handle'] },
    { name: 'CaomeiHoverCard', root: CaomeiHoverCard, definition: { components: { CaomeiHoverCard, CaomeiHoverCardTrigger, CaomeiHoverCardContent, CaomeiHoverCardArrow }, template: '<CaomeiHoverCard :open="true"><CaomeiHoverCardTrigger>悬停查看</CaomeiHoverCardTrigger><CaomeiHoverCardContent>卡片的说明内容<CaomeiHoverCardArrow /></CaomeiHoverCardContent></CaomeiHoverCard>' }, requiredSelectors: ['.caomei-hover-card__trigger', '.caomei-hover-card__content'] },
    { name: 'CaomeiNavigationMenu', root: CaomeiNavigationMenu, definition: { components: { CaomeiNavigationMenu, CaomeiNavigationMenuTrigger, CaomeiNavigationMenuContent, CaomeiNavigationMenuLink }, template: '<CaomeiNavigationMenu aria-label="主导航" model-value="docs"><CaomeiNavigationMenuTrigger value="docs">文档<template #content><CaomeiNavigationMenuContent><CaomeiNavigationMenuLink href="#">快速上手</CaomeiNavigationMenuLink></CaomeiNavigationMenuContent></template></CaomeiNavigationMenuTrigger></CaomeiNavigationMenu>' }, requiredSelectors: ['.caomei-navigation-menu', '.caomei-navigation-menu__trigger', '.caomei-navigation-menu__content', '.caomei-navigation-menu__link'] },
    { name: 'CaomeiMenubar', root: CaomeiMenubar, definition: { components: { CaomeiMenubar, CaomeiMenubarMenu, CaomeiMenubarTrigger, CaomeiMenubarContent, CaomeiMenubarItem }, template: '<CaomeiMenubar><CaomeiMenubarMenu value="file"><CaomeiMenubarTrigger>文件</CaomeiMenubarTrigger><CaomeiMenubarContent force-mount><CaomeiMenubarItem>新建</CaomeiMenubarItem><CaomeiMenubarItem disabled>删除</CaomeiMenubarItem></CaomeiMenubarContent></CaomeiMenubarMenu></CaomeiMenubar>' }, requiredSelectors: ['.caomei-menubar', '.caomei-menubar__trigger', '.caomei-menubar__content', '.caomei-menubar__item'] },
    { name: 'CaomeiWatermark', root: CaomeiWatermark, definition: { components: { CaomeiWatermark }, template: '<CaomeiWatermark content="内部资料"><span>正文</span></CaomeiWatermark>' }, requiredSelectors: ['.caomei-watermark', '.caomei-watermark__overlay'] },
    { name: 'CaomeiCarousel', root: CaomeiCarousel, definition: { components: { CaomeiCarousel, CaomeiCarouselSlide }, template: '<CaomeiCarousel label="相册"><CaomeiCarouselSlide>第一页</CaomeiCarouselSlide><CaomeiCarouselSlide>第二页</CaomeiCarouselSlide></CaomeiCarousel>' }, requiredSelectors: ['.caomei-carousel', '.caomei-carousel__slide'] },
    { name: 'CaomeiAnchor', root: CaomeiAnchor, definition: { components: { CaomeiAnchor }, template: '<div><CaomeiAnchor :items="[{ key: \'a\', title: \'第一节\' }, { key: \'b\', title: \'第二节\' }]" /><h2 id="a">第一节</h2><h2 id="b">第二节</h2></div>' }, requiredSelectors: ['.caomei-anchor', '.caomei-anchor__link'] },
    /* `always` 形态下提示接线恒常存在，元素自身即受检对象（`auto` 在无布局的环境里不挂载提示）。 */
    {
        name: 'CaomeiTooltipText',
        root: CaomeiTooltipText,
        definition: {
            components: { CaomeiTooltipText },
            template: '<CaomeiTooltipText mode="always" content="完整文本">被截断的文本</CaomeiTooltipText>',
        },
        requiredSelectors: ['.caomei-tooltip-text'],
    },
]

/**
 * 由夹具组合渲染、但不作为夹具根组件的对外导出（**运行期断言**：对应夹具确实渲染了该组件，
 * 而非仅在模板里登记名字）。
 */
export const COVERED_BY_FIXTURE: { name: string, component: unknown, fixture: string }[] = [
    { name: 'CaomeiFormItem', component: CaomeiFormItem, fixture: 'CaomeiForm' },
    { name: 'CaomeiDescriptionsItem', component: CaomeiDescriptionsItem, fixture: 'CaomeiDescriptions' },
    { name: 'CaomeiTimelineItem', component: CaomeiTimelineItem, fixture: 'CaomeiTimeline' },
    { name: 'CaomeiAccordionItem', component: CaomeiAccordionItem, fixture: 'CaomeiAccordion' },
    { name: 'CaomeiBreadcrumbItem', component: CaomeiBreadcrumbItem, fixture: 'CaomeiBreadcrumb' },
    { name: 'CaomeiMenuItem', component: CaomeiMenuItem, fixture: 'CaomeiMenu' },
    { name: 'CaomeiSubMenu', component: CaomeiSubMenu, fixture: 'CaomeiMenu' },
    { name: 'CaomeiRadioButton', component: CaomeiRadioButton, fixture: 'CaomeiRadioGroup' },
    { name: 'CaomeiTabList', component: CaomeiTabList, fixture: 'CaomeiTabs' },
    { name: 'CaomeiTabTrigger', component: CaomeiTabTrigger, fixture: 'CaomeiTabs' },
    { name: 'CaomeiTabContent', component: CaomeiTabContent, fixture: 'CaomeiTabs' },
    { name: 'CaomeiCell', component: CaomeiCell, fixture: 'CaomeiCellGroup' },
    { name: 'CaomeiTabbarItem', component: CaomeiTabbarItem, fixture: 'CaomeiTabbar' },
    { name: 'CaomeiToolbarButton', component: CaomeiToolbarButton, fixture: 'CaomeiToolbar' },
    { name: 'CaomeiToolbarLink', component: CaomeiToolbarLink, fixture: 'CaomeiToolbar' },
    { name: 'CaomeiToolbarSeparator', component: CaomeiToolbarSeparator, fixture: 'CaomeiToolbar' },
    { name: 'CaomeiToolbarToggleGroup', component: CaomeiToolbarToggleGroup, fixture: 'CaomeiToolbar' },
    { name: 'CaomeiToolbarToggleItem', component: CaomeiToolbarToggleItem, fixture: 'CaomeiToolbar' },
    { name: 'CaomeiStepperList', component: CaomeiStepperList, fixture: 'CaomeiStepper' },
    { name: 'CaomeiStepperItem', component: CaomeiStepperItem, fixture: 'CaomeiStepper' },
    { name: 'CaomeiStepperTrigger', component: CaomeiStepperTrigger, fixture: 'CaomeiStepper' },
    { name: 'CaomeiStepperIndicator', component: CaomeiStepperIndicator, fixture: 'CaomeiStepper' },
    { name: 'CaomeiStepperTitle', component: CaomeiStepperTitle, fixture: 'CaomeiStepper' },
    { name: 'CaomeiStepperDescription', component: CaomeiStepperDescription, fixture: 'CaomeiStepper' },
    { name: 'CaomeiStepperSeparator', component: CaomeiStepperSeparator, fixture: 'CaomeiStepper' },
    { name: 'CaomeiDropdownMenuTrigger', component: CaomeiDropdownMenuTrigger, fixture: 'CaomeiDropdownMenu' },
    { name: 'CaomeiPopoverTrigger', component: CaomeiPopoverTrigger, fixture: 'CaomeiPopover' },
    { name: 'CaomeiDropdownMenuGroup', component: CaomeiDropdownMenuGroup, fixture: 'CaomeiDropdownMenuContent' },
    { name: 'CaomeiDropdownMenuItem', component: CaomeiDropdownMenuItem, fixture: 'CaomeiDropdownMenuContent' },
    { name: 'CaomeiDropdownMenuCheckboxItem', component: CaomeiDropdownMenuCheckboxItem, fixture: 'CaomeiDropdownMenuContent' },
    { name: 'CaomeiDropdownMenuRadioGroup', component: CaomeiDropdownMenuRadioGroup, fixture: 'CaomeiDropdownMenuContent' },
    { name: 'CaomeiDropdownMenuRadioItem', component: CaomeiDropdownMenuRadioItem, fixture: 'CaomeiDropdownMenuContent' },
    { name: 'CaomeiDropdownMenuLabel', component: CaomeiDropdownMenuLabel, fixture: 'CaomeiDropdownMenuContent' },
    { name: 'CaomeiDropdownMenuSeparator', component: CaomeiDropdownMenuSeparator, fixture: 'CaomeiDropdownMenuContent' },
    { name: 'CaomeiPopoverArrow', component: CaomeiPopoverArrow, fixture: 'CaomeiPopoverContent' },
    { name: 'CaomeiPopoverClose', component: CaomeiPopoverClose, fixture: 'CaomeiPopoverContent' },
    { name: 'CaomeiTooltipTrigger', component: CaomeiTooltipTrigger, fixture: 'CaomeiTooltip' },
    { name: 'CaomeiContextMenuTrigger', component: CaomeiContextMenuTrigger, fixture: 'CaomeiContextMenu' },
    { name: 'CaomeiContextMenuItem', component: CaomeiContextMenuItem, fixture: 'CaomeiContextMenuContent' },
    { name: 'CaomeiContextMenuSeparator', component: CaomeiContextMenuSeparator, fixture: 'CaomeiContextMenuContent' },
    { name: 'CaomeiContextMenuLabel', component: CaomeiContextMenuLabel, fixture: 'CaomeiContextMenuContent' },
    { name: 'CaomeiContextMenuGroup', component: CaomeiContextMenuGroup, fixture: 'CaomeiContextMenuContent' },
    { name: 'CaomeiHoverCardTrigger', component: CaomeiHoverCardTrigger, fixture: 'CaomeiHoverCard' },
    { name: 'CaomeiHoverCardContent', component: CaomeiHoverCardContent, fixture: 'CaomeiHoverCard' },
    { name: 'CaomeiHoverCardArrow', component: CaomeiHoverCardArrow, fixture: 'CaomeiHoverCard' },
    { name: 'CaomeiNavigationMenuTrigger', component: CaomeiNavigationMenuTrigger, fixture: 'CaomeiNavigationMenu' },
    { name: 'CaomeiNavigationMenuContent', component: CaomeiNavigationMenuContent, fixture: 'CaomeiNavigationMenu' },
    { name: 'CaomeiNavigationMenuLink', component: CaomeiNavigationMenuLink, fixture: 'CaomeiNavigationMenu' },
    { name: 'CaomeiMenubarTrigger', component: CaomeiMenubarTrigger, fixture: 'CaomeiMenubar' },
    { name: 'CaomeiMenubarContent', component: CaomeiMenubarContent, fixture: 'CaomeiMenubar' },
    { name: 'CaomeiMenubarItem', component: CaomeiMenubarItem, fixture: 'CaomeiMenubar' },
    { name: 'CaomeiCarouselSlide', component: CaomeiCarouselSlide, fixture: 'CaomeiCarousel' },
    { name: 'CaomeiSplitterPanel', component: CaomeiSplitterPanel, fixture: 'CaomeiSplitter' },
    { name: 'CaomeiSplitterResizeHandle', component: CaomeiSplitterResizeHandle, fixture: 'CaomeiSplitter' },
    { name: 'CaomeiPickerColumn', component: CaomeiPickerColumn, fixture: 'CaomeiPicker' },
    { name: 'CaomeiTagGroupItem', component: CaomeiTagGroupItem, fixture: 'CaomeiTagGroup' },
    { name: 'CaomeiTagGroupItemText', component: CaomeiTagGroupItemText, fixture: 'CaomeiTagGroup' },
    { name: 'CaomeiTagGroupItemDelete', component: CaomeiTagGroupItemDelete, fixture: 'CaomeiTagGroup' },
    { name: 'CaomeiEditableArea', component: CaomeiEditableArea, fixture: 'CaomeiEditable' },
    { name: 'CaomeiEditablePreview', component: CaomeiEditablePreview, fixture: 'CaomeiEditable' },
    { name: 'CaomeiEditableInput', component: CaomeiEditableInput, fixture: 'CaomeiEditable' },
    { name: 'CaomeiEditableEditTrigger', component: CaomeiEditableEditTrigger, fixture: 'CaomeiEditable' },
    { name: 'CaomeiEditableSubmitTrigger', component: CaomeiEditableSubmitTrigger, fixture: 'CaomeiEditable' },
    { name: 'CaomeiEditableCancelTrigger', component: CaomeiEditableCancelTrigger, fixture: 'CaomeiEditable' },
    { name: 'CaomeiTooltipArrow', component: CaomeiTooltipArrow, fixture: 'CaomeiTooltipContent' },
]

/**
 * **不可稳定驱动**、维持登记 + 触发点的对外导出（逐条登记理由，避免静默豁免）。
 *
 * 当前为空：12 个面板内导出已逐项判定可稳定驱动（受控 `open` / `force-mount` / 独立渲染三种形态，
 * 判定与实测证据见治理记录），全部转入夹具受检面。新增此类条目时必须登记理由与触发点。
 */
export const INTERACTION_ONLY_EXPORTS: { name: string, reason: string }[] = []

/** 不渲染自有 DOM 的对外导出（逐条登记理由，避免静默豁免）。 */
export const EXCLUDED_COMPONENTS: { name: string, reason: string }[] = [
    { name: 'CaomeiMenubarMenu', reason: '不渲染自有 DOM（仅 provide 菜单上下文并透传插槽），审计对象是兄弟触发器与面板' },
    { name: 'CaomeiConfigProvider', reason: '不渲染自有 DOM（仅 provide 上下文并透传插槽），单独挂载时审计对象是插槽内容而非组件本身' },
    { name: 'CaomeiTooltipProvider', reason: '不渲染自有 DOM（仅 provide 工具提示上下文并透传插槽），单独挂载时审计对象是插槽内容而非组件本身' },
]

/** 受检审计单元规模（新增 / 删除夹具必须同步此预算，使受检面变化在 diff 中显式可见）。 */
export const A11Y_FIXTURE_BUDGET = 111
