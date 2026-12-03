<script setup lang="ts">
import { CaomeiCell } from '@/components/cell'
import { CaomeiList } from '@/components/list'
</script>

<template>
    <div class="demo-column">
        <CaomeiList title="Recent tasks">
            <CaomeiCell
                title="Quarterly review"
                description="Updated 10 minutes ago"
                value="In progress"
                arrow
            />
            <CaomeiCell
                title="Mobile regression"
                description="Updated 1 hour ago"
                value="Done"
                arrow
            />
        </CaomeiList>
        <CaomeiList
            title="Empty list"
            empty
            empty-text="No tasks yet"
        />
        <CaomeiList
            title="Loading"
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
