# Phase 58 归档批次（2026-12-07）

- 时间：2026-12-07；Phase 58（安全质量收尾与组件能力规划）完成并归档。
- 授权：用户 2026-12-07 决策 D1 = D（新能力优先）+ 备注「B+C+D」/ D2 = 本阶段不发布 / D3 = 安全项立即插队 / D4 = Phase 57 现在归档 / D5 = 组件缺口复盘纳入阶段内；同日 M3 交付后用户指令「开始归档」。
- 范围与验收口径见 [Phase 58 登记批次](./2026-12-07-phase58-registration.md) §1 / §2；评估见 [第四十二轮范围评估](./2026-12-07-next-stage-scope-evaluation-42.md)。

## 1. 交付内容

**4 条主线 / 9 条原子条目全部交付（9 / 9）**，本阶段不发布，`latest` 维持 `1.6.0`。

| 主线 | 条目 | 提交 |
| :--- | :--- | :--- |
| M1 组件缺口复盘 | 组件缺口盘点 / 组件候选登记 | `5d020f54` / `2d8bca46` |
| M2 安全收尾 | 富文本信任边界 + SEC-B03~B05 留痕 / `ws`·`.env` 复核 | `afc5cf85` + `7c38ce68` / `7c38ce68` |
| M3 质量与治理 | 混色语义 token / 例外基底与文档 / 审计门禁结构校验 / `check-design` 档位补强 | `baf7e705` / `844b9002` / `0c6f537e` / `5154dbd7` |
| M4 收口 | 阶段收口与第 63 轮门槛复核 / 归档迁出 | `00acee70` + 本记录 |

- 期间两次推送后 CI 修复：`todo.md` 进度表规划编号命中（`592f065f`）、`recurring.md` 表格空行截断（`d0e46e86`）。
- 发布状态：**未发布 `1.7.0`**；`latest` = `1.6.0`。

## 2. 质量门

- `pnpm test` → 246 文件 / 4406 例通过（含新增 `check-audit-gate` 35 例、`check-design` 69 例）。
- `capture:styles` → 398 项 0 差异；`test:visual` → 61 passed（无需重冻结）。
- `governance:check` / `docs:check` 全链 / `check:planning-numbers` / `check:stage-progress` → 通过。
- `check:audit-gate` → 通过（最近发版前 UI 审计 2026-12-06）；`check:security-alerts` → critical 0 / high 0 / medium 0 / low 0；`pnpm audit` → 0 漏洞。
- CI：`d0e46e86` 的 Test / Security Alerts / Deploy VitePress / Run TODO to Issue / CodeQL 全部 success。

## 3. Review Gate

| 条目 | 轮次 | 首轮结论 | 关闭方式 |
| :--- | :--- | :--- | :--- |
| M1-1 组件缺口盘点 | R2 | Reject（2 blocker / 6 warning / 6 suggest） | 修正 `Password` 强度表与 `FileUpload` 等价关系，重排用量表口径 |
| M1-2 组件候选登记 | R2 | Reject（2 blocker / 2 warning / 3 suggest） | 补治理记录；通知中心改 4/2、命令面板改 1/1 |
| M2-1 + M2-2（同批） | R2 | Reject（2 blocker / 5 warning / 4 suggest） | 修正 markdown-it `validateLink` 与 `controlAttrs` 透传两处断言，补 `ws` 覆盖位置与计数口径 |
| M3-1 混色语义 token | R1 | Pass（0 blocker / 3 warning / 3 suggest） | warning 提交前处理；采样盲区登记 Backlog §1.6 |
| M3-2 例外基底与文档 | R1 | Pass（0 blocker / 2 warning / 3 suggest） | 补复核条件、语义覆盖 DatePicker、theming.md 同步 |
| M3-3 审计门禁结构校验 | R2 | Reject（2 blocker / 4 warning / 6 suggest） | `reject` 取值、安全审计不分档且只提示、`audit.md` §4~§6 同步 |
| M3-4 `check-design` 档位补强 | R1 | Pass（0 blocker / 1 warning / 3 suggest） | 三处规则面描述同步含 `xlarge`；补 `--xlarger` 负向用例 |

- **共性根因**：首轮 Reject 全部出自「把库内已有能力 / 既有取值口径写成未核验断言」——`Password` 已内建 `feedback` 强度表、`markdown-it` 14 自带 `validateLink`、`Caomei*` 属性经 `useAttrForwarding` 透传、审计结论存在 `reject` 取值。已写入 `.session/wisdom.md`。

## 4. 长期任务（第 63 轮）

- 触发：Phase 58 收口前门槛复核（2026-12-07）。
- 结论：**待执行批次 0 项**——第 62 轮登记的「hover / 选中混色在 9 个组件重复」已由 M3-1 交付并收敛，复测 `color-mix(...8%)` 命中 **0 文件 / 0 处**（收敛前 9 / 11），新 token 消费点 `bg-hover` 10 处 / `bg-selected` 4 处；条件触发 **1 项维持**（表单控件公共 props 契约后续候选）；已判定不纳入 5 项维持。
- 证据：`capture:styles` 398 项 0 差异、`test:visual` 61 passed、计算样式探针（亮 / 暗 / 系统跟随 + 6 预设）逐分量一致。记录见 [`recurring.md`](../../plan/recurring.md) §3。

## 5. 回扫口径

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态与 Phase 58 行、§5 窗口与压缩记录）/ `todo-archive.md`（Phase 58 入窗、Phase 53 迁出、索引行）/ `archive/index.md`（phase-53 行 + 迁移日志）/ `governance/index.md`（本记录）/ `backlog.md`（§1.11 五候选 + §1.6 采样面候选）/ `recurring.md`（第 63 轮）/ `.session` 同批切换。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改；Phase 53 深度归档块正文不改写（仅链接深度 `../` → `../../`、`./` → `../`）。

## 6. 未覆盖边界与遗留

- 不发布 `1.7.0`；`capture:styles` 采样面不含列表 / 菜单项底色（已登记 [Backlog §1.6](../../plan/backlog.md) 候选）；M3-1 浏览器验证只做计算样式与像素抽样，未做人工美观确认；真机、RTL、多语母语审校未覆盖。
- 遗留：`1.7.0` 发布窗口由用户决定（发布前须先跑 `check:audit-gate` 与安全门禁）；组件批次形态待用户确认（[Backlog §1.11](../../plan/backlog.md) 五项候选）；`momei` 仍需补可选 peer `kernel`；下游 `caomei-todo` 文档仍写「手势上游非目标」。
