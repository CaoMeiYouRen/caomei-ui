<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useLocale } from '../../composables/use-locale'
import type { PinchZoomProps } from './types'

defineOptions({ name: 'CaomeiPinchZoom' })

const props = withDefaults(defineProps<Omit<PinchZoomProps, 'scale'>>(), {
    alt: '',
    min: 1,
    max: 4,
    doubleTapScale: 2,
    disabled: false,
})

const locale = useLocale()

const scale = defineModel<number>('scale', { default: 1 })

const stageRef = ref<HTMLElement | null>(null)
const imageRef = ref<HTMLImageElement | null>(null)
const offset = ref({ x: 0, y: 0 })
const dragging = ref(false)

const pointers = new Map<number, { x: number, y: number }>()
let pinchStart: {
    distance: number
    scale: number
    midX: number
    midY: number
    offsetX: number
    offsetY: number
} | null = null
let dragStart: { x: number, y: number, offsetX: number, offsetY: number } | null = null
let tapStart: { at: number, x: number, y: number } | null = null
let lastTap: { at: number, x: number, y: number } | null = null
/**
 * 触摸双击由指针事件识别；浏览器合成的 dblclick 在窗口内忽略，避免二次切换。
 * 取舍：抑制窗口是元素级的，混合设备上「触摸双击后 500ms 内再用鼠标双击」会被吞一次。
 */
let suppressDoubleClickUntil = 0

const TAP_MOVE_THRESHOLD = 8
const DOUBLE_TAP_INTERVAL = 300
const DOUBLE_TAP_DISTANCE = 16
const DOUBLE_CLICK_SUPPRESS_MS = 500
const TAP_MAX_DURATION = 300

const label = computed(() => props.label ?? locale.value.pinchZoom.label)
const zoomInLabel = computed(() => props.zoomInLabel ?? locale.value.pinchZoom.zoomIn)
const zoomOutLabel = computed(() => props.zoomOutLabel ?? locale.value.pinchZoom.zoomOut)
const resetLabel = computed(() => props.resetLabel ?? locale.value.pinchZoom.reset)

const zoomed = computed(() => scale.value > props.min)

const imageStyle = computed(() => ({
    transform: `translate3d(${offset.value.x}px, ${offset.value.y}px, 0) scale(${scale.value})`,
}))

const rootClass = computed(() => ({
    'caomei-pinch-zoom--zoomed': zoomed.value,
    'caomei-pinch-zoom--disabled': props.disabled,
}))

/** 缩放倍数钳位到 `min` / `max` 区间 */
function clampScale(value: number): number {
    if (!Number.isFinite(value)) {
        return props.min
    }
    return Math.min(props.max, Math.max(props.min, value))
}

/** 当前倍数下允许的最大位移：图片在舞台内的可移动余量 */
function maxOffset(current = scale.value): { x: number, y: number } {
    const stage = stageRef.value
    const image = imageRef.value
    if (!stage || !image) {
        return { x: 0, y: 0 }
    }
    const width = image.clientWidth || image.naturalWidth
    const height = image.clientHeight || image.naturalHeight
    return {
        x: Math.max(0, (width * current - stage.clientWidth) / 2),
        y: Math.max(0, (height * current - stage.clientHeight) / 2),
    }
}

function clampOffset(next: { x: number, y: number }): { x: number, y: number } {
    const limit = maxOffset()
    return {
        x: Math.min(limit.x, Math.max(-limit.x, next.x)),
        y: Math.min(limit.y, Math.max(-limit.y, next.y)),
    }
}

/** 复位到最小倍数并清空位移 */
function reset(): void {
    scale.value = props.min
    offset.value = { x: 0, y: 0 }
}

/** 以舞台中心为锚点按倍率缩放 */
function zoomBy(factor: number): void {
    if (props.disabled) {
        return
    }
    const next = clampScale(scale.value * factor)
    if (next === scale.value) {
        return
    }
    scale.value = next
    offset.value = next === props.min ? { x: 0, y: 0 } : clampOffset(offset.value)
}

function toggleZoom(): void {
    if (props.disabled) {
        return
    }
    if (zoomed.value) {
        reset()
        return
    }
    scale.value = clampScale(props.doubleTapScale)
    offset.value = { x: 0, y: 0 }
}

function onPointerDown(event: PointerEvent): void {
    if (props.disabled) {
        return
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
        return
    }
    // 只跟踪前两指：第三指不参与捏合，避免抬起原指后基准错位
    if (pointers.size >= 2) {
        return
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    dragging.value = true
    if (pointers.size === 1) {
        dragStart = {
            x: event.clientX,
            y: event.clientY,
            offsetX: offset.value.x,
            offsetY: offset.value.y,
        }
        tapStart = { at: Date.now(), x: event.clientX, y: event.clientY }
    } else if (pointers.size === 2) {
        const [first, second] = [...pointers.values()]
        pinchStart = {
            distance: Math.hypot(first.x - second.x, first.y - second.y) || 1,
            scale: scale.value,
            midX: (first.x + second.x) / 2,
            midY: (first.y + second.y) / 2,
            offsetX: offset.value.x,
            offsetY: offset.value.y,
        }
        dragStart = null
        tapStart = null
        lastTap = null
    }
    if (event.pointerType !== 'mouse') {
        try {
            stageRef.value?.setPointerCapture(event.pointerId)
        } catch {
            // 合成事件或指针已失效时捕获不可用：document 监听仍可承接移动
        }
    }
}

function onPointerMove(event: PointerEvent): void {
    if (!pointers.has(event.pointerId)) {
        return
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.size >= 2 && pinchStart) {
        const [first, second] = [...pointers.values()]
        const distance = Math.hypot(first.x - second.x, first.y - second.y) || 1
        const next = clampScale(pinchStart.scale * (distance / pinchStart.distance))
        scale.value = next
        if (next === props.min) {
            offset.value = { x: 0, y: 0 }
            return
        }
        const midX = (first.x + second.x) / 2
        const midY = (first.y + second.y) / 2
        offset.value = clampOffset({
            x: pinchStart.offsetX + (midX - pinchStart.midX),
            y: pinchStart.offsetY + (midY - pinchStart.midY),
        })
        return
    }
    if (pointers.size === 1 && dragStart && scale.value > props.min) {
        offset.value = clampOffset({
            x: dragStart.offsetX + (event.clientX - dragStart.x),
            y: dragStart.offsetY + (event.clientY - dragStart.y),
        })
    }
}

function isTap(event: PointerEvent): boolean {
    if (!tapStart) {
        return false
    }
    const moved = Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y)
    return moved <= TAP_MOVE_THRESHOLD && Date.now() - tapStart.at <= TAP_MAX_DURATION
}

function onPointerEnd(event: PointerEvent, canceled: boolean): void {
    if (!pointers.has(event.pointerId)) {
        return
    }
    pointers.delete(event.pointerId)
    if (event.pointerType !== 'mouse' && stageRef.value?.hasPointerCapture(event.pointerId)) {
        stageRef.value.releasePointerCapture(event.pointerId)
    }
    if (pointers.size < 2) {
        pinchStart = null
    }
    if (pointers.size === 1) {
        const [remaining] = [...pointers.values()]
        dragStart = {
            x: remaining.x,
            y: remaining.y,
            offsetX: offset.value.x,
            offsetY: offset.value.y,
        }
        return
    }
    dragging.value = false
    dragStart = null
    // 取消或结束都收敛到合法位移，避免越界残留
    offset.value = clampOffset(offset.value)
    // 鼠标双击由 dblclick 承接，避免与指针轻点重复触发
    if (canceled || event.pointerType === 'mouse' || !isTap(event)) {
        tapStart = null
        return
    }
    const now = Date.now()
    if (lastTap && now - lastTap.at <= DOUBLE_TAP_INTERVAL && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) <= DOUBLE_TAP_DISTANCE) {
        lastTap = null
        tapStart = null
        suppressDoubleClickUntil = now + DOUBLE_CLICK_SUPPRESS_MS
        toggleZoom()
        return
    }
    lastTap = { at: now, x: event.clientX, y: event.clientY }
    tapStart = null
}

function onPointerUp(event: PointerEvent): void {
    onPointerEnd(event, false)
}

function onPointerCancel(event: PointerEvent): void {
    onPointerEnd(event, true)
}

function onDoubleClick(): void {
    if (Date.now() < suppressDoubleClickUntil) {
        return
    }
    toggleZoom()
}

function onKeydown(event: KeyboardEvent): void {
    if (props.disabled || event.ctrlKey || event.metaKey || event.altKey) {
        return
    }
    if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        zoomBy(1.5)
    } else if (event.key === '-' || event.key === '_') {
        event.preventDefault()
        zoomBy(1 / 1.5)
    } else if (event.key === '0') {
        event.preventDefault()
        reset()
    }
}

/** 初始值、外部写入与 `min` / `max` 变更都需要钳位与位移收敛 */
watch([scale, (): number => props.min, (): number => props.max], () => {
    const clamped = clampScale(scale.value)
    if (clamped !== scale.value) {
        scale.value = clamped
        return
    }
    offset.value = clamped === props.min ? { x: 0, y: 0 } : clampOffset(offset.value)
}, { immediate: true })

onBeforeUnmount(() => {
    pointers.clear()
    pinchStart = null
    dragStart = null
    tapStart = null
    lastTap = null
})

defineExpose({ reset, zoomBy })
</script>

<template>
    <div
        class="caomei-pinch-zoom"
        :class="rootClass"
        :data-scale="scale"
    >
        <div
            ref="stageRef"
            class="caomei-pinch-zoom__stage"
            :data-dragging="dragging || undefined"
            role="group"
            :aria-label="label"
            :tabindex="disabled ? -1 : 0"
            :style="{touchAction: 'none'}"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerCancel"
            @dblclick="onDoubleClick"
            @keydown="onKeydown"
        >
            <img
                ref="imageRef"
                class="caomei-pinch-zoom__image"
                :src="src"
                :alt="alt"
                :style="imageStyle"
                draggable="false"
            >
        </div>
        <div class="caomei-pinch-zoom__controls">
            <button
                type="button"
                class="caomei-pinch-zoom__button"
                :aria-label="zoomOutLabel"
                :disabled="disabled || scale <= min"
                @click="zoomBy(1 / 1.5)"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                >
                    <path d="M5 12h14" />
                </svg>
            </button>
            <button
                type="button"
                class="caomei-pinch-zoom__button"
                :aria-label="resetLabel"
                :disabled="disabled || (!zoomed && offset.x === 0 && offset.y === 0)"
                @click="reset"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M3 12a9 9 0 1 0 3-6.7" />
                    <path d="M3 4v5h5" />
                </svg>
            </button>
            <button
                type="button"
                class="caomei-pinch-zoom__button"
                :aria-label="zoomInLabel"
                :disabled="disabled || scale >= max"
                @click="zoomBy(1.5)"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                >
                    <path d="M12 5v14M5 12h14" />
                </svg>
            </button>
        </div>
    </div>
</template>

<style scoped>
/*
  `--caomei-pinch-zoom-*` 仅作覆盖钩子（消费处带默认回退值）。
  舞台的 `touch-action: none` 由舞台节点内联声明：缩放与拖动都由组件接管，避免浏览器接管后触发 pointercancel。
*/
.caomei-pinch-zoom {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-2);
    width: 100%;
    max-width: var(--caomei-pinch-zoom-max-width, 100%);
}

.caomei-pinch-zoom__stage {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: var(--caomei-pinch-zoom-height, 320px);
    overflow: hidden;
    background: var(--caomei-color-bg-elevated);
    border-radius: var(--caomei-radius-md);
    user-select: none;
    cursor: zoom-in;
    outline: none;
}

.caomei-pinch-zoom__stage:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

.caomei-pinch-zoom--zoomed .caomei-pinch-zoom__stage {
    cursor: grab;
}

.caomei-pinch-zoom__stage[data-dragging] {
    cursor: grabbing;
}

.caomei-pinch-zoom__image {
    display: block;
    max-width: 100%;
    max-height: 100%;
    transform-origin: center;
    transition: transform var(--caomei-motion-duration-base) var(--caomei-motion-ease-out);
    -webkit-user-drag: none;
    pointer-events: none;
}

.caomei-pinch-zoom__stage[data-dragging] .caomei-pinch-zoom__image {
    transition: none;
}

.caomei-pinch-zoom__controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--caomei-space-2);
}

.caomei-pinch-zoom__button {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    min-height: 40px;
    padding: 0;
    color: var(--caomei-color-text);
    background: var(--caomei-color-bg);
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-sm);
    cursor: pointer;
}

.caomei-pinch-zoom__button:hover:not(:disabled) {
    background: var(--caomei-color-bg-elevated);
}

.caomei-pinch-zoom__button:disabled {
    color: var(--caomei-color-text-muted);
    opacity: var(--caomei-disabled-opacity);
    cursor: not-allowed;
}

.caomei-pinch-zoom--disabled .caomei-pinch-zoom__stage {
    cursor: default;
}

@media (prefers-reduced-motion: reduce) {
    .caomei-pinch-zoom__image {
        transition: none;
    }
}
</style>
