<script setup lang="ts">
import {
    ColorAreaArea,
    ColorAreaRoot,
    ColorAreaThumb,
    ColorFieldInput,
    ColorFieldRoot,
    ColorSliderRoot,
    ColorSliderThumb,
    ColorSliderTrack,
    colorToString,
    convertToHsb,
    parseColor,
} from 'reka-ui'
import { computed } from 'vue'
import { toHex6 } from '../_shared/color'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'

defineOptions({ name: 'CaomeiColorPickerPanel' })

const props = withDefaults(defineProps<{
    /** 当前颜色（`#rrggbb`） */
    modelValue: string
    disabled?: boolean
    showInput?: boolean
    swatches?: string[]
    hexLabel?: string
    hueLabel?: string
    areaLabel?: string
    swatchesLabel?: string
    saturationLabel?: string
    brightnessLabel?: string
    areaRole?: string
    thumbRole?: string
}>(), {
    disabled: false,
    showInput: true,
})

const emit = defineEmits<{
    'update:modelValue': [value: string]
}>()

// 归一后去重：`#0f0` 与 `#00ff00` 是同一颜色，重复渲染会让 radiogroup 出现多个选中项
const normalizedSwatches = computed(() => Array.from(new Set((props.swatches ?? []).map((swatch) => toHex6(swatch)))))

/** 当前模型命中的色板索引；未命中时为 -1（roving tabindex 落到首项） */
const selectedSwatchIndex = computed(() =>
    normalizedSwatches.value.findIndex((swatch) => swatch === props.modelValue),
)

/** roving tabindex：组内只有一个 0，Tab 只进入一次 */
function swatchTabIndex(index: number): number {
    const selected = selectedSwatchIndex.value
    return index === (selected === -1 ? 0 : selected) ? 0 : -1
}

/**
 * 色板的 ARIA radiogroup 键盘模型：方向键在组内循环移动**并选中**（单选语义），
 * Home / End 跳到首 / 尾；移动后把焦点交给目标项（其 tabindex 随模型更新）。
 */
function onSwatchKeydown(event: KeyboardEvent, index: number): void {
    // 防御性守卫：原生 disabled 按钮不会派发 keydown，这里只兜住程序化派发
    if (props.disabled) {
        return
    }
    const last = normalizedSwatches.value.length - 1
    let next: number
    switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
            next = index === last ? 0 : index + 1
            break
        case 'ArrowLeft':
        case 'ArrowUp':
            next = index === 0 ? last : index - 1
            break
        case 'Home':
            next = 0
            break
        case 'End':
            next = last
            break
        default:
            return
    }
    event.preventDefault()
    onUpdate(normalizedSwatches.value[next])
    const target = (event.currentTarget as HTMLElement | null)?.parentElement?.children[next]
    if (target instanceof HTMLElement) {
        target.focus()
    }
}

/**
 * 区域（ColorArea）声明 `color-space="hsb"`，其渐变与指针映射都按 HSB 饱和度计算；
 * 但 Reka 的 `getChannelValue('saturation')` 对 rgb 颜色返回的是 **HSL** 饱和度，
 * 直接传 `#rrggbb` 会让 thumb 位置 / `aria-valuenow` 与区域坐标轴（HSB）不一致
 * （浅色差异极大，如 #ffcccc：HSL 100 vs HSB 20）。故这里把区域模型转成 hsb 空间字符串。
 */
const areaModel = computed(() => {
    try {
        return colorToString(convertToHsb(parseColor(props.modelValue)), 'hsb')
    } catch {
        return props.modelValue
    }
})

/**
 * `aria-valuenow` / `aria-valuetext` 一律由模型派生（同一来源）并覆盖 Reka 内建值。
 *
 * Reka 的 `xValue` 直接取指针连续坐标且不取整（`aria-valuenow` 实测形如 89.99998956663995），
 * 而模型是 8bit hex；低亮度下两者可差 ~2，会出现「程序值 90 / 播报值 88」这类互相矛盾。
 * 统一从模型派生后，两者恒同源，且 `aria-valuenow` 为整数。
 */
const areaHsb = computed(() => {
    try {
        return convertToHsb(parseColor(props.modelValue))
    } catch {
        return null
    }
})

const areaValueNow = computed(() => (areaHsb.value ? Math.round(areaHsb.value.s) : undefined))

// 覆盖 Reka 内建的英文 aria-valuetext（如 "Saturation 71, Brightness 77"），并与 valuenow 同源
const areaValueText = computed(() => {
    if (!areaHsb.value) {
        return undefined
    }
    return `${props.saturationLabel ?? ''} ${Math.round(areaHsb.value.s)}, ${props.brightnessLabel ?? ''} ${Math.round(areaHsb.value.b)}`.trim()
})

/**
 * 区域 pointerdown 处于捕获阶段时先让十六进制输入框失焦。
 *
 * Reka 的 `ColorAreaArea.handlePointerDown` 会先 `updateValues()` 再 `thumbRef.focus()`；
 * 焦点转移触发输入框 blur → `ColorFieldRoot.commit()` 用字段此刻仍持有的旧值重设颜色，
 * 从而覆盖掉区域刚写入的新值（表现为「输入框聚焦时首次点击区域无效」）。
 * 在捕获阶段先 blur，可让字段的提交发生在区域更新之前，使较新的点击结果生效。
 */
function onAreaPointerDownCapture(): void {
    const active = document.activeElement
    if (active instanceof HTMLElement && active.classList.contains('caomei-color-picker__input')) {
        active.blur()
    }
}

function onUpdate(value: unknown): void {
    if (typeof value !== 'string') {
        return
    }
    try {
        emit('update:modelValue', toHex6(value, props.modelValue))
    } catch {
        // 非法输入（如输入框中间态）忽略，等待下一次有效值
    }
}
</script>

<template>
    <div class="caomei-color-picker__panel-inner">
        <div
            class="caomei-color-picker__area"
            @pointerdown.capture="onAreaPointerDownCapture"
        >
            <ColorAreaRoot
                :model-value="areaModel"
                color-space="hsb"
                x-channel="saturation"
                y-channel="brightness"
                :disabled="disabled"
                :aria-label="areaLabel"
                class="caomei-color-picker__area-root"
                @update:model-value="onUpdate"
            >
                <template #default="{style}">
                    <ColorAreaArea
                        class="caomei-color-picker__area-bg"
                        :style="style"
                        :aria-roledescription="areaRole"
                    >
                        <!-- Reka 的 anatomy 要求 thumb 位于 area 内，否则区域键盘与抓 thumb 拖拽都收不到事件 -->
                        <ColorAreaThumb
                            class="caomei-color-picker__area-thumb caomei-hit-target"
                            :aria-label="areaLabel"
                            :aria-roledescription="thumbRole"
                            :aria-valuenow="areaValueNow"
                            :aria-valuetext="areaValueText"
                        />
                    </ColorAreaArea>
                </template>
            </ColorAreaRoot>
        </div>

        <ColorSliderRoot
            :model-value="modelValue"
            color-space="hsb"
            channel="hue"
            :disabled="disabled"
            :aria-label="hueLabel"
            class="caomei-color-picker__hue"
            @update:model-value="onUpdate"
        >
            <ColorSliderTrack class="caomei-color-picker__hue-track">
                <ColorSliderThumb
                    class="caomei-color-picker__hue-thumb caomei-hit-target"
                    :aria-label="hueLabel"
                />
            </ColorSliderTrack>
        </ColorSliderRoot>

        <ColorFieldRoot
            v-if="showInput"
            :model-value="modelValue"
            :disabled="disabled"
            class="caomei-color-picker__field"
            @update:model-value="onUpdate"
        >
            <ColorFieldInput
                class="caomei-color-picker__input"
                :aria-label="hexLabel"
            />
        </ColorFieldRoot>

        <!-- 色板 = 单选组：radiogroup + aria-checked + roving tabindex（方向键 / Home / End） -->
        <div
            v-if="normalizedSwatches.length"
            class="caomei-color-picker__swatches"
            role="radiogroup"
            :aria-label="swatchesLabel"
        >
            <CaomeiIconTooltip
                v-for="(swatch, index) in normalizedSwatches"
                :key="swatch"
                :content="swatch"
                :disabled="disabled"
            >
                <button
                    type="button"
                    role="radio"
                    class="caomei-color-picker__swatch"
                    :style="{backgroundColor: swatch}"
                    :aria-label="swatch"
                    :aria-checked="index === selectedSwatchIndex ? 'true' : 'false'"
                    :tabindex="swatchTabIndex(index)"
                    :disabled="disabled"
                    @click="onUpdate(swatch)"
                    @keydown="onSwatchKeydown($event, index)"
                />
            </CaomeiIconTooltip>
        </div>
    </div>
</template>

<style scoped>
.caomei-color-picker__panel-inner {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
    width: 100%;
}

.caomei-color-picker__area {
    position: relative;
    width: 100%;
    height: 160px;
    border-radius: var(--caomei-radius-md);
}

.caomei-color-picker__area-root {
    display: block;
    width: 100%;
    height: 100%;
}

.caomei-color-picker__area-bg {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    cursor: crosshair;
}

.caomei-color-picker__area-thumb,
.caomei-color-picker__hue-thumb {
    display: block;
    width: 14px;
    height: 14px;
    border: 2px solid var(--caomei-color-bg);
    border-radius: var(--caomei-radius-full);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--caomei-color-text) 35%, transparent);
    transform: translate(-50%, -50%);
    cursor: grab;
}

.caomei-color-picker__hue {
    position: relative;
    width: 100%;
    height: 14px;
}

.caomei-color-picker__hue-track {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: var(--caomei-radius-full);
}

.caomei-color-picker__hue-thumb {
    top: 50%;
}

.caomei-color-picker__field {
    display: flex;
}

.caomei-color-picker__input {
    box-sizing: border-box;
    width: 100%;
    height: var(--caomei-control-height-md);
    padding: 0 var(--caomei-space-3);
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-font-size-md);
}

.caomei-color-picker__input:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

.caomei-color-picker__swatches {
    display: flex;
    flex-wrap: wrap;
    gap: var(--caomei-space-2);
}

.caomei-color-picker__swatch {
    box-sizing: border-box;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-sm);
    cursor: pointer;
}

.caomei-color-picker__swatch[aria-checked='true'] {
    border-color: var(--caomei-color-primary);
    box-shadow: inset 0 0 0 1px var(--caomei-color-bg);
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

.caomei-color-picker__swatch:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}

.caomei-color-picker__swatch:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

/*
  动效优先模式：拖拽手柄悬浮 / 按下轻微缩放（独立 `scale` 属性，不覆盖 Reka 写入的定位
  `transform`），色板选中态过渡边框 / 阴影；只改合成层与颜色，不触发布局。
*/
:where([data-motion='expressive']) .caomei-color-picker__area-thumb,
:where([data-motion='expressive']) .caomei-color-picker__hue-thumb {
    transition:
        scale var(--caomei-motion-duration-fast) var(--caomei-motion-ease-standard),
        border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        box-shadow var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

:where([data-motion='expressive']) .caomei-color-picker__area-thumb:hover,
:where([data-motion='expressive']) .caomei-color-picker__hue-thumb:hover {
    scale: 1.08;
}

:where([data-motion='expressive']) .caomei-color-picker__area-thumb:active,
:where([data-motion='expressive']) .caomei-color-picker__hue-thumb:active {
    scale: var(--caomei-motion-scale-from);
}

:where([data-motion='expressive']) .caomei-color-picker__swatch {
    transition:
        border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        box-shadow var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard),
        outline-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

@media (prefers-reduced-motion: reduce) {
    :where([data-motion='expressive']) .caomei-color-picker__area-thumb,
    :where([data-motion='expressive']) .caomei-color-picker__hue-thumb,
    :where([data-motion='expressive']) .caomei-color-picker__swatch {
        transition: none;
        scale: none;
    }

    :where([data-motion='expressive']) .caomei-color-picker__area-thumb:hover,
    :where([data-motion='expressive']) .caomei-color-picker__hue-thumb:hover,
    :where([data-motion='expressive']) .caomei-color-picker__area-thumb:active,
    :where([data-motion='expressive']) .caomei-color-picker__hue-thumb:active {
        scale: none;
    }
}
</style>
