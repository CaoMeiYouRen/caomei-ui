<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiLanguageSwitcher } from '@/components/language-switcher'
import type { CaomeiLocale } from '@/locale'

const locale = ref<CaomeiLocale>('zh-CN')
</script>

<template>
    <div class="language-demo">
        <CaomeiLanguageSwitcher
            v-model="locale"
            label="Language"
            :locales="['zh-CN', 'en-US']"
        />
        <p class="language-demo__state">
            Current locale: {{ locale }}
        </p>
    </div>
</template>

<style scoped>
.language-demo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--caomei-space-3);
}

.language-demo__state {
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
