<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { useConfirm } from '@/composables/use-confirm'
import { CaomeiDialog } from '@/components/dialog'
import {
    CaomeiDropdownMenu,
    CaomeiDropdownMenuContent,
    CaomeiDropdownMenuItem,
    CaomeiDropdownMenuTrigger,
} from '@/components/dropdown-menu'
import { CaomeiSelect } from '@/components/select'
import {
    CaomeiTooltip,
    CaomeiTooltipContent,
    CaomeiTooltipProvider,
    CaomeiTooltipTrigger,
} from '@/components/tooltip'

const outerOpen = ref(false)
const innerOpen = ref(false)
const fruit = ref<string>('apple')
const result = ref('—')
const confirmDialog = useConfirm()

const options = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' },
]

async function ask(): Promise<void> {
    const confirmed = await confirmDialog.confirm({
        title: 'Save changes?',
        description: 'The confirm dialog opens above the dialog.',
    })
    result.value = confirmed ? 'Confirmed' : 'Cancelled'
}
</script>

<template>
    <div class="demo-row">
        <CaomeiButton @click="outerOpen = true">
            Open outer dialog
        </CaomeiButton>
        <span class="demo-result">Result: {{ result }}</span>
    </div>

    <CaomeiDialog
        v-model:open="outerOpen"
        title="Outer dialog"
        description="Open an inner dialog, Select, Dropdown, Tooltip and a confirm dialog from inside."
    >
        <div class="nested-stack">
            <CaomeiSelect
                v-model="fruit"
                :options="options"
                label="Fruit"
            />
            <CaomeiDropdownMenu>
                <CaomeiDropdownMenuTrigger as-child>
                    <CaomeiButton variant="secondary">
                        More actions
                    </CaomeiButton>
                </CaomeiDropdownMenuTrigger>
                <CaomeiDropdownMenuContent>
                    <CaomeiDropdownMenuItem>Edit</CaomeiDropdownMenuItem>
                    <CaomeiDropdownMenuItem>Copy</CaomeiDropdownMenuItem>
                    <CaomeiDropdownMenuItem>Delete</CaomeiDropdownMenuItem>
                </CaomeiDropdownMenuContent>
            </CaomeiDropdownMenu>
            <CaomeiTooltipProvider>
                <CaomeiTooltip>
                    <CaomeiTooltipTrigger as-child unstyled>
                        <CaomeiButton variant="secondary">
                            Hover for tooltip
                        </CaomeiButton>
                    </CaomeiTooltipTrigger>
                    <CaomeiTooltipContent>
                        The tooltip floats above the dialog.
                    </CaomeiTooltipContent>
                </CaomeiTooltip>
            </CaomeiTooltipProvider>
            <div class="demo-row">
                <CaomeiButton @click="innerOpen = true">
                    Open another dialog
                </CaomeiButton>
                <CaomeiButton variant="secondary" @click="ask">
                    Open confirm
                </CaomeiButton>
            </div>
        </div>

        <CaomeiDialog
            v-model:open="innerOpen"
            title="Inner dialog"
            size="sm"
            description="Closes back to the outer dialog."
        >
            <p class="demo-text">
                The inner mask dims the outer dialog; Select / Dropdown / Tooltip follow either layer automatically.
            </p>
        </CaomeiDialog>
    </CaomeiDialog>
</template>

<style scoped>
.demo-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.nested-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.demo-text,
.demo-result {
    margin: 0;
    color: var(--vp-c-text-2);
    font-size: 13px;
}
</style>
