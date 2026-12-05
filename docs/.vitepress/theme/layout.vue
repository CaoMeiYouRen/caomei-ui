<script setup lang="ts">
import { Content as VitePressContent, useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { CaomeiConfigProvider } from '../../../src/components/config-provider'
import { CaomeiConfirmDialog } from '../../../src/components/confirm-dialog'
import { CaomeiToastProvider } from '../../../src/components/toast'
import { CaomeiTooltipProvider } from '../../../src/components/tooltip'
import type { CaomeiLocale } from '../../../src/locale'
import ThemePresetSwitcher from './components/theme-preset-switcher.vue'
import DevicePreview from './components/device-preview.vue'
import DemoDevicePreview from './components/demo-device-preview.vue'

const { Layout } = DefaultTheme

/** 文档站按页面语言注入组件内建文案（站点仅有 zh-CN / en-US 两种页面语言，其余回落 zh-CN） */
const { lang, frontmatter } = useData()
const locale = computed<CaomeiLocale>(() => (lang.value === 'en-US' ? 'en-US' : 'zh-CN'))
/** 预览页（frontmatter.layout: false）不渲染站点外壳，只保留 Provider 与页面内容 */
const isPreview = computed(() => frontmatter.value.layout === false)

/**
 * 首页（VitePress home layout）的内容区是 `div#VPContent`，没有 `<main>` landmark；
 * 文档页由 VitePress 自带 `<main>`。这里只在首页给内容区补 `role="main"`——
 * 语义等价、不插入包裹层，因此零布局变化；离开首页时移除，避免文档页出现第二个 landmark。
 */
const isHome = computed(() => frontmatter.value.layout === 'home')

let landmarkObserver: MutationObserver | undefined
let landmarkFrame: number | undefined

function syncHomeMainLandmark(): void {
    if (typeof document === 'undefined') {
        return
    }
    const content = document.getElementById('VPContent')
    if (!content) {
        return
    }
    // 未来 VitePress 若在首页自带原生 <main>，不重复声明 landmark
    if (isHome.value && !content.querySelector('main')) {
        content.setAttribute('role', 'main')
    } else {
        content.removeAttribute('role')
    }
}

onMounted(() => {
    syncHomeMainLandmark()
    // VitePress 可能在挂载后才插入 / 替换内容区；观察 #app 并补声明，元素被替换时自动复原。
    const app = document.getElementById('app') ?? document.body
    if (typeof MutationObserver !== 'undefined') {
        landmarkObserver = new MutationObserver(syncHomeMainLandmark)
        landmarkObserver.observe(app, { childList: true, subtree: true })
    }
    if (typeof requestAnimationFrame === 'function') {
        landmarkFrame = requestAnimationFrame(syncHomeMainLandmark)
    }
})

onBeforeUnmount(() => {
    landmarkObserver?.disconnect()
    landmarkObserver = undefined
    if (landmarkFrame !== undefined) {
        cancelAnimationFrame(landmarkFrame)
        landmarkFrame = undefined
    }
})

watch(
    () => frontmatter.value.layout === 'home',
    async () => {
        await nextTick()
        syncHomeMainLandmark()
    },
)
</script>

<template>
    <CaomeiConfigProvider :locale="locale">
        <CaomeiTooltipProvider>
            <CaomeiToastProvider>
                <CaomeiConfirmDialog>
                    <DemoDevicePreview />
                    <VitePressContent v-if="isPreview" />
                    <Layout v-else>
                        <template #nav-bar-content-after>
                            <ThemePresetSwitcher />
                            <DevicePreview />
                        </template>
                    </Layout>
                </CaomeiConfirmDialog>
            </CaomeiToastProvider>
        </CaomeiTooltipProvider>
    </CaomeiConfigProvider>
</template>
