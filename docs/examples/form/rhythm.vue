<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiForm, CaomeiFormItem } from '@/components/form'
import { CaomeiInput } from '@/components/input'

const name = ref('')

/** 认证卡片式节奏：16px 文本、normal 行高、8px 标签间距、4px 消息间距。 */
const rhythmStyle: Record<string, string> = {
    '--caomei-form-item-label-font-size': '16px',
    '--caomei-form-item-message-font-size': '16px',
    '--caomei-form-item-label-line-height': 'normal',
    '--caomei-form-item-message-line-height': 'normal',
    '--caomei-form-item-label-gap': '8px',
    '--caomei-form-item-message-gap': '4px',
    '--caomei-form-gap': '24px',
}
</script>

<template>
    <CaomeiForm
        :style="rhythmStyle"
        @submit.prevent
    >
        <CaomeiFormItem
            label="名称"
            name="name"
            hint="帮助行与控件间距 4px"
            required
        >
            <template #default="{id, name: fieldName, invalid, ...aria}">
                <CaomeiInput
                    :id="id"
                    v-model="name"
                    :name="fieldName"
                    :invalid="invalid"
                    placeholder="请输入名称"
                    v-bind="aria"
                />
            </template>
        </CaomeiFormItem>
        <CaomeiFormItem
            label="邮箱"
            name="email"
            hint="字段之间 24px"
        >
            <template #default="{id, name: fieldName, invalid, ...aria}">
                <CaomeiInput
                    :id="id"
                    :name="fieldName"
                    :invalid="invalid"
                    placeholder="name@example.com"
                    v-bind="aria"
                />
            </template>
        </CaomeiFormItem>
    </CaomeiForm>
</template>
