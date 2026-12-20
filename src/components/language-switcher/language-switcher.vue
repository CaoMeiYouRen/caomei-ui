<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLocaleCode } from '../../composables/use-locale'
import { localeRegistryVersion } from '../../_shared/locale-registry'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import { caomeiLocales, type CaomeiLocale } from '../../locale'
import { CaomeiButton } from '../button'
import {
    CaomeiDropdownMenu,
    CaomeiDropdownMenuContent,
    CaomeiDropdownMenuRadioGroup,
    CaomeiDropdownMenuRadioItem,
    CaomeiDropdownMenuTrigger,
} from '../dropdown-menu'
import type { LanguageSwitcherOption, LanguageSwitcherProps } from './types'

defineOptions({ name: 'CaomeiLanguageSwitcher', inheritAttrs: false })

const props = withDefaults(defineProps<LanguageSwitcherProps>(), {
    label: '',
    disabled: false,
})

const emit = defineEmits<{
    /** 选中语言变化 */
    'update:modelValue': [value: CaomeiLocale]
    /** 选中语言变化（与 update:modelValue 同源） */
    change: [value: CaomeiLocale]
}>()

const icons = useInternalIcons()
const localeCode = useLocaleCode()
const internalValue = ref<CaomeiLocale>(localeCode.value)

// 非受控时跟随外部语言变化（如 ConfigProvider 切换）
watch(localeCode, (value) => {
    if (props.modelValue === undefined) {
        internalValue.value = value
    }
})

const current = computed<CaomeiLocale>(() => props.modelValue ?? internalValue.value)

/** 语言自称：`Intl.DisplayNames` 不可用或未收录时回退到标识本身 */
function displayName(code: CaomeiLocale): string {
    try {
        return new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
    } catch {
        return code
    }
}

const codes = computed<CaomeiLocale[]>(() => {
    if (props.locales) {
        return props.locales
    }
    // 读取注册表版本号：运行期 registerLocale 后刷新默认候选列表
    return localeRegistryVersion.value >= 0 ? (Object.keys(caomeiLocales) as CaomeiLocale[]) : []
})
const options = computed<LanguageSwitcherOption[]>(() =>
    codes.value.map((code) => ({ code, label: displayName(code) })),
)
const currentLabel = computed(() => options.value.find((option) => option.code === current.value)?.label ?? current.value)
/** 可访问名 = 前缀 + 当前语言自称；单一属性表达，避免硬编码标点 */
const accessibleName = computed(() => (props.label ? `${props.label} ${currentLabel.value}` : currentLabel.value))

function onSelect(value: string | number | undefined): void {
    if (typeof value !== 'string') {
        return
    }
    const code = value as CaomeiLocale
    if (code === current.value) {
        return
    }
    if (props.modelValue === undefined) {
        internalValue.value = code
    }
    emit('update:modelValue', code)
    emit('change', code)
}
</script>

<template>
    <CaomeiDropdownMenu>
        <CaomeiDropdownMenuTrigger as-child unstyled>
            <CaomeiButton
                v-bind="{...$attrs, ...(label ? {'aria-label': accessibleName} : {})}"
                variant="ghost"
                size="sm"
                :disabled="disabled"
            >
                <span class="caomei-language-switcher__current">{{ currentLabel }}</span>
                <CaomeiIcon
                    :icon="icons.chevronDown"
                    class="caomei-language-switcher__chevron"
                />
            </CaomeiButton>
        </CaomeiDropdownMenuTrigger>
        <CaomeiDropdownMenuContent>
            <CaomeiDropdownMenuRadioGroup
                :model-value="current"
                @update:model-value="onSelect"
            >
                <CaomeiDropdownMenuRadioItem
                    v-for="option in options"
                    :key="option.code"
                    :value="option.code"
                >
                    {{ option.label }}
                </CaomeiDropdownMenuRadioItem>
            </CaomeiDropdownMenuRadioGroup>
        </CaomeiDropdownMenuContent>
    </CaomeiDropdownMenu>
</template>

<style scoped>
.caomei-language-switcher__current {
    max-width: 12rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.caomei-language-switcher__chevron {
    margin-inline-start: var(--caomei-space-1);
    font-size: var(--caomei-font-size-sm);
}
</style>
