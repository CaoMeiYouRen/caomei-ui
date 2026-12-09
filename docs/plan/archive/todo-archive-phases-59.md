> 本文件由[待办归档](../todo-archive.md)主窗口机械迁出（2026-12-09，归档载体压缩）；迁移仅调整相对链接深度（`../` → `../../`，同目录 `./` → `../`），正文未改写。

## Phase 59：组件批次、移动端专项与 1.7.0 发布（**2026-12-09 完成并归档；本阶段不发布**）

- 时间：2026-12-07 登记（用户决策 D1 = C 纯组件批次 / D2 = 本周内发布 / D3 = 含语言切换器 / D4 = 纳入 DataTable 两项 / D5 = 纳入 `capture:styles` 采样面 / D6 = 真机留 Backlog；备注 Toolbar 收敛档、软键盘、移动端多尺寸、`semantic-release` 26 四项）；2026-12-07 补充裁定 `1.7.0` 移出本阶段（窗口 2026-12-12），原 14 条重编号为 13 条；2026-12-09 用户指令「开始归档」。范围见 [Phase 59 登记批次](../../design/governance/2026-12-07-phase59-registration.md) §1 / §2，评估见 [第四十三轮范围评估](../../design/governance/2026-12-07-next-stage-scope-evaluation-43.md)，归档见 [Phase 59 归档批次](../../design/governance/2026-12-09-phase59-archive.md)。
- 范围与授权：**5 条主线 / 13 条原子条目**（构成对账 5 + 2 + 3 + 1 + 2 = 13；原登记 14 条为时点值）；本阶段**不发布**，`latest` 维持 `1.6.0`。
- 非目标：不发布 `1.7.0`；不做 RTL / 真机验收（真机留 Backlog）；不做破坏性 API；不新增运行时依赖（`semantic-release` 属 dev 工具链）；不改下游仓库；不预分配下一阶段编号。

### M1 管理端骨架组件（5 条）

- M1-1 `PageHeader` 实现与测试（`a210a07f`）：面包屑 / 标题 / 描述 / 操作区四段式，`headingLevel` 钳位、320px 折行不截断；导出 / Nuxt / a11y 夹具 / 8 例单测。RG R1 **Pass**。
- M1-2 `PageHeader` 文档与登记面（`7e1448ac`）：中英组件页与示例、侧栏 / 总览 / §11 / §5 / 移动端矩阵；RG R1 / R2 / R3 **Pass**。
- M1-3 通知中心面板实现与测试（`3090ff25`；对比度与焦点修 `5c15fa0b`）：铃铛触发器 + 未读 / 已读 + 空态 + 全部已读，portal + 浮层隔离，未读数进入可访问名；RG R1 **Reject** → R2 **Reject** → R3 **Pass**。
- M1-4 通知中心面板文档与示例（`21ee9864`）：中英页与登记面，写明受控契约、读屏限制与命名口径；RG R1 **Pass** → R2 **Reject** → R3 **Pass**。
- M1-5 语言切换器实现与文档（`7599ddfb` + `83bbdebd`）：DropdownMenu + useLocale 组合件，候选默认已注册语言、`Intl.DisplayNames` 自称；RG 实现 R1 **Reject** → R2 / R3 **Pass**；文档 R1 / R2 **Pass**。

### M2 DataTable 下游诉求（2 条）

- M2-1 分页区间文案（`1a49e2cc` + `b42a80cd`）：17 语 `pagination.range` + 中英台账 + 守卫基数；Paginator 内建区间、`#report` 让位、`clampPage` 开关；视觉基线重冻结。RG locale R1 **Reject** → R2 **Pass**；组件 R1 ~ R4 最终 **Pass**。
- M2-2 受控排序第三次点击清除（`2541de20`）：排序改内部态承载，三态循环可达清除；乐观显示 + 回写同步；RG R1 **Reject** → R2 **Reject** → R3 **Pass**。

### M3 移动端专项（3 条）

- M3-1 `Toolbar` 769–1023px 容器收敛档（`962f9034`）：定稿换行，收敛档 `width < 1024px`；768 / 769 / 900 / 1023 / 1024 边界 E2E（含无横向溢出断言）。RG R1 **Reject** → R2 **Reject** → R3 **Pass**。
- M3-2 软键盘遮挡优化（`8f15c7b5`）：`visualViewport` 双变量 + 底部 Drawer 抬升与封顶，旧内核回退贴底 `90vh`；模拟键盘 E2E。RG R1 **Reject** → R2 / R3 **Pass**。
- M3-3 移动端组件多尺寸适配排查（`e940f387`）：9 个移动组件 × 320 / 390 / 768 实测无页面溢出与裁切，必修 0、记录 2；可复跑 `scripts/audit/mobile-matrix.mjs`。RG R1 **Reject** → R2 **Reject** → R3 **Pass**。

### M4 回归装置（1 条）

- M4-1 `capture:styles` 采样面补齐（`877511d5`）：菜单 / 列表 10 个高亮与选中采样键，选中态改采单选指示器；基线 408 项、双向负向对照。RG R1 **Reject** → R2 / R3 **Pass**。

### M5 工具链与收口（2 条）

- M5-1 `semantic-release` 26 升级（`d2ede1c0`）：`semantic-release ^26.0.1` + 共享配置 `^1.1.1`，显式钉 `@semantic-release/npm@^13.2.0`；release 工作流补 `npm@11`；dry-run 验证插件加载与 notes。RG deep R1 **Pass**。
- M5-2 阶段收口（`1019a972` + 本块）：todo / roadmap / 登记 / 治理索引 / 架构 / 发布指南同步；Backlog 登记 beta 插件与 M3-2 其余取证。RG R1 **Reject** → R2 **Pass**。

### 阶段总结

- **交付**：13 / 13；**质量门**：`pnpm lint:check` / `typecheck` / 全量 `test` / `build` / `docs:check` / `typecheck:docs` / `governance:check` 全绿；`capture:styles` 408 项 0 差异；`test:visual` 61 通过；overlay / responsive / keyboard / drawer / paginator / data-table E2E 通过。
- **CI**：PR #117（PageHeader）、#118（M1-3 ~ M4-1）、#119（semantic-release 26 + 收口）全绿后合并；master `983b7f6b` 的 Test / Deploy / Security / CodeQL / TODO 全 success。
- **Review Gate**：逐条 Pass；多轮 Reject 的共性为「验证矩阵缺失 / 受控语义与文档不一致 / 采样面无可判别力」；修复均附回归载体。
- **长期任务**：第 64 轮（2026-12-09，阶段收口门槛复核）；待执行批次 0 项，条件触发 1 项维持。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `check:distill-archive` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态、Phase 59 行与 §5 窗口 / 压缩记录）/ `todo-archive.md`（Phase 59 入窗、Phase 54 迁出、主窗口口径句）/ `archive/index.md`（phase-54 行与迁出时点）/ `governance/index.md`（归档记录）/ `backlog.md`（已交付行清理 + 两项跟踪）/ `recurring.md`（第 64 轮）/ `.session` 同批切换。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改；Phase 54 深度归档块正文不改写（仅链接深度调整）。

### 未覆盖边界

- 不发布 `1.7.0`（窗口 2026-12-12 由用户触发）；真机验收、RTL、多语母语审校未覆盖；`semantic-release` 26 的真实 OIDC 发布未执行（dry-run 覆盖插件加载与 notes）；M3-2 的输入 / 选择器 / 日期面板取证转 Backlog。

### 遗留与后续候选

- `1.7.0` 发布前须跑 `check:audit-gate` 与安全门禁，并验证真实 OIDC 发布；beta 发布插件转正、RG-PS13 / PS14 载体、M3-2 其余取证见 Backlog；下游 `momei` 可选 peer `kernel` 与 `caomei-todo` 文档口径仍待复验。
