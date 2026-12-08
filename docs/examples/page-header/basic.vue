<script setup lang="ts">
import { CaomeiBreadcrumb, CaomeiBreadcrumbItem } from '@/components/breadcrumb'
import { CaomeiButton } from '@/components/button'
import { CaomeiPageHeader } from '@/components/page-header'
</script>

<template>
    <CaomeiPageHeader
        :heading-level="2"
        title="项目概览"
        description="查看项目状态、成员与最近动态，导出或新建任务都在同一处。"
    >
        <template #breadcrumb>
            <CaomeiBreadcrumb label="面包屑">
                <CaomeiBreadcrumbItem href="#page-header-basic">
                    首页
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem href="#page-header-basic">
                    项目管理
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem current>
                    项目概览
                </CaomeiBreadcrumbItem>
            </CaomeiBreadcrumb>
        </template>
        <template #actions>
            <CaomeiButton>
                导出
            </CaomeiButton>
            <CaomeiButton variant="primary">
                新建任务
            </CaomeiButton>
        </template>
    </CaomeiPageHeader>
</template>
