import { shallowRef } from 'vue'

/**
 * 语言注册表版本号（内部响应式追踪源）。
 *
 * `caomeiLocales` 保持普通对象以兼容既有公开形态；`registerLocale` 递增本版本号，
 * `provideLocale` 的 computed 读取它，从而在运行期注册 / 更新语言后自动重算。
 */
export const localeRegistryVersion = shallowRef(0)
