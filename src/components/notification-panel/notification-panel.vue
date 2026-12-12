<script setup lang="ts">
import { PopoverContent, PopoverPortal } from 'reka-ui'
import { computed, ref } from 'vue'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { CaomeiPopover, CaomeiPopoverTrigger } from '../popover'
import { useOpenStateIsolation } from '../_shared/use-open-state-isolation'
import type { NotificationPanelItem, NotificationPanelProps } from './types'
import { useOverlayStyle } from '../../_shared/overlay-layer'

defineOptions({ name: 'CaomeiNotificationPanel', inheritAttrs: false })

const overlayStyle = useOverlayStyle('dropdown')

const props = withDefaults(defineProps<NotificationPanelProps>(), {
    items: () => [],
    // 布尔 / 数组 prop 缺省保持 undefined，用于区分受控与非受控
    open: undefined as unknown as boolean,
    label: '',
    title: '',
    emptyText: '',
    markAllLabel: '',
})

const emit = defineEmits<{
    /** 开合变化；受控时只发事件 */
    'update:open': [value: boolean]
    /** 已读集合变化；受控时只发事件 */
    'update:read-ids': [value: string[]]
    /** 单条标记已读 */
    read: [id: string]
    /** 全部标记已读 */
    'read-all': []
}>()

const icons = useInternalIcons()

const internalOpen = ref(false)
// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 布尔 prop 未传入时运行期为 undefined
const isOpenControlled = computed(() => props.open !== undefined)
const open = computed<boolean>({
    get: () => (isOpenControlled.value ? props.open : internalOpen.value),
    set: (value) => {
        if (!isOpenControlled.value) {
            internalOpen.value = value
        }
        emit('update:open', value)
    },
})

/**
 * 面板经 Portal 挂到 body：与 Dialog 的 transform / overflow 脱钩，避免被裁切；
 * 同时复用浮层隔离工具，让模态内的指针 / 焦点行为与其它浮层一致。
 */
const contentRef = ref<{ $el?: unknown } | null>(null)
/** 触发器包裹层即隔离面的额外根：打开后仍可点击铃铛关闭（否则会被父级隔离波及） */
const triggerRoot = ref<HTMLElement | null>(null)
const { release } = useOpenStateIsolation(contentRef, () => [triggerRoot.value], () => open.value)

/** 初始焦点落在面板容器而非首个按钮，避免读屏从「全部已读」开始 */
function onOpenAutoFocus(event: Event): void {
    event.preventDefault()
    const element = contentRef.value?.$el
    if (element instanceof HTMLElement) {
        element.focus()
    }
}

const internalReadIds = ref<string[]>([])
const isReadControlled = computed(() => props.readIds !== undefined)
const currentReadIds = computed(() => (isReadControlled.value ? (props.readIds ?? []) : internalReadIds.value))
const readIdSet = computed(() => new Set(currentReadIds.value))

function isRead(item: NotificationPanelItem): boolean {
    return item.read === true || readIdSet.value.has(item.id)
}

const unreadCount = computed(() => props.items.filter((item) => !isRead(item)).length)
const countLabel = computed(() => (unreadCount.value > 99 ? '99+' : String(unreadCount.value)))
/**
 * 触发器可访问名：用视觉隐藏文本与可见未读数组成同一条内容，
 * 让名称天然包含可见文本（避免图标按钮的 label-content-name-mismatch）。
 */
const triggerLabel = computed(() => props.label || props.title)

function commitReadIds(next: string[]): void {
    if (!isReadControlled.value) {
        internalReadIds.value = next
    }
    emit('update:read-ids', next)
}

function markItem(item: NotificationPanelItem): void {
    if (isRead(item)) {
        return
    }
    commitReadIds([...currentReadIds.value, item.id])
    emit('read', item.id)
}

function markAll(): void {
    const next = Array.from(new Set(props.items.map((item) => item.id)))
    if (next.length === currentReadIds.value.length && next.every((id) => readIdSet.value.has(id))) {
        return
    }
    commitReadIds(next)
    emit('read-all')
}
</script>

<template>
    <CaomeiPopover v-model:open="open">
        <span ref="triggerRoot" class="caomei-notification-panel__trigger-root">
            <CaomeiPopoverTrigger
                unstyled
                class="caomei-notification-panel__trigger"
            >
                <span class="caomei-notification-panel__visually-hidden">{{ triggerLabel }}：</span>
                <CaomeiIcon :icon="icons.bell" />
                <span
                    v-if="unreadCount > 0"
                    class="caomei-notification-panel__count"
                >
                    {{ countLabel }}
                </span>
            </CaomeiPopoverTrigger>
        </span>
        <PopoverPortal>
            <PopoverContent
                ref="contentRef"
                class="caomei-notification-panel"
                :style="overlayStyle"
                :aria-label="title || label || undefined"
                tabindex="-1"
                side="bottom"
                align="end"
                :side-offset="8"
                @open-auto-focus="onOpenAutoFocus"
                @close-auto-focus="release"
            >
                <div v-if="title || markAllLabel" class="caomei-notification-panel__header">
                    <span class="caomei-notification-panel__title">{{ title }}</span>
                    <button
                        v-if="markAllLabel && unreadCount > 0"
                        type="button"
                        class="caomei-notification-panel__mark-all"
                        @click="markAll"
                    >
                        {{ markAllLabel }}
                    </button>
                </div>
                <ul v-if="items.length" class="caomei-notification-panel__list">
                    <li
                        v-for="item in items"
                        :key="item.id"
                        class="caomei-notification-panel__entry"
                    >
                        <button
                            type="button"
                            class="caomei-notification-panel__item"
                            :class="{'caomei-notification-panel__item--unread': !isRead(item)}"
                            :data-unread="!isRead(item)"
                            @click="markItem(item)"
                        >
                            <span class="caomei-notification-panel__dot" aria-hidden="true" />
                            <span class="caomei-notification-panel__body">
                                <span class="caomei-notification-panel__item-title">{{ item.title }}</span>
                                <span v-if="item.description" class="caomei-notification-panel__description">
                                    {{ item.description }}
                                </span>
                                <span v-if="item.time" class="caomei-notification-panel__time">{{ item.time }}</span>
                            </span>
                        </button>
                    </li>
                </ul>
                <p v-else-if="emptyText" class="caomei-notification-panel__empty">
                    {{ emptyText }}
                </p>
            </PopoverContent>
        </PopoverPortal>
    </CaomeiPopover>
</template>

<style>
:where(.caomei-notification-panel__trigger) {
    --caomei-notification-panel-size: var(--caomei-control-height-md);
}

.caomei-notification-panel__trigger-root {
    display: inline-flex;
}

.caomei-notification-panel__trigger {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--caomei-notification-panel-size, var(--caomei-control-height-md));
    height: var(--caomei-notification-panel-size, var(--caomei-control-height-md));
    padding: 0;
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-full);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font: inherit;
    cursor: pointer;
    transition: background-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-notification-panel__trigger:hover {
    background: var(--caomei-color-bg-elevated);
}

.caomei-notification-panel__visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
}

.caomei-notification-panel__trigger:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

.caomei-notification-panel__count {
    position: absolute;
    top: -4px;
    right: -4px;
    min-width: 16px;
    padding: 0 4px;
    border-radius: var(--caomei-radius-full);
    border: 1px solid var(--caomei-color-danger-text);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-danger-text);
    font-size: var(--caomei-font-size-sm);
    line-height: 16px;
    text-align: center;
}

.caomei-notification-panel {
    box-sizing: border-box;
    z-index: var(--caomei-notification-panel-z-index, var(--caomei-z-dropdown));
    width: min(320px, calc(100vw - 2 * var(--caomei-space-4)));
    max-height: 420px;
    padding: var(--caomei-space-2);
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-lg);
    background: var(--caomei-color-bg);
    box-shadow: var(--caomei-shadow-md);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-font-size-md);
    overflow-y: auto;
}

.caomei-notification-panel__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--caomei-space-2);
    padding: var(--caomei-space-1) var(--caomei-space-2) var(--caomei-space-2);
}

.caomei-notification-panel__title {
    font-weight: 600;
}

.caomei-notification-panel__mark-all {
    padding: 0;
    border: none;
    background: transparent;
    color: var(--caomei-color-primary-text);
    font: inherit;
    font-size: var(--caomei-font-size-sm);
    cursor: pointer;
}

.caomei-notification-panel__mark-all:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

.caomei-notification-panel__list {
    margin: 0;
    padding: 0;
    list-style: none;
}

.caomei-notification-panel__item {
    display: flex;
    gap: var(--caomei-space-2);
    width: 100%;
    padding: var(--caomei-space-2);
    border: none;
    border-radius: var(--caomei-radius-md);
    background: transparent;
    color: var(--caomei-color-text);
    font: inherit;
    text-align: start;
    cursor: pointer;
}

.caomei-notification-panel__item:hover {
    background: var(--caomei-color-bg-hover);
}

.caomei-notification-panel__item:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, -2px);
}

.caomei-notification-panel__dot {
    flex: none;
    width: 6px;
    height: 6px;
    margin-top: 8px;
    border-radius: var(--caomei-radius-full);
    background: transparent;
}

.caomei-notification-panel__item--unread .caomei-notification-panel__dot {
    background: var(--caomei-color-primary);
}

.caomei-notification-panel__body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.caomei-notification-panel__item--unread .caomei-notification-panel__item-title {
    font-weight: 600;
}

.caomei-notification-panel__item-title,
.caomei-notification-panel__description,
.caomei-notification-panel__time {
    overflow-wrap: anywhere;
}

.caomei-notification-panel__description {
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    line-height: 1.5;
}

.caomei-notification-panel__time {
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.caomei-notification-panel__empty {
    margin: 0;
    padding: var(--caomei-space-4) var(--caomei-space-2);
    color: var(--caomei-color-text-muted);
    line-height: 1.5;
    text-align: center;
}

@media (prefers-reduced-motion: reduce) {
    .caomei-notification-panel__trigger {
        transition: none;
    }
}
</style>
