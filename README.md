<h1 align="center">caomei-ui</h1>
<p>
  <img alt="Version" src="https://img.shields.io/github/package-json/v/CaoMeiYouRen/caomei-ui.svg" />
  <a href="https://app.codecov.io/gh/CaoMeiYouRen/caomei-ui" target="_blank">
    <img alt="Codecov" src="https://img.shields.io/codecov/c/github/CaoMeiYouRen/caomei-ui">
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-ui/actions?query=workflow%3ATest" target="_blank">
    <img alt="GitHub Workflow Status" src="https://img.shields.io/github/actions/workflow/status/CaoMeiYouRen/caomei-ui/test.yml?branch=master">
  </a>
  <a href="http://ui.cmyr.dev/" target="_blank">
    <img alt="Documentation" src="https://img.shields.io/badge/documentation-yes-brightgreen.svg" />
  </a>
  <img src="https://img.shields.io/badge/node-%5E22.13.0%20%7C%7C%20%3E%3D24-blue.svg" />
  <a href="https://github.com/CaoMeiYouRen/caomei-ui/blob/master/LICENSE" target="_blank">
    <img alt="License: MIT" src="https://img.shields.io/github/license/CaoMeiYouRen/caomei-ui?color=yellow" />
  </a>
</p>

> 一个基于 Vue 3 与 [Reka UI](https://reka-ui.com/) 的自建组件库。组件与样式解耦，默认极简可用（预设 `minimal`）并支持 100% CSS variables 覆盖；主题切换与暗色模式开箱即用，同一套组件适配桌面端与移动端。

[中文](./README.md) | [English](./README.en-US.md) | [文档](http://ui.cmyr.dev/) | [更新日志](./CHANGELOG.md)

## 安装

```sh
pnpm add caomei-ui
```

```ts
import 'caomei-ui/theme.css'
import { CaomeiButton } from 'caomei-ui'
```

```vue
<template>
  <CaomeiButton variant="primary">按钮</CaomeiButton>
</template>
```

- Node.js `^22.13.0 || >=24`（见根 `package.json` 的 `engines`）；包管理器优先 pnpm。
- Vue 3.5+ 是 peer 依赖，需在项目中自行安装；版本与兼容策略见[版本与兼容策略](./docs/guide/version-policy.md)。

> 当前版本：`1.9.1`；当前最新版本为 `1.9.1`；样式入口 `caomei-ui/theme.css`。
- 富文本、图表等组件的可选 peer 见对应组件页；未安装不会阻塞构建。

## 特性

- **组件与样式解耦**：默认极简样式，可完全通过 `--caomei-*` CSS variables 覆盖，不引入 Tailwind / UnoCSS。
- **主题与暗色模式**：语义化 token + 六套预设（`minimal` 缺省），支持 `.dark` / `[data-theme="dark"]` 与系统跟随。
- **桌面与移动适配**：单包响应式，不拆分移动端包。
- **内建 17 种语言**：`zh-CN` / `en-US` 预注册，其余按需引入；见[内建文案与语言](./docs/components/locale.md)。
- **单仓库单包**：组件、样式、resolver、Nuxt 模块通过子路径导出，安装一个包即可。
- **无障碍**：基于 Reka UI 的 ARIA、键盘导航与焦点管理。

## 使用

### 按需引入（推荐）

```ts
import Components from 'unplugin-vue-components/vite'
import { CaomeiUiResolver } from 'caomei-ui/resolver'

export default defineConfig({
  plugins: [Components({ resolvers: [CaomeiUiResolver()] })],
})
```

基础层（tokens / 暗色 / 预设）随 resolver 自动注入；手动引入时使用 `import 'caomei-ui/theme.css'`。

### Nuxt 项目

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['caomei-ui/nuxt'],
  caomeiUI: {
    prefix: 'Caomei',
    darkMode: 'class',
    injectStyles: true,
    theme: { primary: '#2563eb' },
  },
})
```

组件、composables 与样式自动接入；选项见[架构设计 §5](./docs/design/architecture.md)。

### 主题定制

```css
:root {
  --caomei-color-primary: #2563eb;
  --caomei-radius-md: 6px;
}
```

品牌色作为实底承载文字时需同时覆盖对应 tone 的 `-solid` / `-foreground`；详见[主题与样式](./docs/design/theming.md)。

## 开发

```sh
pnpm install        # 安装依赖
pnpm dev            # 启动 playground
pnpm test           # 单元测试（Vitest）
pnpm test:e2e       # E2E（Playwright）
pnpm verify         # 全量质量门
pnpm docs:dev       # 文档站开发
```

## 文档

- [快速上手](./docs/guide/getting-started.md)
- [组件总览](./docs/components/index.md)
- [主题与样式](./docs/design/theming.md)
- [版本与兼容策略](./docs/guide/version-policy.md)
- [更新日志](./CHANGELOG.md)

## 贡献与许可

欢迎贡献、提问或提出新功能！提交前请阅读 [贡献指南](./CONTRIBUTING.md) 与 [开发规范](./docs/standards/development.md)。

如果觉得这个项目有用，欢迎给一颗 ⭐️，或通过[爱发电](https://afdian.com/@CaoMeiYouRen)支持。

Copyright © 2026 [CaoMeiYouRen](https://github.com/CaoMeiYouRen). [MIT](./LICENSE) licensed.
