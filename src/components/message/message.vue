<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiIcon, useInternalIcons } from '../../icons'
import CaomeiIconTooltip from '../tooltip/icon-tooltip.vue'
import type { MessageProps } from './types'

defineOptions({ name: 'CaomeiMessage' })

const icons = useInternalIcons()

const props = withDefaults(defineProps<MessageProps>(), {
    tone: 'neutral',
    variant: 'soft',
    size: 'md',
    title: '',
    description: '',
    icon: true,
    closable: false,
    role: 'status',
})

const emit = defineEmits<{
    close: []
}>()

const locale = useLocale()
const closeLabel = computed(() => props.closeLabel ?? locale.value.message.close)

defineSlots<{
    default?: () => unknown
    icon?: () => unknown
    actions?: () => unknown
}>()

const toneIcon = computed(() => {
    switch (props.tone) {
        case 'success':
            return icons.value.success
        case 'warning':
            return icons.value.warning
        case 'danger':
            return icons.value.error
        default:
            return icons.value.info
    }
})

const rootClass = computed(() => [
    `caomei-message--${props.tone}`,
    `caomei-message--${props.variant}`,
    `caomei-message--${props.size}`,
])
</script>

<template>
    <div
        class="caomei-message"
        :class="rootClass"
    >
        <span
            v-if="icon || $slots.icon"
            class="caomei-message__icon"
            aria-hidden="true"
        >
            <slot name="icon">
                <CaomeiIcon :icon="toneIcon" />
            </slot>
        </span>
        <!--
          role 施加在内容层而非根节点：关闭按钮与 #actions 等交互内容位于
          live region 之外，避免其可访问名被并入整条消息的播报。
          `role="none"` 档**不渲染 `role`**（静态常驻内容不进 live region）。
        -->
        <div class="caomei-message__body" :role="role === 'none' ? undefined : role">
            <p v-if="title" class="caomei-message__title">
                {{ title }}
            </p>
            <div class="caomei-message__content">
                <slot>{{ description }}</slot>
            </div>
        </div>
        <div v-if="$slots.actions" class="caomei-message__actions">
            <slot name="actions" />
        </div>
        <CaomeiIconTooltip
            v-if="closable"
            :content="closeLabel"
        >
            <button
                type="button"
                class="caomei-hit-target caomei-message__close"
                :aria-label="closeLabel"
                @click="emit('close')"
            >
                <CaomeiIcon :icon="icons.dismiss" />
            </button>
        </CaomeiIconTooltip>
    </div>
</template>

<style scoped>
/*
  `--caomei-message-*` 只作为覆盖钩子（消费处带默认回退值），基类不预声明默认值；
  档位选择器用 :where() 归零特异性，只声明 CSS 变量。
*/
.caomei-message {
    box-sizing: border-box;
    display: flex;
    align-items: flex-start;
    gap: var(--caomei-space-2);
    width: 100%;
    padding: var(--caomei-message-padding-block, var(--caomei-space-3)) var(--caomei-message-padding-inline, var(--caomei-space-4));
    border: 1px solid transparent;
    border-radius: var(--caomei-message-radius, var(--caomei-radius-md));
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-message-font-size, var(--caomei-font-size-md));
    line-height: 1.5;
}

:where(.caomei-message--sm) {
    --caomei-message-padding-block: var(--caomei-space-2);
    --caomei-message-padding-inline: var(--caomei-space-3);
    --caomei-message-font-size: var(--caomei-font-size-sm);
}

:where(.caomei-message--lg) {
    --caomei-message-padding-block: var(--caomei-space-4);
    --caomei-message-padding-inline: var(--caomei-space-4);
    --caomei-message-font-size: var(--caomei-font-size-lg);
}

:where(.caomei-message--primary) {
    --caomei-message-tone: var(--caomei-color-primary);
    --caomei-message-solid: var(--caomei-color-primary-solid);
    --caomei-message-text: var(--caomei-color-primary-text);
}

:where(.caomei-message--success) {
    --caomei-message-tone: var(--caomei-color-success);
    --caomei-message-solid: var(--caomei-color-success-solid);
    --caomei-message-text: var(--caomei-color-success-text);
}

:where(.caomei-message--warning) {
    --caomei-message-tone: var(--caomei-color-warning);
    --caomei-message-solid: var(--caomei-color-warning-solid);
    --caomei-message-text: var(--caomei-color-warning-text);
}

:where(.caomei-message--danger) {
    --caomei-message-tone: var(--caomei-color-danger);
    --caomei-message-solid: var(--caomei-color-danger-solid);
    --caomei-message-text: var(--caomei-color-danger-text);
}

:where(.caomei-message--neutral) {
    --caomei-message-tone: var(--caomei-color-text-muted);
    --caomei-message-solid: var(--caomei-color-neutral-solid);
    --caomei-message-text: var(--caomei-color-neutral-text);
}

.caomei-message--soft {
    /*
      soft 底比例（`--caomei-message-soft-mix`）以**实测**为判据：正文（14px 常规）在**实际合成
      背景**上须 ≥ 4.5:1 **且留可维护裕度**（装置 `test/e2e/alert-contrast.e2e.ts` 与预设矩阵
      `test/e2e/preset-contrast.e2e.ts`）。文本自 2026-10-28 起改用 `-text` 角色，4% 底在全部
      预设与明暗下均达标；调整此值后须复跑两个装置并重冻结计算样式基线。
      注意 `soft` 底是半透明色，其对比度取决于**与页面底色逐层合成**的结果，与元素自身
      `background-color` 不同。
    */
    background: color-mix(in srgb, var(--caomei-message-tone) var(--caomei-message-soft-mix, 4%), transparent);
    color: var(--caomei-message-text);
}

.caomei-message--solid {
    background: var(--caomei-message-solid);
    color: var(--caomei-color-on-solid);
}

.caomei-message--outline {
    border-color: var(--caomei-message-text);
    color: var(--caomei-message-text);
}

/* 行内形态：无背景 / 边框 / 内边距，仅保留语义色文本与图标 */
.caomei-message--simple {
    padding: 0;
    border-color: transparent;
    background: transparent;
    color: var(--caomei-message-text);
}

.caomei-message__icon {
    display: inline-flex;
    flex-shrink: 0;

    /* 与标题首行垂直居中：行高 1.5em、图标 1em，余量上下各 0.25em；
       自定义 #icon 若尺寸不是 1em，需由插槽自行负责对齐 */
    margin-top: 0.25em;
}

.caomei-message__body {
    flex: 1;
    min-width: 0;
}

/*
  内部文本节点显式声明 line-height / font-size：宿主页面的 `p` / `h*` 排版规则（如 `.vp-doc p`
  的 28px 行高、Tailwind Typography）会直接命中这些节点，把标题行盒拉高，使图标与标题错行。
*/
.caomei-message__title {
    margin: 0;
    font-size: inherit;
    font-weight: 600;
    line-height: inherit;
}

.caomei-message__content {
    font-size: inherit;
    line-height: inherit;
}

.caomei-message__title + .caomei-message__content {
    margin-top: 2px;
}

.caomei-message__actions {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: var(--caomei-space-2);
}

.caomei-message__close {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 2px;
    border: 0;
    border-radius: var(--caomei-radius-sm);
    background: transparent;
    color: inherit;
    cursor: pointer;
    opacity: 0.7;
}

.caomei-message__close:hover {
    opacity: 1;
}

.caomei-message__close:focus-visible {
    outline: 2px solid currentcolor;
    outline-offset: 2px;
}

/*
  动效优先模式下的出现动画：Message / Alert 为静态挂载元素，退场由使用方移除节点，
  故只定义入场；缺省 `minimal` 不挂动画。
*/
@keyframes caomei-message-in {
    from {
        opacity: 0;
        transform: translateY(var(--caomei-motion-distance-sm));
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

:where([data-motion='expressive']) .caomei-message {
    animation: caomei-message-in var(--caomei-motion-duration-base) var(--caomei-motion-ease-out);
}

@media (prefers-reduced-motion: reduce) {
    :where([data-motion='expressive']) .caomei-message {
        animation: none;
    }
}
</style>
