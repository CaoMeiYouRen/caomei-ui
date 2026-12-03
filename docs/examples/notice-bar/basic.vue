<script setup lang="ts">
import { CaomeiButton } from '@/components/button'
import { CaomeiNoticeBar } from '@/components/notice-bar'
</script>

<template>
    <div class="demo-column">
        <CaomeiNoticeBar>
            系统将于今晚 23:00 进行例行维护。
        </CaomeiNoticeBar>
        <CaomeiNoticeBar tone="success">
            数据已同步到最新版本。
        </CaomeiNoticeBar>
        <CaomeiNoticeBar
            tone="warning"
            closable
        >
            磁盘空间不足 10%，请及时清理。
            <template #action>
                <CaomeiButton
                    size="sm"
                    variant="ghost"
                >
                    去清理
                </CaomeiButton>
            </template>
        </CaomeiNoticeBar>
        <CaomeiNoticeBar
            tone="danger"
            closable
        >
            同步失败，请检查网络后重试。
        </CaomeiNoticeBar>
    </div>
</template>

<style scoped>
.demo-column {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    max-width: 420px;
}
</style>
