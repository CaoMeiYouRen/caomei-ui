> 本文件由[待办归档](../todo-archive.md)主窗口机械迁出（2026-12-09，Phase 59 归档批次）；迁移仅调整相对链接深度（`../` → `../../`，同目录 `./` → `../`），正文未改写。

## Phase 54：宽屏与文档体验、对比度方案、跨内核与移动取复证（**2026-12-05 完成并归档；本阶段不发布**）

- 时间：2026-12-04 登记，2026-12-04 [范围增补](../../design/governance/2026-12-04-phase54-scope-amendment.md) 为 **8 条主线 / 18 条原子条目**（原登记 5 条 / 11 条为增补前时点值），2026-12-05 用户指令「开始归档」。范围与验收口径见 [Phase 54 登记批次](../../design/governance/2026-12-04-phase54-registration.md) 与[范围增补批次](../../design/governance/2026-12-04-phase54-scope-amendment.md)，归档动作见 [Phase 54 归档批次](../../design/governance/2026-12-05-phase54-archive.md)。
- 范围与授权：宽屏 / `xl` 评估 2、文档站体验 2、默认边框对比度方案 2、跨内核定向回归 3、移动端四候选取复证 2、边框必需面修复 3、单 Demo 抽屉 3、跨内核固定 CI 1；构成对账 **2 + 2 + 2 + 3 + 2 + 3 + 3 + 1 = 18**；本阶段**不发布**，`latest` 维持 `1.5.0`。
- 非目标：发布、`xl` / RTL / 四移动候选组件实现、真机取证、全量 E2E 宽屏化、改下游仓库、新增运行时依赖、改公共 API。

### M1 宽屏与 `xl` 评估（2 条）

- **M1-1 `xl` 立项包**（`aec22566`）：1536 增强档、白名单扩项、`min-width` 登记制前置、11–13 文件与成本；只评估。RG `quick` R1 Pass（4W / 3S）。
- **M1-2 宽屏影响面**（`292ce92a`）：`wide-1536` / `desktop-1920` 只跑响应式 spec、只证明不回归；规范 / 文档 / 中英示例 / 矩阵清单与 B1–B3。RG R1 Reject（1B）→ R2 Pass。

### M2 文档站体验（2 条）

- **M2-1 单 Demo 抽屉方案**（`d06ecf7f`）：注册表落 `docs/.vitepress/demo-registry.json`、`/preview`、主题 / 高度、4.5–5 人日；只评估。RG R1 Reject → R2 Reject → R3 Pass。
- **M2-2 文档示例与导航审计**（`3af0973d`）：中英各 10 页抽检，H2 / Demo / 示例引用 / prop 对账一致；0 修复、0 新增 Backlog。RG R1 Pass（0B / 2W / 4S）。

### M3 默认边框对比度方案（2 条）

- **M3-1 边框 3:1 方案**（`ab2421dd`）：亮 1.24 / 暗 1.38 复算，识别 8 处必需面、45 个装饰文件；推荐逐点 `control-border`，不改全局 token。RG R1 Reject（2B）→ R2 Pass。
- **M3-2 基线重冻结成本**（`f19bbe28`）：54 张基线、推荐方案 4 张、步骤 / CI / 风险；只评估。RG R1 Pass（0B / 2W / 3S）。

### M4 跨内核定向回归（3 条）

- **M4-1 Firefox**（`cb524c1f`）：独立 config + spec，四条路径 4/4；主配置 `testIgnore` 双向隔离。RG R1 Pass（0B / 2W / 2S）。
- **M4-2 WebKit**（`ec3aa830`）：共享 spec 4/4，未发现差异。RG R1 Pass（0B / 2W / 3S）。
- **M4-3 汇总与入口**（`371dd01d`）：差异登记、未覆盖面、`test:e2e:firefox|webkit|cross-browser`。RG R1 Pass（0B / 3W / 3S）。

### M5 移动端四候选取复证（2 条）

- **M5-1 四候选复证**（`3e9ab0fd`）：三仓新快照（`1a110ca9` / `788f1929` / `7a9f6a7d`）；`Signature` / `IndexBar` / `SwipeNavigate` 0 页面，`Calendar` 事件视图仅 `momei` 单页；四项不满足。RG R1 Reject（1B）→ R2 Pass。
- **M5-2 Backlog 回填**（`ce670047`）：四行恢复、基线 SHA 与触发条件更新；无新组件。RG R1 Reject（1B）→ R2 Pass。

### M6 默认边框必需面修复（3 条）

- **M6-1 8 处实现**（`b52fe1b4`）：picker / rating / carousel / back-top / pinch-zoom / drag-sort / transfer / splitter 改 `control-border`；亮 3.41 / 暗 3.49；契约测试。RG R1 Pass（0B / 4W / 3S）。
- **M6-2 基线 + 中文文档**（`069b7f95`）：54 张全量通过、0 张 PNG 变化（细线差异低于容差）；4 个中文页默认值同步。RG R1 Reject（2B）→ 修复后 Pass。
- **M6-3 英文 + 主题**（`5377b576`）：4 个英文页与 theming 同步。RG R1 Reject（1B）→ R2 Pass。

### M7 单 Demo 抽屉 P2（3 条）

- **M7-1 注册表与守卫**（`3bdc2de1`）：207 路由 / 629 引用，生成器 + 逐字守卫 + 负向。RG R1 Pass（0B / 5W / 3S）。
- **M7-2 预览路由**（`b3b3c405`）：`/preview` `layout:false`、SSR 加载占位、四参数与错误态。RG R1 Reject（2B）→ R2 Pass。
- **M7-3 注入与交互**（`b4b60598`）：四档视口、Drawer、postMessage、跨页重注入、探针；中英抽检。RG R1 Reject → R2 Reject（1B）→ R3 Pass。

### M8 跨内核固定 CI（1 条）

- **M8-1 `Cross-browser` job**（`0e1f9faf`，PR #112）：PR / master 固定执行、阻断合并、无 path filter、15 min、失败 trace / 截图；Mergify 与门禁文档同步。RG `deep` R1 Pass（0B / 2W / 3S）。

### 阶段总结

- **8 条主线 / 18 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.5.0`。
- **质量门**：`pnpm verify` 链（lint / typecheck / 4282 例单测 / build / docs build / governance）全绿；`docs:probe:demo-preview`、跨内核 8/8、视觉基线 54 张通过。
- **CI**（`0ee5a9b3`）：Test `47352084220`（含 **Cross-browser**）、Deploy `47352084400`、Security `47352084370`、TODO `47352084146`、CodeQL `47352081176` 全 success。
- **Review Gate**：逐条取得 Pass；其中 M1-2 / M2-1 / M3-1 / M5-1 / M5-2 / M6-2 / M6-3 / M7-2 / M7-3 经历 Reject 后关闭；范围增补 3 轮收束。详见 [归档批次](../../design/governance/2026-12-05-phase54-archive.md) §3。
- **长期任务**：第 58 轮门槛复核（2026-12-05），待执行批次 0，条件触发 1 项维持；详见 [`recurring.md`](../recurring.md) §3。
- **wisdom**：`.session/wisdom.md` 活跃 15 条（< 20），本轮不触发蒸馏。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态、Phase 54 行与 §5）/ `todo-archive.md`（Phase 54 入窗、Phase 49 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-49 行与迁出时点）/ `governance/index.md`（归档记录行）/ `recurring.md`（第 58 轮）/ `.session` 同批切换。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改。

### 未覆盖边界

- `xl` / RTL 只评估未实现；1535 边界未逐像素验证。
- 边框只修 8 处必需面，未改全局 `color-border`；ProgressBar / Password 轨道维持装饰豁免。
- 跨内核仅 4 条代表路径，不含真机 Safari / iOS、UA / 触摸 / DPR、全量 E2E、视觉基线。
- 单 Demo 预览 iframe 不模拟 UA / 触摸 / DPR；`/preview` 不在 axe 固定矩阵；608 个示例模块全部懒加载。
- M2-2 抽检 20 页，非全部 101 个组件页。
- M5 四项候选仍不满足三条标准，维持延后 / 配方优先。

### 遗留与后续候选

- `xl` 立项、RTL、`1.6.0` 发布、7 语母语审校、真机验收、跨内核扩面见 [Backlog](../backlog.md)。
- 边框全局 3:1 若未来立项，按 M3-1 方案 B 分批并重冻结基线。
- 跨内核固定 job 已落地；后续新增路径优先扩共享 spec。
