import type { Component } from 'vue'
import { createOptionalKernelError, importOptionalPeer } from '../_shared/optional-kernel'
import type { ChartKernel, ChartModule } from './types'

/**
 * 图表内核的加载与最小接口。
 *
 * 本模块刻意**不静态引用** `vue-echarts` / `echarts` 的类型或运行时值：两者是可选 peer，
 * 未安装时既不能阻断构建，也不能让包根 `.d.ts` 因缺类型而无法解析。所有访问都经动态
 * `import()`（运行期说明符），并在包装组件内做失败降级（同 `CaomeiRichTextEditor` 的形态）。
 *
 * 浏览器打包场景下裸说明符无法解析，故组件提供 `kernel` 注入：消费方自行
 * `import VChart from 'vue-echarts'`（并引入 `vue-echarts/style.css`）后传入。
 */

export type { ChartKernel, ChartModule } from './types'
const INSTALL_COMMAND = 'pnpm add vue-echarts echarts'

/**
 * 解析图表内核：优先使用注入的 `kernel`，否则回退运行期说明符。
 *
 * 回退路径只适用于 Node / SSR 等可解析裸说明符的环境；浏览器打包场景应由消费方注入内核。
 *
 * @throws 可选 peer `vue-echarts`（或其 peer `echarts`）未安装或加载失败时抛出，由包装组件降级为占位。
 */
export async function loadChart(kernel?: ChartKernel): Promise<ChartModule> {
    if (kernel?.VChart) {
        return { VChart: kernel.VChart }
    }
    try {
        const module = await importOptionalPeer<{ default: Component }>('vue-echarts')
        return { VChart: module.default }
    } catch (error) {
        throw createOptionalKernelError({
            component: 'CaomeiChart',
            packageName: 'vue-echarts',
            installCommand: INSTALL_COMMAND,
            cause: error,
        })
    }
}
