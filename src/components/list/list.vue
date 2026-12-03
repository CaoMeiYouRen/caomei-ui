<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiProgressSpinner } from '../progress-spinner'
import type { ListProps } from './types'

defineOptions({ name: 'CaomeiList' })

const props = withDefaults(defineProps<ListProps>(), {
    title: '',
    loading: false,
    empty: false,
    emptyText: undefined,
    bordered: true,
})

defineSlots<{
    default?: () => unknown
    header?: () => unknown
    empty?: () => unknown
    footer?: () => unknown
}>()

const messages = useLocale()

const emptyLabel = computed(() => props.emptyText ?? messages.value.dataView.empty)
const loadingLabel = computed(() => messages.value.progress.loading)

const rootClass = computed(() => ({
    'caomei-list--bordered': props.bordered,
    'caomei-list--loading': props.loading,
    'caomei-list--empty': props.empty && !props.loading,
}))
</script>

<template>
    <section
        class="caomei-list"
        :class="rootClass"
        :aria-busy="loading || undefined"
    >
        <header
            v-if="title || $slots.header"
            class="caomei-list__header"
        >
            <slot name="header">
                {{ title }}
            </slot>
        </header>
        <div class="caomei-list__body">
            <div
                v-if="loading"
                class="caomei-list__status"
                role="status"
            >
                <CaomeiProgressSpinner size="sm" />
                <span>{{ loadingLabel }}</span>
            </div>
            <div
                v-else-if="empty"
                class="caomei-list__status caomei-list__status--empty"
            >
                <slot name="empty">
                    {{ emptyLabel }}
                </slot>
            </div>
            <slot v-else />
        </div>
        <footer
            v-if="$slots.footer"
            class="caomei-list__footer"
        >
            <slot name="footer" />
        </footer>
    </section>
</template>

<style scoped>
.caomei-list {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    width: 100%;
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
}

.caomei-list--bordered {
    overflow: hidden;
    border: 1px solid var(--caomei-list-border, var(--caomei-color-border));
    border-radius: var(--caomei-list-radius, var(--caomei-radius-md));
    background: var(--caomei-list-bg, var(--caomei-color-bg));
}

.caomei-list__header {
    padding: var(--caomei-space-2) var(--caomei-space-3);
    border-bottom: 1px solid var(--caomei-list-divider, var(--caomei-color-border));
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    font-weight: 500;
}

.caomei-list__body {
    min-width: 0;
}

.caomei-list__status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--caomei-space-2);
    padding: var(--caomei-space-4) var(--caomei-space-3);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    text-align: center;
}

.caomei-list__status--empty {
    min-height: var(--caomei-list-empty-min-height, 5rem);
}

.caomei-list__footer {
    padding: var(--caomei-space-2) var(--caomei-space-3);
    border-top: 1px solid var(--caomei-list-divider, var(--caomei-color-border));
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
