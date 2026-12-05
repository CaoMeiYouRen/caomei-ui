# Phase 55 归档批次：UI 设计审计必修项

> 时间：2026-12-05
> 性质：**阶段归档**。交付信息唯一去处为 [待办归档](../../plan/todo-archive.md) 与 git 历史；本记录承载归档动作、交付对账、载体同步、Review Gate 与遗留。
> 范围：原登记 [Phase 55](./2026-12-05-phase55-registration.md) 5 条主线 / 10 条原子条目；本阶段**不发布**，`latest` 维持 `1.5.0`，`1.6.0` 继续积压。

## 1. 交付对账

| 主线 | 条目 | 提交 | 结论 |
| :--- | :--- | :--- | :--- |
| M1 命中区补齐（3） | M1-1 DataTable 分组 / 行展开按钮；M1-2 Password 显隐按钮 + 方案 A；M1-3 命中区 E2E 扩展 | `f6ff5f02` / `565c070a` | 已交付；M1-3 并入前两条提交 |
| M2 Button 单行内容行高（3） | M2-1 内容层 `line-height: 1.25` + token；M2-2 定向断言；M2-3 视觉基线重冻结 | `38e8db87` / `57c8a590` / `8995c187` | 已交付；16 张基线 |
| M3 文档示例可访问名（2） | M3-1 Password `states` 补 label；M3-2 示例占位符守卫评估 | `e6474856` / `cd308cd0` | 已交付；M3-2 为评估结论，转 Backlog |
| M4 Stepper 窄屏（1） | M4-1 标题 / 描述 `min-width: 3em` | `89604e84` | 已交付 |
| M5 下游影响与收口（1） | M5-1 下游影响、视觉基线归因与发布说明 | `14c33c1b`（`2f5dda38` 补英文文档链接） | 已交付 |

- 规划与状态回填提交：`67d18f8c`（登记阶段 / Backlog 移出）、`756fe249`（审计与登记记录）、`8995c187`（M2-3 完成态回填）、`2f5dda38`（英文 Stepper 文档治理记录链接修正）。
- 构成对账：**5 条主线 / 10 条原子条目**（3 + 3 + 2 + 1 + 1 = 10），全部 `已交付`。

## 2. 质量门

- `pnpm typecheck` / `pnpm typecheck:docs`：通过。
- `vitest`：4287 / 4287 通过；定向复跑 DataTable 177 / Password 26 / Button 69 / Stepper 21。
- E2E：`hit-target.e2e.ts` 9/9；`password-hit-target.e2e.ts` desktop / mobile / tablet 通过；`button-line-height.e2e.ts` 2/2；`stepper-narrow.e2e.ts` 1/1。
- 视觉：`test:visual` 59/59；`capture:styles` 0 差异（398 项）。
- lint / stylelint：0 error；`check:planning-numbers`：0 处命中。
- CI（`2f5dda38`）：Test / Deploy / Security Alerts / TODO / CodeQL 全 success。

## 3. Review Gate

| 条目 | 轮次与结论 | 备注 |
| :--- | :--- | :--- |
| M1-1 | R1 `standard` Pass（0B / 1W / 3S） | `nearest()` 空集假通过已修 |
| M1-2 | R1 Reject → R2 Pass（0B / 0W / 1S） | 注释编号、`margin-inline-start`、三档断言 |
| M1-3 | 并入 M1-1 / M1-2 | 由同一 E2E 文件覆盖，无独立批次 |
| M2-1 / M2-2 | R1 `standard` Pass（0B / 0W / 2S） | 补按钮高度与中心断言 |
| M2-3 | R1 `standard` Pass（0B / 2W / 1S） | 16 张基线逐像素归因；实测 14 分钟超时盒，已记录 |
| M3-1 | R1 `quick` Pass（0B / 0W / 3S） | 中英各 4 个 label |
| M3-2 | `quick` Pass（0B / 0W / 0S） | 评估结论落盘 |
| M4-1 | R1 Reject → R2 Pass（0B / 1W / 0S） | 计数统一、E2E 内部滚动断言 |
| M5-1 | R1 `standard` Pass（0B / 2W / 5S） | 下游影响表拆分与读数复核 |
| 归档批次 | 见 §7 | 归档记录与载体同步 |

## 4. 载体同步

- `todo.md`：清空 Phase 55 状态句 / 进度表 / 条目表，改为「当前无进行中阶段」。
- `todo-archive.md`：Phase 55 块入窗；Phase 50 迁入深度归档；主窗口 Phase 51 ~ 55。
- `archive/todo-archive-phases-50.md`：Phase 50 机械迁出（链接深度 `../` → `../../`，同目录 `./` → `../`，正文不改写）。
- `archive/index.md`：新增 phase-50 行与迁出时点。
- `roadmap.md`：§1 当前态、Phase 55 行、§5 深度归档与压缩记录。
- `governance/index.md`：本归档记录入索引。
- `recurring.md`：第 59 轮门槛复核（Phase 55 收口）。
- `.session`：切到「无进行中阶段」。

## 5. 未覆盖边界

- 视觉基线只重冻结 Button 受影响面 16 张，未做全量重冻结；`wide-form` 1px 位移归因为截图裁剪取整。
- M3-2 通用 placeholder-as-label 守卫未实现：纯模板正则无法识别外层 label，AST + 白名单方案成本高于本阶段范围。
- Stepper 只覆盖 390 与 320 档 E2E；极窄容器或更多步数仍建议垂直形态，未逐像素验证。
- Password 方案 A 以 8px 输入可用宽换取 clear / toggle 中心距 ≥24；非 clearable 实例无视觉变化。
- Button `height: auto` 场景约 +3.5px（14px 字号）未在下游复验。
- 真机 / 触摸 / 读屏语义沿用既有边界，本阶段未新增真机取证。

## 6. 遗留与后续候选

- `1.6.0` 发布决策：本阶段不发布，发包须用户最终授权；release note 建议标注 DataTable / Password 命中区、Button 单行行高、Password 示例可访问名，无公共 API / 依赖变更。
- M3-1 suggest：状态名 label 可后续改为「密码（校验失败）」式命名，中英第 4 条语义可对齐。
- M3-2：`@vue/compiler-sfc` AST + 外层 label 白名单守卫登记 [Backlog](../../plan/backlog.md)，触发 = 第二例 placeholder-only 示例或文档 a11y 复核要求。
- UI-S01（Combobox 图标命中区）与 UI-O01（首页 `<main>` landmark）已在 Backlog。
- 下游：`caomei-auth` 可删除项目级 `.caomei-button__content { line-height: 1.25 }` workaround，并重跑 Password 视觉基线。

## 7. 归档 Review Gate

- **R1**：`standard` **Pass**（0 blocker / 1 warning / 2 suggest）。审计覆盖 8 个预期文件（含 2 个新增）与 `.session` 状态文本；Phase 50 迁出正文逐字一致、Phase 55 块 6 项必填齐全、10 条提交记录一致、主窗口 414 行与 checker 415 的既有 1 行差成立。
- **W1（已修）**：`todo-archive.md` 归档索引标题仍写「Phase 0 ~ Phase 49」，与同文件第 5 行及新增 Phase 50 索引行不一致；已改为「Phase 0 ~ Phase 50」。
- **S1（已采纳）**：`archive/index.md` 迁出时点补记「迁出后主窗口 414 行（checker 415）」。
- **S2（不处理）**：`roadmap.md` 历次压缩列表缺 Phase 48 / 50 ~ 53，属本批之前既有历史缺口，本批不扩大范围。
- 修复后 targeted 守卫（`check:archive-index` / `check:archive-sections` / `check:stage-counts` / `check:governance-records` / `docs:check:line-count`）复跑通过；无新增 blocker。
