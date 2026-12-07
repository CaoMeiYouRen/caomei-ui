<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { CaomeiConfigProvider } from '../../../../src/components/config-provider'
import type { CaomeiLocale } from '../../../../src/locale'
import registry from '../../demo-registry.json'

/**
 * 单 Demo 预览页（P2）。
 *
 * 只由文档站父页的「在设备中打开」按钮加载；查询参数：
 * - `demo`：注册表 key（`examples/...` 或 `i18n/en-US/examples/...`）；
 * - `lang`：`zh-CN` / `en-US`；
 * - `theme`：`light` / `dark`；`preset`：主题预设名。
 *
 * 页面通过 postMessage 向父页回报内容高度，并接收父页的主题切换；只接受同源且 source
 * 为 `window.parent` 的消息。
 */

const modules = {
    ...import.meta.glob('../../../examples/**/*.vue'),
    ...import.meta.glob('../../../i18n/en-US/examples/**/*.vue'),
} as Record<string, () => Promise<unknown>>

/**
 * glob 的键是相对当前文件的路径（`../../../examples/...`），注册表 key 是
 * `examples/...` / `i18n/en-US/examples/...`；按后缀建立映射，避免前缀不一致
 * 导致所有 demo 都命中「注册表中找不到该示例」。
 */
const moduleByKey = new Map<string, () => Promise<unknown>>()
for (const [path, loader] of Object.entries(modules)) {
    const match = /(?:^|\/)((?:i18n\/en-US\/)?examples\/.+\.vue)$/u.exec(path)
    if (match) {
        moduleByKey.set(match[1], loader)
    }
}

const { lang } = useData()
const mounted = ref(false)
const params = ref(new URLSearchParams())
const demoKey = ref('')
const queryLang = ref('')
const error = ref('')
const demoComponent = shallowRef<ReturnType<typeof defineAsyncComponent> | null>(null)
const root = ref<HTMLElement | null>(null)
let observer: ResizeObserver | null = null

const locale = computed<CaomeiLocale>(() => (queryLang.value === 'en-US' ? 'en-US' : 'zh-CN'))
const copy = computed(() => (locale.value === 'en-US'
    ? { missing: 'No demo specified.', unknown: 'Demo not found in the registry.', title: 'Component preview' }
    : { missing: '缺少 demo 参数。', unknown: '注册表中找不到该示例。', title: '组件预览' }))

const registryKeys = computed(() => {
    const keys = new Set<string>()
    for (const items of Object.values(registry.routes)) {
        for (const item of items) {
            keys.add(item.key)
        }
    }
    return keys
})

function applyTheme(theme: string | null): void {
    if (theme !== 'dark' && theme !== 'light') {
        return
    }
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.theme = theme
}

function applyPreset(preset: string | null): void {
    if (!preset) {
        return
    }
    document.documentElement.dataset.preset = preset
}

function reportHeight(): void {
    if (!root.value || window.parent === window) {
        return
    }
    window.parent.postMessage({ type: 'demo-height', height: root.value.scrollHeight }, window.location.origin)
}

onMounted(() => {
    mounted.value = true
    params.value = new URLSearchParams(window.location.search)
    demoKey.value = params.value.get('demo') ?? ''
    queryLang.value = params.value.get('lang') ?? lang.value
    document.documentElement.lang = queryLang.value
    document.title = copy.value.title

    const storedPreset = window.localStorage.getItem('caomei-docs-preset')
    applyPreset(params.value.get('preset') ?? storedPreset)
    applyTheme(params.value.get('theme'))

    observer = new ResizeObserver(reportHeight)
    if (root.value) {
        observer.observe(root.value)
    }

    window.addEventListener('message', onMessage)
})

onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
    window.removeEventListener('message', onMessage)
})

function onMessage(event: MessageEvent): void {
    if (event.origin !== window.location.origin || event.source !== window.parent) {
        return
    }
    const data = event.data as { type?: string, theme?: string } | null
    if (data?.type === 'demo-theme') {
        applyTheme(data.theme ?? null)
    }
}

watch([demoKey, registryKeys], () => {
    error.value = ''
    demoComponent.value = null
    if (!demoKey.value) {
        error.value = copy.value.missing
        return
    }
    if (!registryKeys.value.has(demoKey.value)) {
        error.value = copy.value.unknown
        return
    }
    const loader = moduleByKey.get(demoKey.value) as (() => Promise<{ default: unknown }>) | undefined
    if (!loader) {
        error.value = copy.value.unknown
        return
    }
    demoComponent.value = defineAsyncComponent(loader as () => Promise<{ default: unknown }>)
}, { immediate: true })

watch(locale, () => {
    document.documentElement.lang = locale.value
    document.title = copy.value.title
    if (!demoKey.value) {
        error.value = copy.value.missing
    } else if (error.value) {
        error.value = copy.value.unknown
    }
})
</script>

<template>
    <CaomeiConfigProvider :locale="locale">
        <div
            ref="root"
            class="demo-preview"
            :aria-busy="!mounted || (!demoComponent && !error)"
        >
            <p
                v-if="mounted && error"
                class="demo-preview__error"
                role="alert"
            >
                {{ error }}
            </p>
            <p
                v-else-if="!mounted || !demoComponent"
                class="demo-preview__loading"
            >
                Loading…
            </p>
            <component
                :is="demoComponent"
                v-else
            />
        </div>
    </CaomeiConfigProvider>
</template>
