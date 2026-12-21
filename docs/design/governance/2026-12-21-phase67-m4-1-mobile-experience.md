# Phase 67 M4-1：1.9.0 移动端体验回归与确认问题小修

- **时间**：2026-12-22
- **条目**：Phase 67 M4-1（1.9.0 移动端体验回归与确认问题小修）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[2026-12-21 下一阶段规划草案](../../plan/drafts/2026-12-21-next-stage-planning.md) M4-1
- **边界**：真实 Chromium / axe 覆盖 1.9.0 新能力与触摸密度/24px 命中区；不做真机验收、不纳入 M4-2 面板 `visualViewport` 重定位（D2）、不改生产组件源码、不发布/不 push

## 1. 回归范围与证据

- **审计脚本**：`test-results/ui-audit/2026-12-22-m4/run-audit.mjs`（gitignored）；原始数据 `report.json` / `summary.json`，截图 12 张（6 个夹具格 + 6 个 locale 探针格）`screens/`；运行日志 `/tmp/opencode/m4-audit3.log`。
- **规范视口 / 主题**：`1440×900`、`834×1024`、`390×844` × `light` / `dark`，`reducedMotion: 'reduce'`，真实 Chromium（`--no-sandbox --disable-dev-shm-usage --no-zygote`）。
- **探针**：`test/e2e/fixtures/migration-features.html`（Select/AutoComplete `required`、Dialog `maximizable`、非模态 Dialog、axe）；临时 `audit-locale-probe.html` 仅用于运行期 `registerLocale` 回归，运行后已从 fixtures 删除（副本保留在 `test-results/ui-audit/2026-12-22-m4/`）。

| 面 | 覆盖 | 实测结果 |
| :--- | :--- | :--- |
| Select / AutoComplete `required` | 6 格（3 视口 × 明暗） | 选择触发器 / 输入框均 `aria-required="true"`；隐藏 `select[name=fruit]` 与 `input[name=tag]` 均带 `required`；`form.checkValidity()` = false；标签「水果 *」；无 console.error / pageerror / HTTP≥400 |
| Dialog `maximizable` | 6 格 | 最大化后内容与遮罩包围盒 = 视口（1440×900 / 834×1024 / 390×844），x=0、y=0；`aria-label` 最大化→还原、最大化态 `aria-pressed="true"`；还原后事件 `1 / 1`；无横向溢出；无错误 |
| `registerLocale` 运行期响应 | 6 格（临时探针） | 注册前 `zh-CN｜清除`；点击 `registerLocale('ja-JP', jaJP)` 后 `ja-JP｜クリア`；无错误 |
| axe（WCAG 2 A/AA + 2.1 A/AA） | 夹具 `main` 6 格 | **违规 0**（发现并修正测试夹具宿主缺少明暗背景，详见 §2） |
| 触摸密度 / 24px 命中区 | E2E `density` / `hit-target` / `rating` / `migration-features`，desktop + tablet + mobile | **63 passed**（含触摸密度轴可逆、24px 不可见命中区、P0/P1/P2/Combobox/DataTable 分组命中区、Rating 整星/半星，以及 required/maximizable E2E） |

## 2. 确认问题与最小修复

- 首轮 axe 在 dark 主题的 3 个视口均报告 `color-contrast`（2 个节点：`#v-0-label`、`#v-2-label`，前景 `#f5f5f5` / 背景 `#ffffff`，1.09:1）。
- 根因：审计夹具页 `test/e2e/fixtures/migration-features-app.vue` 的 `.validation-page` 只设置布局样式，没有把 `--caomei-color-bg` / `--caomei-color-text` 应用到宿主容器；切换 `dark` 后组件文本变浅而宿主背景仍为默认白色。实际文档站与使用方主题会提供深色页面背景；该失败属**审计夹具宿主样式缺失，不是 1.9.0 组件回归**。
- 最小修复（仅测试夹具）：`.validation-page` 增加 `box-sizing: border-box`、`min-height: 100vh`、`background: var(--caomei-color-bg)`、`color: var(--caomei-color-text)`；复跑 6 格 axe **0 违规**，`migration-features.e2e.ts` desktop/tablet/mobile 全通过（63 passed 汇总含该 spec）。
- 未修改任何生产组件源码、样式 token 或公共 API；无生产视觉基线变化。

## 3. 未覆盖与边界

- 未做真机（iOS `dvh` / 触摸惯性 / OTP / 拖拽 / 捏合/读屏）；真机项维持 Backlog 条件项。
- M4-2 `Select`/`DatePicker` 面板 `visualViewport` 软键盘重定位按 D2 维持条件触发，未纳入本阶段。
- axe 只覆盖迁移夹具 `main` 6 格与 E2E 内抽检；未覆盖全站页面、Firefox/WebKit、全部主题预设组合；未重跑全量视觉基线（本轮无生产 UI 改动，M1 后 73 passed 仍有效）。
- 未修改下游仓库；未 push / 未发布。
- 首轮 axe 失败报告已被修复后的 `report.json` 覆盖，失败节点与根因保留在 §2；`report.json` 的 `revision` 字段未单独写入（审计脚本运行于未提交夹具修复的工作区）。

## 4. 验证命令与结果

- `node test-results/ui-audit/2026-12-22-m4/run-audit.mjs`：exit 0；6 fixture 格 + 6 locale 格 + 6 axe 次全部 0 issue。
- `./node_modules/.bin/playwright test test/e2e/migration-features.e2e.ts test/e2e/density.e2e.ts test/e2e/hit-target.e2e.ts test/e2e/rating.e2e.ts --project=desktop --project=tablet --project=mobile`：**63 passed**（2.5m）。
- 最终收口门禁（verify:release / lint-md / docs:check / governance:check）由本轮总收口提交统一留痕。

## 5. Review Gate

- 独立 reviewer（当前会话内 `subagent`，`quick`）：R1 **Pass**（0 blocker / 2 warning / 2 suggest）——RG-W01 记录 §5 与 todo 预写 Gate 回填、RG-W02 索引摘要复述读数已按建议修正；RG-S01（打开态全规则 axe / locale 探针 axe 扩面）与 RG-S02（保留修复前报告 / revision 字段）已记入未覆盖边界；工件 `artifacts/review-gate/2026-12-21-phase67-m4-1-mobile-review.md`。

## 6. 提交与载体

- 提交：`ad4b4b56 test(e2e): 记录 Phase 67 M4-1 移动端体验回归`
- 同步：`docs/design/governance/index.md`、`docs/plan/todo.md`（M4 1/1 已闭环、M4-1 已交付）
