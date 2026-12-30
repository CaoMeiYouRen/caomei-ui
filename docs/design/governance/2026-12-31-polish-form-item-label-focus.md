# 2026-12-31 打磨批次：FormItem 标签点击跳过隐藏控件

- **日期**：2026-12-31（用户指示继续打磨，不暂停规划 / 收口）
- **授权与边界**：用户 2026-12-31 指示「组件库尚未成熟，下游反馈仍需等待与收集，优化点仍多，按草案推荐继续打磨」。本批次仅推进无争议的高置信缺陷修复：不新开阶段编号、不改 `docs/plan/backlog.md` 裁决、不启动可选 API / `Drawer` / D2 / 真机 / RTL / `DatePicker` / Rating / 长尾 / `CommandMenu`、不修改 workflow / 发布指南 / 依赖、不改 `AGENTS.md`、不 push、不发布、不触发 release / tag / `workflow_dispatch`、不读写真实 secret / `.env`。
- **基线**：`HEAD = origin/master = 2962697de6ec819a1b06e08e25bd5bd4446d6e65`（Phase 69 已归档并推送；`latest = 1.9.1`；工作区干净）。

## 1. 依据与当前可执行打磨切片

- **最新规划 / 评估草案**：`docs/plan/drafts/2026-12-30-next-stage-planning.md` 推荐方案 A（2 主线 / 5 固定原子 + 1 可选）；该方案已由 Phase 69 完成并归档（`007b6819` 登记、`e16563a5` 交付、`2962697d` 归档）。草案中需要用户确认或外部条件的项目前不启动：M2-2 Compat 关键流 / 视觉条件实施（低风险可验证条件不满足且需单独授权 workflow 修改与真实 run）、C4 可选 API 六项（维持 Backlog）、C5/C6/C7 条件项（维持等待）。
- **Phase 69 归档残余**：M1-1 回收 7 家下游 1.9.1 使用反馈时，`caomei-auth` 登记了 **UI-OBS-01**（2026-12-26 周审计 / 下游 Backlog warning）：`CaomeiSelect` 1.9.0 补齐隐藏原生 `<select aria-hidden="true" tabindex="-1">` 后，`CaomeiFormItem` 的 `resolveControl()` 按选择器顺序先命中该隐藏 `<select>`，导致点击可见标签时鼠标焦点落到视觉 / 读屏不可见的控件，而不是可见的 `button[role="combobox"]`（无可见焦点环）。这属于上游真实回归、无需新公共 API 或 Backlog 裁决，符合「先证据后实现」的打磨优先级。
- **本切片**：修复 `CaomeiFormItem` 标签点击聚焦逻辑，跳过 `aria-hidden="true"` / `hidden` / `inert`（自身或祖先）控件，优先聚焦可见控件；同步单测 / E2E 回归与中英组件文档。未启动其他未授权项。

## 2. 实现与验证

- **代码**：`src/components/form/form-item.vue` 的 `resolveControl()` 从 `querySelector` 改为遍历 `querySelectorAll` 并跳过 `isHiddenControl()`（`[aria-hidden="true"], [hidden], [inert]` 自身或祖先）；`src/components/form/types.ts` 的 `labelFocus` JSDoc 同步说明。不改变公共 props / events / slots / 既有 `resolveControl()` 控件优先级，仅在命中的隐藏控件被跳过时继续查找后续可见控件。
- **测试**：
  - 新增 `src/components/form/form-item-label-focus.test.ts`：覆盖隐藏原生 select / hidden 容器 / inert 容器先于可见 combobox、`aria-hidden` 祖先内控件与隐藏兜底按钮，断言标签点击聚焦可见控件（`src/components/form/form.test.ts` 保持未改动）；
  - `src/components/select/select.required.test.ts`：新增真实 `CaomeiSelect` + `CaomeiFormItem` 组合用例，断言标签点击聚焦 `.caomei-select` 触发器而非 `select[name="fruit"]` 隐藏原生 select；
  - `test/e2e/form.e2e.ts`：新增真实浏览器回归「点击 FormItem 标签聚焦可见 Select 触发器而非隐藏原生 select」，覆盖 `button[role="combobox"]` 聚焦与隐藏 select `aria-hidden="true"`。
- **文档**：`docs/components/form.md` 与 `docs/i18n/en-US/components/form.md`「必填与标签 / Required and labels」及「无障碍 / Accessibility」同步「跳过 `aria-hidden` / `hidden` / `inert` 隐藏控件、优先可见控件」口径。
- **已执行验证**：
  - 定向单测 `pnpm exec vitest run src/components/form/form.test.ts src/components/form/form-item-label-focus.test.ts src/components/select/select.required.test.ts`：3 文件 / 46 用例通过；全量 `pnpm test`：275 文件 / 4655 用例通过；
  - 真实浏览器 E2E `pnpm exec playwright test test/e2e/form.e2e.ts`：21 passed（3 视口项目 × 7 用例，含新增的标签聚焦可见 combobox 用例）；
  - `pnpm verify:static`、`pnpm build`（15346ms）通过；
  - 文档 / 治理门禁与独立 Review Gate 见 §4 与任务回执。

## 3. 等待下游反馈 / 外部条件项（本批不改裁决）

- **M2-2（Compat 关键流 / 视觉条件实施）**：Phase 69 M2-1 评估为低风险可验证条件不满足（浏览器 / CJK 字体 / 夹具 / 30 分钟预算），未激活；若后续激活，需用户单独授权 workflow 修改与真实 `workflow_dispatch`。
- **可选 API 六项（N9 / N4 / N10 / N11 / N2 / N3）**：仍 0 项达到 ≥2 家明确 API 请求，全部维持 Backlog，不实现 API。
- **Backlog 条件项**：`Drawer` 关闭按钮视觉盒（严格视觉盒审计或第二家反馈触发）、D2 面板 `visualViewport`（真机 / 页面级证据）、真机验收（设备 / 真机反馈）、RTL（专项或 RTL 语种下游需求）、`DatePicker.disabledDates`（下游需求）、Rating 其他形态、长尾组件 / `CommandMenu`、语言矩阵长期、`local-super-agent` 正式身份 / remote 等。
- **下游反馈待收集 / 待复验**：7 家下游 1.9.1 反馈已回收并归档；后续仍待：`caomei-auth` UI-OBS-01 修复随 1.9.x 升级后的复验（下游 probe：`artifacts/ui-audit/2026-12-26-uiobs01-probe.json`）、`momei` 页面级反馈与可选 peer `kernel`、`caomei-todo` B10 全屏 Dialog / 完整矩阵残余、`afdian-linker` 性能脚本空闲环境复测、`rss-impact-next` 像素视觉基线评估、`local-super-agent` 身份 / remote 与运行中 dev 缓存 / `minimumReleaseAgeExclude` 清理等。等待项不通过本批自动推进。
- **发布 / 审计**：`1.9.2` 未授权、未预排发布；`2027-01-01` 月度 deep UI 审计 + 安全基线复核按长期任务执行。

## 4. 质量门与 Review Gate

- 本批独立 Review Gate 工件：`artifacts/review-gate/2026-12-31-polish-form-item-label-focus-review.md`（结论以工件为准；未修改被审文件、未 commit / push）。
- 文档 / 治理门禁与代码门禁（lint / stylelint / lint-md / typecheck / 单测 / 构建 / 定向 E2E / 文档检查）按仓库规程执行；实际结果见任务回执与本批 Review Gate 工件。

## 5. 提交与载体

- 本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`。
