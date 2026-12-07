<script setup lang="ts">
import { onContentUpdated, useData, useRoute, withBase } from 'vitepress'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CaomeiDrawer } from '../../../../src/components/drawer'
import registry from '../../../.vitepress/demo-registry.json'

/**
 * 单 Demo 抽屉预览（P2）。
 *
 * 在组件页的每个 `.vitepress-demo-plugin__container` 上注入「在设备中打开」按钮；
 * 点击后经抽屉 iframe 打开 `/preview?demo=...`，父页与预览页只通过同源 postMessage
 * 同步主题与内容高度。注册表由 `docs:gen` 生成，顺序与容器 DOM 顺序一致。
 */

const MARKER = 'data-demo-device-preview'
const DEVICES = [
    { width: 390, label: '手机 390' },
    { width: 768, label: '平板 768' },
    { width: 1024, label: '小桌面 1024' },
    { width: 1280, label: '桌面 1280' },
] as const
const { isDark, lang } = useData()
const route = useRoute()

const open = ref(false)
const src = ref('')
const frameHeight = ref('60vh')
const width = ref<number>(390)
const mounted = ref(false)
const frame = ref<HTMLIFrameElement | null>(null)
const copy = computed(() => (lang.value === 'en-US'
    ? { trigger: 'Open in device', title: 'Demo preview', description: 'The demo in a real viewport.', frame: 'Demo preview' }
    : { trigger: '在设备中打开', title: '单 Demo 预览', description: '在真实视口中查看该示例。', frame: '单 Demo 预览' }))

function normalizePath(path: string): string {
    if (path === '/') {
        return path
    }
    return path.replace(/\/$/, '')
}

function demosOfRoute(): { key: string }[] {
    const routes = registry.routes as Record<string, { key: string }[]>
    return routes[normalizePath(route.path)] ?? []
}

function removeTriggers(): void {
    const triggers = document.querySelectorAll(`[${MARKER}]`)
    triggers.forEach((element) => {
        element.remove()
    })
}

function injectTriggers(): void {
    if (!mounted.value || route.path.startsWith('/preview')) {
        return
    }
    const containers = Array.from(document.querySelectorAll('.vitepress-demo-plugin__container'))
    const demos = demosOfRoute()
    const pairs = containers.slice(0, demos.length).flatMap((container, index) => {
        // 落在插件的按钮条内，避免绝对定位压住示例内容；找不到按钮条时跳过而不是悬浮覆盖。
        const actionBar = container.querySelector<HTMLElement>('.vitepress-demo-plugin-description__handle-btn')
        return actionBar ? [{ actionBar, demo: demos[index] }] : []
    })
    if (pairs.length === 0) {
        removeTriggers()
        return
    }
    // 路由切换后容器数量可能相同但 demo 不同：按 key 比对，避免复用旧按钮。
    const currentKeys = Array.from(document.querySelectorAll(`[${MARKER}]`)).map((element) => element.getAttribute('data-demo-key'))
    if (currentKeys.length === pairs.length && pairs.every((pair, index) => pair.demo.key === currentKeys[index])) {
        return
    }
    removeTriggers()
    for (const { actionBar, demo } of pairs) {
        const button = document.createElement('button')
        button.type = 'button'
        button.setAttribute(MARKER, '')
        button.setAttribute('data-demo-key', demo.key)
        button.className = 'demo-device-preview__trigger'
        button.textContent = copy.value.trigger
        button.setAttribute('aria-label', copy.value.trigger)
        button.addEventListener('click', () => {
            openDemo(demo.key)
        })
        actionBar.append(button)
    }
}

function openDemo(key: string): void {
    const preset = window.localStorage.getItem('caomei-docs-preset') ?? ''
    const params = new URLSearchParams({
        demo: key,
        lang: lang.value === 'en-US' ? 'en-US' : 'zh-CN',
        theme: isDark.value ? 'dark' : 'light',
    })
    if (preset) {
        params.set('preset', preset)
    }
    src.value = withBase(`/preview?${params.toString()}`)
    frameHeight.value = '60vh'
    open.value = true
}

function syncTheme(): void {
    const target = frame.value?.contentWindow
    if (!target) {
        return
    }
    target.postMessage({ type: 'demo-theme', theme: isDark.value ? 'dark' : 'light' }, window.location.origin)
}

function onMessage(event: MessageEvent): void {
    if (event.origin !== window.location.origin || event.source !== frame.value?.contentWindow) {
        return
    }
    const data = event.data as { type?: string, height?: number } | null
    if (data?.type === 'demo-height' && typeof data.height === 'number' && Number.isFinite(data.height)) {
        frameHeight.value = `${Math.min(Math.max(data.height, 120), Math.round(window.innerHeight * 0.8))}px`
    }
}

function onFrameLoad(): void {
    syncTheme()
}

let observer: MutationObserver | null = null
let scheduled = false

function scheduleInject(): void {
    if (scheduled) {
        return
    }
    scheduled = true
    requestAnimationFrame(() => {
        scheduled = false
        injectTriggers()
    })
}

onMounted(async () => {
    mounted.value = true
    window.addEventListener('message', onMessage)
    onContentUpdated(scheduleInject)
    observer = new MutationObserver(scheduleInject)
    observer.observe(document.body, { childList: true, subtree: true })
    await nextTick()
    scheduleInject()
})

onBeforeUnmount(() => {
    mounted.value = false
    window.removeEventListener('message', onMessage)
    observer?.disconnect()
    observer = null
    removeTriggers()
})

watch(() => route.path, () => {
    scheduled = false
    scheduleInject()
})

watch(isDark, () => {
    syncTheme()
})
</script>

<template>
    <CaomeiDrawer
        v-model:open="open"
        position="right"
        :title="copy.title"
        :description="copy.description"
        :style="{'--caomei-drawer-size': 'min(96vw, 1400px)'}"
    >
        <div class="demo-device-preview__toolbar">
            <div
                class="demo-device-preview__devices"
                role="group"
                :aria-label="copy.trigger"
            >
                <button
                    v-for="device in DEVICES"
                    :key="device.width"
                    type="button"
                    class="demo-device-preview__option"
                    :aria-pressed="width === device.width"
                    @click="width = device.width"
                >
                    {{ device.label }}
                </button>
            </div>
        </div>
        <div class="demo-device-preview__stage">
            <iframe
                v-if="open && src"
                ref="frame"
                class="demo-device-preview__frame"
                :src="src"
                :title="copy.frame"
                :style="{width: `${width}px`, height: frameHeight}"
                @load="onFrameLoad"
            />
        </div>
    </CaomeiDrawer>
</template>

<style>
.vitepress-demo-plugin__container {
    position: relative;
}

.demo-device-preview__trigger {
    display: inline-flex;
    align-items: center;
    height: 24px;
    margin-inline-start: var(--caomei-space-1);
    padding: 0 var(--caomei-space-2);
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font: inherit;
    font-size: var(--caomei-font-size-sm);
    line-height: 1;
    cursor: pointer;
}

.demo-device-preview__trigger:hover {
    border-color: var(--caomei-color-primary);
    color: var(--caomei-color-primary-text);
}

.demo-device-preview__trigger:focus-visible {
    outline: 2px solid var(--caomei-color-primary);
    outline-offset: 1px;
}

.demo-device-preview__toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--caomei-space-2);
    align-items: center;
    margin-bottom: var(--caomei-space-3);
}

.demo-device-preview__devices {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 2px;
    padding: 2px;
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg-elevated);
}

.demo-device-preview__option {
    padding: 4px 10px;
    border: 0;
    border-radius: var(--caomei-radius-sm);
    background: transparent;
    color: var(--caomei-color-text-muted);
    font: inherit;
    font-size: var(--caomei-font-size-sm);
    cursor: pointer;
}

.demo-device-preview__option[aria-pressed='true'] {
    background: var(--caomei-color-primary);
    color: var(--caomei-color-primary-foreground);
}

.demo-device-preview__option:focus-visible {
    outline: 2px solid var(--caomei-color-primary);
    outline-offset: 1px;
}

.demo-device-preview__stage {
    display: flex;
    height: 100%;
    min-height: 60vh;
    justify-content: center;
    overflow: auto;
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
}

.demo-device-preview__frame {
    max-width: 100%;
    border: 0;
    background: var(--caomei-color-bg);
}
</style>
