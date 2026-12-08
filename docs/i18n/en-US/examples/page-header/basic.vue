<script setup lang="ts">
import { CaomeiBreadcrumb, CaomeiBreadcrumbItem } from '@/components/breadcrumb'
import { CaomeiButton } from '@/components/button'
import { CaomeiPageHeader } from '@/components/page-header'
</script>

<template>
    <CaomeiPageHeader
        :heading-level="2"
        title="Project overview"
        description="Review project status, members and recent activity; export or create a task from the same place."
    >
        <template #breadcrumb>
            <CaomeiBreadcrumb label="Breadcrumb">
                <CaomeiBreadcrumbItem href="#page-header-basic">
                    Home
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem href="#page-header-basic">
                    Projects
                </CaomeiBreadcrumbItem>
                <CaomeiBreadcrumbItem current>
                    Project overview
                </CaomeiBreadcrumbItem>
            </CaomeiBreadcrumb>
        </template>
        <template #actions>
            <CaomeiButton>
                Export
            </CaomeiButton>
            <CaomeiButton variant="primary">
                New task
            </CaomeiButton>
        </template>
    </CaomeiPageHeader>
</template>
