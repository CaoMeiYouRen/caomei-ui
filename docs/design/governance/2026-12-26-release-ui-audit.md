# 发版前 UI 审计（1.9.1 候选窗口）：2026-12-26

## 1. 结论

- 本轮为 **1.9.1 候选发版前 UI 审计**（`standard` 深度），被测 revision `ff7324cecdd9b1158f0d96a4b1300e42074f284b`。结论 **Pass**；未发现 blocker / warning，既有 `findings` 保持 `verified`。
- 覆盖构成：`v1.9.0..ff7324ce` 的 UI 相关改动为 Button `reduced-motion` 加载指示（`beb4415e`）、DataTable `setPageSize` 双 `page` 修复（`9747cf5b`）及对应测试 / 文档 / Compat 文档；源码级 `consumer-impact` 差分 props / events / slots / tokens / classNames 均 0 变化；无视觉基线更新。
- 深度边界：按 `standard` 定向矩阵执行，未执行 `deep` 全矩阵、真机与 Firefox / WebKit；未做人工审美复核，截图留证，以真实 Chromium 几何 / 计算样式 / 交互 / axe 为准（§5）。

## 2. 范围与基线

- 基线：`v1.9.0`（tag 指向发布提交 `14882d56`，2026-12-20）→ 候选 `ff7324ce`（2026-12-26，50 个未发布提交）；前序 [2026-12-26 周审计](./2026-12-26-weekly-audit.md)（基线 `9b381b1e`）、[2026-12-20 发版前 UI 审计](./2026-12-20-release-ui-audit.md)。
- UI 相关源码改动：`src/components/button/button.vue` / `button.test.ts`、`src/components/data-table/data-table.vue` / `data-table.pagination.test.ts`（仅行为 / 测试，无 props / types / 样式 token / 类名变化；`src/**/types.ts` 与 `src/index.ts` 未改）。
- 入口 / 产物：`GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release` 在 `ff7324ce` exit 0（构建 `dist` 与 `docs/.vitepress/dist`）；`vitepress preview docs --port 4176`；真实 Chromium headless（`--no-sandbox --disable-dev-shm-usage --no-zygote`，`reducedMotion: 'reduce'`）。

## 3. 覆盖矩阵与实测

| 面 | 矩阵 / 实测 | 结论 |
| :--- | :--- | :--- |
| 文档 / 组件页 | `/guide/release`（zh/en）、`/plan/todo`、`/plan/drafts/2026-12-25-round2-plan-b-preassessment`、`/plan/archive/todo-archive-phases-68`、`/components/button`、`/components/data-table` × 1440×900 / 390×844 × light / dark = 28 格 | 横向溢出 0 / 28；console error / pageerror / HTTP ≥ 400 0 / 28；`.vp-doc` 均渲染；亮 / 暗切换生效（body 背景 light `rgb(255, 255, 255)` / dark `rgb(27, 27, 31)`，暗色 `html.dark` 全命中） |
| axe | 28 次 `.vp-doc` 扫描（WCAG 2 A/AA + 2.1 A/AA，含 color-contrast） | 违规 0；对比度结论以 axe 0 违规为准 |
| 观察 | `/plan/archive/todo-archive-phases-68` 4 格自动 H1 检查为空 | 归档页以 `## Phase 68：…`（H2）起标题、H2/H3 结构完整，属内部归档页形态，非缺陷 |
| 视觉回归 | `pnpm -s test:visual`（基线 `9b381b1e`；`9b381b1e..ff7324ce` 仅 3 个审计文档 / 状态文件变化） | 73 passed（6.9m）；未更新 `test/visual/__screenshots__/**`，无基线漂移 / 未重采 |
| 消费方可见面 | `diff-consumer-impact` 对照 `v1.9.0` 源码树 | components / props / events / slots / tokens / classNames 变更均 0；summary `breaking 0 / additive 0 / changed 0` |

- 证据：`test-results/ui-audit/2026-12-26-release/`（`run-audit.mjs`、`report.json`、`summary.json`、`run.log`、`revision.txt`、`screens/` 28 张）；视觉日志 `/tmp/opencode/20261226-weekly-test-visual.log`；消费方清单 `/tmp/opencode/20261226-consumer-impact2.json`。

## 4. 静态审查与兼容性

- `DataTable`：`setPageSize` 非受控分页时父级 `v-model:rows` 同值回写不再二次触发 `page`；外部真实 `rows` / `totalRecords` 变更与钳位保持；新增分页测试 `data-table.pagination.test.ts`；props / types 未改。
- `Button`：`prefers-reduced-motion: reduce` 下加载指示改为静态虚线环 + 中心点，保留 `aria-busy` 与禁用语义；普通模式动画与尺寸不变；props / types 未改。
- 无未解决 blocker / warning；`audit-state.json` 发布阻断 findings 均为 `verified`。

## 5. 未覆盖边界

- 未执行 `deep` 全矩阵：320 / 360 / 1024 / 1536 / 1920 视口、RTL、全部组件逐页截图、全部主题预设组合、全站双上下文。
- 未执行全量 E2E（9 project）、`test:e2e:gallery` / `capture:styles`；未做真机（iOS `dvh` / 触摸惯性 / OTP / 读屏）与下游页面集成回归。
- 文档页 axe 仅覆盖上表 7 页 × 4 组；其余文档页由 `docs:check` / 构建链接检查覆盖。
- `test:visual` 在 `9b381b1e` 执行，`ff7324ce` 仅新增审计文档 / 状态 / 索引（`src`、`test/visual` 均无变化），未重复执行；不宣称覆盖 `ff7324ce` 之外的未提交变更。

## 6. 证据与状态

- 原始证据（gitignored）：`test-results/ui-audit/2026-12-26-release/`。
- 复跑：`HEAD_SHA=ff7324cecdd9b1158f0d96a4b1300e42074f284b node test-results/ui-audit/2026-12-26-release/run-audit.mjs`。
- 机读状态：`lastReleaseUiAudit` 更新为 `2026-12-26` / `standard` / `pass` / `ff7324cecdd9b1158f0d96a4b1300e42074f284b` / 本记录；`lastUiAudit` / `lastSecurityAudit` 保持 `2026-12-26` 周审计；`nextAudit` 保持 `2027-01-01`；`findings` 不变；`pnpm check:audit-gate` 通过。
