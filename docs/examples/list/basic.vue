<script setup lang="ts">
import { CaomeiCell } from '@/components/cell'
import { CaomeiList } from '@/components/list'
</script>

<template>
    <div class="demo-column">
        <CaomeiList title="最近任务">
            <CaomeiCell
                title="季度经营分析"
                description="更新于 10 分钟前"
                value="进行中"
                arrow
            />
            <CaomeiCell
                title="移动端回归"
                description="更新于 1 小时前"
                value="已完成"
                arrow
            />
        </CaomeiList>
        <CaomeiList
            title="空列表"
            empty
            empty-text="还没有任务"
        />
        <CaomeiList
            title="加载中"
            loading
        />
    </div>
</template>

<style scoped>
.demo-column {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 420px;
}
</style>
