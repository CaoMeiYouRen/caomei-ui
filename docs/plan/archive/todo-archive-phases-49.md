# 待办归档深度分片：Phase 49

> 迁出自 [todo-archive.md](../todo-archive.md) 主窗口（2026-12-05 Phase 54 归档批次；机械迁移：相对链接深度按目录层级调整，正文不改写）。

## Phase 49：移动端组件文档补全与交互/装置收尾（**2026-12-01 完成并归档；本阶段不发布**）

- 时间：2026-12-01 用户就[第三十四轮范围评估](../../design/governance/2026-12-01-next-stage-scope-evaluation-34.md) §5 裁定 **D1 = C（调整后登记）**、**D2 = 本阶段不发布**、**D3 = 延后且不再考虑兼容 webpack**、**D4 = 全部移动可用组件分批**、**D5 = 追认 capture 装置改动**后登记；同日交付 **4 条主线 / 14 条原子条目**，用户指令「开始归档」后完成阶段归档。范围与验收口径的唯一载体见 [Phase 49 登记批次](../../design/governance/2026-12-01-phase49-registration.md) §1 / §2，归档动作见 [Phase 49 归档批次](../../design/governance/2026-12-01-phase49-archive.md)。
- 范围与授权：移动端文档批次 1–12（每批 6 个组件页 / 12 文件，覆盖矩阵 72 行）+ 指南与总览交叉 1 + `both` 模式重叠修复 1，构成对账 **5 + 5 + 3 + 1 = 14**；本阶段**不发布**。
- 非目标：发布、webpack 兼容与补测（用户裁定不再考虑，结论见 [Backlog](../backlog.md) §3）、RTL / 国际化二期、手势件、`xl` 断点、破坏性 API、Tailwind / UnoCSS、新增组件、修改下游仓库。

### M1 移动端文档：批次 1–5（5 条）

- **M1-1 批次 1**（`45434b19`）：accordion / action-sheet / alert / auto-complete / avatar / back-top 六页补「移动端适配」小节，中英同步；回填矩阵 avatar / back-top 两行（定尺寸 / 固定定位）。RG R1 `quick` Pass（2 warning 收口）。
- **M1-2 批次 2**（`1fbacfbb`）：badge / breadcrumb / button / button-group / calendar / card 六页同上；按源码回填矩阵 calendar 行（内联定宽、无面板滚动降级）。RG R1 Reject → R2 Pass。
- **M1-3 批次 3**（`d1a387db`）：cascader / cell / cell-group / chart / checkbox / checkbox-group 六页同上；回填矩阵 cascader / checkbox / checkbox-group 三行并同步英文矩阵六行。RG R1 Pass → 收口确认 Pass。
- **M1-4 批次 4**（`5a50161f`）：col / color-picker / confirm-dialog / data-view / date-picker 五页补节，`data-table` 既有小节更名为「移动端适配」；回填矩阵 col / confirm-dialog / dialog 三行。RG R1 Reject → R2 Pass。
- **M1-5 批次 5**（`e3c05ac3`）：descriptions / divider / dropdown-menu / empty 四页补节，`dialog` / `drawer` 既有小节更名；RG R1 Reject → R2 Pass。

### M2 移动端文档：批次 6–10（5 条）

- **M2-1 批次 6**（`3d5c7384`）：float-label / image / input / input-group 四页补节，`file-upload` / `form` 更名；RG R1 Reject → R2 Pass。
- **M2-2 批次 7**（`93c44766`）：input-number / input-otp / menu / message / multi-select / nav-bar 六页同上；回填矩阵 input-otp 行。RG R1 Reject → R2 Pass。
- **M2-3 批次 8**（`279ec1d7`）：paginator / password / popconfirm / progress-bar / progress-spinner 五页补节，`popover` 更名；RG R1 Reject → R2 Pass。
- **M2-4 批次 9**（`657fb600`）：radio-group / rating / result / rich-text-editor / row / select 六页同上；回填矩阵 row 行断点生效档。RG R1 Reject → R2 Pass。
- **M2-5 批次 10**（`a22517cc` + 补漏 `d84855f0`）：skeleton / slider / split-button / stepper / switch 五页补节，`switch` 更名；回填矩阵 slider / switch 两行。行号映射偏差（应含 select-button、实做 tabbar）在补漏提交中修正：`select-button` 既有窄屏小节改写为「移动端适配」并回填矩阵第 55 行。RG R1 Reject → R2 Pass；补漏 R1 Reject → R2 Pass。

### M3 移动端文档：批次 11–12 与指南交叉（3 条）

- **M3-1 批次 11**（`401cae9e`）：tag / tags-input / textarea / time-picker 四页补节，`tabs` 更名；回填矩阵 tag / tags-input / textarea / toolbar 行。RG R1 Reject → R2 Pass。
- **M3-2 批次 12**（`2d344daa`）：timeline / toast / toggle-button / toolbar / tooltip / transfer 六页同上；回填矩阵 toolbar / toast / transfer 行。RG R1 Reject → R2 Pass。
- **M3-3 指南与总览交叉**（`5326a848`）：移动端指南新增「按组件查看适配要点」小节，矩阵「相关」补反向入口，中英同步；组件总览只做反向核对未改动。RG R1 Reject → R2 Pass。

### M4 交互与装置收尾（1 条）

- **M4-1 `both` 模式右缘重叠修复**（`a9a2e853`）：`both` 为滚轮入口预留右侧空间（入口宽 + `space-1`），末段与入口的重叠由实测 7px 收窄为 7px 间隙；几何门禁按模式拆分段位起点断言，新增「末段右缘 ≤ 入口左缘」与预留量断言（负向对照注入 `padding-inline-end: 0` 必失败）；测试规范与组件页同步；`input` / `wheel` 与视觉基线不受影响。RG R1 `standard` Pass。
### 阶段总结

- **4 条主线 / 14 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.5.0`。
- **提交对账**：执行窗口 `git log --oneline f250fd53..da885417` → **18**（15 条交付提交 = 14 条条目，M2-5 含批次 10 补漏；另 3 条规划状态同步）；归档批次提交另计。
- **质量门**：`docs:check` 全链（links / structure / config-links / i18n-parity 109 对 / version / interpolation / example-refs / showcase / demo-external-images / line-count / i18n）、`lint:check`、`lint:css:check`、`lint:md:check`、`typecheck`、`governance:check` 全绿；定向：`test:e2e:geometry` 8/8、`time-picker.test.ts` 20/20；CI（head `da885417`）Test & Build / Quality / Visual / Interactive E2E / Deploy / Security Alerts 全 success。
- **Review Gate**：逐条 14 条（含批次 10 补漏）均取得 `Pass`，其中 12 条经历一次 `Reject` 后于 R2 关闭；归档批次 RG 见 [Phase 49 归档批次](../../design/governance/2026-12-01-phase49-archive.md) §8。
- **长期任务**：本阶段不发布，周级门槛复核留给发布窗口。
- **wisdom 蒸馏**：`.session/wisdom.md` 活跃 13 条（< 阈值 20，不蒸馏）。
### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-rg-counts` / `check:archive-sections` / `check:archive-index` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 进度表 / 条目表）/ `roadmap.md`（§1 当前态、Phase 49 行与 §5）/ `todo-archive.md`（本块入窗、Phase 44 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-44 行与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。
### 未覆盖边界

- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充与触摸拖拽仍无真机执行（候选见 [Backlog](../backlog.md) §1.5）。
- **`both` + 12h / 分钟档 / 窄屏几何**：几何门禁只覆盖默认含秒档的 `both`，其余组合未做断言（夹具无对应组合）。
- **移动端文档覆盖集合**：矩阵 72 行以外的 21 个新组件页（`anchor` / `carousel` / `tree` 等）不在本阶段判定集合，按登记口径并入下一轮文档窗口。
- **跨内核**：Firefox / Safari 的滚轮步进与面板定位未实机取证。

### 遗留与后续候选

- **矩阵模板口径存量**：`badge` / `radio-group` / `rating` / `password` 等行仍保留「width:100% / 默认 max-width token」模板表述，M3-3 未逐行清扫，列入下一轮组件总览反向核对观察项。
- **真机与跨内核取证**、`xl` 断点、国际化二期 / RTL 等候选见 [Backlog](../backlog.md)。
- **发布窗口**：`1.5.0` 于 2026-11-29 发布，最早可发布日 2026-12-04，须用户最终授权。
