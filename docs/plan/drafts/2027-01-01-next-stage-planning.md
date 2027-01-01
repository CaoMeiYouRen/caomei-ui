# 2027-01-01 下一阶段规划草案：下游驱动的移动端、性能、极简模式与视觉对标

> **性质（评估时点历史快照）**：规划评估 / 决策草案（`docs/plan/drafts/`）。评估时点**只做只读盘点与规划评估**：不新开阶段、不分配阶段编号、不改 `docs/plan/todo.md` 当前阶段、不改 `docs/plan/backlog.md` 裁决、不改代码 / 公共 API / 依赖 / 配置 / `AGENTS.md`，不 push、不发布、不触发 release / tag / `workflow_dispatch`。当前执行状态以 `docs/plan/todo.md` 与 Phase 70 记录为准。
> **基线（2027-01-01 21:07 +08 只读快照）**：`HEAD = f60826e6`（`2027-01-01 周审计落档`；`origin/master = 4e48e782`，本地 ahead 1 仅本地已有状态，本任务不推送）；`latest = 1.9.1`；Phase 69 已归档（`2962697d`）；当前无进行中阶段；`todo.md` 无当前阶段。
> **2027-01-01 决策更新**：用户决策 `dec_6c47e6a2` 选择**方案 A（约 5–9 人日：B1 + C1 + C2 + D1 + E1）**，已于 2027-01-02 登记为 [Phase 70 登记批次](../../design/governance/2027-01-02-phase70-registration.md)；本文保留评估时点基线与候选依据，执行状态以 `todo.md` 与 Phase 70 记录为准。
> **审计基线**：[2027-01-01 周审计](../../design/governance/2027-01-01-weekly-audit.md)（UI `standard` + 安全专项 Pass；`lastUiAudit` / `lastSecurityAudit` = 2027-01-01、`nextAudit` = 2027-01-08；**月度 deep UI 审计未执行**，`lastDeepAudit` 仍 2026-12-05，原因见 §6）；新增 `SEC-W01` 为开发作用域 `glob@14.0.9` 的 medium / low 告警（非发布阻断）。
> **上游依据**：[2026-12-30 下一阶段规划评估](./2026-12-30-next-stage-planning.md)、[Phase 69 归档批次](../../design/governance/2026-12-30-phase69-archive.md)、[Phase 69 M1-1 下游反馈](../../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md)、[Phase 69 M2-1 Compat 评估](../../design/governance/2026-12-30-phase69-m2-1-compat-capability-assessment.md)、[2026-12-31 打磨批次](../../design/governance/2026-12-31-polish-form-item-label-focus.md)、[Backlog](../backlog.md)、[长期任务](../recurring.md)、[后段视觉对照](../../design/governance/2026-12-20-phase66-m3-library-gap-inventory.md) 与 [Phase 61 下游样式覆盖归类](../../design/governance/2026-12-10-phase61-m1-1-downstream-visual-feedback.md)。
> **下游快照（2027-01-01 21:07 +08 只读）**：7 家均采用 `caomei-ui` 1.9.1（`caomei-auth` `509b3ee0`、`momei` `d4f95753`、`dependfix` `287e03a0`、`caomei-todo` `9b01cdb`、`afdian-linker` `fa8be12`、`rss-impact-next` `871ee44`、`local-super-agent` `afcb5c6`，均干净；`local-super-agent` 仍无 git remote）。本轮下游源码使用面为**只读扫描**，仅作候选排序依据，不修改下游。

## 1. 现状与证据基线

### 1.1 Phase 69 之后的残余与待收集

- **已完成**：Phase 69 方案 A 的 5 个固定原子已归档；`c5116bc1` 已修复 `caomei-auth` UI-OBS-01（FormItem 标签点击跳过隐藏原生 select）；2027-01-01 周审计 UI / 安全 `standard` Pass。
- **待下游反馈 / 复验**：`caomei-auth` UI-OBS-01 需随下游升级到含 `c5116bc1` 的版本后按下游仓库 `caomei-auth` 的 `artifacts/ui-audit/2026-12-26-uiobs01-probe.json`（只读）复验；7 家下游升级 1.9.1 后的移动端、性能与样式覆盖反馈尚无新一轮专项回收；`momei` 页面级反馈与可选 peer `kernel`、`caomei-todo` B10 / 完整矩阵、`afdian-linker` 性能脚本空闲环境复测、`rss-impact-next` 无独立像素视觉基线、`local-super-agent` 正式身份 / remote 均维持等待。
- **未授权 / 条件项**：M2-2 Compat 关键流 / 视觉实施（Phase 69 M2-1 结论「低风险可验证条件不满足」，且需用户单独授权 workflow 修改与真实 run）；可选 API 六项（N9 / N4 / N10 / N11 / N2 / N3，仍 0 项 ≥2 家明确请求，全部留 Backlog）；`Drawer` 视觉盒、B2（原面板软键盘条件项）、真机、RTL、`DatePicker.disabledDates`、Rating 其他形态、长尾 / `CommandMenu` 等条件项；`1.9.2` 未授权、未预排。
- **治理残余**：2027-01-01 为月度审计日，但调度中「月度深度审计」任务为 `enabled: false`，本轮只执行 `standard` 定向；`lastDeepAudit` 仍为 2026-12-05，需用户裁定是否补跑 / 启用定时任务；`SEC-W01`（开发作用域 `glob@14.0.9`）仍开放，按安全规范仅 critical / high 阻断，medium / low 可暂缓。

### 1.2 下游实际使用面（候选排序的主要依据）

> 只读扫描 7 家下游**应用源码**（排除 `node_modules` / `docs` / `tests` / `test` / `artifacts` / `dist` / `.nuxt` / `coverage`）；文件数不等于组件实例数，但能区分「下游真实使用」与「零使用纯对齐」。

| 组件 / 能力 | 下游实际使用（扫描命中文件数） | 对规划的含意 |
| :--- | :--- | :--- |
| `CaomeiSelect` | 144 文件 / 6 家（`momei` 86、`dependfix` 23、`caomei-auth` 16、`rss-impact-next` 10、`caomei-todo` 8、`afdian-linker` 1） | 移动端面板、样式覆盖与视觉细节优先级最高 |
| `CaomeiDataTable` | 80 文件 / 5 家（`momei` 39、`dependfix` 15、`caomei-auth` 10、`rss-impact-next` 10、`afdian-linker` 6） | 窄屏横向滚动为设计边界；性能 / 视觉钩子优先证据面 |
| `CaomeiDrawer` | 21 文件 / 4 家（`momei` 7、`rss-impact-next` 6、`dependfix` 5、`caomei-todo` 3） | 移动端抽屉、样式覆盖与关闭按钮观察面 |
| `CaomeiDatePicker` | 14 文件 / 5 家（`momei` 6、`caomei-auth` 3、`caomei-todo` 3、`dependfix` 1、`rss-impact-next` 1） | 面板软键盘 / 窄屏与视觉一致性优先证据面 |
| `CaomeiSelectButton` | 12 文件 / 2 家（`momei` 11、`dependfix` 1） | 有真实使用且已有 320 长选项溢出边界，适合作为移动端首批修复候选 |
| `CaomeiSlider` | 2 文件 / 1 家（`momei` 2） | 有真实使用，窄容器最小轨道宽度边界可随同排查 |
| 移动端专属 / 手势组件（`ActionSheet` / `Tabbar` / `NavBar` / `SearchBar` / `PullRefresh` / `SwipeAction` / `PinchZoom` / `InfiniteScroll`） | 仅 `Tabbar` / `NavBar` / `DragSort` 各 1 文件（`caomei-todo`），其余 0 文件 | 不因「移动端」标签批量扩面；优先服务已有下游页面 |
| `CaomeiContextMenu` / `CaomeiMenubar` / `CaomeiPicker` / `CaomeiCalendar` / `CaomeiVirtualList` / `CaomeiTreeVirtualizer` | 均 0 文件命中 | 已知窄屏边界先记录，不因纯对齐或零使用而优先启动 |

> **复算口径**：上游使用文件数为 2027-01-01 21:07 +08 对 7 家下游仓库根逐个执行 `rg -l` 的源码命中数，按 `Caomei<Component>` 字面量统计（排除 `node_modules/**`、`docs/**`、`tests/**`、`test/**`、`artifacts/**`、`dist/**`、`.nuxt/**`、`coverage/**`、`playwright-report/**`、`test-results/**`）；示例：`rg -l --glob '!node_modules/**' --glob '!docs/**' --glob '!tests/**' --glob '!test/**' --glob '!artifacts/**' --glob '!dist/**' --glob '!.nuxt/**' --glob '!coverage/**' --glob '!playwright-report/**' --glob '!test-results/**' 'CaomeiSelect' . | wc -l`，逐仓相加。文件数不等于组件实例数，仅用于证据排序。

### 1.3 性能基线（2027-01-01 本机复测）

- 入口：`pnpm build`（18422ms，exit 0）→ `pnpm check:mobile-perf`（exit 0；headless Chromium，desktop project）。
- 实测：首屏 **3464 ms**；500 行长列表追加 **2 ms** / 布局 **13 ms**；500ms 动画 **32 帧** / 最大帧间隔 **16.8 ms**；`dist` 整库 gzip **JS 411.1 KB** / **CSS 149.2 KB**。
- 预算（`scripts/release/mobile-perf-budget.json`）：首屏 ≤ 6000 ms、长列表追加 / 布局各 ≤ 100 ms、帧数 ≥ 20、最大帧间隔 ≤ 80 ms、JS ≤ 430 KB、CSS ≤ 160 KB。**当前读数均在预算内**，但首屏 / 长列表 / 帧预算明显宽于现值（余量见上），JS 余量约 **18.9 KB（4.4%）**、CSS 余量约 **10.8 KB（6.8%）**。
- 探针边界：单页轻量夹具（`perf.html` 仅移动壳层）；长列表是**裸 DOM 500 行**而非库组件 / 虚拟列表；只看首屏 FCP / DCL 与合成动画帧；运行于 desktop project 的 headless Chromium，不做移动 CPU 降速 / 真机 / RUM；不进入 `pnpm verify` 常驻链；PR 的 `Test` 显式 job 未运行该文件，周回归 E2E 虽会跑到但整体为 `continue-on-error` 非阻断；**当前无阻断式性能门禁**。
- 产物初步观察：`dist` 最大单文件 gzip 为 `data-table.js` 14.3 KB，其后 `auto-complete.js` 6.8 KB、`date-picker.js` 5.9 KB、`image.js` 5.7 KB、`multi-select.js` 5.5 KB、`combobox.js` 5.4 KB、`tour.js` 5.3 KB、`select.js` 4.7 KB；需进一步归因共享 chunk / 依赖与样式拆分，不能仅凭单文件大小下结论。

### 1.4 极简模式 / 样式侵入原始盘点

- 当前 `minimal` 是**缺省预设**：`src/styles/theme.css` 的 `:root, [data-preset='minimal']` 声明 93 个 `--caomei-*` token（`theme.css` 声明行去重）（颜色、圆角、阴影、焦点、尺寸、动效等），`data-motion` / `data-density` 为独立轴；设计口径承诺「默认极简可用、100% CSS variables 覆盖」。
- 静态原始读数（需分类，不能直接等同侵入）：188 个 `src/components/**/*.vue` 中 **159 个含 `<style>` 块，共 173 个样式块、合计 12,765 行**；`src/styles/*.css` **8 文件 / 945 行**；样式声明合计约 **6,429 条**（按组件 `<style>` 块 + 全局 CSS 的属性行计；含功能布局、焦点、动效与响应式，不是全部视觉装饰）。属性原始命中例：`color` 401、`background` 319、`border` 165、`border-radius` 191、`box-shadow` 57、`padding` 223、`font-size` 178、`font-weight` 46、`transition` 147、`animation` 88、`transform` 138、`outline` 122、`gap` 169。
- 下游覆盖证据：Phase 61 M1-1 曾对 3 家下游 545 行命中（`momei` 300 / `caomei-auth` 222 / `dependfix` 23；扣除 32 行非规则行后 513 条规则）逐条归类，88 条属「本仓应改」类（缺陷修补 / 能力缺口），其中部分已有后续出口与文档；当前 7 家下游只读原始扫描仍显示大量 `--caomei-*` 声明与 `:deep(...caomei...)` 命中：2027-01-01 在 7 家下游仓库根执行 `rg -n --glob '*.{vue,scss,css}' --glob '!node_modules/**' --glob '!docs/**' --glob '!tests/**' --glob '!test/**' --glob '!artifacts/**' --glob '!dist/**' --glob '!.nuxt/**' --glob '!coverage/**' --glob '!playwright-report/**' --glob '!test-results/**' ':deep\([^)]*caomei|::v-deep\([^)]*caomei' . | wc -l` 的原始行数：`momei` 61、`caomei-todo` 25、`caomei-auth` 6、`dependfix` 5、`afdian-linker` 2、`rss-impact-next` 0、`local-super-agent` 0；`--caomei-*:` 声明行原始数量（同一排除范围，扩展名 `*.{vue,scss,css,ts}`；命令：`rg -n --glob '*.{vue,scss,css,ts}' --glob '!node_modules/**' --glob '!docs/**' --glob '!tests/**' --glob '!test/**' --glob '!artifacts/**' --glob '!dist/**' --glob '!.nuxt/**' --glob '!coverage/**' --glob '!playwright-report/**' --glob '!test-results/**' -- '--caomei-[a-z0-9-]+\s*:' . | wc -l`）：`caomei-auth` 42、`momei` 90、`dependfix` 18、`caomei-todo` 5、`afdian-linker` 166、`rss-impact-next` 28、`local-super-agent` 10。上述均为未分类原始命中（含注释 / 基础主题桥接），需按 Phase 61 方法重新分类，不能直接当作待改项。
- **差距**：尚未按「功能必需 / 可访问性 / 视觉装饰 / 覆盖阻力」四类对全库 6,429 条声明与 7 家下游覆盖做可复算审计；`minimal` 目前仍带品牌化色彩（默认主色、四档阴影、圆角、过渡等），与用户重申的「尽可能少样式干预、只保证能用而非美观」目标需要量化评估与边界确认。

### 1.5 一线组件库对标现状（已有证据的边界）

- 已有三份对照：Phase 60 M4-1 **10 维细节矩阵**（五库，**35 / 50 对库格未逐条取证**）；Phase 61 M1-2 **5 维视觉规则矩阵**（五库，**17 项未逐条取证**）；Phase 66 M3 **11 行 × 8 库行为矩阵**（**71 格未取证**）。这些记录版本停留在 2026-12-09 ~ 12-15 快照，不能直接当作 2027-01 当前差距。
- 已登记差距的现状：`G1` Rating 半星可达性已修（Phase 66 M3-3）；`G2` DataTable `tableStyle` 已交付（Phase 66 M3-4）；`G3` `DatePicker.disabledDates` 为纯对齐（4 仓 13 处无调用，留 Backlog）；`G4` Select 面板内搜索因 Reka listbox 语义不采纳；`G5` Form rules 不采纳；`G6` Menu typeahead 未取证；`DatePicker.disabledDates` / Rating 其他形态 / CommandMenu / RTL 等继续 Backlog。
- 结论：**不能靠旧矩阵直接选出「美观优化项」**；需要先按当前版本、当前下游使用面和真实页面证据刷新对标清单，再按高使用组件选 2–3 个高置信打磨项；纯对齐但无下游证据的项（如无调用的 DatePicker 禁用日期、零引用的 CommandMenu）不因对标默认启动。

## 2. 需求原则（需求来自下游实际项目）

1. **无下游证据不进入实现**：候选至少给出 7 家下游之一的具体文件 / 页面 / 版本证据，或明确用户指定；只有「对标一线库」或「看起来更美」的项默认留候选，不自动实现。
2. **下游服务优先级高于极简审美**：极简模式以「少样式干预、只保证能用」为目标，但**功能可用性、布局正确性、可访问性、命中区、焦点可见、状态语义、跨端兼容不可削弱**；极简视觉调整不得阻塞下游真实缺陷 / 体验修复，也不得在未确认前改变缺省 `minimal` 的既有视觉基线。
3. **先评估 / 基线，再小批改动**：性能、极简、对标先落可复算基线与差距清单；实施切片按下游使用面、收益 / 风险和验证成本排序，每一批独立 Review Gate，不改变公共 API 除非单独立项。
4. **等待项显式登记**：需要真机、下游页面证据、用户授权的项保持等待并写清触发条件，不假设已满足、不伪造验证。
5. **发布纪律**：本次仅为规划评估；`1.9.2` 不预排、不发布，M2-2 / 可选 API / 条件项不启动。

## 3. 四条主线候选评估

> 评分沿用规划规范 §3.1：重要 / 紧急各 1–5（重要 ≥4 且紧急 ≤3 为排期；重要 ≤3 且紧急 ≥4 为快速评估；其余为延后；本草案建议不等于启动授权）。「估算」含评估与实施的大致人日；「验收」为进入阶段后的验收口径草案。

### 3.1 主线一：手机端组件优化

| 候选 | 下游 / 现有证据 | 重要 / 紧急 / 建议 | 方案与验收草案 | 估算 / 风险 / 依赖 |
| :--- | :--- | :-: | :--- | :--- |
| **B1 高使用面窄屏边界修复（`SelectButton` 长选项 + `Slider` 极窄容器；复核 `Select` / `DatePicker` / `Drawer` / `DataTable`）** | `mobile-readiness.md` 已知边界：`SelectButton` 超长选项在 320 档仍可能溢出；`Slider` 轨道 `min-width: 120px` 在更窄容器会撑出；实际使用 `SelectButton` 12 文件 / 2 家、`Slider` 2 文件 / 1 家（另四组件高使用面用于回归抽样）。`ContextMenu` / `Menubar` / `Picker` / `Calendar` 等零下游使用，本轮不纳入。 | **4 / 3 / 排期** | 在 320 / 360 / 390 / 768 实测并修复真实溢出：长选项采用截断 + 可访问名 / 换行或容器滚动（按组件语义定，不改公共 API），Slider 在窄容器收敛轨道最小宽；补 Playwright 响应式用例；若改默认视觉需更新受影响基线并留真实浏览器证据。验收：0 非预期横向溢出、0 纵向裁切、键盘 / 触摸 / aria 不回归、`capture:styles` / `test:visual` 通过。 | 1–2 人日；风险：修复方式改变分段 / 滑轨视觉需逐组件确认；依赖：无；真实页面回归可在下游只读夹具 / 文档页验证。 |
| **B2 `Select` / `DatePicker` 面板软键盘可视视口重定位（原 Backlog 条件项）** | `Select` 144 文件 / 6 家、`DatePicker` 14 文件 / 5 家；`mobile-readiness.md` 与 [Phase 66 M4](../../design/governance/2026-12-20-phase66-m4-mobile.md) 已记录：面板不订阅 `visualViewport`，模拟键盘收缩时仍按布局视口定位（`keyboard-occlusion.e2e.ts` 当前锁定现状）；触发条件仍为「真机反馈或页面级证据」，**尚未满足**。 | **4 / 3 / 排期（先补证据；未满足不实现）** | 先补「页面级 / 模拟软键盘 + 下游式表单页」证据（记录面板与可视视口几何，优先 Select / DatePicker）；若证据确认遮挡且用户批准，再评估 `visualViewport` tracker 复用 / 面板重定位的最小实现（避免每个面板独立安装监听），更新 E2E 从「锁定现状」改为「锁定重定位」；不改非移动端定位语义。验收：可用视口内可见且不遮挡焦点输入、键盘开合可逆、Esc / 触摸 / 指针关闭不回归、无新增常驻监听泄漏、真实浏览器证据落档。 | 证据 0.5–1 人日；条件实施 2–4 人日；风险：Reka popper 定位机制、视觉 / 行为变化、真机差异；依赖：真实页面证据 + 用户批准（若改公共交互）。 |
| **B3 移动端真机 / 条件项（真机验收、`Drawer` 关闭按钮视觉盒 21.3px、手势手感）** | `Drawer` 关闭按钮已具备 `caomei-hit-target` ≥24 命中区，仅 1 家下游 `deferred`；真机（iOS `dvh` / 触摸惯性 / OTP / 拖拽）无设备；未触发严格视觉盒审计或第二家反馈。 | 3 / 2 / 延后（条件） | 维持 Backlog 条件项；若用户提供设备或第二家下游反馈，再按触发条件做真机清单 / 视觉盒复核；本轮不启动、不伪造真机读数。 | 0（本轮）/ 条件触发另估；风险：无设备时真机行为无法验证；依赖：设备 / 下游反馈 / 用户决策。 |
| **B4 零使用移动组件扩面（`ContextMenu` / `Menubar` / `Picker` / `Calendar` 等已登记溢出边界）** | 7 家下游应用源码均 0 文件命中；`mobile-readiness.md` 记录其已知边界（宽内容溢出 / 最小宽度等）但无页面级需求。 | 2 / 1 / 延后 | 仅保留矩阵记录；若未来出现下游页面证据 / 用户指定，再按 B1 同口径处理。 | 0（本轮）；风险：零下游使用下改动无收益、扩大范围；依赖：下游页面证据 / 用户指定。 |

### 3.2 主线二：性能优化

| 候选 | 下游 / 现有证据 | 重要 / 紧急 / 建议 | 方案与验收草案 | 估算 / 风险 / 依赖 |
| :--- | :--- | :-: | :--- | :--- |
| **C1 性能基线校准与探针加固（先校准，不先改阈值）** | 2027-01-01 复测：首屏 3464 ms / 长列表 2+13 ms / 32 帧 / 最大间隔 16.8 ms / JS 411.1 KB / CSS 149.2 KB；预算 6000 / 100 / 100 / 20 / 80 / 430 / 160，首屏 / 长列表 / 帧阈值宽于实测，JS / CSS 余量仅约 4.4% / 6.8%；探针不是阻断门禁，PR Test 不跑、周回归非阻断；探针只测裸 DOM 500 行与轻量壳页。 | **4 / 3 / 排期** | 1) 锁定当前 HEAD 基线并记录运行环境 / 3 次中位数 / 方差；2) 评估探针口径：加入移动形态 / CPU 4× 降速可选档、真实 `VirtualList` / `DataTable` / `Select` 长列表场景、按需 / 首屏拆解，但不改变既有预算阈值前先出归因；3) 将预算与基线归入治理记录，给出是否 / 如何接入 PR、周回归或 release 阻断门禁的方案（CI 变更需单独授权）。验收：基线报告可复算、阈值调整有数据依据且不静默放宽、所有探针改动有对比证据、现有 `verify` 不被意外拖慢。 | 1–2 人日；风险：共享 runner / headless 启动波动；依赖：稳定 runner + CI 门禁变更需用户批准。 |
| **C2 包体与按需加载审计（首轮优化候选）** | JS 411.1 / 430 KB（余 18.9 KB）、CSS 149.2 / 160 KB（余 10.8 KB）；单文件 top：`data-table.js` 14.3 KB gz、`auto-complete.js` 6.8、`date-picker.js` 5.9、`image.js` 5.7、`multi-select.js` 5.5、`combobox.js` 5.4、`tour.js` 5.3、`select.js` 4.7；现有 `check:build` 38 exports / resolver / nuxt / qrcode 树摇通过。下游 `momei` 有自己的包体 / CWV 门禁，`afdian-linker` 有 `perf-budget` 且 TTFB 受宿主并发影响待空闲复测。 | **4 / 3 / 排期（先审计，再按发现切实现）** | 审计入口 barrel、重复依赖 / shared chunk、图标导入、可选 peer 隔离、样式重复与按需引入路径；量化每个组件 chunk / 共享 chunk 的 gzip 贡献；只对确认的高收益点做小批优化（例如拆共享工具、去除重复引用、保留按需树摇）；不改变公共 API / 导出契约、不把可选 peer 变成必需依赖。验收：优化前后 `dist` gzip、exports、resolver / qrcode 树摇与构建验证；下游只读消费面无回归；基线数字写入记录。 | 审计 1–2 人日；实施按发现另估 2–4 人日；风险：跨 chunk 拆分会破坏副作用顺序 / 样式注入，需 Build + 消费冒烟；依赖：C1 基线口径。 |
| **C3 组件级运行时性能回归（真实组件长列表 / 虚拟滚动 / 大选项）** | 当前探针只测裸 DOM 500 行；`VirtualList` / `TreeVirtualizer` 下游 0 文件命中，`DataTable` 80 文件 / 5 家、`Select` 144 文件 / 6 家为真实高频；无组件级滚动 / 交互耗时基线。 | 3 / 2 / 延后（C1 之后） | 在 C1 的夹具升级后增加真实组件场景（长 Select 选项、DataTable 分页 / 排序、VirtualList 滚动）与长任务 / 帧间隔读数；先记录基线再决定是否设阈值。验收：可重复 3 次、无固定 sleep 依赖、超预算可归因；不把测试专用夹具当生产 RUM。 | 1–2 人日；依赖 C1；风险：组件场景测试时长与 flaky。 |
| **C4 下游性能证据回收（只读）** | `afdian-linker` 1.9.1 升级记录：性能脚本 `/login` TTFB 1574 / 1652 ms 超 800 ms 预算（宿主并发 loadavg ~14.7，待空闲复测，未归因为 1.9.1 变化）；`momei` 有独立 CWV / 包体门禁且 2026-12-30 有性能基线刷新；`caomei-todo` 有设计性能基线；`caomei-ui` 自身无应用 CWV。 | 3 / 2 / 延后（等待环境） | 在空闲环境复测 `afdian-linker` 性能脚本；只读收集下游 CWV / 包体数据中与 caomei-ui 消费相关的部分作为 C2 输入；不把下游应用 CWV 直接当作组件库基线，不改下游配置。 | 0.5–1 人日；风险：宿主并发 / 外链波动导致误判；依赖：空闲运行环境 / 下游只读数据。 |
| **C5 性能门禁接入（CI workflow 变更）** | 目前 `check:mobile-perf` 仅本地命令，PR Test 无该步骤，周回归 E2E 为 `continue-on-error`；若把性能纳入阻断需改 `.github/workflows/*`（本次未授权）。 | 3 / 2 / 延后 | 待 C1 给出稳定阈值 / 时长数据后，由用户裁定是否在 PR 或 release 前增加阻断 job；不静默把性能塞进现有 `verify` 或新增 workflow。验收：方案含耗时估算、runner 稳定性与失败归属；获批后独立实施。 | 评估 0.5 人日 + 实施另估；风险：CI 耗时 / 共享 runner flaky；依赖 C1 + 用户授权。 |

### 3.3 主线三：极简模式 style 侵入审计（优先评估 / 记录，低于下游开发）

| 候选 | 下游 / 现有证据 | 重要 / 紧急 / 建议 | 方案与验收草案 | 估算 / 风险 / 依赖 |
| :--- | :--- | :-: | :--- | :--- |
| **D1 极简模式 style 侵入审计（只读 / 方法 + 首轮报告）** | 用户 2026-12-31 重申：极简目标「尽可能少样式干预、只保证能用而非美观」，当前人为叠加样式可能偏离，优先级低于服务下游开发但需评估 / 记录；现有 159 个含样式 SFC（173 个 `<style>` 块）/ 12,765 行 + 8 全局 CSS / 945 行、约 6,429 条声明；Phase 61 M1-1 曾对 3 家下游 545 行覆盖归类出 88 条本仓应改类（部分后已收敛）。 | **3 / 2 / 延后但建议并行只读** | 按下方 §3.3.1 审计方法产出报告：① 声明静态分类（功能 / a11y / 布局状态 vs 视觉装饰 vs token 钩子）；② 级联 / 选择器侵入（`:deep`、`!important`、内部 BEM、独立作用域 / Portal token 不穿透）；③ 7 家下游覆盖原始清单分类（沿用 Phase 61 归类口径，钉定 SHA）；④ 真实浏览器 computed style `minimal` 抽样与「不可用 token 关闭的视觉声明」清单；⑤ 高使用组件优先级与不改变默认 `minimal` 的建议清单。验收：口径 / 命令 / 原始数据可复算；每条结论有源码或下游证据；不改公共 API / 默认视觉；报告落治理记录或草案。 | 1–2 人日；风险：分类口径漂移、把消费者品牌化覆盖误判为上游缺陷；依赖：无（可并行只读）；属评估工作，不阻塞下游驱动修复。 |
| **D2 极简模式分级 / 可关视觉层设计（条件项）** | D1 尚未执行；当前 `minimal` 是缺省预设且默认外观被下游 1.9.1 视觉基线依赖；用户明确极简优先级低于服务下游开发。 | 2 / 1 / 延后（待 D1 + 用户裁定） | 仅在 D1 报告与用户决策后评估：是否将「功能基线 / 极简视觉 / 品牌预设」分层，或增加 opt-in 视觉层 / token 开关；默认 `minimal` 变更属潜在消费方可见变化，必须评估下游影响、视觉基线重冻结与语义化版本策略；不在本草案批准。验收：设计文档含兼容性 / 迁移 / 回退方案与用户确认；未获确认不实现。 | 2–4 人日（条件）；风险：全局视觉漂移、基线 / 下游破坏；依赖 D1 + 用户确认。 |
| **D3 样式覆盖出口收敛（按审计结果）** | Phase 61 已识别部分下游只能 `:deep()` / `!important` 覆盖（如多根组件、不可命中的内部部件、禁用 / hover 表面）；下游实际使用面以 Select / DataTable / Drawer / DatePicker / Button / FormItem 为主；具体当前存量待 D1 复算。 | 3 / 2 / 延后（待 D1） | 依据 D1 输出选择「高频 + 已有可复用模式」的少量出口修正（优先补披露缺失的变量 / 文档化契约 / 修复无法用公开钩子覆盖的级联点），不批量新增内部类契约；验收：被修复项可只用文档化 token / 公开属性覆盖、下游只读冒烟、`capture:styles` / 视觉基线通过。 | 按 D1 结果另估（预计 1–3 人日）；依赖 D1；风险：改变默认样式或 specificity 回归。 |

#### 3.3.1 D1 审计方法草案（供批准后执行）

1. **定义分类**：将每条声明分为 ① **F 功能必需 / 可访问性**（布局、尺寸约束、溢出、命中区、焦点可见、disabled / invalid / 选中 / 验证状态、tokens 骨架）——不可因「极简」删除；② **V 视觉表现**（装饰性颜色、阴影、渐变、圆角风格、装饰动效、非必需字体装饰）——评估是否应默认中性 / 可关；③ **H 覆盖钩子 / token**（`--caomei-*` 映射、公开 class / prop 契约）——保留或优化；④ **X 覆盖阻力**（未披露内部 BEM、只能 `:deep` / `!important`、动态根导致父级 scoped 失效、Portal token 不穿透）。
2. **静态盘点（可脚本化 / 可复算）**：解析 159 个含样式 SFC 的 173 个 `<style>` 块 + 8 个全局 CSS；按属性 / 组件 / 选择器 / 是否引用 token 汇总；保留 `check:design` 现有「组件内无品牌色字面量」预算与例外；输出每组件「声明数 / 视觉装饰声明占比 / 非 token 字面量 / 覆盖钩子数」。
3. **下游覆盖归类**：对 7 家下游钉定 SHA 的源码只读运行 `git grep`（`:deep(`、`!important`、`--caomei-*:` 声明）并按 Phase 61 M1-1 的 B（品牌化）/ D（缺陷修补）/ G（能力缺口）/ N（不参与）/ C（非规则）分类；区分「基础主题桥接」「合法的公开 token 覆盖」「无法避开内部样式的阻力」；记录命中行数、文件、SHA 与时点，不把下游自定义品牌色当上游缺陷。
4. **运行时与级联验证**：在真实浏览器用 `minimal` 预设 + 代表性组件（按下游使用面优先 Select / DataTable / Drawer / DatePicker / Button / FormItem 等）采样 computed style；检查去掉 / 覆盖视觉变量后的差异与不可覆盖项；与 `capture:styles` / `test:visual` 基线交叉；只用真实浏览器证据支持结论，不以静态读码冒充实测。
5. **优先级与输出**：按「下游使用文件数 × 覆盖阻力 × 改动风险」排序，输出：极简模式边界声明草案、可立即收敛的 token / 契约项、需用户决策的默认视觉项（另列，不在 D1 改）、以及不应动的功能 / 可访问性项；最终报告落 `docs/design/governance/` 并入索引（本轮不执行审计实施）。

### 3.4 主线四：样式美观优化与一线组件库对标

| 候选 | 下游 / 现有证据 | 重要 / 紧急 / 建议 | 方案与验收草案 | 估算 / 风险 / 依赖 |
| :--- | :--- | :-: | :--- | :--- |
| **E1 一线组件库差距矩阵刷新（只读，先补齐证据）** | 现有 Phase 60 M4-1（10 维 / 五库，35 / 50 格未取证）、Phase 61 M1-2（5 视觉维 / 五库，17 项未逐条取证）、Phase 66 M3（11 行 × 8 库，71 格未取证）均为 2026-12 上旬快照；下游实际高频为 Select / DataTable / Drawer / DatePicker / SelectButton / Button / FormItem。 | **4 / 2 / 排期** | 钉定当前一线库版本与官方文档取证（element-plus / ant-design-vue / primevue / naive-ui / shadcn-vue 等，是否加入更多库由用户定），补充未取证格并聚焦高频组件（表单 / 选择器 / 数据展示 / 浮层）的交互、状态、可访问性、视觉规则；每格标来源与版本，无证据格明确标未取证；结合 7 家下游使用面产出「差距 + 下游证据 + 收益 / 风险」清单；不做代码实现。验收：矩阵覆盖声明逐格对账、无未标注推断、输出优先级候选与不采纳清单草案。 | 1–2 人日；风险：文档搜索 / 版本漂移、把纯对齐误当需求；依赖：官方文档 / Context7 或权威来源、当前版本核验。 |
| **E2 首批视觉打磨项（按 E1 + 现有证据选 2–3 个高使用面项）** | 现有已登记的高使用组件视觉问题 / 边界：`Drawer` 关闭视觉盒等待触发；`DataTable` 已有 `tableStyle` 但视觉规则矩阵仍有未取证维度；`Select` / `DatePicker` / `FormItem` / `Button` 为使用面最高组件；旧矩阵中无下游证据的功能缺口（如 DatePicker 禁用日期、CommandMenu）不优先。具体候选待 E1 刷新后确定，不在本轮拍脑袋扩面。 | **3 / 2 / 延后（待 E1 + 用户选型）** | E1 后按「下游使用面高 + 真实视觉 / 交互收益明确 + 不改变公共 API」选 2–3 项小批实施；每项先写清对照依据 / 当前证据 / 预期差异，再实现 + 真实浏览器 / 视觉基线验证 + 中英文文档同步；避免纯审美重排与无下游收益的对标复刻。验收：每项有证据链接、改动前后视觉证据、受影响基线按规程更新、无无障碍 / 响应式回归。 | 1–3 人日（条件，按项另估）；依赖 E1 + 用户选型；风险：视觉基线漂移、与下游品牌覆盖冲突。 |
| **E3 条件型外观 / 组件缺口（`DatePicker.disabledDates`、Rating 其他形态、`CommandMenu`、RTL 等）** | `DatePicker.disabledDates` 4 仓 13 处 DatePicker 无禁用日期调用；Rating 非半星无触发；CommandMenu 三仓零引用；RTL 无下游需求。 | 2 / 1 / 延后 | 维持 Backlog 触发条件，不因「对标」自动启动；若下游出现实际页面需求，按该组件单独立项评估。 | 0（本轮）；风险：无下游需求导致过度实现；依赖：下游需求 / 用户指定。 |

### 3.5 贯穿项：下游需求证据与治理残余

| 候选 | 现有证据 | 建议 | 验收草案 | 估算 / 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| **A1 下游实际需求回收 / 证据账本（只读，贯穿四条主线）** | 7 家下游均已在 1.9.1（2027-01-01 21:07 快照）；Phase 69 M1-1 已回收一轮；下游持续移动；本轮仅用源码使用面替代不了真实页面反馈；`caomei-auth` UI-OBS-01 待升级复验；`afdian-linker` 性能脚本待空闲复测；`momei` 页面反馈 / kernel 待输入。 | **3 / 2 / 延后（按需并行）** | 每次进入新阶段前 / 大改前只读刷新 7 家当前 SHA、版本、相关页面 / 问题 / 待复验项，登记来源与时间；任何候选进入实现前核对 A1 证据；不修改下游、不把未回收写成已满足。验收：记录含 7 家 SHA / 时点 / 实际页面证据 / 等待清单，与 Backlog / 阶段候选对账。 | 0.5–1 人日（按需）；风险：下游移动导致快照很快过期；依赖：下游可读快照。 |
| **G1 审计 / 安全残余跟踪（非四主线主力，仅记录）** | 2027-01-01 月度 `deep` UI 审计未执行（定时任务 disabled，`lastDeepAudit = 2026-12-05`）；`SEC-W01` glob 开发作用域 medium / low 告警 open；`1.9.2` 未授权。 | 3 / 2 / 延后 | 由用户裁定是否近期补跑月度 `deep` 审计并启用调度、是否在本阶段处理 `glob` 告警、是否另行授权发布窗口；本草案不改变审计状态 / 依赖 / 发布。验收：按用户裁定另行记录；不因规划自动执行审计门禁外动作。 | 按长期任务 / 用户安排（本轮 0）；风险：deep 审计缺失 / 开发告警累积；依赖：用户裁定与调度。 |

### 3.6 候选覆盖声明（Backlog 逐节 + 残余，逐条均有落点）

- **§1 候选池逐节计数**：§1.1 组件增强 **8 行**；§1.4 国际化 **2 行**；§1.5 移动端与响应式 **9 行**；§1.6 基建与治理 **15 行**；§1.8 下游协同 **6 行**；§1.9 图标体系 **1 行**；§1.11 高级组件 **1 行**；§1.2 / §1.3 / §1.7 / §1.10 当前 **0 行**。§3 已评估不纳入不属于候选池，不参与本轮候选覆盖。
- **逐节落点**：
  - **§1.1（8 行）**：N9 / N4 / N10 / N11 / N2 / N3 六项 → 维持 Backlog（§5.1 默认落定 / §6）；Rating 其他形态、`DatePicker.disabledDates` → E3 / §6 条件等待（无下游调用 / 无触发）；**无静默豁免**。
  - **§1.4（2 行）**：语言矩阵长期、RTL → §5.1 默认落定 / §6 维持条件项（无新下游语言需求；RTL 需单独立项）。
  - **§1.5（9 行）**：`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` / `NumberKeyboard` / `FloatingBubble` / 滚动容器键盘聚焦 → B4 或 §6 维持条件（零下游使用 / 无页面证据）；真机验收 → B3 / §6（等待设备 / 外部条件）；`Select` / `DatePicker` 面板软键盘重定位（原条件项）→ **B2**（先补证据，未满足不实现）；`Drawer` 关闭按钮视觉盒 → B3（条件等待）。
  - **§1.6（15 行）**：文档站多版本、Tailwind preset、Storybook、示例外链守卫、第三方 wrapper 通用冒烟、浮层自动层号回收、`semantic-release` beta 转正、CI 运行器镜像检测、TypeScript 7、dev hydration 守护、SEC-B03 / B04 / B05 复核、桌面紧凑密度、异步态 `aria-busy`、分组虚拟列表动态测量、Image 预览交互基线 → 本轮不启动，全部维持 Backlog / 条件项（无新触发证据或需外部 / 上游条件）；其中「分组虚拟列表动态测量」可作为 **C3** 组件级性能探针输入、「Image 预览交互基线」可作为 **E2** 视觉打磨输入，均待对应评估触发，不默认纳入。
  - **§1.8（6 行）**：`momei` / `caomei-auth` / `caomei-todo` / `afdian-linker` / `rss-impact-next` / `local-super-agent` → **A1** 只读证据账本 + §6 等待 / 复验清单（`local-super-agent` 无 remote 不纳入 Compat；UI-OBS-01 待下游升级复验；不修改下游）。
  - **§1.9（1 行）**：I5 可选运行时 `@iconify/vue` peer → §5.1 默认落定 / §6 条件触发（仅出现运行时字符串加载用例时评估）。
  - **§1.11（1 行）**：`CommandMenu` → E3 / §6 条件项（下游零引用，不启动）。
  - **§1.2 / §1.3 / §1.7 / §1.10**：当前无在册候选，无落点缺口。
- **Phase 69 归档 / 周审计残余落点**：M2-2 → §5.1 默认落定 / §6；`caomei-auth` UI-OBS-01 复验 → §6；`afdian-linker` 性能 TTFB 空闲复测 → C4；`momei` 页面反馈 / kernel → A1 / §6；`local-super-agent` remote / 身份 → §6；2027-01-01 月度 `deep` 审计未执行与 `SEC-W01` → G1 / §5.1 治理残余。**以上逐条均有落点，无静默豁免；本草案不改变 Backlog 裁决。**

## 4. 推荐组合与备选方案

| 方案 | 范围 | 估算 | 优点 | 风险 / 不足 | 建议 |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **方案 A（推荐：下游证据驱动的首批打磨）** | **B1** 移动端高使用面窄屏边界修复（`SelectButton` / `Slider`，复核 Select/DatePicker/Drawer/DataTable） + **C1** 性能基线校准 / 探针加固 + **C2** 包体与按需加载审计（先审计后小批实现） + **D1** 极简模式 style 侵入审计（只读并行） + **E1** 一线库对标矩阵刷新（只读）；B2 仅先补证据，不自动实施。 | 约 5–9 人日（B1 1–2、C1 1–2、C2 1–2、D1 1–2、E1 1–2） | 有真实下游使用证据的移动端代码修复 + 性能 / 极简 / 对标三条低风险基线与审计并行；不改变公共 API / 默认视觉 / 发布；先补证据再决定后续实现 | 审计 / 基线项多，需控制单批粒度与 Review；C2 优化若涉及构建拆分需额外回归；B2 条件仍待证据 | **推荐**；首波先做 B1 + C1 + E1（可并行 D1/C2 审计），不预排发布 |
| **方案 B（性能优先）** | C1 + C2 + C3（组件级探针）+ C4（下游只读性能证据）+ E1；移动端仅保留 B2 证据触发。 | 约 4–7 人日 | 直接回应「开始性能优化」；先建立稳定基线 / 包体归因再优化 | 移动端真实边界暂不动；C3 / 门禁需更长验证；若不做 B1 则窄屏问题保留 | 适合用户把性能列为首位；不替代 B1 |
| **方案 C（体验 / 视觉优先）** | B1 + B2（证据满足后实施）+ D1 + D2（用户决策后）+ E1 + E2（按 E1 选 2–3 项）。 | 约 6–12 人日（不含 D2 若改动默认 minimal 的重构） | 同时推进移动端、极简评估与视觉对标 | D2 改默认 minimal 风险高、需重冻结视觉 / 下游确认；审计与视觉项占容量大 | 仅在用户确认「极简默认视觉可调整」后考虑；不自动启动 |
| **方案 D（最小启动）** | B1 + C1 + E1（只读刷新）；D1 / C2 仅登记待后续。 | 约 3–5 人日 | 最快形成「有代码有基线」的闭环；范围最小 | 包体 / 极简审计仍悬置；性能优化仅到基线 | 若容量有限可先选 D，再追加 C2 / D1 |

**推荐理由**：用户要求「需求来自下游实际项目」「继续移动端、开始性能」「极简需评估、优先级低于下游」「视觉对标继续」；B1 是四条主线中**有明确下游使用 + 已有边界证据 + 可快速真实验证**的代码打磨项，C1 / C2 先建立可复算性能基线并对齐余量风险，D1 / E1 是低成本只读评估 / 对标，不改变默认视觉、不扩 API、不触碰未授权项；B2 / D2 / 可选 API / 条件项保持触发条件。

## 5. 待用户拍板（N1–N5）

| 编号 | 问题 | 推荐 | 备选 |
| :--- | :--- | :--- | :--- |
| **N1** | 下一阶段采用哪个组合与容量？ | **方案 A**（B1 + C1 + C2 + D1 + E1；约 5–9 人日），首波 B1 + C1 + E1，D1 / C2 并行审计 | B（性能优先）/ C（体验视觉优先，需确认 minimal 视觉）/ D（最小启动：B1 + C1 + E1） |
| **N2** | 移动端首批范围？ | **B1 先做**（`SelectButton` / `Slider` 窄屏边界并复核高使用面）；B2 先补页面级 / 模拟键盘证据，未确认不实现 | 只做 B1 / 直接先做 B2 证据采集 / 追加零使用组件（不推荐） |
| **N3** | 性能范围与门禁？ | C1 先校准基线 + C2 审计；C2 优化按发现另切小批；**性能门禁 / CI workflow 改动的方案另行批准** | 只做 C1 / C1+C2+C3 / 同时批准性能门禁接入（会改 workflow） |
| **N4** | 极简模式边界与动作？ | 仅授权 **D1 只读审计 + 方法报告**；明确「功能可用性 / 可访问性 / 布局 / 命中区 / 焦点不可削」；D2 改默认 minimal 不得默认启动，需另行裁定 | 暂不做 D1 审计 / 同时评估 D2 分级方案（需明确是否允许默认视觉变化） |
| **N5** | 对标范围与视觉打磨？ | **E1 刷新矩阵**（先钉定库清单与当前版本）；E2 等 E1 + 下游证据后选 2–3 项；无下游需求的纯对齐项继续 Backlog | 只做现有高使用组件 2–3 项视觉打磨 / 扩大对标库清单（需给清单） |

### 5.1 默认落定（不再重复询问）

- **Phase 69 既有裁定维持**：M2-2 不激活；可选 API 六项与 `Drawer` 视觉盒、B2 面板条件项、真机、RTL、`DatePicker.disabledDates`、Rating 其他形态、长尾 / `CommandMenu` 等继续留 Backlog / 条件项，不因本轮规划自动启动（如用户单独指定某项，另列设计与验收）。
- **发布**：`1.9.2` 未授权、不预排、不发布；发布须另行授权并完成发布门禁与窗口评估。
- **治理残余**：2027-01-01 月度 `deep` UI 审计未执行（调度 `enabled: false`，`lastDeepAudit = 2026-12-05`），`SEC-W01`（开发作用域 `glob@14.0.9`）为非阻断 open 告警；均按既有审计 / 安全流程另行安排，用户可单独指示提前处理，不因本草案默认启动。

## 6. 前置阻塞 / 等待下游反馈 / 外部条件

- **需要下游证据或复验（不假设满足）**：
  - `caomei-auth` UI-OBS-01（已修 `c5116bc1`）随下游升级后的真实浏览器复验；
  - B2 的 `Select` / `DatePicker` 面板 `visualViewport` 遮挡需要**页面级 / 模拟键盘 / 真机证据**，当前仅有 `keyboard-occlusion.e2e.ts` 锁定布局视口现状；
  - `momei` 页面级反馈与可选 peer `kernel`；`caomei-todo` B10 / 全屏 Dialog / 完整矩阵残余；`afdian-linker` 性能脚本空闲环境复测；`rss-impact-next` 无独立像素视觉基线；`local-super-agent` 正式身份 / remote（无 git remote）；
  - 7 家下游新的移动端 / 性能 / 样式覆盖反馈需专项回收（A1）。
- **需要用户明确授权 / 裁定**：方案组合与容量（N1）；B2 若需改变面板交互 / 触发条件（N2）；性能门禁 / CI workflow 改动；D1 执行后 D2 是否允许改变默认 `minimal` 外观；E1 对标库清单与版本；M2-2 激活（Phase 69 M2-1 已判定不满足低风险可验证条件，需单独授权 workflow 修改与真实 run）；`1.9.2` 发布与下一阶段登记（阶段编号由用户授权时按规范分配）。
- **外部条件 / 环境**：真机验收（iOS `dvh` / 触摸惯性 / OTP / 拖拽）与读屏需设备 / 外部反馈；稳定 runner / 空闲宿主环境用于性能基线与 `afdian-linker` TTFB 复测；2027-01-01 月度 `deep` 审计需启用 / 补跑调度。
- **审计 / 安全残余**：`SEC-W01`（`glob@14.0.9`，开发作用域 medium / low，非阻断）；`lastDeepAudit` 仍 2026-12-05；`nextAudit` 2027-01-08（周审计）；`findings` 既有 UI 项维持 verified；本轮不改 `audit-state.json`。

## 7. 验收口径与暂不纳入（草案）

- **本草案自身**：只读盘点与评估；不新开阶段、不分配编号、不改 `todo.md` 当前阶段 / `backlog.md` 裁决 / 代码 / API / 依赖 / `AGENTS.md`；不 push、不发布、不触发 workflow；文档门禁与独立 Review Gate 走 `docs/plan/drafts/` 批次规范。
- **候选进入阶段后的通用验收**：每项有下游实际证据或用户指定；公共 API 变更单独立项；UI 改动真实浏览器（`ui-validator`）验证；视觉基线变更按规程；性能预算 / 探针改动有前后对比与复算命令；极简模式默认外观变更需用户批准并完成下游影响评估；不伪造测试 / 不绕过门禁。
- **暂不纳入 / 维持等待**：M2-2 Compat 关键流 / 视觉实施；可选 API N9 / N4 / N10 / N11 / N2 / N3；`Drawer` 关闭按钮视觉盒（无触发）；面板 `visualViewport` 实施（B2，先证据）；真机验收；RTL；`DatePicker.disabledDates`；Rating 其他形态；`CommandMenu` 及其他长尾；`ContextMenu` / `Menubar` / `Picker` / `Calendar` 等零下游使用组件的纯对齐修复；`1.9.2` 发布；`AGENTS.md` 修改。

## 8. 证据索引

- 规划与审计：[2026-12-30 下一阶段规划评估](./2026-12-30-next-stage-planning.md)、[Phase 69 归档](../../design/governance/2026-12-30-phase69-archive.md)、[2027-01-01 周审计](../../design/governance/2027-01-01-weekly-audit.md)、[Backlog](../backlog.md)、[长期任务](../recurring.md)、[待办归档](../todo-archive.md)。
- 移动端：[移动端与响应式](../../guide/mobile.md)、[移动端就绪矩阵](../../guide/mobile-readiness.md)、[响应式设计](../../design/responsive.md)、[Phase 66 M4 记录](../../design/governance/2026-12-20-phase66-m4-mobile.md)、[Phase 67 M4-1 记录](../../design/governance/2026-12-21-phase67-m4-1-mobile-experience.md)。
- 性能：[测试规范 §6.4](../../standards/testing.md)、[Phase 53 移动性能探针](../../design/governance/2026-12-03-phase53-mobile-perf.md)、`scripts/release/mobile-perf-budget.json`、`test/e2e/mobile-perf.e2e.ts`、`dist` 2027-01-01 构建读数。
- 极简 / 样式：[主题与样式](../../design/theming.md)、[设计规范](../../design/design-spec.md)、[下游样式覆盖指引](../../guide/overriding-styles.md)、[Phase 61 M1-1 下游视觉反馈](../../design/governance/2026-12-10-phase61-m1-1-downstream-visual-feedback.md)、[Phase 61 M1-2 跨库视觉规则](../../design/governance/2026-12-10-phase61-m1-2-cross-library-visual-rules.md)、`src/styles/theme.css` / `field-shell.css`。
- 对标 / 差距：[Phase 60 M4-1 细节矩阵](../../design/governance/2026-12-09-phase60-m4-1-library-detail-comparison.md)、[Phase 60 M4-2 差异分流](../../design/governance/2026-12-09-phase60-m4-2-difference-triage.md)、[Phase 66 M3 库对照与缺口](../../design/governance/2026-12-20-phase66-m3-library-gap-inventory.md)、[Phase 63 分组虚拟列表性能](../../design/governance/2026-12-12-phase63-m5-3-grouped-e2e-perf.md)。
- 2027-01-01 下游只读快照与组件使用面：7 家本地仓库 `HEAD` / `package.json` / 应用源码（排除依赖、文档、测试与构建产物）；本草案不修改下游。
