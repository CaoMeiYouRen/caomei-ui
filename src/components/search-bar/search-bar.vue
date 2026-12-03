<script setup lang="ts">
import { computed, ref, useSlots } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { CaomeiButton } from '../button'
import { CaomeiInput } from '../input'
import { CaomeiProgressSpinner } from '../progress-spinner'
import type { SearchBarEmits, SearchBarProps } from './types'

defineOptions({ name: 'CaomeiSearchBar' })

const props = withDefaults(defineProps<SearchBarProps>(), {
    disabled: false,
    readonly: false,
    loading: false,
    placeholder: undefined,
    clearable: true,
    showCancel: true,
    cancelText: undefined,
    ariaLabel: undefined,
    name: undefined,
    autocomplete: 'off',
})

const emit = defineEmits<SearchBarEmits>()
const slots = useSlots()
const icons = useInternalIcons()
const messages = useLocale()

const model = defineModel<string>({ default: '' })

const placeholderText = computed(() => props.placeholder ?? messages.value.transfer.search)
const cancelLabel = computed(() => props.cancelText ?? messages.value.confirm.cancel)
const accessibleName = computed(() => props.ariaLabel ?? messages.value.transfer.search)
const isEmpty = computed(() => model.value.trim() === '')
const showEmpty = computed(() => Boolean(slots.empty) && isEmpty.value && !props.loading)
const cancelDisabled = computed(() => props.disabled || props.loading)

interface InputExposed {
    focus?: () => void
    blur?: () => void
    inputRef?: HTMLInputElement | null
}

const inputRef = ref<InputExposed | null>(null)

defineExpose({
    focus: () => inputRef.value?.focus?.(),
    blur: () => inputRef.value?.blur?.(),
})

/** 回车提交：禁用 / 只读时不抛事件。 */
function onSubmit(): void {
    if (props.disabled || props.readonly) {
        return
    }
    emit('search', model.value)
}

/** 清空后取消：清空输入并抛 `cancel`，与「关闭搜索」的移动端语义一致。 */
function onCancel(): void {
    if (cancelDisabled.value) {
        return
    }
    model.value = ''
    emit('cancel')
}
</script>

<template>
    <div
        class="caomei-search-bar"
        :data-loading="loading ? 'true' : undefined"
        :data-empty="isEmpty ? 'true' : undefined"
        :aria-busy="loading || undefined"
    >
        <div class="caomei-search-bar__row">
            <CaomeiInput
                ref="inputRef"
                v-model="model"
                class="caomei-search-bar__input"
                type="search"
                :placeholder="placeholderText"
                :aria-label="accessibleName"
                :disabled="disabled"
                :readonly="readonly"
                :clearable="clearable"
                :name="name"
                :autocomplete="autocomplete"
                @enter="onSubmit"
                @clear="emit('clear')"
                @focus="emit('focus', $event)"
                @blur="emit('blur', $event)"
            >
                <template #prefix>
                    <CaomeiIcon
                        :icon="icons.search"
                        aria-hidden="true"
                    />
                </template>
                <template
                    v-if="loading"
                    #suffix
                >
                    <CaomeiProgressSpinner
                        size="sm"
                        class="caomei-search-bar__spinner"
                    />
                </template>
            </CaomeiInput>
            <CaomeiButton
                v-if="showCancel"
                class="caomei-search-bar__cancel"
                type="button"
                variant="ghost"
                size="sm"
                wrap
                :disabled="cancelDisabled"
                @click="onCancel"
            >
                {{ cancelLabel }}
            </CaomeiButton>
        </div>
        <div
            v-if="showEmpty"
            class="caomei-search-bar__empty"
        >
            <slot name="empty" />
        </div>
    </div>
</template>

<style scoped>
.caomei-search-bar {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-1);
    width: 100%;

    /* 软键盘 / 视口收缩时，聚焦输入框至少留出可读余量 */
    scroll-margin-block: var(--caomei-space-3);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
}

.caomei-search-bar__row {
    display: flex;
    align-items: center;
    gap: var(--caomei-space-2);
    min-width: 0;
}

.caomei-search-bar__input {
    flex: 1;
    min-width: 0;
}

.caomei-search-bar__cancel {
    flex-shrink: 0;
    max-width: 50%;
}

.caomei-search-bar__spinner {
    flex-shrink: 0;
}

.caomei-search-bar__empty {
    padding-inline: var(--caomei-space-1);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
