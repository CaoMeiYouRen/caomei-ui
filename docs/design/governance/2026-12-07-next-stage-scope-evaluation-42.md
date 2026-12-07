# 第四十二轮范围评估（下一阶段规划输入）

> 时间：2026-12-07
> 性质：**评估与选项，不构成阶段登记**（规划规范 §3）。阶段编号只在用户授权启动时分配。
> 前置：Phase 57 已交付 14 / 15（M5-1 归档待授权）；`latest` = `1.6.0`；`1.7.0` 未发布。

## 1. 当前事实快照（2026-12-07）

| 项 | 状态 | 取证（命令 / 时点） |
| :--- | :--- | :--- |
| Phase 57 | M1 4/4、M2 4/4、M3 4/4（含 M3-3 周回归 build）、M4 2/2；M5-1 归档待授权 | `docs/plan/todo.md` 进度表；`git log --oneline 87aaeccc -1` |
| master | `87aaeccc`（含 Phase 57 与列表/菜单高亮修复） | `git rev-parse origin/master` |
| 发布 | `latest` 1.6.0；Release 仅手动触发，未发布 1.7.0 | `npm view caomei-ui version --registry=https://registry.npmjs.org`（2026-12-07） |
| open issue / PR | 0 / 0 | `gh issue list --state open` / `gh pr list --state open` |
| Dependabot 告警 | critical 0 / high 0 / medium 0 / low 0（open 0） | `pnpm check:security-alerts`、`gh api repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open`（2026-12-07） |
| `pnpm audit` | **1 high** `ws@8.22.0`（`>=8.0.0 <8.23.0`，GHSA-37g9-w4hg-h9qr；dev 链 `happy-dom` / `nuxt` devtools） | `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate`（2026-12-07）；周回归 `47676764312` 的 Security Audit 内该步骤 exit 1（`continue-on-error`，job 仍绿） |
| 审计 | UI `2026-12-06 standard pass`（5 findings verified）；安全基线 `deep pass`（medium 1 / low 4） | `docs/design/governance/audit-state.json`；`pnpm check:audit-gate` |
| CI | 周回归 `47676764312` **success**，但 Security Audit 的 `pnpm audit` 步骤非阻断失败（见上）；master 最近 push 全绿 | `gh run view 47676764312`（2026-12-07） |

## 2. 候选盘点

> 评分口径见规划规范 §3.1；「建议」只是象限建议，不构成进入阶段的授权。

| 编号 | 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
| :--- | :--- | :--- | :--- | :-: | :-: | :-: |
| C1 | Phase 57 归档（M5-1） | `todo.md` | 同步 todo-archive / roadmap / 治理索引 / `.session`，第 62 轮门槛复核；不归档则下一阶段无法合法登记 | 4 | 4 | 首排（前置） |
| C2 | `1.7.0` 发布与下游复验 | Phase 57 D4、发布节奏 | 发布前门禁（`check:audit-gate` / 安全 / 周回归）已具备；需版本句 / CHANGELOG / 下游三仓复验 / registry 冒烟 | 5 | 4 | 首排 |
| C3 | `.env` 忽略规则补齐（SEC-B01） | 安全基线 | `.gitignore` 未忽略 `.env`，与红线冲突；单文件、可即时修；属仓库卫生项，插队需 D3 授权 | 5 | 5 | 首排（插队需授权） |
| C3b | `ws` 升级到 `>=8.23.0`（GHSA-37g9-w4hg-h9qr） | `pnpm audit` | dev 链 `happy-dom` 与 `nuxt` devtools 各带 `ws` 8.22.x；`pnpm audit` 1 high。修复 = overrides 收敛 `ws: ^8.23.0` 并重锁 | 5 | 5 | 首排 |
| C4 | 富文本信任边界与低风险安全项（SEC-B02 ~ B05） | 安全基线 | 组件页声明 mermaid / katex / echarts / iframe 信任边界；href 协议白名单等低风险项（未选 C4 时落 backlog） | 4 | 3 | 排期 |
| C5 | 审计与守卫增强 | 本轮审计 follow-up | `check-audit-gate` 增加 `lastUiAudit` / `lastSecurityAudit` 结构校验；`check-design` 档位枚举补 `xlarge`；`design-spec §7` 补 Avatar `xlarge` 映射 | 3 | 2 | 排期 |
| C6 | DataTable 剩余下游诉求 | `caomei-auth` 反馈 | 分页「x 到 y 共 n 条」区间文案；受控排序第三次点击清除 | 3 | 2 | 延后 |
| C7 | 管理端组件缺口复盘 | 快速开发期取向 | 对照 PrimeVue / Element Plus 清单与下游用量，产出下一批组件候选；本组候选池当前为空 | 3 | 2 | 延后 |
| C8 | 移动端条件候选（`Signature` / `IndexBar` / `Calendar` 事件 / `SwipeNavigate`） | Backlog §1.5 | 三仓仍无页面级证据，维持延后 | 2 | 1 | 延后 |
| C9 | 工具链升级（TS 7 / semantic-release 26） | Backlog §1.6 | 均被上游阻塞（TS 7 无程序化 API；SR 26 beta 引擎 + 共享配置缺陷） | 3 | 1 | 延后 |
| C10 | 文档站多版本 / Tailwind preset / Storybook | Backlog §1.6 | 均为条件触发，无当前需求 | 2 | 1 | 延后 |
| C11 | 真机验收与软键盘 | Backlog §1.4 / §1.5 | 等待设备或真机反馈 | 3 | 2 | 延后 |
| C12 | `cmyr` 图标运行时 peer（I5） | Backlog §1.9 | 仅当出现运行时字符串加载用例 | 2 | 1 | 延后 |

## 3. 阶段方向选项

### 方案 A：发布收口

C1 → C3b（`ws` 升级；若 D3 不授权则按安全规范 §2.1 留痕豁免）→ C2（+ 1.7.0 版本同步 / 下游三仓复验 / registry 冒烟）→ 阶段收口。

- 规模：约 6–8 条；收益 = 把 Phase 57 的 14 条交付真正落到下游，形成一次可回滚的发布节点。
- 风险：发布窗口需要授权；下游 `momei` 仍需可选 peer `kernel`（属下游侧）。

### 方案 B：安全与质量收尾（不发布）

C1 → C3 / C3b → C4 → C5 → 收口。

- 规模：约 6–8 条；收益 = 关闭安全基线全部 medium、把审计门禁补成结构校验。
- 风险：Phase 57 的功能交付继续停留在未发布状态，下游无法消费。

### 方案 C：混合（A + B 前置，推荐）

C1 → C3 / C3b（安全插队）→ C2（发布）→ C4 / C5（发布后补）→ C7 复盘（若窗口允许）。

- 规模：约 10–12 条，建议拆两批：发布前（C1/C3/C2 必需门禁），发布后（C4/C5/C7）。
- 收益：先落地发布，再补安全与治理；符合「安全插队 + 发布优先」。
- 风险：单阶段跨度较大，需要分批登记与容量控制。

### 方案 D：新能力优先（不发布）

C1 → C7（组件缺口复盘）→ 依复盘登记组件批次（如管理端数据 / 表单增强）。

- 规模：复盘 2–3 条 + 组件批次另评估；收益 = 快速开发期的新功能优先取向。
- 风险：Phase 57 交付与安全 medium 继续积压；发布窗口后移。

## 4. 待用户决策

| 编号 | 问题 | 选项 |
| :--- | :--- | :--- |
| D1 | 下一阶段方向 | A 发布收口 / B 安全质量 / C 混合（推荐）/ D 新能力 |
| D2 | `1.7.0` 发布时窗 | 本周末窗口 / 下周窗口 / 本阶段不发布 |
| D3 | 安全项（SEC-B01 + `ws` high）是否插队立即修 | 立即（阶段外插队）/ 随阶段首批 / 暂不修 |
| D4 | Phase 57 归档时点 | 现在（阶段登记前）/ 随下一阶段收口 |
| D5 | 管理端组件缺口复盘是否纳入 | 纳入（阶段内条目）/ 仅登记 Backlog |

## 5. 不纳入本轮的候选（结论）

- C8 移动端四候选：三仓仍无页面级证据，维持 Backlog 触发条件。
- C9 / C10 / C11 / C12：均被上游或外部条件阻塞，维持延后。
- DataTable 两项（C6）：下游未再次提出，按快速开发期取向不抢占新功能 / 发布排期。

## 6. 载体影响

- 本记录只产出候选与建议；`todo.md` 不新增条目，`roadmap.md` 不新增阶段行。
- Backlog 已同步：移除已交付的 `commitizen` 5 候选；DataTable 行删除交付摘要；新增 SEC-B01、SEC-B02、SEC-B03 ~ B05、`ws`（C3b）四行。
