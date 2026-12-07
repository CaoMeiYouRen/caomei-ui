# 第四十三轮范围评估（下一阶段规划输入）

> 时间：2026-12-07
> 性质：**评估与选项，不构成阶段登记**（[规划规范 §3](../../standards/planning.md)）。阶段编号只在用户授权启动时分配。
> 前置：Phase 58 已交付 9 / 9 并归档；`latest` = `1.6.0`；无进行中阶段。

## 1. 当前事实快照（2026-12-07）

| 项 | 状态 | 取证（命令 / 时点） |
| :--- | :--- | :--- |
| master | `9320ae60`（Phase 58 归档批次） | `git log --oneline -1` |
| 阶段 | Phase 58 归档完成，**无进行中阶段** | `docs/plan/todo.md` / `docs/plan/roadmap.md` §1 |
| 发布 | `latest` = `1.6.0`（2026-12-05 发布） | `npm view caomei-ui version --registry=https://registry.npmjs.org`（2026-12-07） |
| 未发布内容 | `v1.6.0..9320ae60` **52 个提交**，其中 `feat` 11 个、`fix` 6 个（DataTable 四项、Avatar 两项、Form 三项、列表/菜单高亮、`.env`/`ws` 安全修复、审计策略门禁、发布说明组合段、混色语义 token 等） | `git log --oneline v1.6.0..9320ae60` |
| open issue / PR | **0 / 0** | `gh issue list --state open` / `gh pr list --state open` |
| 安全 | Dependabot / Code Scanning 全 0（open 0 / dismissed 0）；`pnpm audit` 0 漏洞 | `pnpm check:security-alerts`、`pnpm audit --registry=https://registry.npmjs.org` |
| 审计 | UI `2026-12-06 standard pass`；安全 `2026-12-06 deep pass`；**`nextAudit` = 2026-12-11** | `docs/design/governance/audit-state.json`、`pnpm check:audit-gate` |
| CI | 最近一轮（`9320ae60`）Test / Security / Deploy / TODO / CodeQL 全 success | `gh run list --branch master --limit 5` |
| 组件面 | 102 个组件模块；三仓（dependfix/platform、caomei-auth、momei）100% 由本库承接，无第二套组件库 | [M1-1 组件缺口盘点](./2026-12-07-phase58-m1-1-component-gap-inventory.md) §1 / §2 |
| 依赖关键版本 | `typescript` 6.0.3（TS 7 阻塞）、`semantic-release` 25.0.9（26 仍 beta 引擎）、`reka-ui` 2.12.0、`vite` 8.3.1、`vitest` 5.1.0、`eslint` 10.15.0 | `package.json` |
| 回归装置 | `capture:styles` 采样面**不含**列表 / 菜单项底色（已登记 Backlog §1.6） | [Phase 58 归档](./2026-12-07-phase58-archive.md) §2 / §6 |

## 2. 候选盘点

> 评分口径见[规划规范 §3.1](../../standards/planning.md)。「建议」只是象限建议，不构成进入阶段的授权。

| 编号 | 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
| :--- | :--- | :--- | :--- | :-: | :-: | :-: |
| C1 | `1.7.0` 发布收口与三仓复验 | 发布节奏 / 52 个未发布提交 | 发布前门禁已具备（`check:audit-gate` / 安全 / 周回归）；需版本句、CHANGELOG、三仓复验与 registry 冒烟。**下游当前无法消费 Phase 57 / 58 的全部能力** | 5 | 4 | 首排 |
| C2 | 管理端骨架组件批次 | [M1-2 候选登记](./2026-12-07-phase58-m1-2-component-candidate-registration.md) | 页面头（4/2）与通知中心（4/2）为「排期」口径；语言切换器（3/2）可并入 | 4 | 2 | 排期 |
| C3 | `FileUpload` 单行上传变体 | 同上 | 单仓证据且形态未决（先出形态评估再决定实现与否） | 3 | 2 | 延后 |
| C4 | DataTable 剩余下游诉求 | `caomei-auth` 反馈（2026-12-06） | 分页「x 到 y 共 n 条」区间文案；受控排序第三次点击清除 | 3 | 2 | 延后 |
| C5 | `capture:styles` 采样面补齐 | Phase 58 M3-1 审查 warning | 把列表 / 菜单项 `[data-highlighted]` 与选中态纳入采样并重冻结基线；否则同类样式改动只能靠一次性探针 | 3 | 2 | 延后 |
| C6 | 真机验收（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 触摸拖拽） | Backlog §1.5 | 需设备与人工操作，agent 无法独立完成 | 3 | 2 | 延后 |
| C7 | 移动端四项条件候选（`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate`） | Backlog §1.5 | 三仓仍无页面级证据，维持条件触发 | 2 | 1 | 延后 |
| C8 | 工具链升级（TS 7 / semantic-release 26） | Backlog §1.6 | 均被上游阻塞（TS 7 无程序化 API；SR 26 beta 引擎 + 共享配置缺陷） | 3 | 1 | 延后 |
| C9 | 下游协同（`momei` 可选 peer `kernel`、`caomei-todo` 文档口径） | Backlog §1.8 | 执行主体在下游仓库，本仓等待外部输入 | 3 | 2 | 延后 |
| C10 | 语言矩阵长期扩容 / RTL | Backlog §1.4 | RTL 经 2026-11-18 裁定成本过高；语言扩容按下游需求逐项判定 | 2 | 1 | 延后 |
| C11 | 文档站多版本 / Storybook / Tailwind preset | Backlog §1.6 | 均为条件触发，无当前需求 | 2 | 1 | 延后 |
| C12 | 命令面板（⌘K） | M1-2 候选（1/1） | 纯库间对齐，三仓零引用 | 1 | 1 | 延后 |

## 3. 阶段方向选项

### 方案 A：发布收口

C1（含发布前门槛复核与三仓复验）→ 阶段收口。

- 规模：约 4–6 条（发布前门禁 / 版本句与 CHANGELOG / CI 发布与发布后校验 / 三仓复验 / 收口）。
- 收益：把 Phase 57 / 58 的 52 个提交真正落到下游，形成可回滚的发布节点。
- 风险：组件批次继续积压；发布窗口需授权。

### 方案 B：发布 + 管理端骨架（推荐）

C1 → C2 → C5 → 收口。

- 规模：约 10–12 条，建议拆两批：发布批（C1 必需门禁）与组件批（C2 页面头 + 通知中心，必要时并入语言切换器）。
- 收益：先交付一次发布，再用新能力补上管理端骨架；C5 让后续同类样式改动具备常驻回归。
- 风险：单阶段跨度较大，需要分批登记与容量控制（组件批需按登记规范另立条目）。

### 方案 C：纯组件批次（不发布）

C2 → C3 → 收口。

- 规模：约 6–8 条。
- 收益：快速开发期的新能力优先取向，页面头 / 通知中心两仓共同痛点一次解决。
- 风险：未发布内容继续累积到 60+ 提交，下游长期无法消费；发布风险后移。

### 方案 D：质量与基建（不发布）

C5 → C6 → C7 取证 → 收口。

- 规模：约 5–7 条。
- 收益：补齐回归采样面与真机缺口，降低后续视觉回归风险。
- 风险：无功能收益；真机项依赖设备，agent 侧只能做模拟视口。

## 4. 待用户决策

| 编号 | 问题 | 选项 |
| :--- | :--- | :--- |
| D1 | 下一阶段方向 | A 发布收口 / **B 发布 + 管理端骨架（推荐）** / C 纯组件 / D 质量基建 |
| D2 | `1.7.0` 发布时窗 | 本周内 / 下周窗口 / 本阶段不发布 |
| D3 | 组件批次范围 | 页面头 + 通知中心 / 再加语言切换器 / 再加单行上传变体评估 |
| D4 | DataTable 两项（区间文案 + 第三次点击清除）是否纳入 | 纳入 / 留 Backlog |
| D5 | `capture:styles` 采样面补齐是否纳入 | 纳入（需重冻结基线） / 留 Backlog |
| D6 | 真机验收是否纳入 | 纳入（需设备与人工） / 留 Backlog |

## 5. 不纳入本轮的候选（结论）

- C7 移动端四候选：三仓仍无页面级证据，维持 Backlog 触发条件。
- C8 / C10 / C11：被上游或外部条件阻塞，维持延后。
- C12 命令面板：无用量与方向授权，维持延后。
- C6 真机验收：agent 侧无法独立执行，除非用户提供设备与操作窗口。

## 6. 载体影响

- 本记录只产出候选与建议；`docs/plan/todo.md` 不新增条目，`docs/plan/roadmap.md` 不新增阶段行（规划规范 §4：阶段编号只在授权启动时分配）。
- Backlog 无需新增候选（C1 ~ C12 均已在册或已由本轮评估承接）；C1 的发布窗口在登记阶段时从 §1.1 迁出。
- 审计节奏：`nextAudit` = 2026-12-11（周级 UI + 安全），属周期义务，不占阶段条目。
