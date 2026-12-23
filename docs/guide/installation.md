# 安装与依赖

## 安装

```sh
pnpm add caomei-ui
```

Vue 3.5+ 是 peer 依赖，需在项目中自行安装（下限见根 `package.json` 的 `peerDependencies.vue`）；Node.js `^22.13.0 || >=24`（见根 `package.json` 的 `engines`），包管理器优先 pnpm。

## 样式入口

组件样式随包自带，基础层（tokens / 暗色 / 预设）需要显式提供：

```ts
import 'caomei-ui/theme.css'
```

使用 `CaomeiUiResolver` 或 Nuxt 模块时会自动注入，无需手写。

## 可选 peer

部分组件带可选 peer，未安装不会阻塞构建；浏览器使用需由消费方导入内核与样式，并通过 `kernel` 传入：

- `CaomeiRichTextEditor` → `md-editor-v3`
- `CaomeiChart` → `vue-echarts` + `echarts`
- `CaomeiQRCode` 的编码器 `qrcode` 是直接依赖，随本库安装，未使用时摇树丢弃。

具体用法见对应组件页；版本与兼容策略见[版本与兼容策略](./version-policy.md)。

## 按需与 Nuxt

- [快速上手](./getting-started.md)：最小引入与第一个组件。
- 按需引入与 Nuxt 模块选项见[快速上手](./getting-started.md)与[架构设计 §5](/design/architecture)。
- 本地联调见[本地联调](./local-linking.md)。

## 验证

```sh
pnpm typecheck:docs
pnpm docs:build
```
