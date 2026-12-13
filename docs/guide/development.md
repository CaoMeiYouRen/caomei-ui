# 开发指南

面向第一次参与本仓库的人类开发者：环境、命令、目录与提交流程。本页只保留上手必需的内容，**细则与机器执行约定**见[开发规范](../standards/development.md)。

## 环境与初始化

- Node.js >= 22.22.2（`pnpm commit` 另需 22.23.5+），pnpm（版本以根 `package.json` 的 `packageManager` 为准）。
- 初始化：`pnpm install`。

## 常用命令

| 场景 | 命令 |
|------|------|
| 本地开发 / 演示 | `pnpm dev` |
| 构建库产物 | `pnpm build` |
| 代码检查 | `pnpm lint`（ESLint）、`pnpm lint:css`（Stylelint）、`pnpm lint:md`（Markdown） |
| 类型检查 | `pnpm typecheck` |
| 单元测试 | `pnpm test` / `pnpm test:coverage` |
| E2E 与视觉回归 | `pnpm test:e2e` / `pnpm test:visual`（`test:visual:update` 重写基线） |
| 文档站 | `pnpm docs:dev` / `pnpm docs:build` |
| 发布与校验 | `pnpm release`、`pnpm verify` |

## 目录结构

```
src/
├─ components/   # 组件（kebab-case 目录 + kebab-case.vue）
├─ composables/  # 组合式 API
├─ locale/       # 内建文案
├─ styles/       # tokens 与基础样式
├─ icons/        # 图标封装
├─ resolver/     # unplugin resolver
├─ nuxt/         # Nuxt 模块
├─ types.ts      # 共享类型
└─ index.ts      # 公共 API 导出
playground/      # 本地演示与 Nuxt 冒烟 fixture（不发布）
docs/            # VitePress 文档站
test/            # 单测、E2E、视觉与契约
```

## 新增组件

1. 在 [组件设计](../design/components.md) 确认组件在组件集内；不在则先走 [Backlog](../plan/backlog.md)。
2. 创建 `src/components/<name>/`：`<name>.vue` + `types.ts` + `index.ts`。
3. 在 `src/index.ts` 导出组件与类型。
4. 补单元测试与组件文档。
5. 通过质量门与 `@code-reviewer` Review Gate 后提交。

## 质量与提交

- 提交前至少跑 `pnpm lint:check`、`pnpm typecheck` 与受影响范围的测试；全量 E2E / 视觉由 CI 承担。
- 提交消息用 Conventional Commits（中文描述）：本地用 `pnpm commit`（仓库内 commitizen；已全局安装时可 `git cz`），AI 会话经 `conventional-committer` 生成；不自动推送。
- commitizen 6 另有 Node 下限 `^22.23.5 || ^24.22.3 || >=26.13.1`；低于该版本时 `pnpm commit` 会失败，普通 `git commit` 不受影响（CI 不调用）。
- 详细门禁、验证矩阵与评审要求见[开发规范](../standards/development.md)与[测试规范](../standards/testing.md)。

## 本地环境常见问题

- 改 `types.ts` 后被 `defineProps<ImportedType>()` 引用的类型可能 HMR 半陈旧：行为异常先重启 dev server。
- `docs:preview` 服务旧产物；浏览器验证用 dev server，或按端口重启 preview。
- 其余工程陷阱（Vite 配置打包、Nuxt fixture 软链、Playwright 启动参数等）见[开发规范](../standards/development.md)。
