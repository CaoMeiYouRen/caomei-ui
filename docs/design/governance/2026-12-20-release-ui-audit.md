# 发版前 UI 审计（1.9.0 窗口）：2026-12-20

## 1. 结论

- 本轮为 **1.9.0 发版前 UI 审计**（`standard` 深度），被测 revision `6f9df253ce6fe035318d3eaf2f30c94a2b98b3e6`。结论 **Pass**；未发现 blocker / warning，既有 `findings.blockers` / `findings.warnings` 均保持 `verified`。
- 覆盖构成：2026-12-18 周审计（`9eef7f6d`）之后至 `6f9df253` 的发布候选增量（Phase 66 M1 样式钩子 / M2 全局浮层 / M3 DataTable `tableStyle` 与 Rating 半星 24px / 迁移护航 4 批与迁移文档），并复核 1.8.0 发布说明/升级指南中的组件面。
- 深度边界：按 `standard` 定向矩阵执行，未执行 `deep` 全矩阵、真机与 Firefox/WebKit；未做人工审美复核，截图留证，以真实 Chromium 几何 / 计算样式 / 交互 / axe 为准（§5）。

## 2. 范围与基线

- 基线：`v1.8.0..6f9df253`（19 个提交）中的 UI 相关改动；前序参考 [2026-12-18 周审计](./2026-12-18-weekly-audit.md)、[2026-12-12 发版前 UI 审计](./2026-12-12-release-ui-audit.md)。
- UI 相关变更：`Select` / `AutoComplete` `required` 与 `aria-required`；`Dialog` `maximizable` / 最大化还原 / 安全区 / 17 语文案；`registerLocale` 运行期响应与 `LanguageSwitcher` 默认候选刷新；`--caomei-z-global` 全局浮层档位；`DataTable` `tableStyle`；`Rating` 半星单目标 24px 命中区；`theme.css` 派生钩子根声明修复（MultiSelect max-width 跟随 select）；迁移/PrimeVue/Vuetify 指南与组件页文档。
- 入口 / 产物：`pnpm docs:build` 构建产物 + `vitepress preview --port 4175`；组件夹具 `test/e2e/fixtures/migration-features.html` + Vite `4502`；真实 Chromium（`--no-sandbox --disable-dev-shm-usage --no-zygote`，`reducedMotion: 'reduce'`）。

## 3. 覆盖矩阵与实测

| 面 | 矩阵 / 实测 | 结论 |
| :--- | :--- | :--- |
| 文档页（zh/en） | `select` / `auto-complete` / `dialog` / `locale` / `vuetify-migration` 中英 + `rating` / `data-table` 中文；1440×900 / 834×1024 / 390×844 × light / dark，共 72 格 | 横向溢出 0 / console error 0 / pageerror 0 / HTTP ≥400 0；标题与 `.vp-doc` 均渲染 |
| axe（WCAG 2 A/AA + 2.1 A/AA） | 5 个关键页 × zh/en × 1440 light / 390 dark，共 20 次 `.vp-doc` 扫描 | 违规 0；覆盖 color-contrast / aria / label 等规则 |
| Select / AutoComplete required | 夹具 1440 / 834 / 390 × light / dark 共 6 格 | Select 触发器与 AutoComplete 输入 `aria-required="true"`；隐藏 `select[name=fruit]` / `input[name=tag]` 均带 `required`；`form.checkValidity()` = false；FormItem 关联名「水果 *」 |
| Dialog maximizable | 夹具 6 格 | 内容与遮罩包围盒 = 视口（1440×900 / 834×1024 / 390×844），x=0、y=0；最大化按钮 `aria-label` 最大化→还原、最大化态 `aria-pressed="true"`（还原态 `aria-pressed="false"` 由单测覆盖）；还原后事件计数 `1 / 1`；无横向溢出 |
| registerLocale 运行期响应 | 临时探针 6 格（1440 / 834 / 390 × light / dark） | 注册前 `zh-CN｜清除`，点击 `registerLocale('ja-JP', jaJP)` 后更新为 `ja-JP｜クリア`；console/pageerror 0；LanguageSwitcher 默认候选刷新由单测覆盖 |
| 宿主稳定性 | Dialog 最大化态 + 非模态经典滚动条 e2e | 遮罩覆盖完整视口、fixed 面板宽匹配视口 / `clientWidth`、无横向溢出；`migration-features.e2e.ts` 12 passed；滚动锁释放由既有单测 / 发版前 CI 回归承担，本轮未以该 e2e 专门断言 |
| Phase 66 定向 e2e | `rating.e2e.ts` + `overlay-layers.e2e.ts`（desktop） | 10 passed；覆盖 Rating 命中区 / 半星与嵌套 Dialog / 三层模态 + 全局档位 |
| 视觉回归 | `pnpm test:visual` | 73 passed；基线与 1.8.0 后未发布 UI 变更逐像素比对通过 |
| 文档构建 | `pnpm docs:build` | 构建成功；交付页与指南均产出 |

### 3.1 axe / 截图与原始证据

- 原始报告：`test-results/ui-audit/2026-12-20/report.json`；运行脚本 `test-results/ui-audit/2026-12-20/run-audit.mjs`（含临时 locale 探针 `audit-locale-probe.*`）；截图 84 张位于 `test-results/ui-audit/2026-12-20/screens/`（文档 72 + Dialog 夹具 6 + Locale 探针 6）。
- 其他日志：`run.log`、`phase66-e2e.log`、`migration-features-e2e.log`、`visual.log`、`docs-build.log`。
- 复跑：`pnpm docs:build && node test-results/ui-audit/2026-12-20/run-audit.mjs`（需按脚本启动 preview 4175 / fixture vite 4502，临时探针复制到 `test/e2e/fixtures/` 后复跑）。

## 4. 静态审查与兼容性

- `Select` / `AutoComplete`：`required` 默认 false，新增 `aria-required` 与隐藏原生控件 required；`allowEmptyValue` + `required` + `name` 时开发期告警；既有默认行为不变。
- `Dialog`：`maximizable` 默认 false；最大化宽度 `100%`（非 `100vw`）、叠加 `--caomei-safe-area-*`；关闭 / 关闭 prop 静默复位不抛事件；`showHeader=false` 隐藏按钮；新增 `maximize` / `unmaximize` 仅在按钮切换触发；17 语键与 built-in icons 完整。
- `registerLocale`：`caomeiLocales` 公开形态保持普通对象，内部版本号驱动 `provideLocale` 的文案与语言码 computed；原型链键保护保持不变；SSR 单测覆盖并发 ja/zh 隔离。
- 主题 / 浮层 / DataTable / Rating：本轮全量单测覆盖 Phase 66 对应单测，定向 e2e（Rating + overlay-layers）见 §3，其余由全量单测 / 视觉回归 / CI 承担；迁移文档明确 `required` / `maximizable` / `--caomei-z-global` / 运行期 `registerLocale` 为下一版本（1.9.0）能力、1.8.0 未包含。
- 无未解决 blocker / warning；`audit-state.json` 发布阻断 findings 均为 `verified`。

## 5. 未覆盖边界

- 未执行 `deep` 全矩阵：320 / 360 / 1024 / 1536 / 1920 视口、RTL、全部组件逐页截图、全部主题预设组合、`prefers-reduced-motion` 双上下文（视觉回归在 `reducedMotion: 'reduce'` 下执行）。
- 未执行全量 E2E 105 个 spec；本轮执行 migration-features（12）、rating + overlay-layers（10）与全量视觉基线（73），其余由发版前 CI / 周回归承担。
- 未做真机（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 读屏）与下游页面集成回归；未覆盖 Firefox / WebKit。
- 文档页 axe 仅覆盖 5 个关键页的中英 × 1440 light / 390 dark；未覆盖全站其余页面与所有暗色组合。
- 截图为本轮几何 / 样式 / 交互证据留存，未进行人工审美确认；结论以计算样式与 axe 判定，视觉美观度需人工复核截图。

## 6. 证据与状态

- 原始证据目录（gitignored）：`test-results/ui-audit/2026-12-20/`。
- 机读状态：`lastUiAudit` 与 `lastReleaseUiAudit` 更新为 `2026-12-20` / `standard` / `pass` / `6f9df253`；`findings` 不变；`nextAudit` 维持 `2026-12-25`。
- 同期质量证据：发版前 `pnpm verify:release`（含全量单测 / 覆盖率 / build / docs / governance）与 CI 结果另行留痕；功能实现与定向 Review Gate 记录见 [2026-12-20 迁移护航记录](./2026-12-20-afdian-rss-migration-support.md)（不替代 verify:release 日志）。
