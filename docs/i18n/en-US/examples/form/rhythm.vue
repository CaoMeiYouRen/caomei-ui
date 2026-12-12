<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiForm, CaomeiFormItem } from '@/components/form'
import { CaomeiInput } from '@/components/input'

const name = ref('')

/** Auth-card rhythm: 16px text, normal line height, 8px label gap, 4px message gap. */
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
            label="Name"
            name="name"
            hint="4px between the control and the hint"
            required
        >
            <template #default="{id, name: fieldName, invalid, ...aria}">
                <CaomeiInput
                    :id="id"
                    v-model="name"
                    :name="fieldName"
                    :invalid="invalid"
                    placeholder="Enter a name"
                    v-bind="aria"
                />
            </template>
        </CaomeiFormItem>
        <CaomeiFormItem
            label="Email"
            name="email"
            hint="24px between fields"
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
