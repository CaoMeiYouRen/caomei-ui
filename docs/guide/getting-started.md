<script setup>
import { useData } from 'vitepress'

const { theme } = useData()
</script>

# 快速上手

## 安装

```bash
pnpm add caomei-ui
```

> 当前最新版本为 **v{{ theme.version }}**（样式入口为 `caomei-ui/theme.css`；破坏性形态变更与下游修复指引见[版本与兼容策略](./version-policy.md)）。1.x 起遵循语义化版本兼容承诺（破坏性变更仅随 `major` 发布，冻结面与弃用政策见该页）；组件库以 Vue 3.5 作为 peer 依赖（具体下限见 `package.json` 的 `peerDependencies.vue`）。规划与进展见 [路线图](../plan/roadmap.md)。

Vue 3.5.x 需在项目中自行安装（下限见 peer 声明）。此外**部分组件带可选 peer 依赖**：`CaomeiRichTextEditor` → `md-editor-v3`、`CaomeiChart` → `vue-echarts` + `echarts`（`CaomeiQRCode` 的 `qrcode` 编码器已是**直接依赖**，随本库安装，不使用该组件时会被摇树丢弃）。`pnpm add` 不会强制拉取它们，公共类型面也不引用；未安装时构建不再失败（加载器使用运行期说明符），但**浏览器使用需由消费方导入内核与样式，并通过 `kernel` 传入**（示例见对应组件页）。

需要本地联调时，下游项目也可通过[本地联调](./local-linking.md)消费本地构建产物。

## 引入样式

组件样式随包自带（打包器按组件按需取用），但**基础层（tokens / 暗色 / 品牌预设）需要显式提供**：

```ts
import 'caomei-ui/theme.css'
```

用按需引入（`CaomeiUiResolver`）或 Nuxt 模块时，基础层会自动注入，无需手写这一行。

> 产物以打包器消费为前提（Vue 应用 / Nuxt 均满足）：产物 JS 保留 CSS import，故**不经打包器的裸 Node ESM 不能直接 `import 'caomei-ui'`**。

## 基本用法

```vue
<script setup lang="ts">
import { CaomeiButton } from 'caomei-ui'
</script>

<template>
  <CaomeiButton variant="primary">按钮</CaomeiButton>
</template>
```

## Nuxt 项目接入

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

组件与 composables（`useTheme` / `useToast` / `useConfirm` / `useLocale` / `provideLocale`）自动导入，样式默认自动注入；选项与暗色策略见 [架构设计 §5](/design/architecture)。

模块基于 `@nuxt/kit`，该包声明为**可选 peer 依赖**：**非 Nuxt 消费方不会安装它**，Nuxt 4 应用自带同名依赖、可直接复用，无需手工安装。模块要求 Nuxt 4。

## 非 Nuxt 项目按需引入

```ts
import Components from 'unplugin-vue-components/vite'
import { CaomeiUiResolver } from 'caomei-ui/resolver'

export default defineConfig({
  plugins: [Components({ resolvers: [CaomeiUiResolver()] })],
})
```

## 主题定制

覆盖 CSS variables 即可：

```css
:root {
  --caomei-color-primary: #2563eb;
  --caomei-radius-md: 6px;
}
```

若自定义品牌色会作为实底或底色承载文字 / 图标，需同时覆盖对应 tone 的 `-solid` 与 `-foreground`（如 `primary-solid` / `primary-foreground`）（详见 [主题与样式 §4](/design/theming)）。

Nuxt 模块的 `theme` 选项等价于上述 CSS 覆盖，但会对键名与值做 fail-closed 校验：值中含 `;` / `{` / `}`、反斜杠、注释符或换行时构建立即报错，避免配置注入额外的 CSS 声明。

详见 [主题与样式](/design/theming)。

## 下一步

- [组合式 API](/components/composables)
- [图标](/components/icons)
- [内建文案与语言](/components/locale)
- [开发指南](./development.md)
- [组件设计](/design/components)
- [项目规范](/standards/index)
