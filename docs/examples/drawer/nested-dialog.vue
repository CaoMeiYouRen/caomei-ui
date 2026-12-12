<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiDialog } from '@/components/dialog'
import { CaomeiDrawer } from '@/components/drawer'

const drawerOpen = ref(false)
const dialogOpen = ref(false)
</script>

<template>
    <div class="demo-row">
        <CaomeiButton @click="drawerOpen = true">
            打开抽屉
        </CaomeiButton>
    </div>

    <CaomeiDrawer
        v-model:open="drawerOpen"
        title="设置抽屉"
        description="在抽屉里再打开一个对话框。"
    >
        <CaomeiButton @click="dialogOpen = true">
            在抽屉内打开对话框
        </CaomeiButton>

        <CaomeiDialog
            v-model:open="dialogOpen"
            title="抽屉内对话框"
            size="sm"
            description="关闭后回到抽屉。"
        >
            <p class="demo-text">
                对话框遮罩会压暗抽屉，层级自动高于抽屉。
            </p>
        </CaomeiDialog>
    </CaomeiDrawer>
</template>

<style scoped>
.demo-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.demo-text {
    margin: 0;
}
</style>
