import type { CaomeiLocaleMessages } from './types'

const zhCN: CaomeiLocaleMessages = {
    qrcode: {
        label: '二维码',
        loading: '正在生成二维码…',
        loadFailed: '二维码生成失败，请确认已安装 qrcode 且内容可编码。',
    },
    rating: {
        label: '评分',
        readonlyLabel: '只读评分',
        valueLabel: '{value}',
    },
    anchor: {
        label: '锚点导航',
    },
    autoComplete: {
        empty: '无匹配建议',
        open: '展开建议',
    },
    calendar: {
        prev: '上个月',
        next: '下个月',
        label: '日历',
    },
    chart: {
        loading: '正在加载图表…',
        loadFailed: '图表加载失败，请确认已安装 vue-echarts',
    },
    cascader: {
        empty: '暂无数据',
        clear: '清除',
    },
    checkbox: {
        selectAll: '全选',
    },
    colorPicker: {
        label: '颜色',
        hex: '十六进制颜色',
        hue: '色相',
        area: '饱和度与明度',
        swatches: '预设颜色',
        saturation: '饱和度',
        brightness: '明度',
        areaRole: '颜色选择区域',
        thumbRole: '颜色滑块',
    },
    confirm: {
        confirm: '确定',
        cancel: '取消',
    },
    dataView: {
        empty: '暂无数据',
    },
    datePicker: {
        label: '日期',
        range: '日期范围',
        rangeStart: '开始',
        rangeEnd: '结束',
        time: '时间',
        hour: '时',
        minute: '分',
        second: '秒',
        prevYear: '上一年',
        nextYear: '下一年',
    },
    navBar: {
        label: '导航栏',
        back: '返回',
    },
    dialog: {
        label: '对话框',
        close: '关闭',
        maximize: '最大化',
        restore: '还原',
    },
    drawer: {
        label: '抽屉',
        close: '关闭',
    },
    fileUpload: {
        choose: '选择文件',
        prompt: '点击选择文件，或将文件拖拽到此处',
        noFileChosen: '未选择文件',
        fileChosen: '已选择 {count} 个文件',
        sizeExceeded: '{name} 超过大小上限 {max}',
        remove: '移除 {name}',
    },
    image: {
        label: '图片预览',
        preview: '预览图片',
        close: '关闭',
        zoomIn: '放大',
        zoomOut: '缩小',
        resetZoom: '还原视图',
        zoomToolbar: '缩放工具条',
        rotateLeft: '向左旋转',
        rotateRight: '向右旋转',
    },
    input: {
        clear: '清除',
    },
    inputNumber: {
        increase: '增加',
        decrease: '减少',
    },
    inputOtp: {
        cellLabel: '验证码第 {index} 位，共 {total} 位',
    },
    message: {
        close: '关闭',
    },
    multiSelect: {
        open: '展开选项',
        remove: '移除',
        empty: '无匹配选项',
        clear: '清除',
    },
    pagination: {
        label: '分页',
        first: '首页',
        previous: '上一页',
        next: '下一页',
        last: '末页',
        page: '第 {page} 页',
        rowsPerPage: '每页条数',
        range: '{start} 到 {end} 共 {total} 条',
    },
    password: {
        show: '显示密码',
        hide: '隐藏密码',
        prompt: '请输入密码',
        weak: '强度：弱',
        medium: '强度：中',
        strong: '强度：强',
    },
    progress: {
        loading: '加载中',
        bar: '进度',
    },
    infiniteScroll: {
        loading: '加载中',
        finished: '没有更多了',
        error: '加载失败',
        retry: '点击重试',
    },
    pullRefresh: {
        pulling: '下拉刷新',
        release: '松开刷新',
        refreshing: '正在刷新…',
    },
    pinchZoom: {
        label: '图片缩放',
        zoomIn: '放大',
        zoomOut: '缩小',
        reset: '复位',
    },
    dragSort: {
        moveUp: '上移',
        moveDown: '下移',
        moved: '已移动到第 {position} 项',
    },
    swipeAction: {
        startLabel: '行首操作',
        endLabel: '行尾操作',
    },
    richTextEditor: {
        loading: '正在加载编辑器…',
        loadFailed: '编辑器加载失败，请确认已安装 md-editor-v3',
    },
    select: {
        clear: '清除',
    },
    slider: {
        thumb: '滑块',
        minimum: '最小值',
        maximum: '最大值',
    },
    splitButton: {
        menu: '更多操作',
    },
    splitter: {
        resize: '调整面板大小',
    },
    stepper: {
        label: '步骤',
    },
    tag: {
        close: '删除',
    },
    table: {
        empty: '暂无数据',
        selectAll: '全选当前页',
        selectRow: '选择该行',
        expandRowGroup: '展开分组',
        collapseRowGroup: '收起分组',
        expandRow: '展开行',
        collapseRow: '收起行',
        columnResize: '调整「{column}」列宽',
    },
    tagsInput: {
        clear: '清空',
    },
    transfer: {
        source: '源列表',
        target: '目标列表',
        search: '搜索',
        empty: '暂无数据',
        moveToTarget: '移到右侧',
        moveToSource: '移到左侧',
    },
    toast: {
        label: '通知',
        viewport: '通知 ({hotkey})',
        close: '关闭',
    },
    backTop: {
        label: '回到顶部',
    },
    timePicker: {
        hour: '时',
        minute: '分',
        second: '秒',
        am: '上午',
        pm: '下午',
    },
    actionSheet: {
        label: '操作面板',
        cancel: '取消',
    },
    tabbar: {
        label: '主导航',
    },
    tour: {
        label: '产品引导',
        next: '下一步',
        prev: '上一步',
        skip: '跳过',
        finish: '完成',
    },
    carousel: {
        prev: '上一张',
        next: '下一张',
        slide: '第 {index} 张，共 {total} 张',
    },
}

export default zhCN
