/**
 * 可选 peer 内核的运行时加载与错误口径。
 *
 * 组件库把 `vue-echarts` / `md-editor-v3` 等内核声明为可选 peer。为了让**未安装 peer 的消费方
 * 仍能构建**，加载器必须使用**运行期说明符**（`importOptionalPeer('pkg')`），由打包器保留为
 * 动态 import；同时在浏览器中裸说明符无法解析，故组件提供 `kernel` 注入入口，由消费方自行
 * `import` 内核并传入（内核来自消费方模块图，可正常打包）。
 */

/**
 * 动态导入一个运行期说明符。
 *
 * 说明符以变量传入并带 `@vite-ignore`：Vite / Rolldown 不做静态解析，未安装 peer 时构建不失败。
 * 代价是浏览器端无法直接解析裸说明符——需要内核注入（见各组件 `kernel` prop）。
 *
 * @param specifier 包名或子路径
 */
export function importOptionalPeer<T = unknown>(specifier: string): Promise<T> {
    return import(/* @vite-ignore */ specifier) as Promise<T>
}

export interface OptionalKernelErrorOptions {
    /** 组件名，用于错误前缀 */
    component: string
    /** 缺失的 peer 包名 */
    packageName: string
    /** 安装命令（含全部 peer） */
    installCommand: string
    /** 原始错误 */
    cause?: unknown
}

/**
 * 构造带安装命令的内核不可用错误。
 *
 * 文案同时覆盖两条修复路径：安装可选 peer，或通过 `kernel` prop 注入。
 */
export function createOptionalKernelError(options: OptionalKernelErrorOptions): Error {
    const { component, packageName, installCommand, cause } = options
    const detail = cause instanceof Error ? `：${cause.message}` : ''
    return new Error(
        `[${component}] 内核不可用：未找到可选依赖 ${packageName}。`
        + `请安装后重试（${installCommand}），或通过 kernel prop 传入已导入的内核。${detail}`,
    )
}
