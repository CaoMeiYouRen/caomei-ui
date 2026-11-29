# qrcode 改为直接依赖：摇树验证与加载方式收口

> 创建时间：2026-11-29
> 触发：用户 2026-11-29 裁定「① M1-1 移出阶段 46 转 backlog；② 合并 PR #80；③ 授权 `1.5.0` 发布收口」，并要求先做摇树验证：若 `qrcode` 作为直接依赖且未使用 `CaomeiQRCode` 时可被完全摇掉，则改依赖形态。
> 性质：**决策 + 取证记录**。契约变更（依赖形态、加载器、门禁）以本记录为准；M1-1 的原始三案记录仍在 [Phase 46 登记批次](./2026-11-27-phase46-registration.md) 与[可选 peer 加载形态取证](./2026-11-27-optional-peer-loader-probe.md)。

## 1. 摇树验证（关键前提）

**方法**：两个最小 Vite 8.3.8 消费方 fixture，`caomei-ui` 取本仓 `dist` 副本，业务依赖以符号链接提供（含 `qrcode`，模拟「它已是直接依赖」）：

- **不使用**：`import { CaomeiButton } from 'caomei-ui'` 并渲染；
- **使用**：`import { CaomeiQRCode } from 'caomei-ui'` 并渲染。

判定：在产物 JS 中搜索 `qrcode` 源码的特征报错文案（`amount of data is too big to be stored in a QR Code` 等，避免被 `.caomei-qrcode` 类名误命中）。

| 用例 | JS 产物 | min | gzip | 含 qrcode 代码 |
|:---|:---|--:|--:|:--:|
| 不使用 `CaomeiQRCode` | `index-4F3SOGW3.js`（单 chunk） | 141,202 B | 50,518 B | **否** |
| 使用 `CaomeiQRCode` | `index.js` 81,650 B + `browser.js`（异步 chunk） | 81,650 + 23,456 B | 32,225 + 8,798 B | **是**（仅在异步 chunk 中） |

- CSS 侧两例均为主题层 `282,902 B / 34,012 gzip`（包根 `import './styles/index.css'`，与组件无关）。
- 结论：**未使用时 `qrcode` 完全不出现在产物里**，直接依赖不会给不用该组件的消费方增加任何字节；使用时内核进入 23.5 KB min / 8.8 KB gzip 的**独立异步 chunk**（与 `1.4.0` 的动态加载形态一致）。

**`sideEffects` 复核**：`package.json` 为 `["**/*.css"]` —— 只有 CSS 带副作用，JS 模块全部可摇。这也是「不用可摇掉」成立的前提，已写入契约测试。

**构建前提取证**（决定能否采用「直接依赖」）：打包器在**摇树之前**解析整张模块图，任一 import 解析失败都会中止构建（fixture 实测：缺少 `embla-carousel-vue` / `vue-echarts` / `md-editor-v3` 任一都会直接失败）。因此对**可选 peer** 而言「未安装即构建失败」仍是事实；而 `qrcode` 改为直接依赖后随本库安装，构建期必然可解析——这正是它能既「不增加未使用方的产物」又「不需要消费方额外安装」的原因。

## 2. 变更内容

| 面 | 变更 |
|:---|:---|
| `package.json` | `qrcode` 从 `peerDependencies` / `peerDependenciesMeta` 移入 `dependencies`（`^1.5.4`）；`sideEffects` 保持 `["**/*.css"]` |
| 加载器 | `qrcode-loader.ts` 去掉「未安装 peer」的错误断言与文案，保留**动态 `import()`** 与最小接口；组件失败文案改为「内容可编码（qrcode 内核随本库安装）」 |
| 门禁 | 新增 `check:qrcode-treeshake`（两条 fixture 构建，双向断言）并接入 `pnpm verify`；`check-optional-peer` 的受测 peer 由 `qrcode` 换成 `vue-echarts`，运行时依赖清单改由 `package.json` 派生 |
| 契约测试 | `test/contracts/optional-peers.test.ts` 改为锁定「在 dependencies、不在 peer、仍 external、加载器为动态 import 且无未安装分支」；`optional-peer-imports.test.ts` 的 `LAZY_PEERS` 移除 `qrcode` |
| 文档 | 组件页（中英）「安装可选 peer」节改写为「依赖与打包体积」；getting-started（中英）与 architecture 标注 `qrcode` 为直接依赖 + 摇树结论；发布指南（中英）运行时依赖清单补 `qrcode` |

## 3. 与 M1-1 的关系（移出阶段 46 的理由）

- M1-1 的原始目标是「消除可选 peer 未安装导致的构建失败」。**`qrcode` 这一族已用「直接依赖 + 摇树」彻底解决**：不必安装额外包、不会给未使用方增加体积、不需要运行期说明符（保留字面量动态 import 反而让 chunk 更可分析）。
- 剩下两族（`vue-echarts` + `echarts`、`md-editor-v3`）**不能照搬**：它们的体积远大于 `qrcode`（图表内核与编辑器内核均为数十万字节量级），改成直接依赖会让每个消费方无条件安装，与本条目的初衷相反；其修法仍只能在原 A / B / C 三案中选择（C：内核注入 + 运行期兜底）。
- 因此按用户裁定：M1-1 的剩余范围（chart / editor 两族）**移出阶段 46、转入 Backlog**，保留 A / B / C 三案记录与「建议 C」的判断，不自行选型；阶段 46 以 18 条完成归档。

## 4. 风险

| 项 | 说明 |
|:---|:---|
| 安装体积 | `qrcode` 的安装树约 1.55 MiB / 29 包（其中 `pngjs` ~1 MB、`yargs` 树仅服务端 / CLI 用）。产物不受影响，但每个消费方的 `node_modules` 与安装时长会增加 |
| Node 侧用途 | 若消费方在 SSR / Node 中渲染二维码，`qrcode` 现在无条件可解析（此前需自行安装），行为更稳 |
| 摇树依赖打包器能力 | 「不用即摇掉」依赖打包器按 `sideEffects` 做模块级摇树（Vite / Rollup / Rolldown 实测成立）；不做摇树的非常规构建链会包含内核 |
| 体积替代 | 轻量替代（`uqr` 约 −55% gzip、零依赖）仍可作为后续优化，但会改变输出（SVG data URL）与 API，不在本轮范围 |
