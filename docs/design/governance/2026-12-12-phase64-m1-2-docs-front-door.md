# Phase 64 M1-2：文档前门 P0 实现

- **时间**：2026-12-12
- **条目**：Phase 64 M1-2
- **性质**：文档前门实现（README / 首页 / getting-started / 顶部导航）
- **输入**：[M1-1 提案研判](./2026-12-12-phase64-m1-1-docs-proposal.md) §3

## 1. 变更前后

| 项 | 变更前 | 变更后 |
| :--- | :-: | :-: |
| `README.md` | 198 行；第 51 行 452 字；首个组件示例第 73 行 | **123 行**；安装 + Button 示例在版本历史之前；版本长段删除 |
| `README.en-US.md` | 107 行 | **123 行**（与中文同构） |
| `docs/index.md` | 34 行；4 卡 + 6 链接（5 个内部） | **69 行**；安装命令 + 组件预览 + 3 条用户路径 + GitHub |
| `docs/i18n/en-US/index.md` | 首页 + 翻译状态 | **69 行**（同构） |
| `docs/guide/getting-started.md` | 99 行；可选 peer / 裸 Node ESM / 本地联调 / 路线图混排 | **89 行**；只保留安装 / 样式 / Button / Nuxt / resolver / 主题 / 下一步 |
| 顶部导航 | 6 项（设计 / 规范 / 规划为一级） | **5 项 + 版本**：指南 / 组件 / 开发 / 项目 / GitHub + `v{version}` |

- 首页 live 预览：`CaomeiButton` ×2 + `CaomeiTag` ×1；只引入一个小组件，未新增依赖。
- 英文首页 / getting-started 与中文同构；英文设计页不存在，链接回中文 `design/*`（与旧页面一致），不新建英文设计页。
- 版本句保留：中文 README 同时包含「当前版本」与「当前最新版本」两个弱守卫句式；英文 README 保留 `Current version is`；getting-started 使用 VitePress 的 `theme.version` 插值。

## 2. 验证

| 项 | 结果 |
| :--- | :--- |
| `pnpm typecheck:docs` | 通过 |
| `pnpm docs:build` | 通过（99.89s；chunk 大小 / VitePress Content 循环依赖为既有警告） |
| `lint:md:check` / `docs:check:links` / `config-links` / `line-count` / `i18n-parity` / `structure` / `integrity` / `version` / `interpolation` / `demo-registry` / `field-labels` | 通过 |
| 真实浏览器（`vitepress preview` + Playwright） | 首页导航为「指南 / 组件 / 开发 / 项目 / GitHub / v1.7.0」；预览按钮 2 个；安装命令存在；getting-started 首块代码 y=273；0 pageerror / 0 console error |
| 行数守卫 | README 123（≤140）；getting-started 89（≤100）；首页 69（≤80） |

## 3. 未纳入面

- 指南侧栏拆分、安装 / 主题 hub、组件页合同 = M1-3。
- `check:front-door` / `check:component-pages` / 行数阈值收紧 = M1-4。
- 英文 `docs/design/*` 未新建翻译页；英文用户进入中文设计页（既有口径）。
- README 的历史版本叙述未迁移到新页，仅删除；历史仍在 CHANGELOG / 版本策略页。

## 4. 边界

- 不改组件源码、示例行为与视觉基线。
- 首页 live 预览只用于文档展示；不作为组件回归载体。
