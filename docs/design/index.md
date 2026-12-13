# 设计文档索引

本目录记录 caomei-ui 的架构、主题、组件设计与治理决策。

| 文档 | 内容 |
|------|------|
| [architecture.md](./architecture.md) | 仓库形态、构建方案、包导出、Nuxt 模块、依赖选型 |
| [theming.md](./theming.md) | 设计 token、主题切换、暗色模式（断点与窄屏行为见 responsive.md） |
| [responsive.md](./responsive.md) | 断点语义、窄屏行为矩阵、验收标准与分批适配清单 |
| [design-spec.md](./design-spec.md) | 设计规范：token 体系、尺寸 / 颜色 / 主题 / 风格、迁移映射与校验规划 |
| [components.md](./components.md) | 组件分层与最小组件集（Tier 0/1/2、Tier 3 稳定批与 Phase 6 补全已完成） |
| [documentation-site.md](./documentation-site.md) | 文档站与组件演示方案（demo 渲染、API 自动生成） |
| [governance/](./governance/) | 治理决策与经验归档（按需创建） |

## 怎么读

- 想知道「为什么这样设计」看本目录；「要做什么」看[项目规范](../standards/index.md)；「怎么用」看[组件文档](../components/index.md)。
- 逐组件用法以组件页为准；跨组件规则与逐组件迁移映射在 [design-spec §7](./design-spec.md)。

## 约定

- 设计文档记录「为什么这样设计」，规范文档（`docs/standards/`）记录「要做什么」。
- 重大设计决策需记录背景、选项、结论与理由。
- 已实现能力才描述为已完成；未实现内容标注为规划。
