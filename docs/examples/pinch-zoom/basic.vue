<script setup lang="ts">
import { withBase } from 'vitepress'
import { CaomeiPinchZoom } from '@/components/pinch-zoom'

/** 站点内置占位图，示例不依赖外部资源 */
const src = withBase('/demo/image-landscape.svg')
</script>

<template>
    <div class="pinch-zoom-demo">
        <CaomeiPinchZoom
            :src="src"
            alt="风景照片，可双指缩放查看细节"
        />
        <p class="pinch-zoom-demo__hint">
            双指捏合缩放，放大后拖动；双击放大 / 复位。
        </p>
    </div>
</template>

<style scoped>
.pinch-zoom-demo {
    max-width: 420px;
}

.pinch-zoom-demo__hint {
    margin: var(--caomei-space-2) 0 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
