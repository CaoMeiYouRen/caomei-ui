<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiPaginator } from '@/components/paginator'

const page = ref(1)
const itemsPerPage = ref(10)
const total = 96
</script>

<template>
    <div class="demo-column">
        <CaomeiPaginator
            v-model:page="page"
            v-model:items-per-page="itemsPerPage"
            :total="total"
            :rows-per-page-options="[10, 20, 50]"
        />
    </div>
</template>

<style scoped>
.demo-column {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
}
</style>
