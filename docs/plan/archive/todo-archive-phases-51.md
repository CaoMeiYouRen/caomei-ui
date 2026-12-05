# 待办归档深度分片：Phase 51

> 迁出自 [todo-archive.md](../todo-archive.md) 主窗口（2026-12-05 Phase 56 归档批次；机械迁移：相对链接深度按目录层级调整，正文不改写）。

## Phase 51：移动端第二批、安全收口与移动文档债（**2026-12-03 完成并归档；本阶段不发布**）

- 时间：2026-12-02 用户就[第三十六轮范围评估](../../design/governance/2026-12-02-next-stage-scope-evaluation-36.md) 裁定 D1 = B（移动端第二批）/ D2 = 本阶段不发布 / D3 = `PinchZoom` + `SwipeNavigate` + `Signature`·`IndexBar`·`Calendar` 取证 / D4 = 21 页矩阵首批 + 模板清扫 / D5 = 三条安全告警全部处置；2026-12-02 登记，2026-12-03 完成并归档。范围与验收口径的唯一载体见 [Phase 51 登记批次](../../design/governance/2026-12-02-phase51-registration.md) §1 / §2；归档动作见 [Phase 51 归档批次](../../design/governance/2026-12-03-phase51-archive.md)。
- 范围与授权：**5 条主线 / 9 条原子条目**（构成对账 2 + 2 + 2 + 1 + 2 = 9）：安全告警处置 **2** / `PinchZoom` **2** / `SwipeNavigate` **2** / 移动端条件触发取证 **1** / 移动端文档债 **2**。本阶段**不发布**，`latest` 维持 `1.5.0`；`axe-core` PR #95 不在本阶段。
- 非目标：不发布、`Signature` / `IndexBar` / `Calendar` 只取证不实现、不做 RTL / 国际化二期 / `xl` 断点 / 破坏性 API / Tailwind / UnoCSS / 自动发布 / 修改下游仓库。

### M1 安全告警处置（2 条）

- **M1-1 `glob` 双链覆盖与验证**（`45ab7190`）：新增 `glob@^13` / `glob@^14` 覆盖，收敛到 14.0.6，消除 `@lint-md/cli` 14.0.4 与 `js-beautify` 13.0.7；`lint:md` / `docs:build` / `test:nuxt-smoke` / `test` 四项全绿；Dependabot #77 关闭。RG R1 `deep` Pass（0 blocker / 1 warning / 3 suggest）。
- **M1-2 `minimatch` 链处置与 PR #105 收口**（`c4a3d0da`）：`typescript-eslint` 8.74.0、`editorconfig@^3 → ^4.0.2`、`readdir-glob@^3 → ^4.0.0`（执行期补登第四条父链）、`minimatch@^10 → ^11.0.9` 防回流，`10.2.6` 清零；#81 / #84 关闭，PR #105 关闭并注明等效提交。RG R1 `deep` Pass + R2 `quick` delta Pass。

### M2 `PinchZoom`（2 条）

- **M2-1 实现与单测**（`401421b4`）：双指缩放、放大后拖动、双击放大 / 复位、按钮与键盘兜底、边界钳位与取消回弹、受控 `scale`、SSR 安全；只跟踪前两指，第三指不入表。18 例单测。RG R1 `standard` Reject（三指基准 / 触摸双击 / stylelint）→ R2 Pass。
- **M2-2 文档、示例、E2E 与矩阵**（`d15f586e` / `0760a45a`）：中英组件页 + 2 个双语示例；侧栏 / 总览 / §5 / §11 / 画廊 / 矩阵 / a11y 夹具登记；Playwright 捏合、按钮、键盘、双击，mobile / tablet / desktop 12/12。RG R1 Reject → R2 Reject → R3 Pass（收尾 0 blocker）。

### M3 `SwipeNavigate`（2 条，触发未满足）

- **M3-1 触发判定**（`b09f8967`）：按 Phase 50 M1-3 §3 两条标准核对——无「任务分组左右切换」页面级需求、壳层路由方案未定 → **触发未满足，不实现**；落契约骨架并回填 Backlog。RG R1 Reject（2 blocker / 3 warning / 2 suggest）→ R2 Reject → R3 Pass。
- **M3-2 契约**（`ddf5ea6f`）：补齐浏览器边缘 20px、纵向锁定、横向滚动容器、交互元素、浮层冲突规则与无障碍兜底（按钮 / 键盘 / 本地化播报 / 降级），不写实现承诺。RG R1 Pass（0 blocker / 2 warning / 3 suggest）。

### M4 移动端条件触发取证（1 条）

- **M4-1 `Signature` / `IndexBar` / `Calendar` 事件视图**（`b24d0ff8`）：按三条标准逐项裁定均延后（条件触发 / 配方优先 / 待数据模型与视图范围），补评分锚点并回填 Backlog。RG R1 Reject（1 blocker / 2 warning / 3 suggest）→ R2 Reject → R3 Pass。

### M5 移动端文档债（2 条）

- **M5-1 矩阵首批 10 页**（`22a60c1b`）：按组件根样式补 `anchor` / `carousel` / `collapsible` / `combobox` / `context-menu` / `countdown` / `editable` / `hover-card` / `menubar` / `navigation-menu`；矩阵 87 行 / 63 模式 / 24 无专属规则；余量 11 页登记 Backlog。RG R1 Reject（1 blocker / 2 warning / 2 suggest）→ R2 Reject → R3 Pass。
- **M5-2 矩阵模板口径复核**（`7b96d6aa`）：三项模板串档检查两项零命中、`width: 100%` 4 行均为真实字段宽；`badge` / `radio-group` / `rating` / `password` 四行与根样式一致，无需修正。RG R1 Pass。
- **新增守卫**：`check-mobile-matrix-counts` 校验中英矩阵行数 / 分类 / 已知缺口 / 对账句并断言分类求和，接入 `docs:check`。

### 阶段总结

- **5 条主线 / 9 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.5.0`。
- **提交对账**：PR #106（`09aa1d99`）、#107（`913b9fb2`）、#108（`abe702bc`）、#109（`2b1a4a9a`）；分支提交见各条。
- **质量门**：`pnpm test` **234 文件 / 4248 例**全绿；`lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs` / `docs:check` / `governance:check` / `build` + `check:build` / `docs:build` 全绿；E2E：PinchZoom 三档 12/12、responsive 320 档 1/1；SwipeAction / DragSort 定向 28 例。
- **CI**：PR #106 / #107 全绿；PR #108 合并后除 Mergify 外 8 条 check run 回填全 SUCCESS；PR #109 的 `Interactive E2E (overlay)` 为已知 flake（`popconfirm` / `tree-select`，116 passed / 2 flaky / 2 failed），待 Actions 恢复后复跑；master 的 `abe702bc` / `2b1a4a9a` 运行待补看。
- **长期任务**：Phase 51 收口门槛复核为第 55 轮（2026-12-03），两组任务均无待执行批次，条件触发候选维持；详见 [`recurring.md`](../recurring.md) §3。
- **wisdom**：`.session/wisdom.md` 活跃 **10 条**（< 20），本轮不触发蒸馏。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 进度表 / 条目表）/ `roadmap.md`（§1 当前态、Phase 51 行与深链）/ `todo-archive.md`（本块入窗、Phase 46 迁出、窗口口径与行数）/ `archive/index.md`（phase-46 行与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改。

### 未覆盖边界

- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充、`PinchZoom` 真机捏合手感、DragSort 长按体感均未真机执行。
- **跨内核**：Firefox / Safari 的 Pointer Events、`PinchZoom` 双指手势未实机取证。
- **矩阵覆盖**：余量 11 页（`picker` / `qrcode` / `splitter` / `statistic` / `sticky` / `tag-group` / `tour` / `tree` / `tree-select` / `tree-virtualizer` / `watermark`）未纳入。
- **CI 补证**：PR #108 / #109 合并时 Actions 不可用，master 运行待恢复后补看。

### 遗留与后续候选

- **`SwipeNavigate`**：契约已定，触发条件见 [Backlog](../backlog.md) §1.5。
- **`Signature` / `IndexBar` / `Calendar` 事件视图**：条件触发，见 [Backlog](../backlog.md) §1.5。
- **矩阵余量 11 页**：下一文档窗口。
- **真机与跨内核取证**：见 [Backlog](../backlog.md) §1.5 / §1.6。
- **发布窗口**：`1.5.0` 于 2026-11-29 发布，任何发包仍须用户最终授权。

