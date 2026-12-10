<script setup lang="ts">
import { useDragAndDrop } from '@formkit/drag-and-drop/vue'
import { computed, nextTick, ref, watch } from 'vue'
import { useLocale } from '../../composables/use-locale'
import type { DragSortChange, DragSortEmits, DragSortProps } from './types'

defineOptions({ name: 'CaomeiDragSort' })

const props = withDefaults(defineProps<DragSortProps>(), {
    modelValue: () => [],
    disabled: false,
    group: undefined,
    handle: undefined,
    ignore: undefined,
    longPressDuration: 250,
    itemKey: undefined,
    rollbackOnReject: false,
})

const emit = defineEmits<DragSortEmits>()
const locale = useLocale()
const announcement = ref('')

/** 顺序比较：只在成员顺序确实变化时同步，避免 v-model 双向 watch 互相触发 */
function sameOrder(left: readonly unknown[], right: readonly unknown[]): boolean {
    return left.length === right.length && left.every((item, index) => item === right[index])
}

const initial = Array.isArray(props.modelValue) ? [...props.modelValue] : []
const [parentRef, values, updateConfig] = useDragAndDrop<unknown>(initial, {
    group: props.group,
    dragHandle: props.handle,
    dragIgnore: props.ignore,
    longPress: true,
    longPressDuration: props.longPressDuration,
    draggable: () => !props.disabled,
    onSort: (data) => {
        emit('sort', {
            from: data.previousPosition,
            to: data.position,
            values: [...data.values],
        })
    },
})

/** 外部模型 → 内部值（受控回写 / 回滚） */
watch(
    () => props.modelValue,
    (next) => {
        const list = Array.isArray(next) ? next : []
        if (!sameOrder(values.value, list)) {
            values.value = [...list]
        }
    },
    { deep: true },
)

/** 内部值 → 外部模型 */
watch(
    values,
    (next) => {
        if (sameOrder(props.modelValue, next)) {
            return
        }
        const emitted = [...next]
        emit('update:modelValue', emitted)
        if (!props.rollbackOnReject) {
            return
        }
        // 受控回滚：父级在同一刷新内未写回时恢复外部顺序（拒绝更新 / 只读用法）
        void nextTick(() => {
            if (!sameOrder(props.modelValue, emitted)) {
                values.value = [...props.modelValue]
            }
        })
    },
    { deep: true },
)

watch(
    () => [props.disabled, props.group, props.handle, props.ignore, props.longPressDuration] as const,
    () => {
        updateConfig({
            group: props.group,
            dragHandle: props.handle,
            dragIgnore: props.ignore,
            longPress: true,
            longPressDuration: props.longPressDuration,
            draggable: () => !props.disabled,
        })
    },
)

const rootClass = computed(() => ({
    'caomei-drag-sort--disabled': props.disabled,
}))

const moveUpLabel = computed(() => locale.value.dragSort.moveUp)
const moveDownLabel = computed(() => locale.value.dragSort.moveDown)

/** 键盘按钮移动：移动后把焦点留在同一项对应方向的按钮上，并播报新位置 */
async function moveWithFocus(from: number, to: number, direction: 'up' | 'down'): Promise<void> {
    if (!move(from, to)) {
        return
    }
    announcement.value = locale.value.dragSort.moved.replace('{position}', String(to + 1))
    await nextTick()
    const items = parentRef.value?.querySelectorAll<HTMLElement>('.caomei-drag-sort__item')
    const movedItem = items?.[to]
    const target = movedItem?.querySelector<HTMLElement>(`.caomei-drag-sort__move--${direction}`)
    if (target && !target.hasAttribute('disabled')) {
        target.focus()
        return
    }
    // 到达边界时目标方向按钮会禁用：回退到同一项另一方向，避免焦点落回 body
    const fallback = movedItem?.querySelector<HTMLElement>('.caomei-drag-sort__move-button:not([disabled])')
    fallback?.focus()
}

function keyOf(item: unknown, index: number): string | number {
    if (props.itemKey) {
        return props.itemKey(item, index)
    }
    return typeof item === 'object' && item !== null ? index : String(item)
}

/** 程序化移动（键盘替代与测试复用）：返回是否发生移动 */
function move(from: number, to: number): boolean {
    const list = values.value
    if (props.disabled || from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
        return false
    }
    const next = [...list]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    values.value = next
    const change: DragSortChange = { from, to, values: [...next] }
    emit('sort', change)
    return true
}

defineExpose({ move })

const items = computed(() => values.value)
</script>

<template>
    <div
        class="caomei-drag-sort"
        :class="rootClass"
        :data-disabled="disabled || undefined"
        :data-group="group"
        :data-handle="handle ? '' : undefined"
    >
        <div
            ref="parentRef"
            class="caomei-drag-sort__list"
            role="list"
        >
            <div
                v-for="(item, index) in items"
                :key="keyOf(item, index)"
                class="caomei-drag-sort__item"
                :data-drag-sort-item="index"
                role="listitem"
            >
                <div class="caomei-drag-sort__body">
                    <slot
                        :item="item"
                        :index="index"
                    />
                </div>
                <div class="caomei-drag-sort__move">
                    <button
                        type="button"
                        class="caomei-drag-sort__move--up caomei-drag-sort__move-button"
                        :disabled="disabled || index === 0"
                        :aria-label="moveUpLabel"
                        @click="moveWithFocus(index, index - 1, 'up')"
                    >
                        <svg
                            viewBox="0 0 16 16"
                            width="12"
                            height="12"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="M8 4l4 6H4z" fill="currentColor" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        class="caomei-drag-sort__move--down caomei-drag-sort__move-button"
                        :disabled="disabled || index === items.length - 1"
                        :aria-label="moveDownLabel"
                        @click="moveWithFocus(index, index + 1, 'down')"
                    >
                        <svg
                            viewBox="0 0 16 16"
                            width="12"
                            height="12"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="M4 6l4 6 4-6z" fill="currentColor" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
        <slot v-if="items.length === 0" name="empty" />
        <div
            class="caomei-drag-sort__announcement"
            aria-live="polite"
        >
            {{ announcement }}
        </div>
    </div>
</template>

<style scoped>
/*
  `--caomei-drag-sort-*` 只作为覆盖钩子（消费处带默认回退值）。
  拖拽态类名由内核写入（`draggingClass` / `dragPlaceholderClass`），此处只提供默认观感。
*/
.caomei-drag-sort {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
}

.caomei-drag-sort__list {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-drag-sort-gap, var(--caomei-space-2));
    width: 100%;
    min-width: 0;
}

.caomei-drag-sort--disabled {
    cursor: not-allowed;
}

.caomei-drag-sort__item {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--caomei-space-2);
    min-width: 0;
    touch-action: manipulation;

    /* 列表项默认不参与文本选择，避免鼠标拖动变成选中文本 */
    user-select: none;
    cursor: grab;
}

.caomei-drag-sort:where([data-handle]) .caomei-drag-sort__item {
    cursor: default;
}

.caomei-drag-sort--disabled .caomei-drag-sort__item {
    cursor: not-allowed;
}

.caomei-drag-sort__body {
    flex: 1;
    min-width: 0;
}

.caomei-drag-sort__move {
    display: inline-flex;
    flex-shrink: 0;
    gap: var(--caomei-space-1);
}

.caomei-drag-sort__move-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    padding: 0;
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text-muted);
    font: inherit;
    cursor: pointer;
}

.caomei-drag-sort__move-button:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-drag-sort__announcement {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

.caomei-drag-sort__item:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

/* 内核在拖拽中写入的默认类（可通过组件覆盖 token 调整观感） */
.caomei-drag-sort :deep(.dragging) {
    cursor: grabbing;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-drag-sort :deep(.drag-placeholder) {
    border: 1px dashed var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg-elevated);
}
</style>
