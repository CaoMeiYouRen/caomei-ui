<script setup lang="ts">
import { CaomeiButton } from '@/components/button'
import { CaomeiNoticeBar } from '@/components/notice-bar'
</script>

<template>
    <div class="demo-column">
        <CaomeiNoticeBar>
            Scheduled maintenance tonight at 23:00.
        </CaomeiNoticeBar>
        <CaomeiNoticeBar tone="success">
            Data is synced to the latest version.
        </CaomeiNoticeBar>
        <CaomeiNoticeBar
            tone="warning"
            closable
        >
            Less than 10% disk space left; clean up soon.
            <template #action>
                <CaomeiButton
                    size="sm"
                    variant="ghost"
                >
                    Clean up
                </CaomeiButton>
            </template>
        </CaomeiNoticeBar>
        <CaomeiNoticeBar
            tone="danger"
            closable
        >
            Sync failed; check the network and try again.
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
