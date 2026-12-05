# 设计审计：规范层与静态审查（references）

> 本文件补 `ui-validator` 的**设计质量审计**视角：先按规范层回答「什么算合格」，再用静态审查从代码里找高风险候选，最后交给真实浏览器确认。
>
> 事实源优先级：项目规范（[设计规范](../../../../docs/design/design-spec.md) / [响应式设计](../../../../docs/design/responsive.md) / [主题与样式设计](../../../../docs/design/theming.md) / [组件设计](../../../../docs/design/components.md) / [文档与演示站设计](../../../../docs/design/documentation-site.md)）> 本文件。本文件只写**审查入口与检查问句**，具体阈值、token、断点、命中区与对比度口径一律链接项目规范，不在此重复定义。

## 0. ui-audit-depth 与覆盖矩阵

> `ui-audit-depth` 是 UI 审查的**覆盖预算**，与 Review Gate 的 `audit-depth` **正交**：后者的档位、适用改动与时间盒以 [AI 协作规范 §3.1](../../../../docs/standards/ai-collaboration.md) 为唯一权威；本文件不定义时间盒，也不复用 `audit-depth` 这一术语的权威数值。

| ui-audit-depth | UI 覆盖范围 | 最小矩阵（按改动影响面取子集） |
| :--- | :--- | :--- |
| `quick` | 单组件 / 纯 token / 颜色 / 低风险文案 | 1 页面或组件；light + dark；390 + 1440；默认语言；关键状态 |
| `standard` | 常规页面 / 组件、局部样式修复 | 1–3 页面；light + dark；390 + 768 + 1440；默认语言 + en-US；核心状态 |
| `deep` | 跨页面 / 跨组件、排版 / 间距 / i18n / 主题系统、首屏、设计系统改动 | 跨页面矩阵；light + dark；320 / 360 / 390 / 768 / 1024 / 1440；zh-CN + en-US（+ 长文案语言，若可达）；关键状态；a11y + 动效 |

- 视口、断点与窄屏行为矩阵以[响应式设计](../../../../docs/design/responsive.md)为准；项目断点与 `lg` 边界语义见该文档，不在本文件复写。
- `standard` 覆盖 `deep` 范围时，必须在报告中列出未覆盖矩阵，不得给全量 `Pass`；blocker 证据不得因降档缺失。
- 主题预设不是默认必测项；改动涉及预设或配色时，至少测主预设 + 一个对比预设。

## 1. 十域入口

完整判据以项目规范为准；下表只给审查入口与检查问句。

### T 排版

- [ ] 正文 / 辅助字号、行高、行长、标题与正文间距、段间距：按[设计规范](../../../../docs/design/design-spec.md)与[主题与样式设计](../../../../docs/design/theming.md)的字号 / 行高 token 核对，新增字面量需说明理由。
- [ ] 单行文本层 `line-height: 1` 只允许用于图标 / 数字等非文字，或已显式声明裁剪且不承载字形的形态；承载正文的层应能容纳字形上下缘。
- [ ] 正文、表单标签、主操作文案不得截断；省略必须可触发提示或有可访问名。
- [ ] flex / grid 文本子项有 `min-width: 0`；长 token / URL 有 `overflow-wrap`。
- [ ] 数字列使用 `tabular-nums`（DataTable / Statistic / Paginator）。

### S 间距与布局

- [ ] 间距使用项目间距 token（见[设计规范](../../../../docs/design/design-spec.md)）；非刻度值仅用于光学微调。
- [ ] 组内间距 < 组间间距；卡片内边距与页面 gutter 按项目 token。
- [ ] 嵌套带边框容器不超过项目约定的层数；边框只用于输入、表格分隔与确有语义的边界。
- [ ] 弹窗 / 抽屉打开时锁 body 滚动并设 `overscroll-behavior: contain`（机制见[主题与样式设计](../../../../docs/design/theming.md)）。

### R 响应式

- [ ] 页面级与组件根无横向溢出；判定与窄屏行为矩阵见[响应式设计](../../../../docs/design/responsive.md)。
- [ ] 表格 / 代码块 / 宽图在自身容器内滚动，不撑破页面。
- [ ] 浮层不超出视口；小屏可全屏 / 底部抽屉；内容超高时内部滚动。
- [ ] 触控目标按[响应式设计](../../../../docs/design/responsive.md)的命中区判据（含不可见命中区原语 `.caomei-hit-target` 与等价目标）；项目**不要求**把视觉尺寸整体提升到更大值，具体决策见该文档。
- [ ] 全屏高度用 `dvh` / `svh`；刘海屏用 `env(safe-area-inset-*)`。
- [ ] 不依赖 hover 作为唯一提示；拖拽 / 滑动提供按钮或键盘路径。

### D 主题与暗色

- [ ] 业务样式不散落 `#hex` / `rgb()` 魔法值；颜色走语义 token（token 清单见[设计规范](../../../../docs/design/design-spec.md)）。
- [ ] light / dark 双态都测；暗色抬升面比底色更亮，边框可见（口径见[主题与样式设计](../../../../docs/design/theming.md)）。
- [ ] 对比度按[主题与样式设计](../../../../docs/design/theming.md) / [设计规范](../../../../docs/design/design-spec.md)的 token 与阈值核对；tint 底按合成色计算。
- [ ] 原生控件在暗色下可读；根元素有 `color-scheme`。
- [ ] 主题切换无 FOUC、无明显布局位移。

### I 国际化

- [ ] 用户可见文案走 i18n；新增硬编码可见文案视为缺陷。
- [ ] 默认语言 + en-US 对照；长文案语言按项目约定的膨胀比例预留（语言矩阵见[组件设计](../../../../docs/design/components.md) / 文档站语言配置）。
- [ ] 按钮 / 标签 / 卡片不用会截断文案的固定宽；改 `min-width` + 换行或自适应。
- [ ] 日期 / 数字 / 货币用 `Intl.*`；RTL 项目用逻辑属性（本项目当前不承诺 RTL，登记为未覆盖边界）。

### M 动效与交互

- [ ] 时长与缓动走 `--caomei-motion-*`（token 与 reduce 口径见[主题与样式设计](../../../../docs/design/theming.md)）。
- [ ] 优先动画 `transform` / `opacity`；禁止 `transition: all`。
- [ ] `prefers-reduced-motion: reduce` 下压平；加载类循环动画保留但降速。
- [ ] 点击 / 提交有及时反馈；长任务有 loading；防重复提交。

### C 组件契约

- [ ] 动作用 `<button>`、导航用 `<a>`；不用 `<div @click>`。
- [ ] 图标按钮有可访问名（`aria-label` / `title`）。
- [ ] 表单字段有可见 label 或 `aria-label`；不以 placeholder 作为唯一命名来源。
- [ ] 浮层焦点陷阱、Esc 关闭、关闭后焦点归还。
- [ ] 选择器：大选项集可搜索；长选项截断 + 提示；空态明确。
- [ ] 表格：空态、分页、排序、数字右对齐 + 等宽、窄屏容器内滚动。
- [ ] Toast / Message 有 `aria-live`，不作为唯一反馈。

### A 可访问性

- [ ] 语义 HTML；标题层级不跳级；页面有 landmark。
- [ ] Tab 顺序合理；无键盘陷阱；焦点可见（`:focus-visible`）。
- [ ] 错误信息与字段关联；提交后焦点到首个错误。
- [ ] 状态不只靠颜色。

### E 状态与内容

- [ ] 空 / 加载 / 错误 / 成功态齐备；错误说明原因 + 下一步 + 重试。
- [ ] 加载 > 300ms 用骨架屏；骨架尺寸接近真实内容。
- [ ] 覆盖短 / 典型 / 超长 / 空字符串；空表不渲染无意义分页。

### V 证据

- [ ] 每条 finding 有 `file:line` 或页面 + 截图 / 计算样式 / a11y 证据。
- [ ] `verified` 有 before/after；blocker 不得 `deferred`。
- [ ] 视觉通道不可用时显式声明只做几何 / 对比度断言。

## 2. 静态审查配方（候选收集器，不是判定器）

在仓库根执行；命中后读 10–30 行上下文，排除 token、mixin、组件默认值与 VitePress 自带 chrome。

```bash
# 字号字面量（var() 与 token 定义不算）
rg -n --glob '*.{vue,css,scss}' 'font-size:\s*[0-9.]+(px|rem|em)' src/components src/styles

# 过紧行高（正文 / 承载字形的文本层优先；图标 / 数字行高 1 需人工确认）
rg -n --glob '*.{vue,css,scss}' 'line-height:\s*(0?\.\d+|1(\.0)?)\b' src/components src/styles

# transition: all / 移除焦点环 / 100vh / 数字 z-index
rg -n --glob '*.{vue,css,scss}' 'transition:\s*all|outline:\s*none|height:\s*100vh|z-index:\s*[0-9]{3,}' src/components src/styles

# 文本截断与溢出
rg -n --glob '*.{vue,css,scss}' 'white-space:\s*nowrap|overflow:\s*hidden' src/components

# 可点击的非按钮 / 纯图标按钮
rg -n --glob '*.vue' '<(div|span)[^>]+@click|<(button|Button)[^>]*>\s*<(svg|CaomeiIcon|i)\b' src/components

# 硬编码可见文案（排除注释、测试、常量字典、docs 中英对照）
rg -n --glob '*.vue' '\p{Han}' src/components

# 触控目标候选：未接 .caomei-hit-target 的小按钮
rg -n --glob '*.vue' 'class="[^"]*(__toggle|__clear|__expander|__icon|__close)[^"]*"' src/components

# 文档示例中的无标签表单控件
rg -n --glob '*.vue' '<Caomei(Input|Password|Textarea|InputNumber|Select)[^>]*' docs/examples | head
```

## 3. 候选分级

| 级别 | 静态审查中的典型情况 |
| :--- | :--- |
| blocker | 代码级确定性违规且直接影响可用性：图标按钮无 `aria-label`、输入完全无可访问名、`<div @click>` 导航、页面级固定宽导致窄屏溢出、`outline: none` 无替代、危险操作无确认、可点目标低于项目命中区下限且无等价目标、长文案溢出容器 |
| warning | 高概率体验问题、需视觉确认：正文行高偏小、承载字形的单行层 `line-height: 1` 且 `overflow: hidden`、非档位字号、固定宽按钮、表格无滚动容器、硬编码文案、**仅以 placeholder 作为唯一命名来源**（组件契约本身支持 label 时） |
| suggest | 一致性与精致度：非间距刻度、圆角 / 阴影混用、缺 `tabular-nums`、轻微间距不齐 |

- 「输入完全无可访问名」与「placeholder 作为唯一命名来源」分开定级：前者 blocker，后者 warning；组件契约本身缺失 label 能力时按 blocker。
- 「长文案溢出」按 blocker；「截断但有提示 / 省略」按 warning 或 suggest，视是否可恢复原文。

## 4. 输出

- 静态审查候选必须逐条进入浏览器矩阵确认（升级为问题）或标注「未复现 / 已排除」；候选未排除前不得给 `Pass`。
- 报告结构见 [findings-report.md](./findings-report.md)；浏览器验证记录见 [evidence-record.md](./evidence-record.md)。
- 原始记录与截图落 `test-results/`；结论与关键实测值回写 `docs/design/governance/**` 或 `docs/plan/**`。
