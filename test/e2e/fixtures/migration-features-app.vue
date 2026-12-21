<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiAutoComplete } from '@/components/auto-complete'
import { CaomeiButton } from '@/components/button'
import { CaomeiDialog } from '@/components/dialog'
import { CaomeiForm, CaomeiFormItem } from '@/components/form'
import { CaomeiSelect } from '@/components/select'

const fruit = ref<string | null>(null)
const tag = ref<string | undefined>(undefined)
const submitted = ref(false)
const dialogOpen = ref(false)
const nonModalDialogOpen = ref(false)
const maximizeCount = ref(0)
const unmaximizeCount = ref(0)

const options = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
]
</script>

<template>
    <main class="validation-page">
        <h1>迁移能力验证</h1>
        <CaomeiForm id="required-form" @submit="submitted = true">
            <CaomeiFormItem
                label="水果"
                name="fruit"
                required
                :error="submitted ? '请选择水果' : ''"
            >
                <template #default="scope">
                    <CaomeiSelect
                        id="required-select"
                        v-model="fruit"
                        name="fruit"
                        :options="options"
                        :required="scope.required"
                        :invalid="scope.invalid"
                        :aria-labelledby="scope['aria-labelledby']"
                        :aria-describedby="scope['aria-describedby']"
                    />
                </template>
            </CaomeiFormItem>
            <CaomeiFormItem
                label="标签"
                name="tag"
                required
                :error="submitted ? '请输入标签' : ''"
            >
                <template #default="scope">
                    <CaomeiAutoComplete
                        id="required-auto-complete"
                        v-model="tag"
                        name="tag"
                        :options="options"
                        :required="scope.required"
                        :invalid="scope.invalid"
                        :aria-labelledby="scope['aria-labelledby']"
                        :aria-describedby="scope['aria-describedby']"
                    />
                </template>
            </CaomeiFormItem>
            <CaomeiButton
                id="required-submit"
                type="submit"
            >
                提交
            </CaomeiButton>
        </CaomeiForm>

        <section class="dialog-section">
            <CaomeiButton
                id="open-detail-dialog"
                @click="dialogOpen = true"
            >
                打开文章详情
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="dialogOpen"
                title="文章详情"
                maximizable
                @maximize="maximizeCount += 1"
                @unmaximize="unmaximizeCount += 1"
            >
                <p>正文内容。用于验证最大化与还原行为。</p>
                <div class="dialog-filler" />
                <template #footer>
                    <CaomeiButton
                        id="close-detail-dialog"
                        @click="dialogOpen = false"
                    >
                        关闭
                    </CaomeiButton>
                </template>
            </CaomeiDialog>
            <output id="dialog-events">{{ maximizeCount }} / {{ unmaximizeCount }}</output>
            <CaomeiButton
                id="open-nonmodal-dialog"
                @click="nonModalDialogOpen = true"
            >
                打开非模态详情
            </CaomeiButton>
            <CaomeiDialog
                v-model:open="nonModalDialogOpen"
                title="非模态详情"
                :modal="false"
                maximizable
            >
                <p>非模态最大化面板。</p>
                <div class="dialog-filler" />
            </CaomeiDialog>
        </section>
    </main>
</template>

<style scoped>
.validation-page {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 24px;
    min-height: 100vh;
    padding: 24px;
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
}

.dialog-filler {
    height: 60vh;
}
</style>
