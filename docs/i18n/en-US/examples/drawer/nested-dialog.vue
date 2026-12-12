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
            Open drawer
        </CaomeiButton>
    </div>

    <CaomeiDrawer
        v-model:open="drawerOpen"
        title="Settings drawer"
        description="Open a dialog from inside the drawer."
    >
        <CaomeiButton @click="dialogOpen = true">
            Open dialog in drawer
        </CaomeiButton>

        <CaomeiDialog
            v-model:open="dialogOpen"
            title="Dialog inside drawer"
            size="sm"
            description="Closes back to the drawer."
        >
            <p class="demo-text">
                The dialog mask dims the drawer and layers above it automatically.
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
