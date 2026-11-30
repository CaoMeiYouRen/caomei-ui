# Phase 48 M3-1：可选 peer 的 webpack / esbuild-only 构建链补证

> 时间：2026-11-30
> 触发：[Phase 48 登记批次](./2026-11-30-phase48-registration.md) §2 的 M3-1（D2 之外的补证条目）。
> 性质：**取证记录**。记录用不同打包器复验「未安装可选 peer / 内核注入 / 运行期说明符兜底」的结论；不改组件行为。

## 1. 问题

`check:optional-peer` 原主路径只覆盖 Vite/Rollup。Phase 47 的内核注入改造把「未安装 peer」的处理从静态解析移到运行期，需确认结论是否与打包器无关——尤其 esbuild（Vite 的预构建层）与 webpack（多数下游 Nuxt 2 / Vue CLI 项目的打包器）。

## 2. 复验矩阵与结论

| 打包器 | 未安装 + 未使用 | 未安装 + 使用 | 已安装 + 注入 kernel | 结论 |
| :--- | :--- | :--- | :--- | :--- |
| Vite / Rollup | 构建成功 | 构建成功（说明符 external） | 构建成功（以 exit status 判定） | 可用（既有主路径；产物断言由 esbuild 用例承担） |
| **esbuild-only** | 构建成功 | 构建成功且**不 external**（静态 import 会直接失败） | 构建成功，产物不含裸说明符 | **可用** |
| webpack | — | — | — | **本轮未取证**（见 §3） |

esbuild 用最小消费方夹具（本仓 `dist` 副本 + `vue` 与运行时依赖符号链接，唯独不提供被测 peer），三条路径与 Vite 同口径；新增断言：注入 kernel 后产物不得包含 `from 'vue-echarts'`。

## 3. webpack 未取证的原因与替代

- 本仓 `node_modules` 无 `webpack` / `webpack-cli`；`pnpm dlx webpack-cli@6` 在非交互环境会进入「CLI 未安装，是否安装」的交互提示并退出（实测 status 1）。
- 未在本轮擅自新增 `webpack` devDependency：这属依赖面变更（需用户/评审按依赖变更流程处理），且与「不发布、不改依赖」的阶段口径冲突。
- **替代结论**：esbuild-only 已验证通过；Vite/Rollup 为既有主路径。webpack 侧暂按「未验证」处理，不宣称可用。
- **补测触发条件**：① 下游出现 webpack 消费方的 peer 加载问题反馈；或 ② 用户批准加入 `webpack` + `webpack-cli` devDependency（仅 CI 取证用）。补测时复用本记录的消费方夹具，断言与 esbuild 三条路径一致。
- **口径**：本条目对 webpack 交付的是「本轮不可用（环境缺失）+ 替代方案（Vite / esbuild 已证）」，不是「已验证可用」；`todo.md` 的「已交付」指本条目已给出结论与补测条件，webpack 侧仍待补测。

## 4. 变更与证据

- `scripts/release/check-optional-peer-consumer.mjs`：新增 `assertEsbuildCase`（未安装 + 未使用 / 未安装 + 使用 / 已安装 + 注入 kernel），仍以临时目录建夹具、结束即清理。
- `pnpm check:optional-peer`：Vite 5 例 + esbuild 3 例全部输出「构建成功（符合预期）」并整体通过。

## 5. 残余风险

- webpack 路径未验证（如上）；Firefox / Safari 与 webpack 的 `import('vue-echarts')` 运行期解析差异不在本记录结论内。
- esbuild 用例的 external 列表按当前可选 peer 集合硬编码；新增可选 peer 时须同步（与 Vite 配置同批维护）。
