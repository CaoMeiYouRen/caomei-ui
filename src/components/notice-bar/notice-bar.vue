<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import type { NoticeBarEmits, NoticeBarProps } from './types'

defineOptions({ name: 'CaomeiNoticeBar' })

const props = withDefaults(defineProps<NoticeBarProps>(), {
    tone: 'primary',
    icon: true,
    closable: false,
    closeLabel: undefined,
    label: undefined,
})

const emit = defineEmits<NoticeBarEmits>()
const messages = useLocale()
const icons = useInternalIcons()

const open = defineModel<boolean>('open', { default: true })

const closeLabelText = computed(() => props.closeLabel ?? messages.value.message.close)
const role = computed(() => (props.tone === 'warning' || props.tone === 'danger' ? 'alert' : 'status'))
const toneIcon = computed(() => {
    switch (props.tone) {
        case 'success':
            return icons.value.success
        case 'warning':
            return icons.value.warning
        case 'danger':
            return icons.value.danger
        default:
            return icons.value.info
    }
})

function onClose(): void {
    open.value = false
    emit('close')
}
</script>

<template>
    <div
        v-if="open"
        class="caomei-notice-bar"
        :class="`caomei-notice-bar--${tone}`"
        :role="role"
        :aria-label="label"
    >
        <span
            v-if="icon || $slots.icon"
            class="caomei-notice-bar__icon"
            aria-hidden="true"
        >
            <slot name="icon">
                <CaomeiIcon :icon="toneIcon" />
            </slot>
        </span>
        <div class="caomei-notice-bar__content">
            <slot />
        </div>
        <div
            v-if="$slots.action"
            class="caomei-notice-bar__action"
        >
            <slot name="action" />
        </div>
        <button
            v-if="closable"
            type="button"
            class="caomei-hit-target caomei-notice-bar__close"
            :aria-label="closeLabelText"
            @click="onClose"
        >
            <CaomeiIcon :icon="icons.dismiss" />
        </button>
    </div>
</template>

<style scoped>
.caomei-notice-bar {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--caomei-space-2);
    width: 100%;
    padding: var(--caomei-space-2) var(--caomei-space-3);
    border: 1px solid var(--caomei-notice-bar-tone);
    border-radius: var(--caomei-notice-bar-radius, var(--caomei-radius-md));
    background: color-mix(in srgb, var(--caomei-notice-bar-tone) 8%, var(--caomei-color-bg));
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-font-size-sm);
    line-height: 1.4;
}

:where(.caomei-notice-bar--primary) {
    --caomei-notice-bar-tone: var(--caomei-color-primary);
}

:where(.caomei-notice-bar--success) {
    --caomei-notice-bar-tone: var(--caomei-color-success);
}

:where(.caomei-notice-bar--warning) {
    --caomei-notice-bar-tone: var(--caomei-color-warning);
}

:where(.caomei-notice-bar--danger) {
    --caomei-notice-bar-tone: var(--caomei-color-danger);
}

:where(.caomei-notice-bar--neutral) {
    --caomei-notice-bar-tone: var(--caomei-color-text-muted);
}

.caomei-notice-bar__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--caomei-notice-bar-tone);
}

.caomei-notice-bar__content {
    flex: 1;
    min-width: 0;
}

.caomei-notice-bar__action {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
}

.caomei-notice-bar__close {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--caomei-color-text-muted);
    cursor: pointer;
    transition: color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-notice-bar__close:hover {
    color: var(--caomei-color-text);
}

.caomei-notice-bar__close:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 1px);
}
</style>
