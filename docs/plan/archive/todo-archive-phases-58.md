> 本文件由[待办归档](../todo-archive.md)主窗口机械迁出（2026-12-09，归档载体压缩）；迁移仅调整相对链接深度（`../` → `../../`，同目录 `./` → `../`），正文未改写。

## Phase 58：安全质量收尾与组件能力规划（**2026-12-07 完成并归档；本阶段不发布**）

- 时间：2026-12-07 登记（用户决策 D1 = D 新能力优先 + 备注「B+C+D」/ D2 = 本阶段不发布 / D3 = 安全项立即插队 / D4 = Phase 57 现在归档 / D5 = 组件缺口复盘纳入阶段内）；2026-12-07 交付 8 / 9，同日用户指令「开始归档」，M4-1 的归档迁出随本批次完成。范围见 [Phase 58 登记批次](../../design/governance/2026-12-07-phase58-registration.md) §1 / §2，评估见 [第四十二轮范围评估](../../design/governance/2026-12-07-next-stage-scope-evaluation-42.md)；归档记录见 [Phase 58 归档批次](../../design/governance/2026-12-07-phase58-archive.md)。
- 范围与授权：**4 条主线 / 9 条原子条目**（构成对账 2 + 2 + 4 + 1 = 9）。
- 非目标：不发布 `1.7.0`；不在 M1 完成前登记组件实现条目、不预分配下一阶段编号；不做 RTL / 真机验收 / TS 7 / semantic-release 26 / Tailwind preset / Storybook / 多版本文档；不改下游仓库；不拆分 `cmyr` 全局技能与 agent 资产。

### M1 组件缺口复盘（2 条）

- M1-1 组件缺口盘点（`5d020f54`）：对照 PrimeVue 91 / Element Plus 82 与三仓下游用量（含命令、快照日期与提交），产出缺口矩阵与重复实现清单；结论 = 基础控件面已饱和，缺口集中在管理端骨架（页面头 / 通知中心 / 语言切换器）与领域外壳（建议留下游）。
- M1-2 组件候选登记（`2d8bca46`）：5 项候选按重要 / 紧急评分入 Backlog §1.11（页面头 4/2 排期、通知中心 4/2 排期、语言切换器 3/2、单行上传变体 3/2、命令面板 1/1），声明不构成启动授权。

### M2 安全收尾（2 条）

- M2-1 富文本信任边界与低风险安全项（`afc5cf85` 组件页中英 + `7c38ce68` 决策留痕）：写明内核 markdown-it 默认 scheme 校验、mermaid / katex / echarts 默认渲染面、下游三条消毒路径与 iframe 口径；SEC-B02 以文档收口，SEC-B03 / B04 / B05 三项 low 留痕为「豁免 + 理由 + 复核条件」。
- M2-2 `ws` / `.env` 复核（`7c38ce68`）：`ws` 解析 8.23.1（覆盖在 `pnpm-workspace.yaml`）、`.env` / `.env.local` 忽略与 `.env.example` 取反在本地与 CI 一致、面板告警全 0；无同源告警重开。

### M3 质量与治理（4 条）

- M3-1 混色语义 token（`baf7e705`）：新增 `--caomei-color-bg-hover`（8% 文本色）/ `--caomei-color-bg-selected`（10% 主色），在亮色 / 暗色 / 系统跟随三块各声明一次；9 组件内联混色改为消费 token，8 个逐组件覆盖钩子全部保留；计算样式探针三种主题逐分量相等、`capture:styles` 398 项 0 差异、视觉 61 通过。
- M3-2 例外基底与文档（`844b9002`）：tree 6% over transparent、data-table 4% over bg 与 16% 选中叠加显式登记为有意不收敛（含复核条件）；design-spec §2.2 与 theming.md 同步 token 行。
- M3-3 审计门禁结构校验（`0c6f537e`）：`check-audit-gate` 校验 `lastUiAudit` / `lastSecurityAudit` 的记录路径、日期格式与文件名日期一致性；安全审计只作提示（不参与发版阻断）且按其不分档口径放宽 `depth`；`audit.md` §4 / §5 / §6 同步；35 例单测。
- M3-4 check-design 档位校验补强（`5154dbd7`）：`SIZE_TIER_MODIFIERS` 抽出并同时供 G1 / G5 使用，组件级扩展档 `xlarge` 不再落盲区（`ComponentSize` 保持三档）；同步注释 / 开发规范 §7 / 设计规范 G5 行，补 5 例正反单测。

### M4 阶段收口（1 条）

- M4-1 阶段收口与第 63 轮门槛复核：`todo.md` / `roadmap.md` / 归档载体 / `.session` 同批同步（载体提交 `00acee70`）；第 63 轮门槛复核留痕（待执行批次 0 项、条件触发 1 项维持）；归档迁出见本块。期间两次推送后 CI 红点（规划编号命中 `592f065f`、长期任务表空行截断 `d0e46e86`）已当场修复。

### 阶段总结

- **交付**：9 / 9（8 条在 2026-12-07 18:00 定时推进轮交付，M4-1 归档迁出随本批次完成）；**质量门**：`pnpm test` 246 文件 / 4406 例通过，`capture:styles` 398 项 0 差异，`test:visual` 61 通过，`governance:check` / `docs:check` 全链通过，`check:audit-gate` 通过，安全告警 0 critical / high、`pnpm audit` 0 漏洞；CI `d0e46e86` 的 Test / Security / Deploy / TODO / CodeQL 全 success。
- **Review Gate**：逐条 Pass；轮次 M1-1 R2 / M1-2 R2 / M2-1 + M2-2 R2（同批）/ M3-1 R1 / M3-2 R1 / M3-3 R2 / M3-4 R1；首轮 blocker 依次 2 / 2 / 2 / 0 / 0 / 2 / 0，共性原因 = 把「库内已有能力 / 既有取值口径」写成未核验断言（`Password` 强度表、`markdown-it` scheme 校验、`controlAttrs` 属性透传、`reject` 取值）。
- **长期任务**：第 63 轮（2026-12-07）；第 62 轮登记的「hover / 选中混色在 9 个组件重复」已由 M3-1 交付并收敛，循证 `color-mix(...8%)` 命中 0 文件 / 0 处；条件触发 1 项维持。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态与 Phase 58 行、§5 窗口与压缩记录）/ `todo-archive.md`（Phase 58 入窗、Phase 53 迁出、索引行）/ `archive/index.md`（phase-53 行 + 迁移日志）/ `governance/index.md`（归档记录）/ `backlog.md`（§1.11 五候选 + §1.6 采样面候选）/ `recurring.md`（第 63 轮）/ `.session` 同批切换。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改；Phase 53 深度归档块正文不改写（仅链接深度调整）。

### 未覆盖边界

- 不发布 `1.7.0`；`capture:styles` 采样面不含列表 / 菜单项底色（已登记 Backlog §1.6 候选）；M3-1 的浏览器验证只做计算样式与像素抽样，未做人工美观确认；真机、RTL、多语母语审校未覆盖。

### 遗留与后续候选

- `1.7.0` 发布窗口由用户决定（发布前须先跑 `check:audit-gate` 与安全门禁）；组件批次形态待用户确认（Backlog §1.11 五项候选）；`momei` 仍需补可选 peer `kernel`；下游 `caomei-todo` 文档仍写「手势上游非目标」。
