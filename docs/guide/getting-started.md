<script setup>
import { useData } from 'vitepress'

const { theme } = useData()
</script>

# 快速上手

## 安装

```bash
pnpm add caomei-ui
```

> 当前版本 **v{{ theme.version }}**；样式入口为 `caomei-ui/theme.css`，版本与兼容策略见[版本与兼容策略](./version-policy.md)。

Vue 3.5+ 是 peer 依赖，需在项目中自行安装（具体下限见 `package.json` 的 `peerDependencies.vue`）。

## 引入样式

组件样式随包自带（打包器按组件按需取用），但**基础层（tokens / 暗色 / 品牌预设）需要显式提供**：

```ts
import 'caomei-ui/theme.css'
```

用按需引入（`CaomeiUiResolver`）或 Nuxt 模块时，基础层会自动注入，无需手写这一行。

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

模块基于 `@nuxt/kit`（**可选 peer**）：Nuxt 4 应用自带同名依赖，非 Nuxt 消费方不会安装它。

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

品牌色作为实底承载文字 / 图标时，需同时覆盖对应 tone 的 `-solid` 与 `-foreground`；详见[主题与样式](/design/theming)。

## 下一步

- [组件总览](/components/)
- [主题与样式](/design/theming)
- [移动端与响应式](./mobile.md)
- [GitHub](https://github.com/CaoMeiYouRen/caomei-ui)
