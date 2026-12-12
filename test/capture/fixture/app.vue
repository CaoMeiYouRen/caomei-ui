<script setup lang="ts">
import { reactive, ref } from 'vue'
import { Search } from '@lucide/vue'
import {
    CaomeiAutoComplete,
    CaomeiBadge,
    CaomeiButton,
    CaomeiButtonGroup,
    CaomeiCalendar,
    CaomeiCard,
    CaomeiCheckbox,
    CaomeiCheckboxGroup,
    CaomeiCol,
    CaomeiCombobox,
    CaomeiColorPicker,
    CaomeiConfirmDialog,
    CaomeiDataTable,
    CaomeiDatePicker,
    CaomeiDialog,
    CaomeiDrawer,
    CaomeiDropdownMenu,
    CaomeiDropdownMenuContent,
    CaomeiDropdownMenuLabel,
    CaomeiDropdownMenuRadioGroup,
    CaomeiDropdownMenuRadioItem,
    CaomeiDropdownMenuTrigger,
    CaomeiFloatLabel,
    CaomeiForm,
    CaomeiFormItem,
    CaomeiInput,
    CaomeiInputGroup,
    CaomeiInputNumber,
    CaomeiMessage,
    CaomeiMultiSelect,
    CaomeiPaginator,
    CaomeiPassword,
    CaomeiPopover,
    CaomeiPopoverContent,
    CaomeiPopoverTrigger,
    CaomeiRadioButton,
    CaomeiRadioGroup,
    CaomeiRow,
    CaomeiSelect,
    CaomeiSlider,
    CaomeiSelectButton,
    CaomeiSplitButton,
    CaomeiSwitch,
    CaomeiTabContent,
    CaomeiTabList,
    CaomeiTabs,
    CaomeiTabTrigger,
    CaomeiTag,
    CaomeiTagsInput,
    CaomeiTextarea,
    CaomeiToastProvider,
    CaomeiToolbar,
    CaomeiToolbarButton,
} from '@/index'
import { ConfirmDriver, ToastDriver } from './drivers'
import { ui } from './ui'

/*
 * 计算样式等价夹具：为样式治理改动（档位归一化 / 声明去重 / 触发器收敛 / token 归并）
 * 提供可复现的被测形态，采样面与运行器口径见测试规范 §4 与
 * docs/design/governance/ 下的采集装置记录。
 *
 * 覆盖范围只含**声明式样式面**：尺寸档位 / 变体与语气 / 状态与几何 / 触发器结构 /
 * 纯图标按钮几何 / 局部层叠 / 浮层尺寸档位 / Switch 开关 / Toast 语气强调色 /
 * 锚定浮层面板背景·圆角·阴影（浮层视觉契约固化）/ Tabs 指示条几何与列表分隔线。
 * 需不稳定时序的采样面（浮层面板 z-index、小屏媒体查询档位）不在本夹具内，登记见采集装置记录。
 *
 * `data-cap` 标记与运行器的采样键一一对应：新增 / 重命名标记必须同步运行器的
 * 采样面声明，否则采集的「受检面不变量」自检直接失败。
 */
const sizes = ['sm', 'md', 'lg'] as const
const tones = ['neutral', 'primary', 'success', 'warning', 'danger'] as const
const buttonVariants = ['primary', 'secondary', 'ghost'] as const
const buttonTones = ['none', 'neutral', 'primary', 'success', 'warning', 'danger'] as const
const messageVariants = ['soft', 'solid', 'outline', 'simple'] as const
const boxVariants = ['soft', 'solid', 'outline'] as const

/** FormItem 节奏覆盖夹具：认证卡片式节奏（16px / normal / 8px / 4px）。 */
const formRhythmOverride: Record<string, string> = {
    '--caomei-form-item-label-font-size': '16px',
    '--caomei-form-item-message-font-size': '16px',
    '--caomei-form-item-label-line-height': 'normal',
    '--caomei-form-item-message-line-height': 'normal',
    '--caomei-form-item-label-gap': '8px',
    '--caomei-form-item-message-gap': '4px',
    '--caomei-form-gap': '24px',
}

const options = [
    { label: '选项一', value: 'a' },
    { label: '选项二', value: 'b' },
    { label: '选项三', value: 'c' },
]

const selectValue = ref<string | null>('b')
const comboboxValue = ref<string | null>('b')
const multiValue = ref<string[]>(['b'])
const autoValue = ref<string>('b')
const segmentValue = ref<string>('a')
const floatValue = ref('')
const inputValue = ref('')
const numberValue = ref<number | undefined>(2)
const colorValue = ref('#2563eb')
const dateValue = ref<Date | null>(null)
const switchOff = ref(false)
const switchOn = ref(true)
const switchDisabled = ref(false)

/** 浮层默认关闭：开合状态由采样脚本经 `window.__ui` 驱动，避免模态遮罩拦截后续交互采样。 */
const drawerOpen = reactive({ sm: false, md: false, lg: false })
const dialogOpen = reactive({ sm: false, md: false, lg: false })

const dropItems = [{ label: '菜单项一' }, { label: '菜单项二' }]

const tableRows = [
    { name: '草稿一', qty: 1, note: '备注一' },
    { name: '草稿二', qty: 2, note: '备注二' },
]
const tableColumns = [
    { key: 'name', header: '名称', width: '160px', frozen: 'left' as const },
    { key: 'qty', header: '数量' },
    { key: 'note', header: '备注', width: '160px', frozen: 'right' as const },
]

/** 排序表：锁定表头 / 单元格底边色与排序按钮图标色。 */
const sortRows = [
    { name: '草稿一', qty: 1 },
    { name: '草稿二', qty: 2 },
]
const sortColumns = [
    { key: 'name', header: '名称', sortable: true },
    { key: 'qty', header: '数量', sortable: true },
]

/** 密码强度三档（值分别命中弱 / 中 / 强，见 STRONG/MEDIUM pattern）。 */
const passwordWeak = ref('abc')
const passwordMedium = ref('abcdef1')
const passwordStrong = ref('Abcdefg1')

/** 日历：选中日取当月 1 / 2 日（避开今日，保证 `[data-today]:not([data-selected])` 始终命中）。 */
const calendarToday = new Date()
const calendarSelectedDay = calendarToday.getDate() === 1 ? 2 : 1
const calendarValue = ref(new Date(calendarToday.getFullYear(), calendarToday.getMonth(), calendarSelectedDay))

/**
 * 多值字段值片与 P0 命中区：三个字段各预置足量值并在 240px 容器内强制折行，
 * 从而把「多行行距」与值片 / 删除按钮 / `::after` 命中区的几何纳入计算样式基线。
 */
const hitTags = ref<string[]>(Array.from({ length: 11 }, (_, index) => `标签${index + 1}`))
const hitMultiValues = Array.from({ length: 9 }, (_, index) => `m${index + 1}`)
const hitMulti = ref<string[]>(hitMultiValues)
const hitAutoValues = Array.from({ length: 10 }, (_, index) => `值${index + 1}`)
const hitAuto = ref<string[]>(hitAutoValues)
const hitMultiOptions = hitMultiValues.map((value, index) => ({ label: `多选${index + 1}`, value }))
const hitAutoOptions = hitAutoValues.map((value) => ({ label: value, value }))
const hitPassword = ref('Abcdefg1')

/** 表单组合层：默认态（hint + required）与错误态（error + invalid label） */
const captureFormName = ref('')

/** 复选框：三档尺寸 + 分组（间距契约）。 */
const checkboxSm = ref(false)
const checkboxMd = ref(true)
const checkboxLg = ref(false)
const checkboxGroupValue = ref<string[]>(['a'])

/**
 * P1 命中区（表单控件盒）：Slider 滑柄 / ColorPicker 滑柄的视觉盒与 `::after` 命中区。
 * 区间滑块取 20 / 80，使两个 24px 方命中区不相交。
 */
const hitFormSlider = ref(40)
const hitFormRange = ref([20, 80])
const hitFormColor = ref('#2563eb')

/** 抽屉 / 对话框开合状态接到共享驱动接口（`ui` 见 `./ui.ts`；无渲染驱动组件见 `./drivers.ts`）。 */
ui.setDrawer = (size, open) => {
    drawerOpen[size] = open
}
ui.setDialog = (size, open) => {
    dialogOpen[size] = open
}
</script>

<template>
    <main class="fixture">
        <!-- 1. 尺寸档位：既有矩阵（select / select-button / 选项族 / message） -->
        <section>
            <template v-for="size in sizes" :key="`size-${size}`">
                <div class="case" :data-cap="`size:auto-complete:${size}`">
                    <CaomeiAutoComplete
                        v-model="autoValue"
                        :options="options"
                        :size="size"
                        placeholder="搜索"
                        label="搜索"
                    />
                </div>
                <div class="case" :data-cap="`size:multi-select:${size}`">
                    <CaomeiMultiSelect
                        v-model="multiValue"
                        :options="options"
                        :size="size"
                        placeholder="多选"
                        label="多选"
                    />
                </div>
                <div class="case" :data-cap="`size:message:${size}`">
                    <CaomeiMessage
                        :size="size"
                        title="提示"
                        description="内容"
                    />
                </div>
                <div class="case" :data-cap="`size:select:${size}`">
                    <CaomeiSelect
                        v-model="selectValue"
                        :options="options"
                        :size="size"
                        placeholder="选择"
                        label="选择"
                    />
                </div>
                <div class="case" :data-cap="`size:select-button:${size}`">
                    <CaomeiSelectButton
                        v-model="segmentValue"
                        :options="options"
                        :size="size"
                        label="分段"
                    />
                </div>
            </template>
        </section>

        <!-- 2. 尺寸档位归一化矩阵：基类 fallback 消费 + 档位块只声明变量 -->
        <section>
            <template v-for="size in sizes" :key="`tier-${size}`">
                <div class="case" :data-cap="`tier:input:${size}`">
                    <CaomeiInput
                        v-model="inputValue"
                        :size="size"
                        placeholder="输入"
                        label="输入"
                    />
                </div>
                <div class="case" :data-cap="`tier:textarea:${size}`">
                    <CaomeiTextarea
                        v-model="inputValue"
                        :size="size"
                        placeholder="文本域"
                        label="文本域"
                    />
                </div>
                <div class="case" :data-cap="`tier:input-number:${size}`">
                    <CaomeiInputNumber
                        v-model="numberValue"
                        :size="size"
                        controls
                        label="数字"
                    />
                </div>
                <div class="case" :data-cap="`tier:date-picker:${size}`">
                    <CaomeiDatePicker
                        v-model="dateValue"
                        :size="size"
                        label="日期"
                    />
                </div>
                <div class="case" :data-cap="`tier:tag:${size}`">
                    <CaomeiTag :size="size">
                        标签
                    </CaomeiTag>
                </div>
                <div class="case" :data-cap="`tier:badge:${size}`">
                    <CaomeiBadge :value="5" :size="size" />
                </div>
            </template>
            <div class="case" data-cap="tier:badge-dot:md">
                <CaomeiBadge dot size="md" />
            </div>
            <div class="case" data-cap="tier:badge-dot:lg">
                <CaomeiBadge dot size="lg" />
            </div>
        </section>

        <!-- 3. 状态与几何：聚焦 / 非法态的 box-shadow 与边框色 -->
        <section>
            <div class="case" data-cap="state:input:focus">
                <CaomeiInput
                    v-model="inputValue"
                    placeholder="聚焦"
                    label="聚焦"
                />
            </div>
            <div class="case" data-cap="state:input:invalid">
                <CaomeiInput
                    v-model="inputValue"
                    invalid
                    placeholder="非法"
                    label="非法"
                />
            </div>
            <div class="case" data-cap="state:textarea:focus">
                <CaomeiTextarea
                    v-model="inputValue"
                    placeholder="聚焦"
                    label="聚焦"
                />
            </div>
            <div class="case" data-cap="state:textarea:invalid">
                <CaomeiTextarea
                    v-model="inputValue"
                    invalid
                    placeholder="非法"
                    label="非法"
                />
            </div>
            <div class="case" data-cap="state:input-number:focus">
                <CaomeiInputNumber
                    v-model="numberValue"
                    controls
                    label="聚焦"
                />
            </div>
            <div class="case" data-cap="state:input-number:invalid">
                <CaomeiInputNumber
                    v-model="numberValue"
                    controls
                    invalid
                    label="非法"
                />
            </div>
            <div class="case" data-cap="state:select:focus">
                <CaomeiSelect
                    v-model="selectValue"
                    :options="options"
                    placeholder="聚焦"
                    label="聚焦"
                />
            </div>
            <div class="case" data-cap="state:select:invalid">
                <CaomeiSelect
                    v-model="selectValue"
                    :options="options"
                    invalid
                    placeholder="非法"
                    label="非法"
                />
            </div>
        </section>

        <!-- 4. 触发器结构：本库触发器包装（闭合 / 开合两态由采样脚本驱动） -->
        <section>
            <div class="case" data-cap="trigger:date-picker">
                <CaomeiDatePicker
                    v-model="dateValue"
                    label="日期"
                    placeholder="请选择"
                />
            </div>
            <div class="case" data-cap="trigger:color-picker">
                <CaomeiColorPicker v-model="colorValue" label="颜色" />
            </div>
            <div class="case" data-cap="trigger:split-button">
                <CaomeiSplitButton label="操作" :items="dropItems" />
            </div>
        </section>

        <!-- 5. 变体与语气矩阵 -->
        <section>
            <template v-for="tone in tones" :key="`msg-${tone}`">
                <div
                    v-for="variant in messageVariants"
                    :key="`msg-${tone}-${variant}`"
                    class="case"
                    :data-cap="`variant:message:${tone}:${variant}`"
                >
                    <CaomeiMessage
                        :tone="tone"
                        :variant="variant"
                        title="提示"
                    />
                </div>
            </template>
            <template v-for="tone in tones" :key="`badge-${tone}`">
                <div
                    v-for="variant in boxVariants"
                    :key="`badge-${tone}-${variant}`"
                    class="case"
                    :data-cap="`variant:badge:${tone}:${variant}`"
                >
                    <CaomeiBadge
                        :value="5"
                        :tone="tone"
                        :variant="variant"
                    />
                </div>
            </template>
            <template v-for="tone in tones" :key="`tag-${tone}`">
                <div
                    v-for="variant in boxVariants"
                    :key="`tag-${tone}-${variant}`"
                    class="case"
                    :data-cap="`variant:tag:${tone}:${variant}`"
                >
                    <CaomeiTag :tone="tone" :variant="variant">
                        标签
                    </CaomeiTag>
                </div>
            </template>
        </section>

        <!-- 6. 按钮矩阵：变体 × 语气 × 档位（含强制 :focus-visible 的几何与描边） -->
        <section>
            <template v-for="variant in buttonVariants" :key="`btn-${variant}`">
                <template v-for="tone in buttonTones" :key="`btn-${variant}-${tone}`">
                    <div
                        v-for="size in sizes"
                        :key="`btn-${variant}-${tone}-${size}`"
                        class="case"
                        :data-cap="`button:${variant}:${tone}:${size}`"
                    >
                        <CaomeiButton
                            :variant="variant"
                            :tone="tone === 'none' ? undefined : tone"
                            :size="size"
                        >
                            {{ variant }}-{{ tone }}-{{ size }}
                        </CaomeiButton>
                    </div>
                </template>
            </template>
        </section>

        <!-- 7. 局部层叠与被覆盖的边框色 -->
        <section>
            <div class="case" data-cap="stack:radio-group-invalid">
                <CaomeiRadioGroup
                    v-model="segmentValue"
                    invalid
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
            <div class="case" data-cap="stack:button-group">
                <CaomeiButtonGroup>
                    <CaomeiButton>一</CaomeiButton>
                    <CaomeiButton>二</CaomeiButton>
                </CaomeiButtonGroup>
            </div>
            <div class="case" data-cap="stack:float-label">
                <CaomeiFloatLabel label="浮层标签">
                    <label>浮层标签</label>
                    <CaomeiInput v-model="floatValue" />
                </CaomeiFloatLabel>
            </div>
            <div class="case" data-cap="stack:input-group">
                <CaomeiInputGroup>
                    <CaomeiInput v-model="inputValue" placeholder="组合输入" />
                </CaomeiInputGroup>
            </div>
            <div class="case" data-cap="stack:data-table">
                <CaomeiDataTable
                    :columns="tableColumns"
                    :data="tableRows"
                    row-key="name"
                />
            </div>
        </section>

        <!-- 8. 纯图标按钮：方形几何契约（宽度等于高度、内边距与间距归零）。
             图标走 `#icon` 插槽——`iconOnly` 不渲染默认插槽内容。 -->
        <section>
            <div
                v-for="size in sizes"
                :key="`icon-only-${size}`"
                class="case"
                :data-cap="`button-icon-only:${size}`"
            >
                <CaomeiButton
                    icon-only
                    :size="size"
                    :label="`纯图标 ${size}`"
                >
                    <template #icon>
                        <Search />
                    </template>
                </CaomeiButton>
            </div>
        </section>

        <!-- 9. 浮层尺寸档位与层级（采样脚本最后开启，避免模态遮罩拦截交互采样） -->
        <section>
            <CaomeiDrawer
                v-for="size in sizes"
                :key="`drawer-${size}`"
                v-model:open="drawerOpen[size]"
                :size="size"
                :title="`抽屉 ${size}`"
            >
                <p>抽屉内容</p>
            </CaomeiDrawer>
            <CaomeiDialog
                v-for="size in sizes"
                :key="`dialog-${size}`"
                v-model:open="dialogOpen[size]"
                :size="size"
                :title="`对话框 ${size}`"
            >
                <p>对话框内容</p>
            </CaomeiDialog>
        </section>

        <!-- 10. Switch 开关：轨道与滑块的档位几何 + 回退 token（开 / 关 / 禁用三态） -->
        <section>
            <div class="case" data-cap="switch:off">
                <CaomeiSwitch v-model="switchOff" label="关" />
            </div>
            <div class="case" data-cap="switch:on">
                <CaomeiSwitch v-model="switchOn" label="开" />
            </div>
            <div class="case" data-cap="switch:disabled">
                <CaomeiSwitch
                    v-model="switchDisabled"
                    disabled
                    label="禁用"
                />
            </div>
        </section>

        <!-- 11. Toast：视口层级与各语气强调色（提示由采样脚本经 `window.__ui.showToasts` 末段入队） -->
        <section data-cap="toast:viewport">
            <CaomeiToastProvider>
                <ToastDriver />
            </CaomeiToastProvider>
        </section>

        <!--
          11b. Toast 逐语气覆盖钩子：静态复刻 toast 根节点并就地覆盖各语气的 4 个钩子，
          用于证明 `--caomei-toast-{tone}-{bg,border,text,shadow}` 的解析链确实落到计算样式。
        -->
        <section data-cap="toast:tokens">
            <div
                class="caomei-toast caomei-toast--primary"
                style="--caomei-toast-primary-bg: rgb(200, 210, 220); --caomei-toast-primary-border: rgb(10, 20, 30); --caomei-toast-primary-text: rgb(40, 50, 60); --caomei-toast-primary-shadow: 0 0 0 1px rgb(70, 80, 90);"
            >
                <span class="caomei-toast__content">
                    <span class="caomei-toast__title">primary 覆盖</span>
                </span>
            </div>
            <div
                class="caomei-toast caomei-toast--success"
                style="--caomei-toast-success-bg: rgb(201, 211, 221); --caomei-toast-success-border: rgb(11, 21, 31); --caomei-toast-success-text: rgb(41, 51, 61); --caomei-toast-success-shadow: 0 0 0 1px rgb(71, 81, 91);"
            >
                <span class="caomei-toast__content">
                    <span class="caomei-toast__title">success 覆盖</span>
                </span>
            </div>
            <div
                class="caomei-toast caomei-toast--warning"
                style="--caomei-toast-warning-bg: rgb(202, 212, 222); --caomei-toast-warning-border: rgb(12, 22, 32); --caomei-toast-warning-text: rgb(42, 52, 62); --caomei-toast-warning-shadow: 0 0 0 1px rgb(72, 82, 92);"
            >
                <span class="caomei-toast__content">
                    <span class="caomei-toast__title">warning 覆盖</span>
                </span>
            </div>
            <div
                class="caomei-toast caomei-toast--danger"
                style="--caomei-toast-danger-bg: rgb(203, 213, 223); --caomei-toast-danger-border: rgb(13, 23, 33); --caomei-toast-danger-text: rgb(43, 53, 63); --caomei-toast-danger-shadow: 0 0 0 1px rgb(73, 83, 93);"
            >
                <span class="caomei-toast__content">
                    <span class="caomei-toast__title">danger 覆盖</span>
                </span>
            </div>
        </section>

        <!-- 12. 锚定浮层面板：浮层视觉契约的面板背景 / 圆角 / 阴影（由采样脚本逐个开合） -->
        <section>
            <div class="case" data-cap="panel:select">
                <CaomeiSelect
                    v-model="selectValue"
                    :options="options"
                    placeholder="选择"
                    label="选择"
                />
            </div>
            <div class="case" data-cap="panel:multi-select">
                <CaomeiMultiSelect
                    v-model="multiValue"
                    :options="options"
                    placeholder="多选"
                    label="多选"
                />
            </div>
            <div class="case" data-cap="panel:combobox">
                <CaomeiCombobox
                    v-model="comboboxValue"
                    :options="options"
                    placeholder="组合框"
                    label="组合框"
                />
            </div>
            <div class="case" data-cap="panel:auto-complete">
                <CaomeiAutoComplete
                    v-model="autoValue"
                    :options="options"
                    placeholder="搜索"
                    label="搜索"
                />
            </div>
            <div class="case" data-cap="panel:date-picker">
                <CaomeiDatePicker
                    v-model="dateValue"
                    placeholder="选择日期"
                    label="日期"
                />
            </div>
            <div class="case" data-cap="panel:color-picker">
                <CaomeiColorPicker v-model="colorValue" label="颜色" />
            </div>
            <div class="case" data-cap="panel:popover">
                <CaomeiPopover>
                    <CaomeiPopoverTrigger>说明</CaomeiPopoverTrigger>
                    <CaomeiPopoverContent>面板背景采集。</CaomeiPopoverContent>
                </CaomeiPopover>
            </div>
            <div class="case" data-cap="panel:dropdown-menu">
                <CaomeiDropdownMenu>
                    <CaomeiDropdownMenuTrigger>更多</CaomeiDropdownMenuTrigger>
                    <CaomeiDropdownMenuContent :model="dropItems" />
                </CaomeiDropdownMenu>
            </div>
            <div class="case" data-cap="panel:dropdown-states">
                <CaomeiDropdownMenu>
                    <CaomeiDropdownMenuTrigger>菜单状态</CaomeiDropdownMenuTrigger>
                    <CaomeiDropdownMenuContent>
                        <CaomeiDropdownMenuLabel>排序</CaomeiDropdownMenuLabel>
                        <CaomeiDropdownMenuRadioGroup model-value="name">
                            <CaomeiDropdownMenuRadioItem value="name">
                                按名称
                            </CaomeiDropdownMenuRadioItem>
                            <CaomeiDropdownMenuRadioItem value="time">
                                按时间
                            </CaomeiDropdownMenuRadioItem>
                        </CaomeiDropdownMenuRadioGroup>
                    </CaomeiDropdownMenuContent>
                </CaomeiDropdownMenu>
            </div>
        </section>

        <!-- 13. 组件设计 §6 P1 约定：Card 三变体 / Tag rounded / Password 强度 / DataTable 排序 -->
        <section>
            <div class="case" data-cap="card:outlined">
                <CaomeiCard variant="outlined" title="卡片">
                    内容
                </CaomeiCard>
            </div>
            <div class="case" data-cap="card:elevated">
                <CaomeiCard variant="elevated" title="卡片">
                    内容
                </CaomeiCard>
            </div>
            <div class="case" data-cap="card:filled">
                <CaomeiCard variant="filled" title="卡片">
                    内容
                </CaomeiCard>
            </div>
            <div class="case" data-cap="tag:rounded">
                <CaomeiTag rounded>
                    圆角
                </CaomeiTag>
            </div>
            <div
                class="case"
                data-cap="password:weak"
                style="width: 240px"
            >
                <CaomeiPassword
                    v-model="passwordWeak"
                    feedback
                    label="弱"
                />
            </div>
            <div
                class="case"
                data-cap="password:medium"
                style="width: 240px"
            >
                <CaomeiPassword
                    v-model="passwordMedium"
                    feedback
                    label="中"
                />
            </div>
            <div
                class="case"
                data-cap="password:strong"
                style="width: 240px"
            >
                <CaomeiPassword
                    v-model="passwordStrong"
                    feedback
                    label="强"
                />
            </div>
            <div class="case" data-cap="data-table:sort">
                <CaomeiDataTable
                    :columns="sortColumns"
                    :data="sortRows"
                    row-key="name"
                />
            </div>

            <!-- 密度与选择列 token：默认值 / 空态 / 就地覆盖三组 -->
            <div class="case" data-cap="data-table:tokens">
                <CaomeiDataTable
                    :columns="sortColumns"
                    :data="sortRows"
                    row-key="name"
                    selection-mode="multiple"
                />
            </div>
            <div class="case" data-cap="data-table:empty">
                <CaomeiDataTable
                    :columns="sortColumns"
                    :data="[]"
                    empty-text="暂无数据"
                />
            </div>
            <div
                class="case"
                data-cap="data-table:tokens-override"
                style="--caomei-data-table-cell-padding-block: 12px; --caomei-data-table-cell-padding-inline: 20px; --caomei-data-table-selection-column-width: 64px; --caomei-data-table-selection-cell-padding-inline: 10px;"
            >
                <CaomeiDataTable
                    :columns="sortColumns"
                    :data="sortRows"
                    row-key="name"
                    selection-mode="multiple"
                />
                <CaomeiDataTable
                    :columns="sortColumns"
                    :data="[]"
                    empty-text="暂无数据"
                />
            </div>
        </section>

        <!-- 14. 登记点名项：Button rounded / Calendar 选中与今日 -->
        <section>
            <div class="case" data-cap="button-rounded">
                <CaomeiButton rounded>
                    圆角按钮
                </CaomeiButton>
            </div>
            <div class="case" data-cap="calendar">
                <CaomeiCalendar v-model="calendarValue" />
            </div>
        </section>

        <!-- 15. Checkbox 尺寸档位与分组间距（§6 约定） -->
        <section>
            <div class="case" data-cap="checkbox:sm">
                <CaomeiCheckbox
                    v-model="checkboxSm"
                    size="sm"
                    label="小"
                />
            </div>
            <div class="case" data-cap="checkbox:md">
                <CaomeiCheckbox
                    v-model="checkboxMd"
                    size="md"
                    label="中"
                />
            </div>
            <div class="case" data-cap="checkbox:lg">
                <CaomeiCheckbox
                    v-model="checkboxLg"
                    size="lg"
                    label="大"
                />
            </div>
            <div class="case" data-cap="checkbox-group">
                <CaomeiCheckboxGroup
                    v-model="checkboxGroupValue"
                    :options="options"
                />
            </div>
        </section>

        <!-- 16. Tabs：指示条几何（触发器 2px 主色下 / 右边框）与列表分隔线（内边距盒 + 内阴影）。
              横向与纵向各一组，激活态由 `model-value` 静态指定（无交互时序，采样稳定）。 -->
        <section>
            <div class="case" data-cap="tabs:horizontal">
                <CaomeiTabs model-value="account">
                    <CaomeiTabList aria-label="横向分区">
                        <CaomeiTabTrigger value="account">
                            账户
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="password">
                            密码
                        </CaomeiTabTrigger>
                    </CaomeiTabList>
                    <CaomeiTabContent value="account">
                        账户面板
                    </CaomeiTabContent>
                    <CaomeiTabContent value="password">
                        密码面板
                    </CaomeiTabContent>
                </CaomeiTabs>
            </div>
            <div class="case" data-cap="tabs:vertical">
                <CaomeiTabs
                    model-value="account"
                    orientation="vertical"
                >
                    <CaomeiTabList aria-label="纵向分区">
                        <CaomeiTabTrigger value="account">
                            账户
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="password">
                            密码
                        </CaomeiTabTrigger>
                    </CaomeiTabList>
                    <CaomeiTabContent value="account">
                        账户面板
                    </CaomeiTabContent>
                    <CaomeiTabContent value="password">
                        密码面板
                    </CaomeiTabContent>
                </CaomeiTabs>
            </div>
        </section>

        <!-- 15. 栅格：24 栏轨道 / gutter 落在 gap / 列定位落在 grid-column 与 order -->
        <section>
            <div
                class="case"
                data-cap="grid:basic"
            >
                <CaomeiRow
                    :gutter="[16, 8]"
                    style="width: 480px"
                >
                    <CaomeiCol :span="4">
                        A
                    </CaomeiCol>
                    <CaomeiCol
                        :span="4"
                        :offset="4"
                    >
                        B
                    </CaomeiCol>
                    <CaomeiCol
                        :span="8"
                        :order="2"
                    >
                        C
                    </CaomeiCol>
                </CaomeiRow>
            </div>
            <div
                class="case"
                data-cap="grid:tracks"
            >
                <CaomeiRow style="width: 480px">
                    <CaomeiCol :span="24">
                        轨道
                    </CaomeiCol>
                </CaomeiRow>
            </div>
        </section>

        <!-- 16. 多值字段值片与 P0 命中区：折行行距 / 值片几何 / 删除按钮视觉盒 / ::after 命中区 -->
        <section id="hit-target">
            <div
                class="case hit-target-case"
                data-cap="hit-target:tags"
            >
                <CaomeiTagsInput
                    v-model="hitTags"
                    show-clear
                    label="标签"
                />
            </div>
            <div
                class="case hit-target-case"
                data-cap="hit-target:multi"
            >
                <CaomeiMultiSelect
                    v-model="hitMulti"
                    :options="hitMultiOptions"
                    show-clear
                    label="多选"
                />
            </div>
            <div
                class="case hit-target-case"
                data-cap="hit-target:auto"
            >
                <CaomeiAutoComplete
                    v-model="hitAuto"
                    :options="hitAutoOptions"
                    multiple
                    clearable
                    label="自动完成"
                />
            </div>
            <div
                class="case"
                data-cap="hit-target:password"
            >
                <CaomeiPassword
                    v-model="hitPassword"
                    clearable
                    label="密码"
                />
            </div>
            <div
                class="case"
                data-cap="hit-target:tag"
            >
                <CaomeiTag closable>
                    可关闭标签
                </CaomeiTag>
            </div>
            <div
                class="case"
                data-cap="hit-target:message"
            >
                <CaomeiMessage
                    title="提示"
                    closable
                />
            </div>
        </section>

        <!-- 17. 表单组合层：默认态（hint + required）与错误态（error + invalid label） -->
        <section>
            <div
                class="case"
                data-cap="form:default"
            >
                <CaomeiForm>
                    <CaomeiFormItem
                        label="名称"
                        name="name"
                        hint="提示"
                        required
                    >
                        <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                            <CaomeiInput
                                :id="id"
                                v-model="captureFormName"
                                :name="fieldName"
                                :invalid="invalid"
                                v-bind="aria"
                            />
                        </template>
                    </CaomeiFormItem>
                </CaomeiForm>
            </div>
            <div
                class="case"
                data-cap="form:error"
            >
                <CaomeiForm>
                    <CaomeiFormItem
                        label="名称"
                        name="name"
                        error="错误"
                        required
                    >
                        <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                            <CaomeiInput
                                :id="id"
                                v-model="captureFormName"
                                :name="fieldName"
                                :invalid="invalid"
                                v-bind="aria"
                            />
                        </template>
                    </CaomeiFormItem>
                </CaomeiForm>
            </div>
            <div
                class="case"
                data-cap="form:override"
            >
                <CaomeiForm :style="formRhythmOverride">
                    <CaomeiFormItem
                        label="名称"
                        name="name"
                        hint="提示"
                        error="错误"
                        required
                    >
                        <template #default="{id, name: fieldName, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}">
                            <CaomeiInput
                                :id="id"
                                v-model="captureFormName"
                                :name="fieldName"
                                :invalid="invalid"
                                v-bind="aria"
                            />
                        </template>
                    </CaomeiFormItem>
                </CaomeiForm>
            </div>
        </section>

        <!-- 24. P1 命中区：Slider / ColorPicker 滑柄的视觉盒与 `::after` 不可见扩展（≥24×24） -->
        <section>
            <div
                class="case"
                data-cap="hit-form:slider"
            >
                <CaomeiSlider v-model="hitFormSlider" />
                <CaomeiSlider v-model="hitFormRange" />
            </div>
            <div
                class="case"
                data-cap="hit-form:color"
            >
                <CaomeiColorPicker
                    v-model="hitFormColor"
                    inline
                />
            </div>
        </section>

        <!--
          25. 焦点环批次采样：其余组件目录的 `:focus-visible` / `outline-offset`。
          选择器与 `FOCUS_RING_SAMPLES` 一一对应；需交互开合 / 深底反色的形态不在本批（边界见治理记录）。
        -->
        <section>
            <div
                class="case"
                data-cap="focus-ring:paginator"
            >
                <CaomeiPaginator
                    :total="20"
                    label="焦点采样分页"
                />
            </div>
            <div
                class="case"
                data-cap="focus-ring:tabs"
            >
                <CaomeiTabs model-value="a">
                    <CaomeiTabList aria-label="焦点采样分区">
                        <CaomeiTabTrigger value="a">
                            一
                        </CaomeiTabTrigger>
                        <CaomeiTabTrigger value="b">
                            二
                        </CaomeiTabTrigger>
                    </CaomeiTabList>
                    <CaomeiTabContent value="a">
                        面板
                    </CaomeiTabContent>
                </CaomeiTabs>
            </div>
            <div
                class="case"
                data-cap="focus-ring:checkbox"
            >
                <CaomeiCheckbox
                    v-model="checkboxMd"
                    label="焦点采样复选框"
                />
            </div>
            <div
                class="case"
                data-cap="focus-ring:switch"
            >
                <CaomeiSwitch
                    v-model="switchOff"
                    label="焦点采样开关"
                />
            </div>
            <div
                class="case"
                data-cap="focus-ring:slider"
            >
                <CaomeiSlider
                    v-model="hitFormSlider"
                    label="焦点采样滑块"
                />
            </div>
            <div
                class="case"
                data-cap="focus-ring:tag"
            >
                <CaomeiTag closable>
                    焦点采样标签
                </CaomeiTag>
            </div>
            <div
                class="case"
                data-cap="focus-ring:toolbar"
            >
                <CaomeiToolbar label="焦点采样工具">
                    <CaomeiToolbarButton>按钮</CaomeiToolbarButton>
                </CaomeiToolbar>
            </div>
            <div
                class="case"
                data-cap="focus-ring:message"
            >
                <CaomeiMessage
                    title="焦点采样提示"
                    closable
                />
            </div>
        </section>

        <CaomeiConfirmDialog>
            <ConfirmDriver />
        </CaomeiConfirmDialog>
    </main>
</template>

<style scoped>
.fixture {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 16px;
    background: var(--caomei-color-bg);
    font-family: var(--caomei-font-sans);
}

.case {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 4px 0;
}

.case > :deep(*) {
    max-width: 100%;
}

/* 240px 容器强制三个多值字段折行，使多行行距与相邻命中区间距进入采样面 */
.hit-target-case {
    width: 240px;
}
</style>
