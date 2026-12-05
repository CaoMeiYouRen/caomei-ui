# ui-validator 项目覆盖

> 全局 `ui-validator` 的三层方法、通用十域、反模式与交付检查照常执行；本文件只写项目入口、参数、证据路径与项目判据，冲突时以本文件为准。

铁律：以真实浏览器渲染为准；不以代码推断替代实际验证；证据（截图 / 关键实测值 / 取证脚本）必须可追溯——原始证据可落 gitignored 目录，但结论与关键实测值必须回写**已纳入版本控制**的位置（如 `docs/design/governance/**`、`docs/plan/**` 等文档，或提交信息）；`test-results/`、`artifacts/`、`docs/.vitepress/dist/` 均被 `.gitignore` 忽略，不得作为唯一落点，依据见[测试规范 §2.1](../../../docs/standards/testing.md)。

## 1. 项目入口与准备

- 库源码 / 文档站：`pnpm docs:dev`（默认 5173）；需验构建产物 / SSG：`pnpm docs:build` + `pnpm docs:preview`（4173）；playground / 下游集成：`pnpm dev` 或下游项目入口。
- 端口先清场：按端口取 PID 精确 kill（Linux / WSL2 用 `ss -ltnp`，macOS 用 `lsof -ti:<port>`，Windows 用 `netstat -ano | findstr :<port>`）；不要用 `pkill -f`。上一 session 遗留进程会静默服务旧产物或抢占端口。
- 记录源码 mtime 与 revision；验证期间不得改源码；窗口内出现新 delta 时旧证据失效，须重跑。
- 列出受影响页面（含中英两侧）与示例索引：`.demo-row` 顺序须与实际页面核对。
- `ui-audit-depth` 取 `quick` / `standard` / `deep`；它与 Review Gate 的 `audit-depth` **正交**，后者的档位与时间盒以 [AI 协作规范 §3.1](../../../docs/standards/ai-collaboration.md) 为准。用 `standard` 覆盖 `deep` 范围时必须列出未覆盖矩阵。

## 2. 项目验证口径

- 渲染：断言前等 hydration 完成（如 `#app.__vue_app__`）；console error / pageerror / HTTP ≥ 400 均为 0；关键交互用位置 / 数值敏感断言。
- 宿主页面稳定性（浮层 / portal / 滚动锁改动必测）：记录打开 / 关闭前后的 `documentElement.clientWidth`、滚动条是否占位、`html` / `body` 与 fixed / `100%` 视口元素几何，以及遮罩完整 bounding rect（`left <= 0 && top <= 0 && right >= innerWidth && bottom >= innerHeight`）。超出容差的位移、遮罩留缝、`in-flow` 重排产生的 CLS 判为问题；判定基线见[测试规范 §5.1](../../../docs/standards/testing.md) 与[主题与样式设计 §5.1](../../../docs/design/theming.md)。
- 响应式：桌面 / 平板 / 移动默认 1440 / 390，另加 md–lg 区间一档（如 834）；项目断点 640 / 768 / 1024，1024 为 `lg` 边界；窄屏记录 `scrollWidth <= clientWidth + 1`；窄屏行为按[响应式设计 §3](../../../docs/design/responsive.md) 核对。
- 主题：亮 / 暗两态；文档站需同时设 `emulateMedia({ colorScheme })` 与站点 appearance；CSS variables 覆盖含覆盖为 `none` / 自定义值；动画 / 过渡改动做默认与 `reducedMotion: 'reduce'` 双上下文实测。
- 可访问性：键盘可达、焦点可见、ARIA 语义与可访问名（含 locale）；表单字段有可见 label 或 `aria-label`，不以 placeholder 代替；触控目标 ≥ 24×24（WCAG 2.5.8）或由 `.caomei-hit-target` / 等价目标承接。

## 3. 项目证据与交接

- 原始记录与截图落 `test-results/`；结论与关键实测值按铁律回写 `docs/design/governance/**`、`docs/plan/**` 或提交信息。
- 按 `ui-validator/evidence-record.md` 输出验证记录；设计审计按 `ui-validator/findings-report.md` 输出 findings 台账、覆盖矩阵与 Gate 结论；判据与静态配方按 `ui-validator/design-audit.md`；浏览器实操按 `ui-validator/browser-cookbook.md`。
- 视觉通道不可用（浏览器面板无法驱动、vision 服务报错）时，必须显式声明「布局美观度未经视觉确认，仅几何与对比度断言」并给出截图路径供人工复核。
- 组件库候选按全局规则；本项目只收组件契约级缺口，页面级排版 / 间距 / 文案问题不升级为库缺口。
- 问题回 `@frontend-developer`；通过后交 `@test-engineer`，并给出建议沉淀的回归断言清单。

## 4. 项目特有反模式

- `.demo-row` 索引未与实际页面核对，导致验证到无关组件。
- 只验中英一侧；项目文档站有 zh-CN / en-US 两侧，长文案与锚点会不同。
- 用 `capture:styles` / `toHaveScreenshot` 的「无漂移」替代设计质量审计。
- 忽略 `.caomei-hit-target`、`:where()` 或 CSS variables 覆盖层级，把项目原语当成普通样式。

## 5. 交付前项目检查

- [ ] 已声明 `ui-audit-depth` 与项目覆盖矩阵；未覆盖边界已列出。
- [ ] 已核对 `.demo-row` 索引、中英两侧页面与验证窗口内的 revision。
- [ ] 已断言宿主页面无非预期布局变化（滚动条 / fixed 元素 / 内容重排），或显式声明跳过理由。
- [ ] 结论与关键实测值已回写 `docs/design/governance/**`、`docs/plan/**` 或提交信息。

## 参考文件索引

- [ui-validator/design-audit.md](./ui-validator/design-audit.md)：设计审计的 `ui-audit-depth`、项目十域判据、静态扫描配方与候选分级。
- [ui-validator/findings-report.md](./ui-validator/findings-report.md)：findings 台账、严重级别、覆盖矩阵、闭环状态与 Gate 结论模板。
- [ui-validator/evidence-record.md](./ui-validator/evidence-record.md)：浏览器验证记录模板与可追溯要求。
- [ui-validator/browser-cookbook.md](./ui-validator/browser-cookbook.md)：浏览器启动、hydration、真实滚动条、暗色 / reduced-motion、文档站选择器等实操。
- [ui-validator/rationale.md](./ui-validator/rationale.md)：维护者专用；存在理由、假设、失效与删除判据，执行审查时不加载。
