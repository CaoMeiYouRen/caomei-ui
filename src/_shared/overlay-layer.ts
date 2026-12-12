import { computed, inject, onBeforeUnmount, onMounted, provide, ref, watch, type ComputedRef, type InjectionKey, type MaybeRefOrGetter, toValue } from 'vue'

/**
 * 浮层层级栈：模态自动分层 + 锚定浮层派生 + 顶层提示。
 *
 * 设计（见 docs/design/governance/2026-12-12-phase64-m2-1-overlay-audit.md）：
 * - 模态层：`layer = 1, 2, …`；遮罩 = `1000 + (layer - 1) × 100`，内容 = 遮罩 + 1；
 * - 锚定浮层（dropdown / tooltip / tour）从所属模态内容层派生，分别 +49 / +59 / +69；
 * - 下一层模态的遮罩高于上一层模态的全部锚定浮层，从而自动压暗父层；
 * - Toast / Image 预览取 `max(基础 token, 1000 + 当前最高层 × 100)`，始终在模态之上；
 * - 显式 `zIndex` 保留为覆盖：内容取该值、遮罩取 `zIndex - 1`，锚定浮层从该值派生。
 *
 * SSR 安全：服务端不分配层（返回 0 层基础值）；客户端在挂载 / 开合时分配，避免 hydration 不一致。
 */

export const MODAL_BASE_Z = 1000
export const LAYER_STEP = 100
export const ANCHORED_OFFSETS = {
    dropdown: 49,
    tooltip: 59,
    tour: 69,
} as const

export type OverlayTier = keyof typeof ANCHORED_OFFSETS

export interface OverlayLayerContext {
    layer: number
    contentZ: number
    overlayZ: number
}

export type OverlayLayerInjection = ComputedRef<OverlayLayerContext | null>

const overlayLayerKey: InjectionKey<OverlayLayerInjection> = Symbol('caomei-overlay-layer')

let nextLayer = 1
const activeLayers = new Set<number>()
const topLayer = ref(0)

function isClient(): boolean {
    return typeof window !== 'undefined'
}

function syncTopLayer(): void {
    let max = 0
    for (const layer of activeLayers) {
        if (layer > max) {
            max = layer
        }
    }
    topLayer.value = max
}

function createLayerSnapshot(layer: number): OverlayLayerContext & { release: () => void } {
    if (!isClient()) {
        return {
            layer: 0,
            contentZ: MODAL_BASE_Z + 1,
            overlayZ: MODAL_BASE_Z,
            release: () => undefined,
        }
    }
    activeLayers.add(layer)
    syncTopLayer()
    return {
        layer,
        contentZ: MODAL_BASE_Z + 1 + (layer - 1) * LAYER_STEP,
        overlayZ: MODAL_BASE_Z + (layer - 1) * LAYER_STEP,
        release: (): void => {
            activeLayers.delete(layer)
            syncTopLayer()
        },
    }
}

/** 申请一个模态层；调用方负责在关闭 / 卸载时 `release()`。 */
export function acquireOverlayLayer(): OverlayLayerContext & { release: () => void } {
    if (!isClient()) {
        return createLayerSnapshot(0)
    }
    const layer = nextLayer
    nextLayer += 1
    return createLayerSnapshot(layer)
}

/** 测试用：重置层级栈；生产代码不得调用。 */
export function resetOverlayLayerState(): void {
    nextLayer = 1
    activeLayers.clear()
    topLayer.value = 0
}

/** 当前最高模态层（0 表示无模态）。 */
export function useTopOverlayLayer(): ComputedRef<number> {
    return computed(() => topLayer.value)
}

/** 顶层浮层（Toast / Image）的 z-index：始终高于当前最高模态。 */
export function useTopOverlayZ(base: number): ComputedRef<number> {
    return computed(() => Math.max(base, MODAL_BASE_Z + topLayer.value * LAYER_STEP))
}

/** 锚定浮层样式：有模态上下文时返回 `{ zIndex }`，否则 `undefined`（回退组件 token）。 */
export function useOverlayStyle(tier: OverlayTier): ComputedRef<Record<string, string> | undefined> {
    const context = inject(overlayLayerKey, null)
    return computed(() => {
        const current = context?.value
        if (!current) {
            return undefined
        }
        return { zIndex: String(current.contentZ + ANCHORED_OFFSETS[tier]) }
    })
}

export interface ModalLayerOptions {
    open: MaybeRefOrGetter<boolean>
    zIndex?: MaybeRefOrGetter<number | undefined>
    contentHook: string
    overlayHook: string
}

export interface ModalLayerResult {
    styles: ComputedRef<{
        content: Record<string, string> | undefined
        overlay: Record<string, string> | undefined
    }>
    context: OverlayLayerInjection
}

/**
 * 模态层级：显式 `zIndex` 同步生效（SSR 稳定）；未设置时在挂载 / 打开后自动申请层。
 */
export function useModalLayer(options: ModalLayerOptions): ModalLayerResult {
    const explicit = computed(() => toValue(options.zIndex))
    const open = computed(() => toValue(options.open))
    const auto = ref<OverlayLayerContext | null>(null)
    let release: (() => void) | undefined

    const context: OverlayLayerInjection = computed(() => {
        const z = explicit.value
        if (typeof z === 'number' && Number.isInteger(z)) {
            return { layer: 0, contentZ: z, overlayZ: z - 1 }
        }
        return auto.value
    })
    provide(overlayLayerKey, context)

    function clearAuto(): void {
        release?.()
        release = undefined
        auto.value = null
    }

    function syncAuto(): void {
        clearAuto()
        if (!isClient() || !open.value) {
            return
        }
        const z = explicit.value
        if (typeof z === 'number' && Number.isInteger(z)) {
            return
        }
        const acquired = acquireOverlayLayer()
        release = acquired.release
        auto.value = { layer: acquired.layer, contentZ: acquired.contentZ, overlayZ: acquired.overlayZ }
    }

    onMounted(syncAuto)
    watch([open, explicit], syncAuto)
    onBeforeUnmount(clearAuto)

    const styles = computed(() => ({
        content: context.value === null ? undefined : { [options.contentHook]: String(context.value.contentZ) },
        overlay: context.value === null ? undefined : { [options.overlayHook]: String(context.value.overlayZ) },
    }))

    return { styles, context }
}
