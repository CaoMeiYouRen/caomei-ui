import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref, type DefineComponent } from 'vue'
import { describe, expect, it } from 'vitest'
import { CaomeiPaginator } from '../paginator'
import type { DataTableColumn, DataTablePageEvent, DataTableProps } from './types'
import { CaomeiDataTable } from './index'

interface Row {
    name: string | null
    age: number
}

const DataTable = CaomeiDataTable as unknown as DefineComponent<DataTableProps<Row>>

const manyData: Row[] = [
    { name: 'A', age: 1 },
    { name: 'B', age: 2 },
    { name: 'C', age: 3 },
    { name: 'D', age: 4 },
    { name: 'E', age: 5 },
]

const baseColumns: DataTableColumn<Row>[] = [
    { key: 'name', header: '姓名' },
    { key: 'age', header: '年龄' },
]

describe('CaomeiDataTable 每页条数回写', () => {
    it('非受控分页切换每页条数后父级回写 rows 不重复触发 page，外部 rows / totalRecords 仍各触发一次', async () => {
        const rows = ref(2)
        const totalRecords = ref<number | undefined>(undefined)
        const pageEvents: DataTablePageEvent[] = []
        const updateRowsCalls: number[] = []
        const Host = defineComponent({
            setup() {
                return () => h(DataTable, {
                    data: manyData,
                    columns: baseColumns,
                    paginator: true,
                    rows: rows.value,
                    totalRecords: totalRecords.value,
                    rowsPerPageOptions: [2, 5],
                    'onUpdate:rows': (next: number) => {
                        updateRowsCalls.push(next)
                        rows.value = next
                    },
                    onPage: (event: DataTablePageEvent) => {
                        pageEvents.push(event)
                    },
                })
            },
        })
        const wrapper = mount(Host)

        wrapper.findComponent(CaomeiPaginator).vm.$emit('update:itemsPerPage', 5)
        await nextTick()

        expect(updateRowsCalls).toEqual([5])
        expect(pageEvents).toEqual([{ page: 1, rows: 5, first: 0, pageCount: 1 }])

        // 父级回写 rows 后，外部 totalRecords 变化仍按内部当前页大小发出一次
        totalRecords.value = 13
        await nextTick()
        expect(pageEvents).toHaveLength(2)
        expect(pageEvents[1]).toEqual({ page: 1, rows: 5, first: 0, pageCount: 3 })

        // 外部真实改变 rows 仍同步页大小并发出一次
        rows.value = 2
        await nextTick()
        expect(pageEvents).toHaveLength(3)
        expect(pageEvents[2]).toEqual({ page: 1, rows: 2, first: 0, pageCount: 7 })
    })

    it('父级未回写 rows 时，后续外部 rows 变更仍触发一次 page', async () => {
        const rows = ref(2)
        const pageEvents: DataTablePageEvent[] = []
        const Host = defineComponent({
            setup() {
                return () => h(DataTable, {
                    data: manyData,
                    columns: baseColumns,
                    paginator: true,
                    rows: rows.value,
                    rowsPerPageOptions: [2, 5],
                    onPage: (event: DataTablePageEvent) => {
                        pageEvents.push(event)
                    },
                })
            },
        })
        const wrapper = mount(Host)

        wrapper.findComponent(CaomeiPaginator).vm.$emit('update:itemsPerPage', 5)
        await nextTick()
        expect(pageEvents).toEqual([{ page: 1, rows: 5, first: 0, pageCount: 1 }])

        // 父级未响应 update:rows，外部随后把 props.rows 改为相同值仍应触发一次 page
        rows.value = 5
        await nextTick()
        expect(pageEvents).toHaveLength(2)
        expect(pageEvents[1]).toEqual({ page: 1, rows: 5, first: 0, pageCount: 1 })
    })
})
