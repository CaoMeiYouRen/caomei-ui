# ui-validator 设计说明（维护者参考）

> 执行审查时不需要加载本文件。重构、合并、降级或删除本技能前先读这里。

## 1. 存在理由

- 组件库的 UI 缺陷大量只在真实渲染中出现（截断、溢出、错位、对比度、焦点、暗色、长文案、滚动锁），单测与 happy-dom 无布局引擎，无法覆盖。
- 同时，只有浏览器验证也不够：没有规范层与静态候选，容易「只截图不看质量」。本技能因此把**规范 / 静态 / 视觉**三层放在同一套判据下。
- 视觉回归（`toHaveScreenshot`）只回答「相对基线有没有漂移」，不回答「设计是否合格」；本技能补后者，两者互补。

## 2. 关键假设

- 项目 UI 面 = 组件库 `src/components/**` + 文档 / 演示站 `docs/**` + 下游 Nuxt / Vue 集成；验证入口可经 `pnpm docs:dev` / `pnpm dev` / 下游项目。
- 项目已有事实源：设计 token 与组件规范在 `docs/design/**`，质量门与布局判定在 `docs/standards/testing.md`，主题与滚动锁在 `docs/design/theming.md`。本技能只引用，不复制阈值。
- 触控目标按项目决策执行「视觉尺寸不变 + 不可见命中区 ≥ 24×24」，不整体提升到 44px。
- 当前不承诺 RTL；RTL 一律登记为未覆盖边界，不静默判通过。

## 3. 失效 / 删除判据

出现任一情况时，本技能应降级或删除：

- 组件库与文档站不再存在，或 UI 面完全由外部设计系统托管。
- 项目引入能覆盖布局、对比度、a11y、长文案的自动审计门禁，且本技能只剩重复执行。
- 与 `code-reviewer` / `quality-guardian` / `test-engineer` 的职责完全重叠，且无法用「真实渲染证据」区分。

## 4. 项目覆盖锚点

- 规范阈值：`docs/design/design-spec.md`、`docs/design/responsive.md`、`docs/design/theming.md`。
- 布局稳定性：`docs/standards/testing.md` §5.1、`docs/design/theming.md` §5.1。
- 页面与示例约定：`docs/design/documentation-site.md`。
- 浏览器实操：`references/browser-cookbook.md`；验证记录模板：`references/evidence-record.md`。

## 5. 来源

- 三层方法、十域入口与报告结构参考 `CaoMeiYouRen/cmyr-skills-agents@master` 的 `skills/ui-validator`（内部同源仓库，MIT）。
- 仅借鉴结构与判据框架；阈值、断点、命中区口径、浏览器实操均以本项目规范与 `references/browser-cookbook.md` 为准，未整段复制上游正文。

## 6. 设计哲学

- **证据优先**：真实渲染 > 计算样式 / 几何 > 静态阅读；没有证据的「看起来正常」不算通过。
- **规范引用而非复制**：阈值只在项目规范单点定义，技能只写审查入口与检查问句，避免 token / 断点漂移。
- **问题与观察分离**：观察项必须归因，不与 blocker / warning / suggest 混计；`fixed` 不等于 `verified`。
- **范围克制**：只审本轮 UI 影响面；全站历史问题登记 follow-up，不借审计扩张范围。

## 7. 能力替代 vs 不可推断

- **可被替代**：纯 token / 颜色的对比度复算、静态 grep 候选、截图漂移可由 `test:visual` / `capture:styles` / 脚本门禁替代；这些能力已有装置时，本技能只负责解释与串联。
- **不可推断**：截断 / 溢出 / 错位 / 焦点 / 滚动锁 / 暗色 / 长文案 / 真实交互手感必须由浏览器证据回答；happy-dom、类型检查与视觉回归基线都不能替代。
- **不承载**：业务逻辑正确性、性能剖析、发布流程、安全审计分别交 `@code-reviewer` / `quality-guardian` / `security-guardian`，本技能只提供 UI 证据。

## 8. 关键取舍

- **视觉通道不可用**：只做几何 / 对比度 / a11y 断言并显式声明，不用 OCR 或代码推断冒充「视觉通过」。
- **命中区**：按项目既定决策使用不可见命中区，不整体放大视觉尺寸；相邻目标中心距与等价目标优先于「一律 44px」。
- **降档**：允许 `standard` 覆盖 `deep` 范围，但必须列出未覆盖矩阵；blocker 证据不得因降档缺失。
- **文档示例**：示例层缺陷按 warning / suggest 处理；只有组件契约缺失才升级为 blocker，避免把 demo 问题当成库缺陷。
