---
name: ui-validator
description: 任何 UI 设计质量审计、可见 UI 改动、组件渲染、交互、样式、排版 / 间距 / 对齐 / 截断检查、响应式、暗色模式、国际化文本长度与浏览器侧回归验证都应使用。它先用规范层与静态审查找候选问题，再在真实页面中验证实际渲染；没有真实渲染证据不能宣布 UI 合格。用户提到 UI validate、UI review、设计审查、排版、行高、间距、对齐、文字截断、screenshot、browser check、responsive、dark mode、i18n UI、视觉回归、滚动锁、滚动条消失、页面布局跳动、CLS、宿主页面稳定性、文档站或演示页验证、验证记录与浏览器取证脚本（非 E2E 套件）时都应触发。
metadata:
  internal: false
---

# UI Validator

铁律：以真实浏览器渲染为准；不以代码推断替代实际验证；证据（截图 / 关键实测值 / 取证脚本）必须可追溯——原始证据可落 gitignored 目录，但结论与关键实测值必须回写**已纳入版本控制**的位置（如 `docs/design/governance/**`、`docs/plan/**` 等文档，或提交信息）；`test-results/`、`artifacts/`、`docs/.vitepress/dist/` 均被 `.gitignore` 忽略，不得作为唯一落点，依据见[测试规范 §2.1](../../../docs/standards/testing.md)。

## 能力定位：三层

| 层 | 回答的问题 | 证据 / 载体 |
| :--- | :--- | :--- |
| 规范 | 什么算合格？ | 项目设计规范 + [references/design-audit.md](./references/design-audit.md) 的审查入口 |
| 静态审查 | 代码里有没有高风险写法？ | [references/design-audit.md](./references/design-audit.md) §2 的候选扫描（`file:line`） |
| 视觉审查 | 真实浏览器里是否成立？ | 本文件 Step 2–5 的截图、计算样式、a11y 快照与控制台 |

静态审查可以确认代码级规则违规，但不能替代真实渲染证据，也不能单独给出 `Pass`。

## 工作流

- [ ] Step 0: 选择 ui-audit-depth ⚠️ REQUIRED
  - [ ] 0.1 按 UI 覆盖范围选择 `quick` / `standard` / `deep`（见 [references/design-audit.md](./references/design-audit.md) §0）；`ui-audit-depth` 与 Review Gate 的 `audit-depth` **正交**，后者的档位、适用改动与时间盒以 [AI 协作规范 §3.1](../../../docs/standards/ai-collaboration.md) 为唯一权威。
  - [ ] 0.2 记录本轮覆盖矩阵与未覆盖边界；不得用「全量跑不起」作为跳过 blocker 的理由。
  - [ ] 0.3 用 `standard` 覆盖 `deep` 范围时，必须在报告中列出未覆盖矩阵并按「未覆盖边界」处理，不得给全量 `Pass`。
- [ ] Step 1: 准备验证环境 ⚠️ REQUIRED
  - [ ] 1.1 确认被测 revision 与入口：库源码改动用 `pnpm docs:dev`（默认 5173）；需验构建产物 / SSG 行为用 `pnpm docs:build` + `pnpm docs:preview`（4173）；组件尚无文档页、或需验 playground / 下游集成时用 `pnpm dev` 或下游项目入口。页面与示例约定见[文档与演示站设计](../../../docs/design/documentation-site.md)。
  - [ ] 1.2 端口先清场：按端口取 PID 精确 kill 后再启动（Linux / WSL2 用 `ss -ltnp`，macOS 用 `lsof -ti:<port>`，Windows 用 `netstat -ano | findstr :<port>`）；不要用 `pkill -f`——它可能匹配到执行它的 shell 自身。上一 session 遗留的 dev / preview 进程会静默服务旧产物或抢占端口——「新页面 404 / 改动静默不生效」先怀疑它。
  - [ ] 1.3 记录源码 mtime 与 revision，验证期间不得改源码；窗口内出现新 delta 时旧证据失效，须重跑而非沿用。
  - [ ] 1.4 列出受影响页面（含中英两侧）与示例索引：`.demo-row` 顺序须与实际页面核对，索引错位会验证到无关组件。
- [ ] Step 1.5: 设计规范与静态审查 ⚠️ REQUIRED（纯行为回归可显式声明跳过并给理由）
  - [ ] 1.5.1 加载 [references/design-audit.md](./references/design-audit.md)，按 T / S / R / D / I / M / C / A / E / V 十域核对规范与项目口径。
  - [ ] 1.5.2 跑静态候选扫描，逐条给 `file:line`、规则、风险与建议修复方向；区分「候选」与「已确认」。
  - [ ] 1.5.3 候选问题必须进入 Step 2–5 的视觉矩阵确认或标注「未复现 / 已排除」，不得直接当结论，也不得因静态通过就跳过渲染。
- [ ] Step 2: 渲染验证 ⚠️ REQUIRED
  - [ ] 2.1 断言前等 hydration 完成（如 `#app.__vue_app__`），否则首轮点击被吞造成假失败。
  - [ ] 2.2 确认无样式错位，且 console error / pageerror / HTTP ≥ 400 均为 0。
  - [ ] 2.3 关键交互逐个验证；断言须位置 / 数值敏感，「值变了」这类弱断言会给出假阳性。
- [ ] Step 2.5: 宿主页面稳定性（浮层 / portal / 滚动锁改动必测；其余改动须显式声明跳过并给理由）
  - [ ] 2.5.1 记录打开 / 关闭前后的 `documentElement.clientWidth`、滚动条是否占位（Playwright 关闭 `--hide-scrollbars` 暴露真实滚动条）、`html` / `body` 与 fixed / `100%` 视口元素几何，以及遮罩完整 bounding rect（判据 `left <= 0 && top <= 0 && right >= innerWidth && bottom >= innerHeight`）。
  - [ ] 2.5.2 断言遮罩完整覆盖、`in-flow` 不位移；fixed / 视口元素因滚动条消失产生的宽度变化在「实测滚动条宽」以内属已知预期，记录但不判缺陷。
  - [ ] 2.5.3 超出容差的位移、遮罩留缝，以及 `in-flow` / 内容重排产生的 CLS 判为问题；机制与判定基线见[测试规范](../../../docs/standards/testing.md) §5.1 与[主题与样式设计](../../../docs/design/theming.md) §5.1。
- [ ] Step 3: 响应式 ⚠️ REQUIRED
  - [ ] 3.1 桌面 / 平板 / 移动三档：默认 1440 / 390，另加一档取 md–lg 区间内的值（如 834）；项目断点为 640 / 768 / 1024，1024 恰是 `lg` 边界、跨档语义需显式标注。窄屏另记 `scrollWidth <= clientWidth + 1` 无横向溢出。
  - [ ] 3.2 按[响应式设计 §3](../../../docs/design/responsive.md) 的窄屏行为矩阵核对窄屏行为（组件自身 chrome 收敛：宽度内收 / 换行 / 横向滚动 / 截断）与长文本溢出 / 截断；页面级侧栏 / 抽屉的窄屏形态见 Step 1 的页面级检查。卡片化与转全屏不作为默认预期（仅当矩阵或组件文档如此声明时才断言）。
- [ ] Step 4: 主题 ⚠️ REQUIRED
  - [ ] 4.1 亮 / 暗两态；文档站需同时设 `emulateMedia({ colorScheme })` 与站点 appearance。
  - [ ] 4.2 CSS variables 覆盖是否生效（含覆盖为 `none` / 自定义值的场景）。
  - [ ] 4.3 动画 / 过渡类改动做双上下文实测：默认与 `emulateMedia({ reducedMotion: 'reduce' })` 各测一次 `getComputedStyle`，用于区分「组件缺陷」与「文档站在 reduced-motion 下的强制压平」。
- [ ] Step 5: 可访问性抽检
  - [ ] 5.1 键盘可达、焦点可见、ARIA 语义与可访问名（含 locale 本地化）。
  - [ ] 5.2 表单字段有可见 label 或 `aria-label`，不以 placeholder 代替；图标按钮有可访问名。
  - [ ] 5.3 触控目标 ≥ 24×24（WCAG 2.5.8）或由 `.caomei-hit-target` / 等价目标承接。
- [ ] Step 6: 输出与交接 ⚠️ REQUIRED
  - [ ] 6.1 按[references/evidence-record.md](./references/evidence-record.md)输出验证记录（范围 / 结论 / 复现方式 / 逐项结论 / 观察项 / 未覆盖边界 / 截图清单）；设计审计另按 [references/findings-report.md](./references/findings-report.md) 输出 findings 台账、覆盖矩阵与 Gate 结论。原始记录与截图落 `test-results/`，结论与关键实测值按铁律回写已纳入版本控制的位置（文档或提交信息）。
  - [ ] 6.2 结论分三类——通过 / 问题 / 观察项（OBSERVE）；观察项必须给出归因（上游行为、本次变更、已登记 follow-up），不得与「问题」混计。
  - [ ] 6.3 保留可复跑脚本（`test-results/<scope>-validate.mjs`），不接受只有人工操作的结论。
  - [ ] 6.4 视觉通道不可用（浏览器面板无法驱动、vision 服务报错）时，必须显式声明「布局美观度未经视觉确认，仅几何与对比度断言」并给出截图路径供人工复核，不得宣称视觉通过。
  - [ ] 6.5 问题回 `@frontend-developer`；通过后交 `@test-engineer`，并给出建议沉淀的回归断言清单。

> 启动参数、hydration 等待、真实滚动条、暗色与 reduced-motion 模拟、文档站结构选择器与移动端抽屉等具体做法，见 [references/browser-cookbook.md](./references/browser-cookbook.md)。

## 十域速查

完整判据与静态配方见 [references/design-audit.md](./references/design-audit.md)；此处只列入口：

1. **排版（T）**：字号档位、行高、行长、标题 / 正文间距、对齐、截断与换行。
2. **间距与布局（S）**：4/8 刻度、组内 / 组间、卡片与表格密度、边框层级、滚动条。
3. **响应式（R）**：320–1440 视口、横向溢出、表格 / 代码块滚动、浮层、触控目标、缩放。
4. **主题（D）**：语义 token、light / dark、对比度、暗色抬升面、tint 底、FOUC。
5. **国际化（I）**：硬编码、文本膨胀 30–50%、长文案、Intl、RTL、字体栈。
6. **动效与交互（M）**：时长、缓动、`transform` / `opacity`、reduced motion、反馈时序、可中断。
7. **组件（C）**：选择器、弹窗、表格、表单、Toast、滚动容器等契约。
8. **可访问性（A）**：语义 HTML、键盘、焦点、aria、错误关联、颜色非唯一。
9. **状态（E）**：空 / 加载 / 错误 / 成功、骨架屏、重试、空表分页。
10. **证据（V）**：截图、计算样式、a11y 快照、控制台、复现条件。

## 参考文件索引

- [references/design-audit.md](./references/design-audit.md)：设计审计的 ui-audit-depth、十域判据、静态扫描配方与候选分级。
- [references/findings-report.md](./references/findings-report.md)：findings 台账、严重级别、覆盖矩阵、闭环状态与 Gate 结论模板。
- [references/evidence-record.md](./references/evidence-record.md)：浏览器验证记录模板与可追溯要求。
- [references/browser-cookbook.md](./references/browser-cookbook.md)：浏览器启动、hydration、真实滚动条、暗色 / reduced-motion、文档站选择器等实操。
- [references/rationale.md](./references/rationale.md)：维护者专用；存在理由、假设、失效与删除判据，执行审查时不加载。

## 反模式

- 只看代码不实际渲染，或只截一张图就宣布通过。
- 只看默认主题 / 桌面视口，不检查移动端、暗色、长文案。
- 只验证组件自身边界，忽略宿主页面是否位移（滚动条消失、fixed 元素变宽、内容重排）。
- 沿用上一 session 的 dev / preview 进程，未确认端口、revision 与产物新旧。
- 断言前不等 hydration；用弱断言（「值变了」「看起来正常」）替代位置 / 数值断言。
- 把观察项计入问题数，或把问题降级成观察项；把 `fixed` 当 `verified`。
- 静态审查通过就跳过视觉审查；或把静态候选直接当结论。
- 用「像素没变」当成「设计合格」；视觉回归只查漂移，不查质量。
- 视觉通道不可用时仍声称视觉正常。
- 把页面级排版 / 间距 / 文案问题当成组件库缺口。
- 结论只留在 gitignored 目录，评审与规划台账中没有任何可追溯摘要。

## 交付前检查

- [ ] 已声明 ui-audit-depth 与覆盖矩阵；用 `standard` 覆盖 `deep` 范围时已列出未覆盖矩阵，未给全量 `Pass`。
- [ ] 静态审查候选问题已逐条排除或升级，未直接当结论。
- [ ] 已覆盖桌面 / 移动与亮 / 暗；动画类改动已补 reduced-motion 对照。
- [ ] 每条 finding 有 `file:line` / 截图 / 计算样式 / a11y 证据，并带 `open` / `fixed` / `verified` / `deferred` 状态。
- [ ] `verified` 有 before/after 证据；blocker 没有 `deferred`。
- [ ] 已记录截图、关键实测值与复跑命令，结论摘要已回写可追溯位置。
- [ ] 已断言宿主页面无非预期布局变化，或显式声明跳过理由。
- [ ] 问题清单含复现步骤；观察项已归因；组件库候选只收契约级缺口。
- [ ] 验证结论与被测 revision 一致（验证窗口内无源码改动）。
