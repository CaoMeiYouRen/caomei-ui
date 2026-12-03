<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiCell } from '@/components/cell'
import { CaomeiList } from '@/components/list'
import { CaomeiNavBar } from '@/components/nav-bar'
import { CaomeiNoticeBar } from '@/components/notice-bar'
import { CaomeiSearchBar } from '@/components/search-bar'
import { CaomeiTabbar } from '@/components/tabbar'

const keyword = ref('')
const tab = ref<'home' | 'me'>('home')
const tasks = Array.from({ length: 30 }, (_, index) => ({
    id: index,
    title: `任务 ${index + 1}`,
    description: `更新于 ${index + 1} 分钟前`,
}))
</script>

<template>
    <div class="perf-shell">
        <CaomeiNavBar
            title="移动端性能基线"
            :safe-area="false"
        />
        <div class="perf-shell__body">
            <CaomeiNoticeBar>性能探针夹具：只加载移动壳层所需组件。</CaomeiNoticeBar>
            <CaomeiSearchBar
                v-model="keyword"
                placeholder="搜索任务"
            />
            <CaomeiList title="最近任务">
                <CaomeiCell
                    v-for="task in tasks"
                    :key="task.id"
                    :title="task.title"
                    :description="task.description"
                    arrow
                />
            </CaomeiList>
            <CaomeiButton block>
                新建任务
            </CaomeiButton>
        </div>
        <CaomeiTabbar
            v-model="tab"
            :items="[{value: 'home', label: '首页'}, {value: 'me', label: '我的'}]"
        />
    </div>
</template>

<style scoped>
.perf-shell {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 100vh;
    background: var(--caomei-color-bg);
}

.perf-shell__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--caomei-space-3);
    padding: var(--caomei-space-3);
}
</style>
