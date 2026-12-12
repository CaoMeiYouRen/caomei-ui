# 组件总览

组件按用途分为 7 组；组内顺序与侧栏一致。想先看效果，可前往[组件画廊](./showcase)浏览一批代表组件的真实预览。

> 响应式断点、触摸密度轴与 P0 命中区属**跨组件能力**，统一见[移动端与响应式](../guide/mobile.md)；跨组件的样式入口（主色 / 焦点环 / 输入外壳 / 禁用态 / 层级 / 动效）见[设计规范 §2.5](../design/design-spec.md) 与 [§2.6](../design/design-spec.md)；本页只登记组件能力，不重复其条款。

### 常用组件

先看最常用的 10 个：[Button](./button) / [Input](./input) / [Select](./select) / [Dialog](./dialog) / [DataTable](./data-table) / [Toast](./toast) / [Tabs](./tabs) / [Card](./card) / [DatePicker](./date-picker) / [Form](./form)。

### 按任务选型

| 我要做 | 首选 | 常见搭配 |
| --- | --- | --- |
| 表单录入与校验 | [Form](./form) + [Input](./input) | [Select](./select) / [Checkbox](./checkbox) / [Switch](./switch) |
| 反馈与确认 | [Message](./message) / [Toast](./toast) | [Alert](./alert) / [ConfirmDialog](./confirm-dialog) |
| 导航与层级 | [Tabs](./tabs) / [Breadcrumb](./breadcrumb) | [Menu](./menu) / [Drawer](./drawer) |
| 数据展示 | [DataTable](./data-table) | [Paginator](./paginator) / [Card](./card) / [Tag](./tag) |

## 基础与布局

- [Avatar 头像](./avatar)：头像用于展示用户或实体的图像，未提供图片或加载失败时显示回退内容，基于 Reka UI Avatar 封装。
- [BackTop 回到顶部](./back-top)：滚动超过阈值后出现在右下角，点击回到页面或指定容器的顶部。
- [Badge 徽标](./badge)：徽标用于展示数量或状态提示，可独立使用，也可叠加在其它元素右上角。
- [Button 按钮](./button)：按钮用于触发一个操作。
- [ButtonGroup 按钮组](./button-group)：按钮组把多个按钮拼接为单一控件：相邻按钮的边框自动合并、内侧圆角去除，常用于一组紧密相关的操作。
- [Card 卡片](./card)：卡片用于分组承载相关内容，作为纯布局容器不引入任何交互逻辑，自带边框 / 阴影 / 填充三种基础外观。
- [Carousel 轮播](./carousel)：把一组平级内容排成可翻页的轮播，支持水平 / 垂直、循环、每页多图、受控页索引、上一页 / 下一页与指示点，键盘与拖拽可翻页。
- [Cell 单元格](./cell)：移动端列表的基本行，承载标题、描述、右值与前后插槽；点击语义由宿主元素（`div` / `button` / `a`）承载。
- [CellGroup 单元格分组](./cell-group)：把多个 Cell 收进带边框与分隔线的容器，可提供分组标题。
- [Col 栅格列](./col)：栅格列是栅格行的子项，以 24 栏栅格定位自身，支持跨栏、偏移、排序与响应式断点覆盖。
- [Collapsible 折叠面板](./collapsible)：单面板折叠，只需要一段可展开 / 收起的区域时使用，不必为单个面板引入 `Accordion` 的多面板结构。
- [Divider 分隔线](./divider)：分隔线用于区隔内容区块，支持水平 / 垂直方向、内容插槽与线型。
- [Image 图片](./image)：图片组件基于原生 `img` 自建，提供比例占位、懒加载与加载 / 失败占位，避免加载过程引发布局跳动。
- [PageHeader 页面头](./page-header)：把面包屑、标题、描述与操作区收拢为固定四段式，窄视口折行不截断。
- [Row 栅格行](./row)：栅格行基于 CSS Grid 提供 24 栏布局基础，负责网格容器、列间距与交叉轴对齐。
- [SplitButton 分裂按钮](./split-button)：分裂按钮由一个主按钮与一个下拉按钮组成：主按钮触发默认操作，下拉按钮展开一组次要操作。自建实现，内部组合 `CaomeiButton` 与 `CaomeiDropdownMenu`。
- [Splitter 分栏](./splitter)：把区域拆成可拖拽调整的分栏，支持水平 / 垂直、尺寸约束、折叠 / 展开与嵌套；受控布局在拖拽、键盘与折叠后回写。
- [Sticky 吸顶](./sticky)：让内容滚动到指定偏移后固定在顶部，并在父容器边界内自动释放；基于原生 position: sticky，自动协作最近滚动容器。
- [Tag 标签](./tag)：标签用于对内容进行分类或标记，支持语义色调、多种变体与可关闭交互。

## 表单输入

- [Checkbox 复选框](./checkbox)：复选框用于在多个选项中选择若干项，或表示单个布尔开关，基于 Reka UI Checkbox 封装。
- [CheckboxGroup 复选框组](./checkbox-group)：复选框组用于管理一组复选框，支持 `options` 渲染、`selectAll` 全选与半选状态、`label` 分组可访问名与 `rovingFocus` 键盘导航，基于 Reka UI Checkbox 封装。
- [Editable 行内编辑](./editable)：行内编辑在原位修改一段文本，支持聚焦 / 双击进入、回车与失焦提交、`Esc` 回退、只读与禁用，基于 Reka UI Editable 封装。
- [FileUpload 文件上传](./file-upload)：文件上传组件基于原生 `input[type=file]` 自建，负责文件选择（点击 / 拖拽）与列表管理；`customUpload` 下抛出 `uploader` 交由业务层上传。
- [FloatLabel 浮动标签](./float-label)：浮动标签把 `<label>` 叠加在表单字段上：`over`（默认）在空值时居中充当占位提示，聚焦或有值时上浮到字段上方；`in` 让标签常驻字段顶部、字段内容下移。
- [Form 表单](./form)：表单组合层，负责布局与提交编排；`CaomeiFormItem` 提供标签、提示、错误与 5 键插槽作用域，不自带 rules 引擎。
- [Input 输入框](./input)：输入框用于接收用户的单行文本输入。
- [InputGroup 输入框组合](./input-group)：输入框组合把多个表单控件拼接为单一控件外观：自动消除相邻重复边框与内侧圆角，并让输入类成员占满剩余宽度。
- [InputNumber 数字输入框](./input-number)：数字输入框用于录入数值，支持范围限制、步进与小数精度。
- [InputOtp 验证码输入](./input-otp)：验证码输入用于录入一次性数字或字母数字验证码，支持逐格输入、粘贴分发与完成事件。
- [Password 密码输入框](./password)：密码输入框由 [Input](/components/input) 衍生，在文本输入基础上提供明文可见性切换与密码自动填充语义。
- [RadioGroup 单选组](./radio-group)：单选组用于在一组互斥选项中选择一项，基于 Reka UI RadioGroup 封装，由 `CaomeiRadioGroup` 与 `CaomeiRadioButton` 组合使用。
- [Rating 评分](./rating)：用于收集或展示分值，默认 5 星整星步进，可开启半星，支持只读与禁用。
- [Slider 滑块](./slider)：滑块用于在数值区间内拖动选择单个或多个值，基于 Reka UI Slider 封装。
- [Switch 开关](./switch)：开关用于切换单个选项的开启 / 关闭状态，基于 Reka UI Switch 封装。
- [TagsInput 标签输入](./tags-input)：标签输入用于录入多个自由文本标签，支持回车 / 分隔符提交、粘贴拆分、点击删除与数量 / 去重约束，基于 Reka UI TagsInput 封装。
- [Textarea 多行输入](./textarea)：多行文本输入框，适用于备注、描述等场景。
- [Transfer 穿梭框](./transfer)：在候选集与已选集之间移动条目，支持搜索、禁用与受控值集合。

## 选择器

- [AutoComplete 自动补全](./auto-complete)：自动补全是一个「异步建议 + 自由输入」的输入框：既可以从建议列表中选择，也可以直接输入任意文本作为值。基于 Reka UI Combobox 封装。
- [Calendar 日历](./calendar)：月历选择组件（封装 Reka UI Calendar primitive），用于在页面内直接选择日期。对外统一使用原生 `Date`。
- [Cascader 级联选择](./cascader)：从多级树形选项中选择一条完整路径，支持展开、清除与 `changeOnSelect`。
- [ColorPicker 颜色选择器](./color-picker)：颜色选择器由色块触发按钮与浮层面板组成，面板内提供饱和度 / 明度区域、色相滑条与十六进制输入框；组合 Reka UI 的 ColorArea / ColorSlider / ColorField primitive，预设色板为自建单选组（`radiogroup` + `aria-checked`；Reka `ColorSwatchPicker` 未采用，见[设计规范 §7](../design/design-spec.md)）。
- [Combobox 组合框](./combobox)：输入即可筛选的单值组合框，模型只能取自 `options`；关闭态显示选中项文本，支持清除、禁用与失败态。
- [DatePicker 日期选择器](./date-picker)：由触发按钮与日历面板组合的日期选择器：点击触发器展开日历，选中后按 `dateFormat` 展示。对外统一使用原生 `Date`。
- [TimePicker 时间选择器](./time-picker)：用于录入一天内的时间，支持内联输入 / 滚轮弹层（`mode`）、默认含秒并补 0（`showSeconds` / `pad`）、12 / 24 小时制、步进与时间区间。
- [MultiSelect 多选选择器](./multi-select)：多选选择器基于 Reka UI `Combobox` 封装，支持多选、`v-model` 数组、已选项标签与输入过滤。展开后可直接输入关键字筛选本地选项。
- [Picker 滚轮选择器](./picker)：通用滚轮选择器，支持单列 / 多列、吸附与动量收敛、循环与键盘导航，与 TimePicker 的 wheel 模式共用同一份滚轮交互。
- [Select 选择器](./select)：选择器用于从一组选项中选择单个值，基于 Reka UI Select 封装。
- [SelectButton 分段选择](./select-button)：分段选择在一组互斥或可多选的选项间切换，视觉上呈现为分段按钮组，等价于 SegmentedControl，基于 Reka UI ToggleGroup 封装。
- [TagGroup 标签组](./tag-group)：标签组把多个标签放在同一容器里，支持单选 / 多选、方向键移动焦点、`Delete` 移除、禁用项与整组禁用，基于 Reka UI TagGroup 封装。
- [ToggleButton 开关按钮](./toggle-button)：开关按钮用于在单个按钮上切换按下 / 未按下状态（如工具条中的加粗、斜体），基于 Reka UI Toggle 封装。
- [TreeSelect 树形选择](./tree-select)：以「字段 + 浮层树」形态在层级数据中选择值，支持单选 / 多选、清空与窄屏碰撞避让，基于 Popover 与 Tree 组合。

## 反馈与浮层

- [Alert 提示框](./alert)：提示框用于展示内联常驻提示（环境说明、配置警告、整体错误汇总），是 [Message](./message) 的语义预设包装：共用同一外观层，默认不进 live region。
- [ConfirmDialog 确认对话框](./confirm-dialog)：确认对话框用于中断用户当前操作并获取明确确认，基于 Reka UI AlertDialog 封装，并提供 `useConfirm()` 服务式调用。弹层强制模态、锁定页面滚动，且**点击遮罩不会关闭**——用户必须显式选择确认或取消（Esc 视为取消）。
- [ContextMenu 右键菜单](./context-menu)：在指定区域右键或触屏长按弹出上下文菜单，菜单项 / 分组 / 快捷键 / 危险项语义与下拉菜单一致，支持受控开合与键盘导航。
- [Dialog 对话框](./dialog)：对话框用于在当前页面之上承载需要用户聚焦处理的内容，基于 Reka UI Dialog 封装。
- [Drawer 抽屉](./drawer)：抽屉从页面边缘滑出，用于承载次要内容、设置面板或导航；封装 Reka UI 的 Dialog primitive，并提供四向 `position`。
- [HoverCard 悬停卡片](./hover-card)：悬停或聚焦后浮出补充信息，支持延迟、方位与箭头；非模态，背景保持可交互。
- [Message 提示条](./message)：提示条用于在当前页面内展示一条与上下文相关的反馈信息，并承载 live region 播报（默认 `role="status"`，可切 `alert`）；内联常驻提示请用 Alert。
- [NotificationPanel 通知中心](./notification-panel)：铃铛触发器 + 未读 / 已读列表 + 空态 + 全部已读，文案经 props 注入。
- [Popconfirm 气泡确认](./popconfirm)：气泡确认在触发按钮旁弹出轻量二次确认，支持危险语气、加载态与受控开合。
- [Popover 浮层](./popover)：浮层用于承载与触发元素相关的临时内容（说明、表单、操作），基于 Reka UI Popover 封装，由 `CaomeiPopover` 与 `CaomeiPopoverTrigger` / `CaomeiPopoverContent` / `CaomeiPopoverArrow` / `CaomeiPopoverClose` 组合使用。
- [Toast 轻提示](./toast)：轻提示用于对用户操作给出简短反馈，基于 Reka UI Toast 封装，并提供 `useToast()` 服务式调用。提示由视口内的可访问区域承载，支持自动关闭、滑动关闭、操作按钮与语义语气。
- [Tooltip 工具提示](./tooltip)：工具提示在指针悬停或键盘聚焦时展示一段简短说明，基于 Reka UI Tooltip 封装；建议在应用根部放置一次 `CaomeiTooltipProvider` 并与触发器 / 面板组合使用（未放置时组件内建兜底），不构成焦点陷阱。
- [Tour 引导](./tour)：引导按步骤高亮页面目标并展示说明卡片，支持受控步骤、遮罩挖空、滚动锁与焦点归还；无目标时降级为居中卡片。

## 数据展示

- [Countdown 倒计时](./countdown)：面向截止时间的倒计时，按秒刷新、模板可配、到点触发 `finish` 并停表；回拨不恢复计时。
- [DataTable 表格](./data-table)：表格用于展示结构化数据，基于 `@tanstack/vue-table` 的无头能力自建渲染，默认提供极简表样式与空态。
- [DataView 数据视图](./data-view)：数据视图用同一组数据在列表与网格两种布局间切换：`layout` 决定渲染 `list` 还是 `grid` 插槽，条目结构与网格列数由插槽内容自行定义。自建实现，不依赖 Reka UI。
- [Descriptions 描述列表](./descriptions)：描述列表以标签 / 内容成对展示只读字段，支持列数、跨列、带边框与水平 / 垂直布局。
- [Empty 空态](./empty)：页面或区块级空态，提供图标 / 图片、标题、说明与操作区；容器内空态由 DataView 承担。
- [InfiniteScroll 无限滚动](./infinite-scroll)：哨兵进入视口时触发加载，`loading` / `finished` / `error` 三态与失败重试；不接管滚动容器，可与虚拟列表组合。
- [List 列表](./list)：列表容器，统一标题、加载态与空态；子项由 `Cell` 或自定义行组成，不接管分页与滚动。
- [Paginator 分页](./paginator)：分页用于在数据分片间切换，基于 Reka UI Pagination 封装。
- [ProgressBar 进度条](./progress-bar)：进度条用于展示确定的进度值或不确定的等待状态，基于 Reka UI Progress 封装，与 ProgressSpinner 同源。
- [ProgressSpinner 加载指示](./progress-spinner)：加载指示器用于表示正在进行的异步操作，基于 Reka UI Progress 封装（不确定进度）。
- [Result 结果页](./result)：结果页用于承载操作或页面的最终结果，支持语义状态与 403 / 404 / 500，并提供下一步操作区。
- [Skeleton 骨架屏](./skeleton)：骨架屏用于在内容加载完成前占位，降低布局跳动并提示加载状态。为纯样式自建组件，不依赖外部 primitive。
- [Statistic 统计数值](./statistic)：大号数值展示，支持精度、千分位、前后缀与加载态；空值与非法输入降级为占位，不做数字滚动动画。
- [Timeline 时间轴](./timeline)：按时间顺序展示事件，支持单侧 / 交替布局、反转顺序与语气色节点。
- [Tree 树形控件](./tree)：按层级展示可展开的数据，支持单选 / 多选、节点禁用与键盘导航，基于 Reka UI 的 Tree 原语（Alpha）封装。
- [TreeVirtualizer 虚拟树](./tree-virtualizer)：面向大列表的树，只渲染可视区附近的行，支持展开 / 折叠、选择与键盘导航，基于 Reka UI TreeVirtualizer 封装。
- [VirtualList 虚拟列表](./virtual-list)：平面列表虚拟化容器，只渲染可视窗口附近的条目；固定或动态行高、空态与命令式滚动，基于 Reka UI ScrollAreaVirtualizer 封装。
- [Watermark 水印](./watermark)：在内容上覆盖平铺水印（文本或图片），支持旋转、透明度、间距、偏移与层级；遮罩对辅助技术隐藏，插槽内容保持可读。

## 导航与操作

- [Accordion 折叠面板](./accordion)：折叠面板将内容分节收纳，点击标题逐项展开 / 收起，基于 Reka UI Accordion 封装。
- [Anchor 锚点导航](./anchor)：把标题索引为目录，滚动时高亮当前章节，点击平滑跳转；支持窗口 / 自定义滚动容器、嵌套缩进、受控激活项与 hash 同步。
- [Breadcrumb 面包屑](./breadcrumb)：面包屑展示当前页面的层级位置，容器为 `nav` + 有序列表，末级经 `aria-current` 标记当前页。
- [DropdownMenu 下拉菜单](./dropdown-menu)：下拉菜单由触发器展开一组操作，支持分组、禁用、勾选、单选与分隔线，基于 Reka UI DropdownMenu 封装。
- [LanguageSwitcher 语言切换器](./language-switcher)：下拉式语言切换器，候选默认取已注册语言并以自称展示，`v-model` 回写选择。
- [Menu 导航菜单](./menu)：导航菜单用于组织页面级导航（侧栏 / 顶栏），采用 disclosure 导航结构，支持方向键序列与子菜单就地展开。
- [Menubar 菜单栏](./menubar)：桌面式横向菜单栏，一组触发器共享弹出菜单、同一时刻只展开一个；支持受控展开、方向键 / Home / End / Esc 与禁用条目。
- [NavigationMenu 导航菜单](./navigation-menu)：站点级导航菜单，一组触发器共享内容视口，悬停 / 点击切换展开、切换不跳动；内容用 `#content` 插槽，当前页链接映射 `aria-current`。
- [Stepper 步骤条](./stepper)：步骤条展示多步流程的进度，并在步骤之间导航。基于 Reka UI Stepper（稳定 primitive）封装，采用与 Tabs 一致的组合式 API。
- [Tabs 选项卡](./tabs)：选项卡在一组同级内容间切换，同一时刻只展示一个面板，基于 Reka UI Tabs 封装。
- [Toolbar 工具条](./toolbar)：工具条用于将一组操作控件组织为单一键盘导航区域，基于 Reka UI Toolbar 封装，由 `CaomeiToolbar` 与 `CaomeiToolbarButton` / `CaomeiToolbarLink` / `CaomeiToolbarSeparator` / `CaomeiToolbarToggleGroup` / `CaomeiToolbarToggleItem` 组合使用。

## 移动端组件

- [ActionSheet 操作面板](./action-sheet)：从底部弹出的操作列表，以 Drawer 的底部抽屉组合实现；支持分组、危险项、取消项与选择后关闭。
- [DragSort 拖拽排序](./drag-sort)：可拖拽排序的列表，触屏长按 + 桌面原生拖拽，内置自动滚动与上移 / 下移按钮作为键盘替代。
- [NavBar 导航栏](./nav-bar)：路由级页头，左侧返回、中间标题、右侧操作，可选吸顶与安全区；不接 vue-router，`back` 事件交给使用方。
- [NoticeBar 通告条](./notice-bar)：页面内常驻或可关闭的短通知，支持语义色调、图标、关闭与操作区；不承担 live region 反馈。
- [PinchZoom 图片缩放](./pinch-zoom)：移动端图片查看器，双指捏合、放大后拖动、双击放大 / 复位，带缩放按钮与键盘兜底；只处理手势与倍数，不接管路由与相册。
- [PullRefresh 下拉刷新](./pull-refresh)：滚动容器顶部下拉触发刷新，`v-model:refreshing` 受控，失败与完成统一回弹。
- [SearchBar 搜索栏](./search-bar)：输入框 + 清除 + 取消 + 回车提交，支持加载指示与空态插槽；不承载结果列表。
- [SwipeAction 滑动操作](./swipe-action)：列表行左右滑动展开行首 / 行尾动作，手势有方向锁定与阈值回弹；动作按钮常驻 DOM，键盘聚焦即展开。
- [Tabbar 标签栏](./tabbar)：移动端顶层视图切换的展示层，维护 `v-model` 选中值与 `aria-current`；不接 vue-router、不做页面切换。

## 高级组件

- [Chart 图表](./chart)：图表封装用于渲染 ECharts 图表，`option` 原样透传、容器自适应、内核按需加载并在缺失时降级为占位；`vue-echarts` 与 `echarts` 为**可选 peer 依赖**（**使用前须先安装**）。
- [QRCode 二维码](./qrcode)：把文本或链接编码为二维码，支持容错级别、静区、配色与居中图标；编码器 `qrcode` 为直接依赖（随本库安装，未使用该组件时被摇树丢弃），失败时清空旧图并给出提示。
- [RichTextEditor 富文本编辑器](./rich-text-editor)：富文本编辑器是 `md-editor-v3` 的轻量封装，`v-model` 绑定 Markdown 源，暗色与语言跟随宿主状态自动联动；内核为可选 peer 依赖、按需加载（**使用前须先安装 `md-editor-v3`**）。

## 能力说明

- [组合式 API](./composables)：`useToast` / `useConfirm` / `useTheme` / `useLocale` 等库内能力
- [图标](./icons)：图标封装与 `@lucide/vue` 接入
- [内建文案与语言](./locale)：内建文案注入、语言切换与命名空间
