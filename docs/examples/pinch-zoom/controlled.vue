<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { CaomeiPinchZoom } from '@/components/pinch-zoom'

const src = withBase('/demo/image-square.svg')
const scale = ref(1)
</script>

<template>
    <div class="pinch-zoom-controlled">
        <CaomeiPinchZoom
            v-model:scale="scale"
            :src="src"
            alt="受控缩放的示例图片"
            :min="1"
            :max="4"
        />
        <p class="pinch-zoom-controlled__state">
            当前倍数：<strong>{{ scale.toFixed(2) }}×</strong>
        </p>
    </div>
</template>

<style scoped>
.pinch-zoom-controlled {
    max-width: 420px;
}

.pinch-zoom-controlled__state {
    margin: var(--caomei-space-2) 0 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
