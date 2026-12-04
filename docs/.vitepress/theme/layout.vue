<script setup lang="ts">
import { Content as VitePressContent, useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed } from 'vue'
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
