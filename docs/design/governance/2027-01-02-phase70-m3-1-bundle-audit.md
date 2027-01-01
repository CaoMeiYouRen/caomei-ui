# Phase 70 M3-1（C2）：包体与按需加载审计（只读）

- **时间**：2027-01-02
- **条目**：Phase 70 M3-1（C2 包体与按需加载审计：只读审计，不实施优化）
- **依据**：[Phase 70 登记批次](./2027-01-02-phase70-registration.md) §2；[2027-01-01 下一阶段规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md) C2；`package.json` / `dist/` / `scripts/release/**`
- **边界**：只读审计（`pnpm build` 产物 + 现有守卫脚本读数）；**不改构建配置 / 依赖 / 公共 API / 导出契约 / 组件代码 / 下游**；不实施优化（需另批 + 用户授权）；不 push / 发布。

## 1. 构建与总量（2027-01-02 03:05 +08 构建产物 `dist/`，组件源码树等同 B1 提交 `37da3be8`；审计记录验证时 HEAD `05ed0cb9`，`05ed0cb9` 未改 `src/components/**` / 样式源码；`pnpm build` exit 0）

| 项 | 读数 | 预算 / 余量 |
| :--- | --: | :--- |
| `dist` JS（gzip，全部 263 个 `.js`） | **411.1 KB** | ≤ 430 KB；余 **18.9 KB（4.4%）** |
| `dist` CSS（gzip，全部 175 个 `.css`） | **149.3 KB** | ≤ 160 KB；余 **10.7 KB（6.7%）** |
| `dist` 整库 gzip 合计（JS + CSS） | 560.4 KB | —（整库口径，非单个消费方首屏） |
| 组件模块数 / 样式块 | 106 个组件目录 / 175 个 CSS 文件 | — |
| 重复 CSS 内容分组（同 hash） | **0 组** | — |

> 口径：`check:mobile-perf` 的 `bundle` 读数为 `dist/**/*.{js,css}` 逐文件 gzip 后求和（Node zlib 默认级别 6；**KB = 1024 B**，保留 1 位小数），与 `scripts/release/mobile-perf-budget.json` 同源；**不是**任一消费方的实际首屏包体。

## 2. 贡献 Top（gzip，单文件 / 组件组）

| 排名 | JS 单文件（gzip） | 组件组（目录内 JS+CSS 合计 gzip） | CSS 单文件（gzip） |
| :-: | :--- | :--- | :--- |
| 1 | `data-table.js` **14.5 KB** | `_shared` **29.8 KB**（`dist/components/_shared` 19.4 + `dist/_shared` 10.4） | `data-table…css` **3.8 KB** |
| 2 | `auto-complete.js` **6.9 KB** | `data-table` **20.1 KB** | `styles/index.css` **3.7 KB**（theme + base） |
| 3 | `date-picker.js` **6.0 KB** | `date-picker` **16.6 KB** | `button…css` **3.7 KB** |
| 4 | `image.js` **5.8 KB** | `time-picker` **13.4 KB** | `toast…css` 2.6 KB |
| 5 | `multi-select.js` **5.7 KB** | `dropdown-menu` **11.1 KB** | `image…css` 2.6 KB |
| 6 | `combobox.js` **5.6 KB** | `select` **10.2 KB** | `time-picker…css` 2.6 KB |
| 7 | `tour.js` **5.4 KB** | `auto-complete` **10.0 KB** | `select…css` 2.3 / 2.1 KB |
| 8 | `select.js` **4.8 KB** | `tooltip` **9.7 KB**、`stepper` 9.7、`color-picker` 9.1 | `drawer…css` / `message…css` 2.0 KB |
| 9–12 | `time-picker.js` 4.7、`form-item.js` 4.6、`_shared/open-state-inert.js` 4.5、`file-upload.js` 4.2 | `multi-select` 8.8、`image` 8.4、`chart` 8.3、`toolbar` 8.2、`tour` 8.0、`form` 7.9 | 其余 CSS 单文件 ≤ 2.0 KB |

- **`_shared`（合计 29.8 KB gzip，分两目录）**：① `dist/components/_shared`（17 文件，19.4 KB）——`option.js` 2.6 KB、`use-wheel-column.js` 2.3 KB、`use-open-state-isolation.js` 2.1 KB、`use-root-theme.js` 1.6 KB、`panel-idref.js` 1.5 KB、`use-label-attrs.js` / `passthrough.js` 各 1.1 KB 等；② `dist/_shared`（6 文件，10.4 KB）——`open-state-inert.js` 4.5 KB、`use-swipe-gesture.js` 2.0 KB、`overlay-layer.js` 1.9 KB、`use-visual-viewport-height.js` 0.9 KB 等。为多组件共同依赖，非每组件重复复制，按组件/路由由消费方打包器去重。
- **CSS**：175 个文件、0 重复内容组；`styles/index.css`（25,620 B raw / 3.7 KB gzip）含主题 token 与基础层，`check:resolver` 断言按需入口只注入「基础层一份 + 引入组件样式」且未引入组件样式（`.caomei-tag`）不混入。
- **依赖与可选 peer 隔离**：`echarts` / `vue-echarts` / `md-editor-v3` / `@nuxt/kit` 为可选 peer（`peerDependencies`，未进运行时依赖）；`@lucide/vue` 仅集中在 `dist/icons/internal-icons.js`（31 个静态命名图标导入；**注意**：独立 Vite 根入口单组件构建实测仍保留全部图标——映射对象经 `Object.freeze` 并以语义名动态访问，摇树不消除，见 §3 / §4 观察项）；`qrcode` 为直接依赖，但 `check:qrcode-treeshake` 负向 + 正向 fixture 验证「不使用 `CaomeiQRCode` 时产物不含 qrcode 内核、使用时仅进入异步 chunk」。

## 3. 按需 / 树摇路径核对

- **导出面**：`package.json` exports 共 20 键：根入口 `.`、`theme.css`、15 个 locale 子路径、`resolver`、`nuxt`、`package.json`；根 `dist/index.js` 为 barrel（导入全部组件与 `styles/index.css`），组件按子目录独立模块（`dist/components/<name>/<name>.js` + scoped CSS）。
- **已有机检**：`check:build`（38 exports 产物齐全、入口可加载、locale 与导出同源且未被静态引入）、`check:resolver`（按需注入生效、基础层一份、未引入组件样式不混入）、`check:nuxt`、`check:qrcode-treeshake` 均通过。
- **审计观察（均只记录、不改）**：
  1. 现有 qrcode 守卫验证的是**根入口 import** 下 `qrcode` 内核的 JS 摇树；**未断言**根入口场景未使用组件的 CSS 是否会被一并带入（`sideEffects: ['**/*.css']` 下 CSS 副作用导入的摇树行为依赖打包器），也未量化单组件消费方的真实首屏包体。建议后续（非本轮）用消费方 fixture 补一条「根入口仅用 Button 时产物 CSS 不含未引入组件样式」的断言或改用 resolver 的按需路径。
  2. `@lucide/vue` 图标映射集中在 `dist/icons/internal-icons.js`（31 个命名图标），独立 Vite 根入口单组件构建实测仍保留全部图标（`Object.freeze` 映射 + 动态访问），**不可视为可被消费方摇树**；若未来要降体积，需评估按图标拆分 / 虚拟模块等方案（会动公共导出面，**本轮不做**）。
  3. 本轮不改任何构建 / 导出 / 守卫。

## 4. 优化候选评估（只读建议，均未实施）

| 候选 | 证据 | 收益 | 风险 / 成本 | 建议 |
| :--- | :--- | :--- | :--- | :--- |
| 根入口 barrel 拆分为更细子路径 / 推荐 resolver 按需入口 | `dist/index.js` 导入全部组件与 `styles/index.css`；resolver 路径已验证按需 CSS | 减少根入口消费方的首屏 JS/CSS | 需保证公共导出兼容 / 文档指引；改 exports 属公共契约 | **不本轮实施**；以文档推荐 resolver 为主，如需改默认入口另立 API/兼容评估 |
| `data-table.js`（14.5 KB gzip）内部分层 / 按需子能力 | 最大单文件，涵盖排序 / 选择 / 分组 / 虚拟化 / 列宽等 | 可能降低 DataTable 页面首屏 | 高复杂度、公共 API/测试/视觉面大；当前预算仍达标 | **暂不优化**；先在实际消费方测真实包体收益再评估 |
| CSS 按组件拆分进一步压缩 | 175 个文件、无重复 hash；最大单文件 3.8 KB | 有限 | 改样式产出结构风险大于收益 | **不优化** |
| 可选依赖归位（如 `@vavt/cm-extension` 仅富文本使用） | `@vavt/cm-extension` 在 `src` 仅 rich-text-editor 相关引用；当前列为常规 `dependencies` | 未使用富文本的消费方可减少传递依赖声明 | 改依赖分类属发布面变更、需兼容与下游验证 | **记为观察项**，不自动改；若未来用户在发布/依赖治理中裁定再评估 |
| `@lucide/vue` 图标集合（31 个）不摇树 | 独立 Vite 单组件构建仍保留全部图标（见 §3 观察 2） | 若可按需只带使用到的图标，可减首屏 JS | 会动内部图标映射 / 公共导出兼容与 `provideIconOverrides` 契约 | **记为观察项**，不自动改 |
| 消费方级 bundle 测量（非整库 gzip） | 现有预算为整库总量；下游 `momei` / `afdian-linker` 有独立应用预算 | 更贴近真实首屏 | 需额外 fixture / 稳定门禁；C5 未授权 | 建议 C3 / 后续性能批次覆盖，**本轮不做** |

**结论**：当前整库 gzip 在预算内（JS 余 4.4% / CSS 余 6.7%）；未见重复样式或明显重复依赖；最大贡献为 `data-table` 与 `_shared`，但降体积需消费方级数据与兼容评估，**本轮不实施优化、不改构建 / 依赖 / 导出**；如需优化，按建议另开批次并经用户批准。

## 5. 验证

- `pnpm build` exit 0；`pnpm -s check:build`、`check:resolver`、`check:nuxt`、`check:qrcode-treeshake` 通过（见任务回执）。
- `dist` 为 2027-01-02 03:05 +08 构建产物；其 mtime 早于后续文档提交 `5adef723`（03:36），组件与样式源码自 `37da3be8`（02:53）起未再改动，读数与当前源码树一致。
- `pnpm -s check:mobile-perf` 的 bundle 读数（构建时复算）JS 411.1 / CSS 149.3 KB，与 §1 及独立复算一致。
- 本批为只读审计：未改代码 / 配置 / 依赖 / 导出 / 下游；未 push / 发布。
- 未覆盖：消费方级 bundle / 路由拆包实测；`@lucide/vue` 图标摇树仅以独立 Vite 单组件构建抽样（未跑全量组件组合）；Mantine 等非 Vue 库不涉及；未对 `dist` 做字节级逐模块归因（仅 top 文件 / 组件组统计）；未测 Base64 / 字体等资源（本库无内置字体资源）。

## 6. Review Gate

见独立 Review Gate 工件 `artifacts/review-gate/2027-01-02-phase70-m3-1-c2-bundle-review.md`（结论以工件为准）。

## 7. 提交与载体

- 本条目独立本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`、`docs/plan/todo.md`（M3-1 已交付、M3 1 / 1 已闭环）。
