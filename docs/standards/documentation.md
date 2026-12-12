# 文档规范

本文档定义 caomei-ui 文档的分类、维护职责与检查要求。

## 1. 文档分类

| 类别 | 位置 | 职责 |
|------|------|------|
| 权威准则 | `AGENTS.md` | AI 行为准则、PDTFC+、安全红线（唯一事实源） |
| 规范 | `docs/standards/` | 开发/测试/文档/Git/安全/规划/AI 治理细则 |
| 设计 | `docs/design/` | 架构、主题、组件设计与治理专项 |
| 指南 | `docs/guide/` | 上手、开发、发布、AI 协同 |
| 规划 | `docs/plan/` | roadmap / todo / backlog / 归档 |
| 组件文档 | `docs/components/` | 每个组件的 API 与示例（随文档站发布） |

## 2. 事实源原则

- 同一事实只在一个地方定义；其他文档以链接引用，禁止重复抄写完整条款与阈值。
- `AGENTS.md` 与 `docs/standards/*` 是规范事实源；`docs/design/*` 记录「为什么这样设计」及决策依据。
- 已实现能力才写入正式文档，未实现内容不得描述为已完成。

## 3. 格式要求

- Markdown 遵循 `lint-md`（`@lint-md/cli`）检查：标题层级、列表、代码块、链接等。
- 标题层级从 `#` 开始，不跳级。
- 使用中文标点；中英文之间保留空格。
- 代码块标注语言。
- 表格用于结构化对比，避免超长段落。
- **锚点 slug 随「源文件所在渲染器」而不同**：源文件在 `docs/`（VitePress 渲染）→ 数字开头的标题补 `_` 前缀（如 `planning.md#_5-任务粒度约束`）；源文件在 `.github/**`、仓库根（**GitHub 渲染**）→ 数字开头**不补** `_`（如 `planning.md#5-任务粒度约束`）。**决定形态的是源文件的渲染器，不是目标文件的位置**；两种形态对同一标题**不通用**，写错会静默落到文件顶部。`.github/**` 面由 `check:ai-asset-links` 机检（GitHub slug）。

## 4. 维护职责

- `@documentation-specialist` 主责文档同步；`AGENTS.md` 重大变更后同步检查 `CLAUDE.md`。
- 代码相关文档与对应开发/审计结论对齐；规划类文档与 `@product-manager` 对齐。
- 文档站导航（`docs/.vitepress/config.ts`）新增页面时同步更新侧边栏。
- **用新的权威文档承接旧文档里「未实现的承诺」时，须全库清理所有引用点**（不只是主文件）：改完用关键词 `rg` 扫残留，避免同一仓库内并存「已否定」与「仍在承诺」两套表述。
- 枚举型清单（「内建语种」「支持的能力列表」一类）是「同一事实只在一处定义」的特例（见 §2）：其他位置（含会进产物的公开类型面 JSDoc）改为引用式表述；存量出现时在下次触碰该文件时一并收敛，不强制全库回溯改写。
- 向 `docs/standards/` 迁入内容前必须通过 `pnpm check:standards-redundant:strict`：去除行内代码与围栏代码块后，规范正文与链接文字（含链接 label）不得出现 `教训` / `经验` / `实证` / `实战` / `背景` 五类关键词（机检逐个匹配，命中即失败）；「为什么」类说明改写成「载体与目标 / 现有做法」，案例数据留在 `docs/design/governance/`，引用该目录文件时以文件名作链接 label 规避误伤。

## 5. 文档站

- 使用 VitePress；组件演示通过 `vitepress-demo-plugin` 在 Markdown 中内联。
- 命令：`pnpm docs:dev` / `pnpm docs:build`。
- 构建文档站纳入 CI 质量门。

## 6. 前门与组件页合同

- **前门**：`README` ≤140 行，首个代码块为安装命令且含 Button 示例；文档首页 ≤80 行，含安装命令、组件预览与 3 条用户路径，不放架构 / 规范 / 规划 / 开发 / 发布入口；`getting-started` ≤100 行，首个代码块在前 25 行内，不混入可选 peer / 裸 Node ESM / 本地联调 / 路线图。
- **导航**：顶部导航 5 项 + 版本（指南 / 组件 / 开发 / 项目 / GitHub）；「设计 / 规范 / 规划」不再是顶层项。
- **组件页**：必须包含 API（`<ComponentApi>` 或 `## API`）、基础用法与至少一个 `<demo>`；Top 20 另需无障碍、移动端适配与迁移节；非 PrimeVue 组件（如 `ActionSheet` / `VirtualList`）迁移节登记例外，不强行造节。
- **门禁**：`pnpm check:front-door`、`pnpm check:component-pages`、`pnpm docs:check:line-count`（README 140/180、getting-started 100/140、首页 80/120）均接入 `docs:check`。
- **例外**：门禁的例外清单必须显式维护并逐项给理由；新增二级组件（如 `CellGroup`）须在 `gen-component-meta` 登记后才可用 `<ComponentApi>`。

## 7. 检查命令

- `pnpm lint:md`：检查全部 Markdown。
- `pnpm check:front-door`：README / 首页 / getting-started / 顶部导航合同。
- `pnpm check:component-pages`：组件页 API / 基础用法 / demo / Top 20 节。
- `pnpm docs:build`：确保文档站可构建。

## 8. 反模式

- 文档描述与实现不一致。
- 在多个文档重复定义同一规则（应链接引用）。
- 创建大量空壳占位文档。
- 文档链接失效。
