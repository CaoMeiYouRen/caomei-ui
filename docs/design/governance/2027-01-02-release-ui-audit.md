# 发版前 UI 审计（1.9.2 候选窗口）：2027-01-02

## 1. 结论

- 本轮为 **1.9.2 候选发版前 UI 审计**（`standard` 深度），被测 revision `6b44abe33151a34b832f64b908d990e396743571`（`origin/master`，2027-01-02）。结论 **Pass**；未发现 blocker / warning，既有 `findings` 状态不变（`UI-B01` / `UI-B02` / `UI-W01` ~ `UI-W05` 维持 `verified`；`SEC-W01` 为安全项，见 [2027-01-01 周审计](./2027-01-01-weekly-audit.md)）。
- 覆盖构成：`v1.9.1..6b44abe3` 的 UI 相关源码改动为 `FormItem` 标签点击跳过隐藏控件（`c5116bc1`）、`SelectButton` ≤768 长标签折行与 `Slider` 窄容器轨道最小宽收敛（`37da3be8`，配套契约测试 / E2E / 文档见 `24e8629e`），以及运行时依赖 `reka-ui` 2.12.0 → 2.13.1（`4e48e782`，影响 Tabs 键盘导航等 primitive 行为）；`tabs.test.ts` 仅测试时序适配。源码级 `consumer-impact` 差分（对照 `v1.9.1` 源码树）components / props / events / slots / tokens / classNames 均 **0 变化**；未更新任何视觉基线。
- 深度选择依据：本轮改动面 = 表单组件语义（`FormItem` 标签聚焦）+ 响应式窄屏样式（`SelectButton` / `Slider`）+ 运行时依赖行为复核（`reka-ui` 2.13.1），属[审计规范](../../standards/audit.md) §3 的「页面 / 表单 / 响应式」档，非排版 / 主题 / 设计系统级改动，故取 `standard`、未取 `deep`。深度边界：按 `standard` 定向矩阵执行，未执行 `deep` 全矩阵、真机与 Firefox / WebKit；未做人工审美复核，截图留证，以真实 Chromium 几何 / axe / 交互 / 视觉基线为准（§5）。

## 2. 范围与基线

- 基线：`v1.9.1`（tag 指向 `e21a866a`，2026-12-26 发布）→ 候选 `6b44abe3`（2027-01-02，27 个未发布提交）；前序 [2027-01-01 周审计](./2027-01-01-weekly-audit.md)（基线 `4e48e782`）、[2026-12-26 发版前 UI 审计](./2026-12-26-release-ui-audit.md)。
- UI 相关源码改动：`src/components/form/form-item.vue`（`resolveControl()` 跳过 `aria-hidden` / `hidden` / `inert` 的隐藏控件）、`src/components/form/types.ts`（JSDoc）、`src/components/select-button/select-button.vue`（`≤768` 根 `max-width: 100%` + 选项 `min-width: 0` / `max-width: 100%` / `white-space: normal` / `overflow-wrap: anywhere`）、`src/components/slider/slider.vue`（水平默认 `min-width: var(--caomei-slider-min-width, min(120px, 100%))`）；新增测试 `form-item-label-focus.test.ts`、`select.required.test.ts`、`contracts/mobile-narrow-boundary.test.ts` 与响应式 / Form E2E 用例。无 props / events / slots 增删、无 `--caomei-*` token 或 `caomei-*` 类名增删。
- 入口 / 产物：`pnpm build` + `verify:build`（`check:build` / `check:resolver` / `check:nuxt` / `check:qrcode-treeshake` / `docs:build`）在 `6b44abe3` exit 0；`vitepress preview docs --port 4177`；真实 Chromium headless（`--no-sandbox --disable-dev-shm-usage --no-zygote`，`deviceScaleFactor: 1`，`reducedMotion: 'reduce'`）。

## 3. 覆盖矩阵与实测

| 面 | 矩阵 / 实测 | 结论 |
| :--- | :--- | :--- |
| 文档 / 组件页 | `/components/form`、`/en-US/components/form`、`/components/select`、`/components/select-button`、`/components/slider`、`/components/tabs` × 1440×900 / 390×844 × light / dark = **24 格** | 横向溢出 **0 / 24**；console error / pageerror / HTTP ≥ 400 **0 / 24**；`.vp-doc` 均渲染；亮 / 暗切换生效（body 背景 light `rgb(255, 255, 255)` / dark `rgb(27, 27, 31)`，暗色 `html.dark` 全命中）；页面 H1 均非空 |
| axe | 24 次 `.vp-doc` 扫描（WCAG 2 A/AA + 2.1 A/AA，含 color-contrast） | 违规 **0**；对比度结论以 axe 0 违规为准 |
| 视觉回归 | `pnpm -s test:visual`（`6b44abe3`） | **73 passed（5.3m）**；未更新 `test/visual/__screenshots__/**`，无基线漂移 / 未重采；`[CaomeiChart] 未找到可选依赖 vue-echarts` 为夹具未装可选 peer 的既有环境提示，非漂移 |
| 定向 E2E | `pnpm exec playwright test test/e2e/form.e2e.ts --project=desktop`（`6b44abe3`） | **7 passed（25.0s）**，含 FormItem 标签点击聚焦可见 Select 触发器（非隐藏原生 `select`）与纵向节奏契约 |
| 窄屏边界（关联证据） | B1 代码提交 `37da3be8` / 文档提交 `24e8629e` 记录（源码自 `37da3be8` 起未再改） | 修复前 mobile-320 复现 Slider 根 120 > 容器 100、SelectButton 根 460 / section 272；修复后定向 mobile-320 23 passed（2 skipped）、responsive 全 9 project **213 passed / 12 skipped**、`capture:styles` 420 项 0 差异；本轮未重跑 `capture:styles`（源码未改、`test:visual` 已在本 HEAD 重跑） |
| 消费方可见面 | `diff-consumer-impact` 对照 `v1.9.1` 源码树 | components / props / events / slots / tokens / classNames 变更均 0；summary `breaking 0 / additive 0 / changed 0` |

- 证据（gitignored）：`test-results/ui-audit/2027-01-02-release/`（`run-audit.mjs`、`report.json`、`summary.json`、`screens/` 24 张）；日志 `/tmp/opencode/p70-release/ui-audit.log`、`test-visual.log`、`e2e-form2.log`、`consumer-impact2.json`。

## 4. 静态审查与兼容性

- `FormItem`：标签点击解析可见控件（跳过 `aria-hidden="true"` / `hidden` / `inert` 自身或祖先），修复 `Select` 必填场景点击标签聚焦隐藏原生 `select` 的问题（`caomei-auth` UI-OBS-01 上游修复）；既有 `labelFocus` 契约与文档同步；无 API 变更。
- `SelectButton` / `Slider`：窄屏容错为纯样式收敛（桌面 >768 保持单行等宽；Slider 仅在容器更窄时收缩最小宽），不改变 props / 事件 / 类名 / 变量名；`capture:styles` 420 项 0 差异与 `test:visual` 73 passed 支持无桌面漂移。
- `reka-ui` 2.13.1：2027-01-01 周审计已逐条核对上游行为变更（NumberField / Combobox / Escape / DateField / Tabs）；本轮真实按键 / 交互与 E2E 通过。
- 无未解决 blocker / warning；`audit-state.json` 发布阻断 findings 均为 `verified`。

## 5. 未覆盖边界

- 未执行 `deep` 全矩阵：320 / 360 / 768 / 1024 / 1536 / 1920 视口、RTL、全部组件逐页截图、全部主题预设组合、17 语言逐页。
- 未执行真机（iOS `dvh` / 触摸惯性 / 软键盘 / 读屏）与 Firefox / WebKit 本轮复核；未执行全量 E2E 9 project（由官方 Weekly Regression 覆盖，本轮已对其最终 HEAD 触发手动 run，见 [2027-01-02 发布预备](./2027-01-02-release-readiness.md)）。
- 文档页 axe 仅覆盖上表 6 页 × 4 组；其余文档页由 `docs:check` / 构建链接检查覆盖。
- 本轮未重复 `capture:styles` 与 responsive 全量 E2E（源码自 `37da3be8` 起未改，2027-01-02 B1 记录已取证）；不把未重跑面写作本轮新实测。

## 6. 证据与状态

- 原始证据（gitignored）：`test-results/ui-audit/2027-01-02-release/`。
- 复跑：`HEAD_SHA=6b44abe33151a34b832f64b908d990e396743571 node test-results/ui-audit/2027-01-02-release/run-audit.mjs`。
- 机读状态：`lastReleaseUiAudit` 更新为 `2027-01-02` / `standard` / `pass` / `6b44abe33151a34b832f64b908d990e396743571` / 本记录；`lastUiAudit`、`lastSecurityAudit` 保持 `2027-01-01` 周审计；`lastDeepAudit` 维持 `2026-12-05`；`nextAudit` 保持 `2027-01-08`；`findings` 不变；`pnpm check:audit-gate` 通过。
