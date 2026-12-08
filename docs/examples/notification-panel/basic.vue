<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiNotificationPanel } from '@/components/notification-panel'

const readIds = ref<string[]>([])
const items = [
    { id: 'deploy', title: '部署完成', description: '生产环境已切换到 v1.6.0', time: '2 分钟前' },
    { id: 'comment', title: '新的评论', description: '草梅友仁 回复了你的讨论', time: '1 小时前' },
    { id: 'digest', title: '每周摘要已生成', time: '昨天' },
]
</script>

<template>
    <CaomeiNotificationPanel
        v-model:read-ids="readIds"
        :items="items"
        title="通知"
        label="通知中心"
        empty-text="暂无通知"
        mark-all-label="全部已读"
    />
    <p class="notification-demo__state">
        已读：{{ readIds.length }} / {{ items.length }}
    </p>
    <CaomeiButton
        size="sm"
        @click="readIds = []"
    >
        重置已读
    </CaomeiButton>
</template>

<style scoped>
.notification-demo__state {
    margin: var(--caomei-space-2) 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
