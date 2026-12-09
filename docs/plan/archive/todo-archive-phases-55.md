> 本文件由[待办归档](../todo-archive.md)主窗口机械迁出（2026-12-09，归档载体压缩）；迁移仅调整相对链接深度（`../` → `../../`，同目录 `./` → `../`），正文未改写。

## Phase 55：UI 设计审计必修项（**2026-12-05 完成并归档；本阶段不发布**）

- 时间：2026-12-05 用户就 [UI 设计审计](../../design/governance/2026-12-05-ui-design-audit.md) 裁定 blocker + warning 为必修、suggest 与观察项转 Backlog、Password clear + toggle 采用方案 A；2026-12-05 登记，同日完成并归档。范围与验收口径见 [Phase 55 登记批次](../../design/governance/2026-12-05-phase55-registration.md) §1 / §2；归档动作见 [Phase 55 归档批次](../../design/governance/2026-12-05-phase55-archive.md)。
- 范围与授权：**5 条主线 / 10 条原子条目**（构成对账 3 + 3 + 2 + 1 + 1 = 10）：命中区补齐 **3** / Button 单行内容行高 **3** / 文档示例可访问名 **2** / Stepper 窄屏 **1** / 下游影响与收口 **1**。本阶段**不发布**，`latest` 维持 `1.5.0`。
- 非目标：不发布；不纳入 suggest（Combobox 图标触发按钮命中区）与观察项（首页 `<main>` landmark）；不改公共 API / props / slots / events；不新增运行时依赖；不改下游仓库；不做 RTL / 国际化二期 / `xl` 断点 / 新组件；不做全量视觉重冻结。

### M1 命中区补齐（3 条）

- **M1-1 DataTable 分组 / 行展开按钮命中区**（`f6ff5f02`）：两个按钮接入 `.caomei-hit-target`，视觉盒保持 14×14、命中区 ≥24×24；`hit-target.e2e.ts` 9/9（含 selection + expansion 组合）。RG R1 `standard` Pass（0B / 1W / 3S）。
- **M1-2 Password 显隐按钮命中区 + 方案 A**（`565c070a`）：`::after` ≥24×24，suffix `margin-inline-start: 8px` 使 clear / toggle 中心距 17.33 → 25.328px；sm / md / lg 三档与垂直居中断言。RG R1 Reject → R2 Pass（0B / 0W / 1S）。
- **M1-3 命中区 E2E 扩展**（并入 `f6ff5f02` / `565c070a`）：`hit-target.e2e.ts` 与 `password-hit-target.e2e.ts` 覆盖；负向对照以 P0 20px 按钮证明探针判别力。RG 并入 M1-1 / M1-2。

### M2 Button 单行内容行高（3 条）

- **M2-1 内容层行高与 token**（`38e8db87`）：`.caomei-button__content` 默认 `line-height: var(--caomei-button-content-line-height, 1.25)`；12 / 14 / 16px `scrollHeight === clientHeight`。RG R1 `standard` Pass（0B / 0W / 2S）。
- **M2-2 定向断言与截断回归**（`57c8a590`）：三档字号几何、按钮高 28 / 36 / 44、中心差 ≤0.5px；ellipsis 与 wrap 行为不变。RG R1 Pass（0B / 0W / 2S）。
- **M2-3 视觉基线复核 / 重冻结**（`8995c187`）：16 张受影响基线重冻结；`test:visual` 59/59；`capture:styles` 0 差异（398 项）；差异归因为 1px 裁剪位移与 Password clear 图标左移。RG R1 `standard` Pass（0B / 2W / 1S）。

### M3 文档示例可访问名（2 条）

- **M3-1 Password `states` 示例补 label**（`e6474856`）：中英各 4 个示例补 `label`，placeholder 保留为提示，可访问名不再退化。RG R1 `quick` Pass（0B / 0W / 3S）。
- **M3-2 示例占位符守卫评估**（`cd308cd0`）：纯模板正则无法区分外层 label，通用守卫误报高；转 Backlog 的 `@vue/compiler-sfc` AST + 白名单方案。RG `quick` Pass（0B / 0W / 0S）。

### M4 Stepper 窄屏（1 条）

- **M4-1 横向 Stepper 窄屏布局修复**（`89604e84`）：标题 / 描述加 `min-width: 3em`，390 与 320 档不再塌成单字列；文档与响应式口径同步。RG R1 Reject → R2 Pass（0B / 1W / 0S）。

### M5 下游影响与收口（1 条）

- **M5-1 下游影响说明与收口记录**（`14c33c1b`）：DataTable 视觉 0；Password clearable 实例 clear 图标左移 8px、suffix 间距 4 → 12px、输入可用宽 −8px；Button 墨迹位置不变、content box 14 → 17.5px；caomei-auth workaround 可删；发布说明与残余 follow-up。RG R1 `standard` Pass（0B / 2W / 5S）。

### 阶段总结

- **5 条主线 / 10 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.5.0`。
- **质量门**：`typecheck` / `typecheck:docs` 通过；`vitest` 4287 / 4287；定向 DataTable 177 / Password 26 / Button 69 / Stepper 21；E2E `hit-target` 9/9、`password-hit-target` 三档、`button-line-height` 2/2、`stepper-narrow` 1/1；`test:visual` 59/59；`capture:styles` 0 差异（398 项）；lint / stylelint 0 error；`check:planning-numbers` 0 处命中。
- **CI**（`2f5dda38`）：Test / Deploy / Security Alerts / TODO / CodeQL 全 success。
- **Review Gate**：逐条取得 Pass；M1-2 与 M4-1 经历 Reject 后关闭；M1-3 并入 M1-1 / M1-2。详见 [归档批次](../../design/governance/2026-12-05-phase55-archive.md) §3。
- **长期任务**：第 59 轮门槛复核（2026-12-05），待执行批次 0，条件触发 1 项维持；详见 [`recurring.md`](../recurring.md) §3。
- **wisdom**：`.session/wisdom.md` 活跃条目低于 20，本轮不触发蒸馏。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态、Phase 55 行与 §5）/ `todo-archive.md`（Phase 55 入窗、Phase 50 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-50 行与迁出时点）/ `governance/index.md`（归档记录行）/ `recurring.md`（第 59 轮）/ `.session` 同批切换。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改。

### 未覆盖边界

- 视觉基线只重冻结 Button 受影响面 16 张，未做全量重冻结；`wide-form` 1px 位移归因为截图裁剪取整。
- M3-2 通用 placeholder-as-label 守卫未实现：纯模板正则无法识别外层 label，AST + 白名单方案成本高于本阶段范围。
- Stepper 只覆盖 390 与 320 档 E2E；极窄容器或更多步数仍建议垂直形态，未逐像素验证。
- Password 方案 A 以 8px 输入可用宽换取 clear / toggle 中心距 ≥24；非 clearable 实例无视觉变化。
- Button `height: auto` 场景约 +3.5px（14px 字号）未在下游复验。
- 真机 / 触摸 / 读屏语义沿用既有边界，本阶段未新增真机取证。

### 遗留与后续候选

- `1.6.0` 发布决策：本阶段不发布，发包须用户最终授权；release note 建议标注 DataTable / Password 命中区、Button 单行行高、Password 示例可访问名，无公共 API / 依赖变更。
- M3-1 suggest：状态名 label 可后续改为「密码（校验失败）」式命名，中英第 4 条语义可对齐。
- M3-2：`@vue/compiler-sfc` AST + 外层 label 白名单守卫登记 [Backlog](../backlog.md)，触发 = 第二例 placeholder-only 示例或文档 a11y 复核要求。
- UI-S01（Combobox 图标命中区）与 UI-O01（首页 `<main>` landmark）已在 Backlog。
- 下游：`caomei-auth` 可删除项目级 `.caomei-button__content { line-height: 1.25 }` workaround，并重跑 Password 视觉基线。
