<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots } from 'vue'
import { useLocale, useLocaleCode } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import { useAttrForwarding } from '../_shared/use-attr-forwarding'
import type {
    FileUploadProps,
    FileUploadRemoveEvent,
    FileUploadSelectEvent,
    FileUploadUploaderEvent,
} from './types'

defineOptions({ name: 'CaomeiFileUpload', inheritAttrs: false })

const icons = useInternalIcons()

defineSlots<{
    default?: (props: { open: () => void, dragging: boolean }) => unknown
    file?: (props: { file: File, index: number, remove: () => void }) => unknown
}>()

const props = withDefaults(defineProps<FileUploadProps>(), {
    accept: '',
    multiple: false,
    disabled: false,
    mode: 'advanced',
    customUpload: false,
    auto: false,
})

const emit = defineEmits<{
    select: [payload: FileUploadSelectEvent]
    remove: [payload: FileUploadRemoveEvent]
    clear: []
    uploader: [payload: FileUploadUploaderEvent]
}>()

const model = defineModel<File[] | null>({ default: () => [] })

const slots = useSlots()
const locale = useLocale()
const { rootAttrs, controlAttrs } = useAttrForwarding()

/** 仅 `basic` 走紧凑形态，其余取值按 `advanced` 处理（缺省即 advanced） */
const isBasic = computed(() => props.mode === 'basic')

/** 表单语义属性透传到内层 input；其余（id / aria-* / data-*）透传到可聚焦的选择按钮 */
const inputAttrs = computed<{ name?: string, form?: string, required?: boolean }>(() => {
    const { name, form, required } = controlAttrs.value
    return {
        name: typeof name === 'string' ? name : undefined,
        form: typeof form === 'string' ? form : undefined,
        required: required === true ? true : undefined,
    }
})
const buttonAttrs = computed(() => {
    const { name: _name, form: _form, required: _required, ...rest } = controlAttrs.value
    return rest
})

/** 默认提示文本本身即可访问名；仅在自定义（可能无可见文本）提示内容时使用 label */
const accessibleLabel = computed(() => (slots.default ? props.label : undefined))

const dropzoneRef = ref<HTMLButtonElement>()
const inputRef = ref<HTMLInputElement>()
const isDragging = ref(false)
/** 校验失败（大小超限）的内建提示；每次选择时重置 */
const messages = ref<string[]>([])

const files = computed(() => model.value ?? [])

/** 选择入口文案：`chooseLabel` 优先，缺省按形态取内建 locale（basic 为选择、advanced 为拖放提示） */
const chooseText = computed(() => props.chooseLabel || (isBasic.value
    ? locale.value.fileUpload.choose
    : locale.value.fileUpload.prompt))

/** basic 形态的已选文案；`auto` 时不展示（对齐 PrimeVue） */
const chosenLabel = computed(() => {
    const count = files.value.length
    if (!count) {
        return locale.value.fileUpload.noFileChosen
    }
    if (count === 1) {
        return files.value[0].name
    }
    return locale.value.fileUpload.fileChosen.replace('{count}', String(count))
})

/** 判断文件是否匹配原生 `accept` 语法（扩展名、`type/*` 或精确 MIME） */
function matchesAccept(file: File, accept: string): boolean {
    const patterns = accept.split(',').map((pattern) => pattern.trim()).filter(Boolean)
    if (!patterns.length) {
        return true
    }
    const name = file.name.toLowerCase()
    return patterns.some((pattern) => {
        const normalized = pattern.toLowerCase()
        if (normalized.startsWith('.')) {
            return name.endsWith(normalized)
        }
        if (normalized.endsWith('/*')) {
            return file.type.startsWith(normalized.slice(0, -1))
        }
        return file.type.toLowerCase() === normalized
    })
}

/** 以名称 + 大小 + 修改时间作为去重键 */
function fileKey(file: File): string {
    return `${file.name}:${file.size}:${file.lastModified}`
}

const localeCode = useLocaleCode()
const byteFormatter = computed(() => new Intl.NumberFormat(localeCode.value))
const sizeFormatters = computed(() => ({
    kilobyte: new Intl.NumberFormat(localeCode.value, {
        style: 'unit',
        unit: 'kilobyte',
        unitDisplay: 'short',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    }),
    megabyte: new Intl.NumberFormat(localeCode.value, {
        style: 'unit',
        unit: 'megabyte',
        unitDisplay: 'short',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    }),
}))

/** 移除按钮的提示 / 可访问名；`{name}` 替换为文件名 */
function removeLabel(name: string): string {
    return locale.value.fileUpload.remove.replace('{name}', name)
}

/** 人类可读的文件大小；数字与单位随注入语言格式化 */
function formatSize(bytes: number): string {
    if (bytes < 1024) {
        return `${byteFormatter.value.format(bytes)} B`
    }
    if (bytes < 1024 * 1024) {
        return sizeFormatters.value.kilobyte.format(bytes / 1024)
    }
    return sizeFormatters.value.megabyte.format(bytes / (1024 * 1024))
}

/** 请求上传：组件不做传输，仅在 `customUpload` 下抛出 `uploader` 交由业务层处理 */
function upload(): void {
    if (!props.customUpload || !files.value.length) {
        return
    }
    emit('uploader', { files: [...files.value] })
}

/** 清空列表与校验提示 */
function clear(): void {
    model.value = []
    messages.value = []
    emit('clear')
}

function commitFiles(incoming: File[], originalEvent: Event): void {
    messages.value = []
    const accepted: File[] = []
    for (const file of incoming) {
        if (!matchesAccept(file, props.accept)) {
            continue
        }
        if (props.maxFileSize !== undefined && file.size > props.maxFileSize) {
            messages.value.push(locale.value.fileUpload.sizeExceeded
                .replace('{name}', file.name)
                .replace('{max}', formatSize(props.maxFileSize)))
            continue
        }
        accepted.push(file)
    }

    let next: File[]
    if (isBasic.value) {
        // basic 形态每次选择替换列表；无可接受文件时保留原列表（不因一次非法选择清空）
        next = [...accepted]
    } else if (!props.multiple) {
        next = accepted.length ? [accepted[0]] : []
    } else {
        const seen = new Set(files.value.map(fileKey))
        next = [...files.value]
        for (const file of accepted) {
            const key = fileKey(file)
            if (seen.has(key)) {
                continue
            }
            seen.add(key)
            next.push(file)
        }
    }

    // `select` 载荷为「本次选择后的完整列表」：全部被拒时列表未变化，仍与 v-model 保持一致
    emit('select', { originalEvent, files: accepted.length ? next : [...files.value] })

    if (!accepted.length) {
        return
    }

    model.value = next

    if (props.auto) {
        upload()
    }
}

function openPicker(): void {
    if (props.disabled) {
        return
    }
    inputRef.value?.click()
}

function handleInputChange(event: Event): void {
    const input = event.target as HTMLInputElement
    if (input.files?.length) {
        commitFiles(Array.from(input.files), event)
    }
    // 复位以支持再次选择同一文件
    input.value = ''
}

function handleDragEnter(): void {
    if (!props.disabled) {
        isDragging.value = true
    }
}

function handleDragLeave(event: DragEvent): void {
    const related = event.relatedTarget as Node | null
    if (related && dropzoneRef.value?.contains(related)) {
        return
    }
    isDragging.value = false
}

function handleDrop(event: DragEvent): void {
    isDragging.value = false
    if (props.disabled) {
        return
    }
    const dropped = event.dataTransfer?.files
    if (dropped?.length) {
        commitFiles(Array.from(dropped), event)
    }
}

function resetDragging(): void {
    isDragging.value = false
}

onMounted(() => {
    // 拖出窗口或在选择区外释放时，避免高亮状态残留
    window.addEventListener('dragend', resetDragging)
    window.addEventListener('drop', resetDragging)
})

onBeforeUnmount(() => {
    window.removeEventListener('dragend', resetDragging)
    window.removeEventListener('drop', resetDragging)
})

function remove(index: number): void {
    if (props.disabled) {
        return
    }
    const removed = files.value[index]
    const next = files.value.filter((_, current) => current !== index)
    model.value = next
    emit('remove', { file: removed, files: next })
}

defineExpose({ upload, clear })
</script>

<template>
    <div
        v-bind="rootAttrs"
        class="caomei-file-upload"
        :class="[`caomei-file-upload--${isBasic ? 'basic' : 'advanced'}`, {'caomei-file-upload--disabled': disabled}]"
    >
        <ul
            v-if="messages.length"
            class="caomei-file-upload__messages"
        >
            <li
                v-for="(message, index) in messages"
                :key="`${message}-${index}`"
                class="caomei-file-upload__message"
                role="alert"
            >
                {{ message }}
            </li>
        </ul>

        <button
            v-if="isBasic"
            v-bind="{...buttonAttrs, ...(accessibleLabel ? {'aria-label': accessibleLabel} : {})}"
            type="button"
            class="caomei-file-upload__button"
            :disabled="disabled"
            @click="openPicker"
        >
            <slot :open="openPicker" :dragging="false">
                <CaomeiIcon
                    :icon="icons.upload"
                    class="caomei-file-upload__icon"
                />
                <span class="caomei-file-upload__text">{{ chooseText }}</span>
            </slot>
        </button>

        <template v-else>
            <button
                ref="dropzoneRef"
                v-bind="{...buttonAttrs, ...(accessibleLabel ? {'aria-label': accessibleLabel} : {})}"
                type="button"
                class="caomei-file-upload__dropzone"
                :class="{'caomei-file-upload__dropzone--dragging': isDragging}"
                :disabled="disabled"
                @click="openPicker"
                @dragenter.prevent="handleDragEnter"
                @dragover.prevent
                @dragleave="handleDragLeave"
                @drop.prevent="handleDrop"
            >
                <slot :open="openPicker" :dragging="isDragging">
                    <CaomeiIcon
                        :icon="icons.upload"
                        class="caomei-file-upload__icon"
                    />
                    <span class="caomei-file-upload__text">{{ chooseText }}</span>
                </slot>
            </button>

            <ul
                v-if="files.length"
                class="caomei-file-upload__list"
            >
                <li
                    v-for="(file, index) in files"
                    :key="`${file.name}-${file.size}-${index}`"
                    class="caomei-file-upload__item"
                >
                    <slot
                        name="file"
                        :file="file"
                        :index="index"
                        :remove="() => remove(index)"
                    >
                        <span class="caomei-file-upload__name">{{ file.name }}</span>
                        <span class="caomei-file-upload__size">{{ formatSize(file.size) }}</span>
                        <CaomeiIconTooltip
                            :content="removeLabel(file.name)"
                            :disabled="disabled"
                        >
                            <button
                                type="button"
                                class="caomei-file-upload__remove caomei-hit-target"
                                :disabled="disabled"
                                :aria-label="removeLabel(file.name)"
                                @click="remove(index)"
                            >
                                <CaomeiIcon :icon="icons.dismiss" />
                            </button>
                        </CaomeiIconTooltip>
                    </slot>
                </li>
            </ul>
        </template>

        <span
            v-if="isBasic && !auto"
            class="caomei-file-upload__chosen"
        >
            {{ chosenLabel }}
        </span>

        <input
            ref="inputRef"
            v-bind="inputAttrs"
            type="file"
            class="caomei-file-upload__input"
            :accept="accept || undefined"
            :multiple="multiple"
            :disabled="disabled"
            :tabindex="-1"
            aria-hidden="true"
            @change="handleInputChange"
        >
    </div>
</template>

<style scoped>
.caomei-file-upload {
    position: relative;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--caomei-file-upload-gap, var(--caomei-space-2));
    font-family: var(--caomei-font-sans);
}

.caomei-file-upload--basic {
    flex-flow: row wrap;
    align-items: center;
}

.caomei-file-upload__messages {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-1);
    margin: 0;
    padding: 0;
    list-style: none;
}

.caomei-file-upload__message {
    color: var(--caomei-color-danger-text);
    font-size: var(--caomei-font-size-sm);
}

.caomei-file-upload__dropzone {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--caomei-space-1);
    width: 100%;
    padding: var(--caomei-file-upload-padding, var(--caomei-space-4));
    border: 1px dashed var(--caomei-file-upload-border, var(--caomei-color-control-border));
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-file-upload-bg, var(--caomei-color-bg));
    color: var(--caomei-color-text-muted);
    font: inherit;
    font-size: var(--caomei-font-size-md);
    cursor: pointer;
    transition: border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard), background-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-file-upload__dropzone:hover:not(:disabled) {
    border-color: var(--caomei-color-primary);
}

.caomei-file-upload__dropzone:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

.caomei-file-upload__dropzone--dragging {
    border-color: var(--caomei-color-primary);
    background: var(--caomei-color-bg-elevated);
}

.caomei-file-upload__dropzone:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-file-upload__button {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: var(--caomei-space-2);
    height: var(--caomei-control-height-md);
    padding: 0 var(--caomei-space-3);
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font: inherit;
    font-size: var(--caomei-font-size-md);
    cursor: pointer;
}

.caomei-file-upload__button:hover:not(:disabled) {
    border-color: var(--caomei-color-primary);
}

.caomei-file-upload__button:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

.caomei-file-upload__button:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-file-upload__chosen {
    min-width: 0;
    overflow: hidden;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-md);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.caomei-file-upload__icon {
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-file-upload-icon-size, 24px);
}

.caomei-file-upload__input {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
}

.caomei-file-upload__list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-1);
}

.caomei-file-upload__item {
    display: flex;
    align-items: center;
    gap: var(--caomei-space-2);
    margin: 0;
    padding: var(--caomei-space-1) var(--caomei-space-2);
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-file-upload-item-bg, var(--caomei-color-bg-elevated));
    font-size: var(--caomei-font-size-sm);
}

.caomei-file-upload__name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.caomei-file-upload__size {
    flex-shrink: 0;
    color: var(--caomei-color-text-muted);
}

.caomei-file-upload__remove {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--caomei-color-text-muted);
    font: inherit;
    cursor: pointer;
}

.caomei-file-upload__remove:hover:not(:disabled) {
    color: var(--caomei-color-danger-text);
}

.caomei-file-upload__remove:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
    border-radius: var(--caomei-radius-sm);
}

.caomei-file-upload__remove:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

@media (prefers-reduced-motion: reduce) {
    .caomei-file-upload__dropzone {
        transition: none;
    }
}
</style>
