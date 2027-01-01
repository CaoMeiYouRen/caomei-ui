# Phase 70 M4-1（D1）：极简模式 style 侵入审计（只读）

- **时间**：2027-01-02
- **条目**：Phase 70 M4-1（D1 极简模式 style 侵入审计：只读审计 + 分类报告，不修改默认 `minimal` 呈现）
- **依据**：[Phase 70 登记批次](./2027-01-02-phase70-registration.md) §2；[2027-01-01 下一阶段规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md) §3.3 / §3.3.1；[主题与样式](../../design/theming.md)；[设计规范](../../design/design-spec.md)；[Phase 61 M1-1 下游样式覆盖归类](./2026-12-10-phase61-m1-1-downstream-visual-feedback.md)
- **边界**：本批仅只读审计与分类记录；**不改代码 / 组件 / 公共 API / 默认 `minimal` 视觉 / 依赖 / 下游 / Backlog 裁决**，不启动 D2 分级设计或 D3 覆盖出口实施；不 push / 发布。审计口径与数字可复算；未完成项明确标注，不把静态判读写成实测。

## 1. 审计方法与分类口径（F / V / H / X）

| 分类 | 判定 | 处置取向 |
| :--- | :--- | :--- |
| **F 功能必需 / 可访问性** | 布局、尺寸约束、溢出、命中区、焦点可见、disabled / invalid / 选中 / 验证 / 加载状态、语言方向、token 骨架 | **不可因「极简」删除**；改默认需另评估可访问性回归 |
| **V 视觉表现** | 装饰性颜色 / 背景 / 阴影 / 渐变 / 圆角风格 / 装饰动效 / 非必需字体装饰 | 评估是否默认中性 / 可关；**任何改变缺省 `minimal` 的项需用户决策（D2）** |
| **H 覆盖钩子 / token** | `--caomei-*` 映射、公开 class / prop 契约、组件页披露的覆盖变量 | 保留 / 优先通过钩子暴露；不批量新增内部类契约 |
| **X 覆盖阻力** | 未披露内部 BEM、只能 `:deep()` / `!important`、动态根导致父级 scoped 失效、Portal token 不穿透 | 按下游使用面与收益排序，修复前须有页面证据 |

- **静态盘点口径（可复算）**：遍历 `src/components/**/*.vue` 的 `<style>` 标签内容 + `src/styles/**/*.css`；剥离 `/* */` 注释后按 `prop: value;` 统计声明（以 `--` 开头的归自定义属性 H，其余归常规声明）；常规声明再按固定属性名单粗分——**V 候选**（视觉倾向）：`color`、`background` / `background-color` / `background-image`、`border-color`（含四边）、`border-radius`、`box-shadow`、`text-shadow`、`font-family`、`font-weight`、`letter-spacing`、`opacity`、`transition`、`animation`、`transform`、`filter`、`backdrop-filter`、`fill`、`stroke`；**F 候选**：其余常规声明。`var(--caomei-*)` 按出现次数计；`@media` 按出现次数计；`check:design` 继续守「组件内无品牌色字面量」。
- **下游覆盖口径（沿用 Phase 61 M1-1）**：对 7 家下游钉定 SHA 的应用源码只读运行 `rg`，区分 `:deep(...caomei...)`（含 `::v-deep`）、`--caomei-*:` 声明行；分类沿用 B 品牌化 / D 缺陷修补 / G 能力缺口 / N 不参与 / C 非规则；**本轮只出原始计数与样本归类，未逐行重分 7 家全部命中**（明确边界，见 §5）。
- **运行时口径**：真实 Chromium（Playwright，桌面 project，`reducedMotion: 'reduce'`）在默认 `minimal`（无 `data-preset`）下抽样代表性组件 computed style；仅记录实测值，不外推为全组件。

## 2. 静态盘点结果（2027-01-02，组件源码树等同 B1 提交 `37da3be8`；只读审计验证时 HEAD `05ed0cb9`）

| 项 | 读数 |
| :--- | --: |
| 组件 `.vue` 总数 / 含 `<style>` 的 `.vue` | 188 / **159** |
| 组件 `<style>` 块数 / 组件样式行数 | **173** / 含空行 **12,772**（`<style>` 内容 `splitlines()`；另有 8 个全局 CSS 945 行，`wc -l` 含空行） |
| 常规 CSS 声明（组件 + 全局） | **5,583** |
| 自定义属性声明（`--caomei-*` 等） | **854**（组件 344 + `src/styles` 510） |
| `var(--caomei-*)` 引用次数 | **4,024** |
| `@media` 块数 | **98**（含 `prefers-reduced-motion` / 暗色 / 宽度档） |
| 组件内品牌色字面量（`#hex` / `rgb()` / `hsl()`） | **0**（与 `check:design` 预算 0 一致） |
| 常规声明粗分：布局 / 功能倾向（F 候选） | 3,861（69.2%） |
| 常规声明粗分：视觉倾向（V 候选，含状态色） | 1,722（30.8%） |

- **高频属性（常规声明 Top）**：`color` 401、`display` 340、`background` 319、`padding` 223、`cursor` 208、`align-items` 204、`border-radius` 191、`width` 186、`font-size` 178、`opacity` 174、`gap` 169、`border` 165、`box-sizing` 155、`transition` 147、`transform` 138、`height` 136、`min-width` 125、`outline` 122、`justify-content` 116、`position` 110、`overflow` 92、`animation` 88、`font-family` 87、`flex-direction` 85。
- **自定义属性分布（H）**：`src/styles` 510 处；组件内按钮 35、徽章 27、标签 24、消息 21、Toast 21、DatePicker 14、Select 10、Result 10、ToggleButton 9、Avatar / AutoComplete 各 9。
- **判读**：视觉倾向 1,722 条是**粗分上限**，其中 `color` / `background` / `opacity` / `border-color` 等大量承担选中态、禁用态、错误态、焦点态与对比度可达性的功能语义（属 F），不能直接视为可删装饰；F 候选同样包含 `cursor` / `content` / `z-index` 等混合用途属性。属性名单为启发式粗分，不是逐条人工判断。

## 3. 下游覆盖原始计数（2027-01-02 03:03 +08 只读快照）

| 下游 | HEAD | `:deep(...caomei...)` 原始命中行 | `--caomei-*:` 声明行（含主题桥接） |
| :--- | :--- | --: | --: |
| `caomei-auth` | `863ec8ec` | 6 | 42 |
| `momei` | `c9c10216` | 61 | 90 |
| `dependfix` | `287e03a0` | 5 | 18 |
| `caomei-todo` | `b8dcabb6` | 25 | 5 |
| `afdian-linker` | `87699e15` | 2 | 166 |
| `rss-impact-next` | `871ee44` | 0 | 28 |
| `local-super-agent` | `0a0056eb` | 0 | 10 |

- **可复算命令**：在各下游仓库根执行（排除 `node_modules/**`、`docs/**`、`tests/**`、`test/**`、`artifacts/**`、`dist/**`、`.nuxt/**`、`coverage/**`、`playwright-report/**`、`test-results/**`）：
  - `:deep`：`rg -n --glob '*.{vue,scss,css}' ... ':deep\([^)]*caomei|::v-deep\([^)]*caomei' . | wc -l`
  - 变量声明：`rg -n --glob '*.{vue,scss,css,ts}' ... -- '--caomei-[a-z0-9-]+:[[:space:]]*' . | wc -l`
- **对比 Phase 61 M1-1（2026-12-10 快照，仅 3 家下游）**：当时 `momei` 300 / `caomei-auth` 222 / `dependfix` 23 行命中（含 `:deep` / `!important` / 变量声明三类合计 545 行；扣除 32 行非规则行后 513 条，归类 88 条「本仓应改」= 54 D + 45 G − 11 既有契约承接）。本轮原始口径与当时不同（仅 `:deep` 与变量声明、7 家、含注释 / 桥接），**不可直接相减比较**；当前存量以本轮原始计数为基线，逐行重分类需另批只读（见 §5）。
- **样本观察（静态，仅举例，不作逐行归类）**：`:deep(...caomei...)` 命中集中在 `momei`（61 行）与 `caomei-todo`（25 行）；样例：`momei/components/article-sponsor.vue:333` `:deep(.caomei-button__content)`、`momei/components/commercial-link-section.vue:332` `:deep(.caomei-image)`、`momei/components/commercial-link-dialog.vue:168` `:deep(.caomei-image__img)`；`caomei-todo/components/smart-task-list-page.vue:649` `:deep(.caomei-button)`、`caomei-todo/pages/settings.vue:732` / `:741` `:deep(.caomei-button)` / `:deep(.caomei-input)`。这些样例指向内部 BEM 部件（`__content` / `__img`）与组件根级外观覆盖，与 Phase 61 的 D1（多根 / 动态根 scoped）、G1（内部部件无公开钩子）方向一致，但**本轮未逐行核实并归类**；`afdian-linker`（166 行）与 `momei`（90 行）的 `--caomei-*:` 声明未逐行拆分，从常见形态看多为主题桥接 / 公开 token 覆盖，**不据此下归类结论**。**本轮不修改下游，也不据此直接启动 D3 实现。**

## 4. 运行时 `minimal` 抽样（真实 Chromium，1280×900，默认无 `data-preset`）

| 样本 | 实测 computed style（节选） |
| :--- | :--- |
| 默认预设 | `document.documentElement.dataset.preset = null`（即缺省 `minimal`） |
| Button（默认主按钮） | `color: rgb(255,255,255)`、`background: rgb(37,99,235)`（`#2563eb`）、`border-radius: 8px`、`font-size: 14px` |
| Input / Select 触发器 | `color: rgb(26,26,26)`、`background: rgb(255,255,255)`、`border-radius: 8px`、`font-size: 14px` |
| SelectButton 选中项 | `background: rgb(37,99,235)`、`color: rgb(255,255,255)`、`border-radius: 0` |
| Slider 轨道 | `background: rgb(138,139,141)`、`border-radius: 999px` |
| Card | `background: rgb(255,255,255)`、`border-radius: 12px`、`box-shadow: rgba(0,0,0,0.08) 0 4px 12px`、`font-size: 14px` |

> 说明：Playwright 主配置默认 `reducedMotion: 'reduce'`，抽样时 `transition` 计算为 `0s`，不代表默认动效路径；`minimal` 下基础层仍含设计化的主色蓝、圆角 8 / 12px、Card 阴影与四级阴影 token（`theme.css` 声明 93 个 `--caomei-*` token）。

## 5. 结论与建议（只读，不改默认 minimal）

1. **极简边界**：当前 `minimal` 是「功能可用 + 克制视觉」的缺省预设，而不是零样式；F（布局 / 溢出 / 命中区 / 焦点 / 状态 / 可访问性）必须保留。视觉层（V）中可进一步中性化的候选：Card 默认阴影、圆角尺度、阴影阶梯、部分 hover 混色；但**任何改变缺省 `minimal` 观感的动作属消费方可见变化**，需先由用户裁定并评估视觉基线 / 下游影响（D2），本轮不实施。
2. **覆盖出口（X/H）**：现有 4,024 次 `var(--caomei-*)` 引用、854 条自定义属性声明表明 token 化程度高；下游 `:deep` 存量仍集中在少数仓，优先通过「补披露 / 文档化钩子 / 现有 `field-shell` 契约」承接，不批量新增内部类契约。具体逐行分类与 D3 实施建议需在 D1 后续批次完成（当前仅原始计数）。
3. **优先级**：按用户 2026-12-31 方向，极简审美评估**低于下游实际需求开发**；D1 结论用于记录基线，不阻塞 B1 / C1 / C2 / E1，也不自动进入 D2。
4. **本批交付范围与残余（待用户确认）**：本批交付 = 静态 F / V / H / X 粗分（按 §1 固定属性名单）+ 7 家下游覆盖**原始计数**与样例 + 真实浏览器 `minimal` 抽样；**未交付** = 7 家下游命中逐行 B / D / G / N / C 全量归类、X 类不可覆盖项排序清单（需另开只读归类批次，并请用户确认是否作为 D1 续批或 D3 前置；本轮不擅自扩大范围）。
5. **建议后续（待用户确认）**：① 若需要「更轻默认」，先做 D2 设计（opt-in 视觉层 / token 开关 / 预设分层）与兼容性评估；② 若要收敛下游覆盖阻力，另开 D3 只读逐行归类（7 家完整 B/D/G/N/C 分类）并选高使用面 2–3 项；③ 不建议批量删样式或改默认 token。

## 6. 未覆盖边界

- 未对 7 家下游命中逐行重分类（仅原始计数 + 样本观察）；Phase 61 旧分类保留为快照，不回改。
- 静态分类为属性名启发式粗分，未逐条人工判断状态语义（选中 / 禁用 / 错误 / 焦点属 F）；未测量各视觉声明对对比度 / 命中区的贡献。
- 运行时抽样仅 6 个代表性组件、1 视口 / 1 主题（默认 minimal、reduce 动效）；未覆盖全部 17 语言、暗色、touch 密度、全部预设与 320–1920 全视口。
- 未修改任何代码 / 默认最小样式 / 公共 API / 下游；未启动 D2 / D3；未 push / 发布。

## 7. Review Gate

见独立 Review Gate 工件 `artifacts/review-gate/2027-01-02-phase70-m4-1-d1-minimal-review.md`（结论以工件为准）。

## 8. 提交与载体

- 本条目独立本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`、`docs/plan/todo.md`（M4-1 已交付、M4 1 / 1 已闭环）。
