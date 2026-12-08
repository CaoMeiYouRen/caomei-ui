<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiNotificationPanel } from '@/components/notification-panel'

const readIds = ref<string[]>([])
const items = [
    { id: 'deploy', title: 'Deployment finished', description: 'Production now runs v1.6.0', time: '2 minutes ago' },
    { id: 'comment', title: 'New comment', description: 'CaoMeiYouRen replied to your thread', time: '1 hour ago' },
    { id: 'digest', title: 'Weekly digest ready', time: 'Yesterday' },
]
</script>

<template>
    <CaomeiNotificationPanel
        v-model:read-ids="readIds"
        :items="items"
        title="Notifications"
        label="Notifications"
        empty-text="Nothing here yet"
        mark-all-label="Mark all read"
    />
    <p class="notification-demo__state">
        Read: {{ readIds.length }} / {{ items.length }}
    </p>
    <CaomeiButton
        size="sm"
        @click="readIds = []"
    >
        Reset read state
    </CaomeiButton>
</template>

<style scoped>
.notification-demo__state {
    margin: var(--caomei-space-2) 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
