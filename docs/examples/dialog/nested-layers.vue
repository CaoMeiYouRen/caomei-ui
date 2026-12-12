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
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
]

async function ask(): Promise<void> {
    const confirmed = await confirmDialog.confirm({
        title: '保存更改？',
        description: '确认框会打开在对话框之上。',
    })
    result.value = confirmed ? '已确认' : '已取消'
}
</script>

<template>
    <div class="demo-row">
        <CaomeiButton @click="outerOpen = true">
            打开外层对话框
        </CaomeiButton>
        <span class="demo-result">确认结果：{{ result }}</span>
    </div>

    <CaomeiDialog
        v-model:open="outerOpen"
        title="外层对话框"
        description="在外层里再打开内层、Select、Dropdown、Tooltip 与确认框。"
    >
        <div class="nested-stack">
            <CaomeiSelect
                v-model="fruit"
                :options="options"
                label="水果"
            />
            <CaomeiDropdownMenu>
                <CaomeiDropdownMenuTrigger as-child>
                    <CaomeiButton variant="secondary">
                        更多操作
                    </CaomeiButton>
                </CaomeiDropdownMenuTrigger>
                <CaomeiDropdownMenuContent>
                    <CaomeiDropdownMenuItem>编辑</CaomeiDropdownMenuItem>
                    <CaomeiDropdownMenuItem>复制</CaomeiDropdownMenuItem>
                    <CaomeiDropdownMenuItem>删除</CaomeiDropdownMenuItem>
                </CaomeiDropdownMenuContent>
            </CaomeiDropdownMenu>
            <CaomeiTooltipProvider>
                <CaomeiTooltip>
                    <CaomeiTooltipTrigger as-child unstyled>
                        <CaomeiButton variant="secondary">
                            悬停查看提示
                        </CaomeiButton>
                    </CaomeiTooltipTrigger>
                    <CaomeiTooltipContent>
                        提示会浮在对话框之上。
                    </CaomeiTooltipContent>
                </CaomeiTooltip>
            </CaomeiTooltipProvider>
            <div class="demo-row">
                <CaomeiButton @click="innerOpen = true">
                    再开一层对话框
                </CaomeiButton>
                <CaomeiButton variant="secondary" @click="ask">
                    打开确认框
                </CaomeiButton>
            </div>
        </div>

        <CaomeiDialog
            v-model:open="innerOpen"
            title="内层对话框"
            size="sm"
            description="关闭后自动回到外层。"
        >
            <p class="demo-text">
                内层遮罩会压暗外层；Select / Dropdown / Tooltip 也会自动跟随外层或内层。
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
