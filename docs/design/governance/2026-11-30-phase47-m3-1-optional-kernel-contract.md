# Phase 47 M3-1：可选 peer 内核注入契约与三路径取证

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M3-1**（D2-C 内核注入 + 运行期兜底）。
> 性质：**契约与取证记录**。本记录定义 additive 的 `kernel` 注入 API 与加载语义；chart / editor 的组件页与族级回归见 M3-2 / M3-3。

## 1. API 契约

| 组件 | 注入 prop | 类型 | 缺省行为 |
| :--- | :--- | :--- | :--- |
| `CaomeiChart` | `kernel` | `{ VChart: Component }` | 运行期说明符 `importOptionalPeer('vue-echarts')` |
| `CaomeiRichTextEditor` | `kernel` | `{ MdEditor: Component, config?: (...args: never[]) => void }` | 运行期说明符 `importOptionalPeer('md-editor-v3')` |

- 注入优先：传入 `kernel` 时直接使用注入值，不发起动态 import；未传入时才回退运行期说明符。
- 运行期说明符经 `src/components/_shared/optional-kernel.ts` 的 `importOptionalPeer(specifier)` 执行（`@vite-ignore` + 变量说明符），**不会在打包期被解析**，因此未安装 peer 时构建成功。
- 失败错误统一由 `createOptionalKernelError()` 构造，文案包含：组件名、缺失包名、安装命令（`pnpm add vue-echarts echarts` / `pnpm add md-editor-v3 @vavt/cm-extension`）与「或通过 kernel prop 传入」提示。
- 样式与语言包职责：
  - 图表：注入内核时消费方引入 `vue-echarts/style.css`；ECharts 语言包（`echarts/i18n/*`）由消费方导入并注册，组件不再动态注册。
  - 编辑器：注入内核时消费方引入 `md-editor-v3/lib/style.css`；扩展语言包 `@vavt/cm-extension` 是直接依赖，仍由组件按需加载。
- 兼容性：纯 additive——未新增必填 prop、不改变既有默认行为（未注入时仍按旧路径尝试加载）。

## 2. 三路径构建取证

命令：`pnpm check:optional-peer`（本机，fixture 在系统临时目录，`dist` 取本仓构建产物）。

| 路径 | 构建结果 | 说明 |
| :--- | :--- | :--- |
| 未安装 + 未使用 | **success** | 包根可达模块图不再含可解析的 peer import |
| 未安装 + 使用 | **success** | 运行期说明符保留，构建期不解析 |
| 已安装 + 未使用 | **success** | 与未安装路径一致 |
| 已安装 + 使用（未注入） | **success** | 产物保留运行期说明符；浏览器需注入内核 |
| 已安装 + 使用（注入 kernel） | **success** | 内核进入消费方模块图并被正常打包 |

- 脚本已由「缺失 peer 必须构建失败」改为「五条路径都必须构建成功」，与本契约一致。
- 契约测试：`test/contracts/optional-peer-imports.test.ts` 断言 chart / editor 加载器含 `kernel` 参数、使用 `importOptionalPeer`、且不含字面量 `import('peer')`。

## 3. 浏览器运行取证

| 路径 | 证据 |
| :--- | :--- |
| 未安装 + 未使用 | 未挂载组件，浏览器无请求；等同普通页面 |
| 未安装 + 使用 | `chart.e2e.ts`「未注入内核时渲染失败占位，不白屏」：`#chart-no-kernel` 渲染 `role="alert"` 占位、无 canvas；控制台告警含 `pnpm add vue-echarts echarts` 与 `kernel prop` 提示 |
| 已安装 + 使用 | `chart.e2e.ts` / `chart-theme.e2e.ts` 注入 `VChart` 后画布有实际绘制；`rich-text-editor-overflow.e2e.ts` 注入 `MdEditor` 后编辑器正常挂载（desktop 7 / 7） |

## 4. 未覆盖边界

- 未在 webpack / esbuild-only 消费方复验运行期说明符形态；当前矩阵为 Vite / Rolldown（`check:optional-peer`）与 Nuxt（`check:nuxt`）。
- 图表注入内核时非内置语言（ja / ko 等）由消费方注册；本仓 E2E 只覆盖内置 EN / ZH 路径。
