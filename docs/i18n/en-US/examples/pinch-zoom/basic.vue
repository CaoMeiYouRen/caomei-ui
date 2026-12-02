<script setup lang="ts">
import { withBase } from 'vitepress'
import { CaomeiPinchZoom } from '@/components/pinch-zoom'

/** Site-bundled placeholder image; the demo has no external dependency */
const src = withBase('/demo/image-landscape.svg')
</script>

<template>
    <div class="pinch-zoom-demo">
        <CaomeiPinchZoom
            :src="src"
            alt="Landscape photo that can be pinch-zoomed for detail"
        />
        <p class="pinch-zoom-demo__hint">
            Pinch with two fingers to zoom, drag when zoomed, double tap to zoom in / reset.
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
