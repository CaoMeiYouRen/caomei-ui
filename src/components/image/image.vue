<script setup lang="ts">
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
    DialogTrigger,
} from 'reka-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useTopOverlayZ } from '../../_shared/overlay-layer'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import type { ImageProps, ImageStatus } from './types'

defineOptions({ name: 'CaomeiImage', inheritAttrs: false })

const icons = useInternalIcons()

defineSlots<{
    loading?: () => unknown
    error?: () => unknown
    indicatoricon?: () => unknown
}>()

const props = withDefaults(defineProps<ImageProps>(), {
    alt: '',
    ratio: undefined,
    fit: 'cover',
    lazy: false,
    preview: false,
})

const emit = defineEmits<{
    load: [event: Event]
    error: [event: Event]
    show: []
    hide: []
}>()

const rootRef = ref<HTMLElement>()
const imgRef = ref<HTMLImageElement>()
const status = ref<ImageStatus>('loading')
// 初值只由 lazy 决定，保证 SSR 与客户端首次渲染一致；不支持 IntersectionObserver 时在挂载后回退为立即加载
const shouldLoad = ref(!props.lazy)

const locale = useLocale()
const previewLabel = computed(() => locale.value.image.preview)
const previewTitle = computed(() => locale.value.image.label)
const closeLabel = computed(() => locale.value.image.close)
const zoomInLabel = computed(() => locale.value.image.zoomIn)
const zoomOutLabel = computed(() => locale.value.image.zoomOut)
const resetZoomLabel = computed(() => locale.value.image.resetZoom)
const zoomToolbarLabel = computed(() => locale.value.image.zoomToolbar)
const rotateLeftLabel = computed(() => locale.value.image.rotateLeft)
const rotateRightLabel = computed(() => locale.value.image.rotateRight)

/** 缩放上下限与步长：1 = 适应窗口；上限至少 4 倍，且不低于「1:1 原始像素」所需倍数 */
const MIN_ZOOM = 0.5
const MAX_ZOOM = 4
const MAX_ZOOM_CAP = 10
const ZOOM_STEP = 0.25
const WHEEL_STEP = 0.1

const zoom = ref(1)
const rotation = ref(0)
const stageRef = ref<HTMLElement>()
const previewImgRef = ref<HTMLImageElement>()
const pan = ref({ x: 0, y: 0 })
const dragging = ref(false)
let dragStart = { x: 0, y: 0, ox: 0, oy: 0 }
/** 双指手势：指针表 + 起始距离 / 起始缩放 / 起始中点 */
const pointers = new Map<number, { x: number, y: number }>()
let pinchStartDistance = 0
let pinchStartZoom = 1
let pinchStartCenter = { x: 0, y: 0 }
/** 指针已按下但尚未越过拖动阈值：此时不捕获指针，保证纯点击仍以图片为目标 */
let pendingDrag = false
/** 拖动结束后紧随的 click 不应被当作「点击空白区关闭」 */
let draggedDistance = 0

/**
 * 动态上限：大图被「适应窗口」缩小后，仍须能放大到原始像素（1:1）以上，
 * 否则会出现「放大后比原图还小」。预览图加载完成后由 `handlePreviewLoad()` 重算。
 */
const maxZoom = ref(MAX_ZOOM)

function updateMaxZoom(): void {
    const img = previewImgRef.value
    const natural = img?.naturalWidth ?? 0
    const rendered = img?.offsetWidth ?? 0
    const ratio = natural > 0 && rendered > 0 ? natural / rendered : 0
    maxZoom.value = Math.min(MAX_ZOOM_CAP, Math.max(MAX_ZOOM, ratio))
}

function handlePreviewLoad(): void {
    updateMaxZoom()
}

const zoomPercent = computed(() => `${Math.round(zoom.value * 100)}%`)
/** 读屏播报：缩放百分比 + 当前旋转角度（0° 时只播百分比） */
const viewStatus = computed(() => (rotation.value === 0 ? zoomPercent.value : `${zoomPercent.value} / ${rotation.value}°`))
const zoomStyle = computed(() => ({
    transform: `translate3d(${pan.value.x}px, ${pan.value.y}px, 0) rotate(${rotation.value}deg) scale(${zoom.value})`,
}))

/** 把平移量夹取到「缩放后的图片仍覆盖舞台」的范围；未放大时居中（0）。 */
function clampPan(next = pan.value): { x: number, y: number } {
    const stage = stageRef.value
    const img = previewImgRef.value
    if (!stage || !img) {
        return next
    }
    // 旋转 90 / 270 时宽高互换，夹取范围随之交换
    const swapped = rotation.value % 180 !== 0
    const renderedWidth = (swapped ? img.offsetHeight : img.offsetWidth) * zoom.value
    const renderedHeight = (swapped ? img.offsetWidth : img.offsetHeight) * zoom.value
    const overflowX = Math.max(0, (renderedWidth - stage.clientWidth) / 2)
    const overflowY = Math.max(0, (renderedHeight - stage.clientHeight) / 2)
    return {
        x: Math.min(overflowX, Math.max(-overflowX, next.x)),
        y: Math.min(overflowY, Math.max(-overflowY, next.y)),
    }
}

function resetView(): void {
    zoom.value = 1
    rotation.value = 0
    pan.value = { x: 0, y: 0 }
    pointers.clear()
    dragging.value = false
    pendingDrag = false
    pinchStartDistance = 0
}

/** 90° 步进旋转；复位平移并按新尺寸重新夹取。 */
function rotateBy(degrees: number): void {
    rotation.value = (rotation.value + degrees + 360) % 360
    pan.value = clampPan()
}

function applyZoom(next: number): void {
    zoom.value = Math.min(maxZoom.value, Math.max(MIN_ZOOM, Number(next.toFixed(2))))
    pan.value = clampPan()
}

function zoomBy(delta: number): void {
    applyZoom(zoom.value + delta)
}

function handleWheel(event: WheelEvent): void {
    // 滚轮缩放：向上放大、向下缩小；不做光标锚定（与工具条缩放保持同一中心语义）
    zoomBy(event.deltaY < 0 ? WHEEL_STEP : -WHEEL_STEP)
}

/** 捕获指针（合成事件 / 非活动指针可能抛 NotFoundError，忽略即可）。 */
function capturePointer(pointerId: number): void {
    const target = stageRef.value
    if (!target) {
        return
    }
    try {
        target.setPointerCapture(pointerId)
    } catch (error) {
        if (!(error instanceof DOMException && error.name === 'NotFoundError')) {
            throw error
        }
    }
}

function handlePointerDown(event: PointerEvent): void {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.size === 2) {
        // 双指始终捕获，避免手指移出舞台后丢失移动事件；并抑制随后的 click 关闭
        for (const pointerId of pointers.keys()) {
            capturePointer(pointerId)
        }
        const [first, second] = [...pointers.values()]
        pinchStartDistance = Math.hypot(second.x - first.x, second.y - first.y)
        pinchStartZoom = zoom.value
        pinchStartCenter = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }
        dragging.value = false
        pendingDrag = false
        draggedDistance = 99
        return
    }
    if (zoom.value <= 1 && rotation.value % 360 === 0) {
        return
    }
    // 越过拖动阈值后再捕获：纯点击不重定向 click，点击放大图不会关闭预览
    pendingDrag = true
    dragStart = { x: event.clientX, y: event.clientY, ox: pan.value.x, oy: pan.value.y }
}

function handlePointerMove(event: PointerEvent): void {
    if (pointers.has(event.pointerId)) {
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    }
    if (pointers.size === 2) {
        const [first, second] = [...pointers.values()]
        const distance = Math.hypot(second.x - first.x, second.y - first.y)
        if (pinchStartDistance > 0) {
            zoom.value = Math.min(maxZoom.value, Math.max(MIN_ZOOM, Number((pinchStartZoom * distance / pinchStartDistance).toFixed(2))))
        }
        const center = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }
        pan.value = clampPan({
            x: pan.value.x + center.x - pinchStartCenter.x,
            y: pan.value.y + center.y - pinchStartCenter.y,
        })
        pinchStartCenter = center
        return
    }
    if (!dragging.value && pendingDrag) {
        const moved = Math.abs(event.clientX - dragStart.x) + Math.abs(event.clientY - dragStart.y)
        if (moved <= 4) {
            return
        }
        capturePointer(event.pointerId)
        dragging.value = true
    }
    if (!dragging.value) {
        return
    }
    draggedDistance = Math.max(draggedDistance, Math.abs(event.clientX - dragStart.x) + Math.abs(event.clientY - dragStart.y))
    pan.value = clampPan({
        x: dragStart.ox + (event.clientX - dragStart.x),
        y: dragStart.oy + (event.clientY - dragStart.y),
    })
}

function endDrag(event?: PointerEvent): void {
    if (event) {
        pointers.delete(event.pointerId)
    }
    if (pointers.size < 2) {
        pinchStartDistance = 0
    }
    dragging.value = false
    pendingDrag = false
    // 延迟复位：click 在 pointerup 之后触发
    window.setTimeout(() => {
        draggedDistance = 0
    }, 0)
}

/**
 * 点击图片外的空白区关闭：内容层铺满视口后，空白区可能落在内容层内边距或舞台上，
 * 两者都按「点击遮罩」处理；点击放大图 / 工具条 / 关闭按钮不关闭。
 */
function handleBackdropClick(event: MouseEvent): void {
    if (draggedDistance > 4) {
        return
    }
    const target = event.target as HTMLElement | null
    const isBackdrop = target === event.currentTarget || target?.classList.contains('caomei-image__preview-stage') === true
    if (isBackdrop) {
        previewOpen.value = false
    }
}

function handleKeydown(event: KeyboardEvent): void {
    // 不拦截浏览器缩放 / 系统快捷键
    if (event.ctrlKey || event.metaKey || event.altKey) {
        return
    }
    if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        zoomBy(ZOOM_STEP)
        return
    }
    if (event.key === '-') {
        event.preventDefault()
        zoomBy(-ZOOM_STEP)
        return
    }
    if (event.key === '0') {
        event.preventDefault()
        resetView()
    }
    if (event.key === 'r' || event.key === 'R') {
        event.preventDefault()
        rotateBy(event.shiftKey ? -90 : 90)
    }
}

// 预览为组件内部状态（对齐 PrimeVue：无受控 prop），开合经 `show` / `hide` 事件对外表达
const previewOpen = ref(false)
const previewZ = useTopOverlayZ(1100)
const previewZStyle = computed<Record<string, string>>(() => ({ '--caomei-image-preview-z-index': String(previewZ.value) }))

watch(previewOpen, (value) => {
    resetView()
    if (value) {
        void nextTick(startObservingStage)
        emit('show')
    } else {
        teardownResizeObserver()
        pointers.clear()
        dragging.value = false
        pinchStartDistance = 0
        emit('hide')
    }
})

watch(() => props.src, resetView)

// `preview` 关闭时收回已打开的遮罩（含外部受控关闭属性）
watch(() => props.preview, (enabled) => {
    if (!enabled) {
        previewOpen.value = false
    }
})

const ratioStyle = computed(() => (props.ratio === undefined
    ? undefined
    : { aspectRatio: String(props.ratio) }))
const imgStyle = computed(() => ({ objectFit: props.fit }))

let observer: IntersectionObserver | undefined

function teardownObserver(): void {
    observer?.disconnect()
    observer = undefined
}

function startObserving(): void {
    if (!props.lazy || shouldLoad.value) {
        return
    }
    if (typeof IntersectionObserver === 'undefined' || !rootRef.value) {
        shouldLoad.value = true
        return
    }
    observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
            shouldLoad.value = true
            teardownObserver()
        }
    })
    observer.observe(rootRef.value)
}

let stageResizeObserver: ResizeObserver | undefined

function teardownResizeObserver(): void {
    stageResizeObserver?.disconnect()
    stageResizeObserver = undefined
}

/** 舞台尺寸变化（窗口缩放 / 横竖屏）后重算 1:1 上限，并按新上限夹取当前缩放。 */
function syncZoomOnResize(): void {
    updateMaxZoom()
    if (zoom.value > maxZoom.value) {
        zoom.value = maxZoom.value
    }
    pan.value = clampPan()
}

function startObservingStage(): void {
    if (typeof ResizeObserver === 'undefined' || !stageRef.value) {
        return
    }
    teardownResizeObserver()
    stageResizeObserver = new ResizeObserver(() => {
        syncZoomOnResize()
    })
    stageResizeObserver.observe(stageRef.value)
}

onMounted(() => {
    // SSR / 水合兜底：服务端直出的 img 可能在水合前已完成加载，此时不会再触发 load。
    // 该分支不补发 load / error 事件，仅同步内部状态。
    const img = imgRef.value
    if (img?.complete) {
        status.value = img.naturalWidth > 0 ? 'loaded' : 'error'
    }
    startObserving()
})

onBeforeUnmount(() => {
    teardownObserver()
    teardownResizeObserver()
})

watch(() => props.src, () => {
    status.value = 'loading'
})

watch(() => props.lazy, (lazy) => {
    if (!lazy) {
        shouldLoad.value = true
        teardownObserver()
        return
    }
    if (!shouldLoad.value) {
        startObserving()
    }
})

function handleLoad(event: Event): void {
    status.value = 'loaded'
    emit('load', event)
}

function handleError(event: Event): void {
    status.value = 'error'
    emit('error', event)
}
</script>

<template>
    <div
        ref="rootRef"
        v-bind="$attrs"
        class="caomei-image"
        :class="[`caomei-image--${status}`, {'caomei-image--ratio': ratio !== undefined}]"
        :style="ratioStyle"
    >
        <img
            v-if="shouldLoad"
            :key="src"
            ref="imgRef"
            class="caomei-image__img"
            :src="src"
            :alt="alt"
            :style="imgStyle"
            @load="handleLoad"
            @error="handleError"
        >
        <!-- 仅加载成功后提供预览入口：失败 / 加载中打开遮罩没有可放大内容。
             入口经 DialogTrigger 无条件登记 triggerElement（DialogContentImpl 仅在活动元素
             非 body 时回退捕获 activeElement），关闭后才能把焦点稳定交回入口。 -->
        <DialogRoot v-model:open="previewOpen">
            <DialogTrigger
                v-if="preview && status === 'loaded'"
                as-child
            >
                <button
                    type="button"
                    class="caomei-image__preview-trigger"
                    :aria-label="previewLabel"
                >
                    <CaomeiIconTooltip :content="previewLabel">
                        <span class="caomei-image__preview-icon">
                            <slot name="indicatoricon">
                                <CaomeiIcon :icon="previewIcon ?? icons.eye" />
                            </slot>
                        </span>
                    </CaomeiIconTooltip>
                </button>
            </DialogTrigger>
            <DialogPortal>
                <DialogOverlay
                    class="caomei-image__preview-overlay"
                    :style="previewZStyle"
                />
                <DialogContent
                    class="caomei-image__preview-content"
                    :style="previewZStyle"
                    aria-modal="true"
                    @click="handleBackdropClick"
                    @keydown="handleKeydown"
                >
                    <DialogTitle class="caomei-image__preview-title">
                        {{ previewTitle }}
                    </DialogTitle>
                    <DialogDescription class="caomei-image__preview-description">
                        {{ alt }}
                    </DialogDescription>
                    <CaomeiIconTooltip :content="closeLabel" ignore-non-keyboard-focus>
                        <DialogClose
                            class="caomei-image__preview-close"
                            :aria-label="closeLabel"
                        >
                            <CaomeiIcon :icon="icons.dismiss" />
                        </DialogClose>
                    </CaomeiIconTooltip>
                    <div
                        ref="stageRef"
                        class="caomei-image__preview-stage"
                        :class="{'caomei-image__preview-stage--dragging': dragging}"
                        @wheel.prevent="handleWheel"
                        @click="handleBackdropClick"
                        @pointerdown="handlePointerDown"
                        @pointermove="handlePointerMove"
                        @pointerup="endDrag"
                        @pointercancel="endDrag"
                    >
                        <img
                            ref="previewImgRef"
                            class="caomei-image__preview-img"
                            :class="{'caomei-image__preview-img--zoomed': zoom > 1 || rotation !== 0}"
                            :style="zoomStyle"
                            :src="src"
                            :alt="alt"
                            draggable="false"
                            @load="handlePreviewLoad"
                        >
                    </div>
                    <div
                        class="caomei-image__preview-toolbar"
                        role="group"
                        :aria-label="zoomToolbarLabel"
                    >
                        <button
                            type="button"
                            class="caomei-image__preview-zoom-button"
                            :aria-label="zoomOutLabel"
                            :disabled="zoom <= MIN_ZOOM"
                            @click="zoomBy(-ZOOM_STEP)"
                        >
                            <CaomeiIcon :icon="icons.zoomOut" />
                        </button>
                        <button
                            type="button"
                            class="caomei-image__preview-zoom-button caomei-image__preview-zoom-reset"
                            :aria-label="resetZoomLabel"
                            @click="resetView"
                        >
                            {{ zoomPercent }}
                        </button>
                        <button
                            type="button"
                            class="caomei-image__preview-zoom-button"
                            :aria-label="zoomInLabel"
                            :disabled="zoom >= maxZoom"
                            @click="zoomBy(ZOOM_STEP)"
                        >
                            <CaomeiIcon :icon="icons.zoomIn" />
                        </button>
                        <button
                            type="button"
                            class="caomei-image__preview-zoom-button"
                            :aria-label="rotateLeftLabel"
                            @click="rotateBy(-90)"
                        >
                            <CaomeiIcon :icon="icons.rotateCcw" />
                        </button>
                        <button
                            type="button"
                            class="caomei-image__preview-zoom-button"
                            :aria-label="rotateRightLabel"
                            @click="rotateBy(90)"
                        >
                            <CaomeiIcon :icon="icons.rotateCw" />
                        </button>
                        <span
                            class="caomei-image__preview-zoom-status"
                            aria-live="polite"
                        >{{ viewStatus }}</span>
                    </div>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>
        <div
            v-if="status === 'loading'"
            class="caomei-image__placeholder caomei-image__placeholder--loading"
            aria-hidden="true"
        >
            <slot name="loading" />
        </div>
        <div
            v-else-if="status === 'error'"
            class="caomei-image__placeholder caomei-image__placeholder--error"
        >
            <slot name="error">
                <CaomeiIcon
                    :icon="icons.imageOff"
                    class="caomei-image__fallback"
                />
            </slot>
        </div>
    </div>
</template>

<style scoped>
.caomei-image {
    position: relative;
    display: block;
    overflow: hidden;
    background: var(--caomei-image-bg, var(--caomei-color-bg-elevated));
}

.caomei-image__img {
    display: block;
    width: 100%;
    height: 100%;
}

@keyframes caomei-image-in {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

/* 动效优先模式：图片元素出现 / 更换 src 后淡入；只改不透明度，不产生位移 */
:where([data-motion='expressive']) .caomei-image__img {
    animation: caomei-image-in var(--caomei-motion-duration-base) var(--caomei-motion-ease-out);
}

.caomei-image__placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--caomei-image-placeholder-color, var(--caomei-color-text-muted));
    font-size: var(--caomei-image-placeholder-size, 24px);
}

:where(.caomei-image__placeholder--loading) {
    --caomei-image-pulse-duration: 1.2s;
}

.caomei-image__placeholder--loading {
    background: var(--caomei-image-loading-bg, var(--caomei-color-bg-elevated));
    animation: caomei-image-pulse var(--caomei-image-pulse-duration) var(--caomei-motion-ease-in-out) infinite;
}

/* 覆盖整张图的点击入口：悬停 / 聚焦时以遮罩底色显现指示器，粗指针设备常显 */
.caomei-image__preview-trigger {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--caomei-image-preview-color, var(--caomei-color-on-solid));
    cursor: zoom-in;
    font-size: var(--caomei-image-preview-icon-size, 24px);
}

.caomei-image__preview-trigger:hover,
.caomei-image__preview-trigger:focus-visible {
    background: var(--caomei-color-mask);
}

.caomei-image__preview-trigger:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, -2px);
}

.caomei-image__preview-icon {
    opacity: 0;
    transition: opacity var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-image__preview-trigger:hover .caomei-image__preview-icon,
.caomei-image__preview-trigger:focus-visible .caomei-image__preview-icon {
    opacity: 1;
}

/* 预览为最高层模态：默认取 Toast 同层（1100），高于 Dialog / Drawer（1000 / 1001）与浮层（1050），
   内容再 +1；可按需覆盖该变量。 */
.caomei-image__preview-overlay {
    position: fixed;
    z-index: var(--caomei-image-preview-z-index, var(--caomei-z-toast));
    inset: 0;
    background: var(--caomei-color-mask);
}

/*
  预览内容占满视口（内边距让开安全区），而不是按内容收缩：
  宿主常见的 `img { max-width: 100% }`（VitePress 基础样式、Tailwind Preflight 等）会让
  「最大宽度 = 父级百分比」在收缩到 0 的容器里循环依赖，最终把预览图压成 0×0。
  给舞台一个确定的尺寸后，百分比才有着力点，同时天然获得「适应窗口」的默认比例。
*/
.caomei-image__preview-content {
    position: fixed;
    z-index: calc(var(--caomei-image-preview-z-index, var(--caomei-z-toast)) + 1);
    inset: 0;
    display: grid;
    place-items: center;
    padding-inline: calc(var(--caomei-space-4) + var(--caomei-safe-area-left, 0px)) calc(var(--caomei-space-4) + var(--caomei-safe-area-right, 0px));
    padding-block: calc(var(--caomei-space-4) + var(--caomei-safe-area-top, 0px)) calc(var(--caomei-space-4) + var(--caomei-safe-area-bottom, 0px));
}

.caomei-image__preview-stage {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;

    /* 放大后由组件接管指针手势（拖动平移）；否则移动端会被判为页面滚动而中途 pointercancel */
    overflow: hidden;
    touch-action: none;
}

/* 放大后进入平移模式：光标提示可拖动；拖动中切换为抓取态 */
.caomei-image__preview-img--zoomed {
    cursor: grab;
}

.caomei-image__preview-stage--dragging .caomei-image__preview-img {
    cursor: grabbing;
}

/* 缩放读数：屏幕阅读器播报区（视觉上由工具条中间的百分比呈现） */
.caomei-image__preview-zoom-status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    padding: 0;
    border: 0;
    margin: -1px;
    clip-path: inset(50%);
    white-space: nowrap;
}

.caomei-image__preview-toolbar {
    position: absolute;
    bottom: calc(var(--caomei-space-4) + var(--caomei-safe-area-bottom, 0px));
    left: 50%;
    display: inline-flex;
    align-items: center;
    gap: var(--caomei-space-1);
    padding: var(--caomei-space-1);
    border-radius: var(--caomei-radius-full);
    background: var(--caomei-image-preview-toolbar-bg, var(--caomei-color-bg-elevated));
    box-shadow: var(--caomei-shadow-md);
    color: var(--caomei-color-text);
    transform: translateX(-50%);
}

.caomei-image__preview-zoom-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--caomei-control-height-sm);
    height: var(--caomei-control-height-sm);
    padding: 0 var(--caomei-space-1);
    border: 0;
    border-radius: var(--caomei-radius-full);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--caomei-font-size-sm);
    cursor: pointer;
}

.caomei-image__preview-zoom-button:hover:not(:disabled) {
    background: var(--caomei-color-bg-hover);
}

.caomei-image__preview-zoom-button:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

.caomei-image__preview-zoom-button:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

/* 百分比读数使用等宽数字，缩放时宽度不跳动 */
.caomei-image__preview-zoom-reset {
    min-width: 4.5em;
    padding-inline: var(--caomei-space-2);
    font-variant-numeric: tabular-nums;
}

@media (pointer: coarse) {
    .caomei-image__preview-zoom-button {
        min-width: var(--caomei-control-height-lg);
        height: var(--caomei-control-height-lg);
    }
}

.caomei-image__preview-title,
.caomei-image__preview-description {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    padding: 0;
    border: 0;
    margin: -1px;
    clip-path: inset(50%);
    white-space: nowrap;
}

.caomei-image__preview-img {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    border-radius: var(--caomei-radius-md);
    object-fit: contain;
}

/*
  关闭按钮跟随预览面板定位：面板两轴已按安全区收缩并居中，按钮相对面板右上角的固定偏移即可，
  不再叠加安全区 token（否则会在面板内额外内缩一层）。
*/
.caomei-image__preview-close {
    position: absolute;
    top: calc(var(--caomei-space-2) + var(--caomei-safe-area-top, 0px));
    right: calc(var(--caomei-space-2) + var(--caomei-safe-area-right, 0px));
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: var(--caomei-space-1);
    border: 0;
    border-radius: var(--caomei-radius-full);
    background: var(--caomei-color-mask);
    color: var(--caomei-image-preview-close-color, var(--caomei-color-on-solid));
    cursor: pointer;
    font-size: var(--caomei-image-preview-close-size, 20px);
}

.caomei-image__preview-close:focus-visible {
    outline: 2px solid var(--caomei-color-on-solid);
    outline-offset: 2px;
}

@keyframes caomei-image-pulse {
    0%,
    100% {
        opacity: 1;
    }

    50% {
        opacity: 0.55;
    }
}

@media (pointer: coarse) {
    /* 粗指针设备无 hover，指示器常显并带底色保证可发现性与对比度 */
    .caomei-image__preview-icon {
        opacity: 1;
        padding: var(--caomei-space-2);
        border-radius: var(--caomei-radius-full);
        background: var(--caomei-color-mask);
    }
}

@media (prefers-reduced-motion: reduce) {
    .caomei-image__placeholder--loading {
        animation: none;
    }

    :where([data-motion='expressive']) .caomei-image__img {
        animation: none;
    }

    .caomei-image__preview-icon {
        transition: none;
    }
}
</style>
