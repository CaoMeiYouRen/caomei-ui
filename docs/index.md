---
layout: home

hero:
  name: caomei-ui
  text: Vue 3 组件库
  tagline: 基于 Reka UI，组件与样式解耦，默认极简可用并支持 100% 覆盖
  actions:
    - theme: brand
      text: 快速上手
      link: /guide/getting-started
    - theme: alt
      text: 组件
      link: /components/
    - theme: alt
      text: 主题定制
      link: /design/theming

features:
  - title: 组件与样式解耦
    details: 默认极简样式，可完全通过 CSS variables 覆盖，不引入 Tailwind。
  - title: 主题与暗色模式
    details: CSS variables + 语义化 token，开箱即用的明暗主题切换。
  - title: 桌面与移动适配
    details: 单包响应式，同一套组件覆盖桌面端与移动端。
  - title: 单仓库单包
    details: 组件、样式、resolver、Nuxt 模块通过子路径导出，安装一个包即可。
---

<script setup>
import { CaomeiButton } from '@/components/button'
import { CaomeiTag } from '@/components/tag'
</script>

## 安装

```sh
pnpm add caomei-ui
```

```ts
import 'caomei-ui/theme.css'
```

## 组件预览

<div class="home-preview">
  <CaomeiButton variant="primary">主要按钮</CaomeiButton>
  <CaomeiButton variant="secondary">次要按钮</CaomeiButton>
  <CaomeiTag tone="success">标签</CaomeiTag>
</div>

## 开始使用

- [快速上手](/guide/getting-started)：安装、样式入口与第一个组件。
- [组件总览](/components/)：按用途浏览 105 个组件。
- [主题与样式](/design/theming)：token、预设与暗色模式。
- [GitHub](https://github.com/CaoMeiYouRen/caomei-ui)：源码、issue 与更新日志。

<style scoped>
.home-preview {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 24px 0;
}
</style>
