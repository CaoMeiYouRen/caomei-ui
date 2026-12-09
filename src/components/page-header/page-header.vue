<script setup lang="ts">
import { computed } from 'vue'
import type { PageHeaderProps } from './types'

defineOptions({ name: 'CaomeiPageHeader' })

const props = withDefaults(defineProps<PageHeaderProps>(), {
    title: '',
    description: '',
    headingLevel: 1,
})

defineSlots<{
    /** 标题内容；优先于 `title` */
    default?: () => unknown
    /** 描述内容；优先于 `description` */
    description?: () => unknown
    /** 右侧操作区 */
    actions?: () => unknown
    /** 标题上方的面包屑区域；缺省时不渲染容器 */
    breadcrumb?: () => unknown
}>()

/**
 * 标题标签：按 `headingLevel` 生成，运行时越界值钳位到 `1`–`6`。
 * 用 `component :is` 而非多个 `v-if` 分支，避免根节点出现条件兄弟片段。
 */
const headingTag = computed(() => {
    const level = Math.min(6, Math.max(1, Math.trunc(Number(props.headingLevel)) || 1))
    return `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
})
</script>

<template>
    <header class="caomei-page-header">
        <div v-if="$slots.breadcrumb" class="caomei-page-header__breadcrumb">
            <slot name="breadcrumb" />
        </div>
        <div class="caomei-page-header__main">
            <div class="caomei-page-header__heading">
                <component
                    :is="headingTag"
                    v-if="$slots.default || title"
                    class="caomei-page-header__title"
                >
                    <slot>{{ title }}</slot>
                </component>
                <p
                    v-if="$slots.description || description"
                    class="caomei-page-header__description"
                >
                    <slot name="description">
                        {{ description }}
                    </slot>
                </p>
            </div>
            <div v-if="$slots.actions" class="caomei-page-header__actions">
                <slot name="actions" />
            </div>
        </div>
    </header>
</template>

<style scoped>
/*
  页面头只做排版与折行：窄视口下操作区换到标题下方，标题与描述按 `overflow-wrap`
  折行而不裁切，因此 320px 下长标题也能完整可读。
*/
:where(.caomei-page-header) {
    --caomei-page-header-gap: var(--caomei-space-3);
    --caomei-page-header-heading-gap: var(--caomei-space-1);
    --caomei-page-header-actions-gap: var(--caomei-space-2);
    --caomei-page-header-title-size: var(--caomei-font-size-lg);
    --caomei-page-header-description-size: var(--caomei-font-size-md);
}

.caomei-page-header {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--caomei-page-header-gap, var(--caomei-space-3));
    width: 100%;
    min-width: 0;
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
}

.caomei-page-header__breadcrumb {
    min-width: 0;
    overflow-wrap: anywhere;
}

.caomei-page-header__main {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--caomei-page-header-gap, var(--caomei-space-3));
    min-width: 0;
}

.caomei-page-header__heading {
    display: flex;
    flex: 1 1 12rem;
    flex-direction: column;
    gap: var(--caomei-page-header-heading-gap, var(--caomei-space-1));
    min-width: 0;
}

/*
  标题标签由 `headingLevel` 生成 `h1`–`h6`：须复位宿主页面标题排版（如 `.vp-doc h2` 的
  `padding-top` / `border-top` / `letter-spacing`），否则标题上方会多出分隔线与留白。
*/
.caomei-page-header__title {
    margin: 0;
    padding: 0;
    border: 0;
    color: var(--caomei-color-text);
    font-size: var(--caomei-page-header-title-size, var(--caomei-font-size-lg));
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: normal;
    overflow-wrap: anywhere;
}

.caomei-page-header__description {
    max-width: 72ch;
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-page-header-description-size, var(--caomei-font-size-md));
    line-height: 1.6;
    overflow-wrap: anywhere;
}

.caomei-page-header__actions {
    display: flex;
    flex: 0 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--caomei-page-header-actions-gap, var(--caomei-space-2));
    min-width: 0;
}
</style>
