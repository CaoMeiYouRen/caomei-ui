# 待办归档深度分片：Phase 52

> 迁出自 [todo-archive.md](../todo-archive.md) 主窗口（2026-12-07 Phase 57 归档批次；机械迁移：相对链接深度按目录层级调整，正文不改写）。

## Phase 52：移动端第三批取证、国际化与宽屏评估、测试稳定与文档收口（**2026-12-03 完成并归档；本阶段不发布**）

- 时间：2026-12-03 用户就[第三十七轮范围评估](../../design/governance/2026-12-03-next-stage-scope-evaluation-37.md) 裁定 D1 = B（移动端第三批）/ D2 = 本阶段不发布 / D3 = overlay E2E 稳定性 / D4 = 矩阵余量 11 页 / D5 = 国际化二期与 RTL 评估（宽屏来自备注「B + C + D 中取一部分进行评估」）；2026-12-03 登记，同日完成并归档。范围与验收口径的唯一载体见 [Phase 52 登记批次](../../design/governance/2026-12-03-phase52-registration.md) §1 / §2；归档动作见 [Phase 52 归档批次](../../design/governance/2026-12-03-phase52-archive.md)。
- 范围与授权：**6 条主线 / 10 条原子条目**（构成对账 2 + 1 + 2 + 2 + 1 + 2 = 10）：overlay E2E 稳定性 **2** / 移动端四候选页面级取证 **1** / 按结论实现或补配方 **2** / 国际化二期与 RTL 评估 **2** / `xl` 断点评估 **1** / 矩阵余量 11 页与计数复核 **2**。本阶段**不发布**，`latest` 维持 `1.5.0`。
- 非目标：不发布、国际化二期 / RTL / `xl` 只评估不实现、无页面证据不实现、真机 / 跨内核 / 下游仓库修改不在本阶段。

### M1 overlay E2E 稳定性（2 条）

- **M1-1 三类 flake 定位与修复**（`701e8dd8`）：取消按钮 strict mode（夹具演示按钮含「取消」文本）改为面板内 `exact` 定位；面板几何读取前等待挂载；外部点击改用 body locator 点击，等待 Reka `setTimeout(0)` 后挂载的外部点击监听。`pnpm test:e2e:overlay-flake` 100/100；RG `standard` Pass。
- **M1-2 稳定性守卫与测试口径**（`a8ab062b`）：新增 `test:e2e:overlay-flake`（两个 spec × `--repeat-each=10`），测试规范 §6.3 写入用法、三类根因与负向验证；临时回退修复后入口 exit 1（96 passed / 4 failed），恢复后全绿。RG `standard` Pass。

### M2 移动端第三批取证（1 条）

- **M2-1 四候选页面级取证**（`162d91ce`）：`gh api` 三仓快照（`caomei-auth` `c568f880` / `momei` `27553a03` / `dependfix` `e2a69838`）页面级扫描；`Signature` / `IndexBar` / `SwipeNavigate` 无页面级证据，`Calendar` 事件视图仅 `momei` `/admin/calendar` 1 页（缺全天 / 跨天 / 时区字段与窄屏规则）；四项均不满足三条标准，回填 Backlog；`caomei-todo` 无 GitHub 仓库与代码。RG `standard` Pass。

### M3 移动端落地（2 条）

- **M3-1 按结论补配方**（`1bfef6fc`）：不命中路径，为最高优先候选 `Calendar` 事件视图出只读月视图配方（日期分组契约、7 列 → 卡片流、可访问性约定、五档几何读数 320 / 390 / 767 / 768 / 1024）。RG `standard` Pass。
- **M3-2 配方登记面**（`d4d8d64f`）：新增中英可运行示例 `docs/examples/mobile/calendar-events.vue` + 英文版，移动端指南中英同一位置登记并交叉链接 M3-1 记录；文档站 390 / 768 / 1024 实测无横向溢出、切换与选择交互正常。RG `standard` Pass。

### M4 国际化二期与 RTL 评估（2 条）

- **M4-1 国际化二期评估**（`692a1047`）：7 门 LTR（`it-IT` / `nl-NL` / `pl-PL` / `tr-TR` / `vi-VN` / `th-TH` / `id-ID`）资源、语言包缺口、成本 4.5–6.5 人日与五批落地顺序；复数 / 插值对比内建 `Intl.PluralRules` 与 ICU 库，推荐零依赖方案，不引入依赖。RG `standard` Pass。
- **M4-2 RTL 边界复核**（`06b9d41a`）：`dir` 未贯通、物理方向属性 97 行 / 37 文件、方向图标 26 处 / 14 文件、无 RTL E2E 与视觉基线；维持「不随二期」，给出触发条件与 15–25 文件 / 5–8 人日立项范围。RG `standard` Pass。

### M5 宽屏评估（1 条）

- **M5-1 `xl` 断点与 1536+ 规则评估**（`2b54b357`）：阈值建议 1536；栅格增强档、容器 `max-width` token 与表格密度规则；公共 API 属 minor，前置为登记「增强档 `min-width` 例外」；本阶段不加空断点，给出零 API 替代。RG `standard` Pass。

### M6 移动文档债（2 条）

- **M6-1 矩阵余量 11 页**（`50ca6bf6`）：补 `picker` / `qrcode` / `splitter` / `statistic` / `sticky` / `tag-group` / `tour` / `tree` / `tree-select` / `tree-virtualizer` / `watermark` 中英行；矩阵 98 行 / 70 模式 / 28 无专属规则，计数守卫通过。RG `standard` Pass。
- **M6-2 矩阵计数与模板复核**（`fa1a5506`）：计数守卫通过；三项模板串档检查零命中（`width:100%` 5 行均为字段类）；新增 11 行与组件根样式逐项一致，无需修正。RG `standard` Pass。

### 阶段总结

- **6 条主线 / 10 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.5.0`。
- **质量门**：`pnpm test` **4249 例**全绿；`lint:check` / `typecheck` / `typecheck:docs` / `docs:build` / `governance:check` 全绿；`test:e2e:overlay-flake` 100/100；矩阵计数守卫 98 = 70 + 28。
- **CI**：master `ab3a0e92` 的 Test run `47097879075` attempt 1 / 2 / 3 连续 success（overlay job 三次 success）；Security Alerts / Deploy / TODO / CodeQL 同 SHA success。
- **长期任务**：Phase 52 收口门槛复核为第 56 轮（2026-12-03），两组任务均无待执行批次，条件触发候选维持；详见 [`recurring.md`](../recurring.md) §3。
- **wisdom**：`.session/wisdom.md` 活跃 **10 条**（< 20），本轮不触发蒸馏。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 进度表 / 条目表）/ `roadmap.md`（§1 当前态、Phase 52 行与深链）/ `todo-archive.md`（本块入窗、Phase 47 迁出、窗口口径与行数）/ `archive/index.md`（phase-47 行与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改。

### 未覆盖边界

- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充、`PinchZoom` 真机捏合手感、DragSort 长按体感仍未执行。
- **跨内核**：Firefox / Safari 的 Pointer Events、`PinchZoom` 双指手势未实机取证。
- **overlay 稳定性**：三类 flake 已由 CI attempt 1–3 验证；其余 overlay 用例未做全量 repeat 压测。
- **国际化 / RTL / `xl`**：本阶段只评估不实现；二期语言、复数能力、RTL 与宽屏规则均未落地。

### 遗留与后续候选

- **`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate`**：条件触发，见 [Backlog](../backlog.md) §1.5。
- **国际化二期 7 语与复数 / 插值**：见 [Backlog](../backlog.md) §1.4；RTL 与 `xl` 断点见 §1.4 / §1.6。
- **真机与跨内核取证**：见 [Backlog](../backlog.md) §1.5 / §1.6。
- **发布窗口**：`1.5.0` 于 2026-11-29 发布；`1.6.0` 继续积压，任何发包仍须用户最终授权。
