# 待办归档（深度归档）— Phase 53

> 本文件由[待办归档](../todo-archive.md)主窗口机械迁出（2026-12-07，Phase 58 归档批次）；迁移仅调整相对链接深度（`../` → `../../`，同目录 `./` → `../`），正文未改写。
> 阶段交付的权威记录仍是[Phase 53 归档批次](../../design/governance/2026-12-04-phase53-archive.md)。

## Phase 53：体验现代化、移动端补全与国际化二期（**2026-12-04 完成并归档；本阶段不发布**）

- 时间：2026-12-03 用户就[第三十八轮范围评估](../../design/governance/2026-12-03-next-stage-scope-evaluation-38.md) 裁定 D1 = 方案 A + 备注「A+B」 / D2 保留并对齐 `DatePicker` 内嵌时间 / D3 `SearchBar` + `List` + `NoticeBar` / D4 7 语 + 复数 / D5 内容压力 + 200% 缩放 + 对比度 + 遮挡；2026-12-03 全部交付，2026-12-04 用户指令「推送后监控 CI，然后归档」。归档动作见 [Phase 53 归档批次](../../design/governance/2026-12-04-phase53-archive.md)。
- 范围与授权：**6 条主线 / 17 条原子条目**（构成对账 2 + 2 + 2 + 5 + 4 + 2 = 17）；本阶段**不发布**，`latest` 维持 `1.5.0`，`1.6.0` 继续积压。
- 非目标：不发布、不实现 `IndexBar` / `Signature` / `Calendar` 事件视图 / `SwipeNavigate` / `NumberKeyboard` / `FloatingBubble`、不引入 ICU、不改公共 API、不改下游仓库。

### M1 真实用户内容压力回归（2 条）

- **M1-1 内容压力装置**（`07f5565b`）：`content-stress.e2e.ts` + helper + 8 面夹具，运行时伪本地化保留 DOM / 事件，负向对照证明重叠 / 裁切判据。RG `standard` `Pass`。
- **M1-2 遮挡 / 对比度 / 边框断言**（`f105ee2f`）：320 / 390 / 768 + 200% 根字号；文字 4.5:1、语义边框 3:1；同批修复 SearchBar 长取消文案溢出与 NoticeBar 边框 1.50:1。RG `standard` `Pass`。

### M2 日期时间体验收口（2 条）

- **M2-1 `DatePicker` 内嵌时间对齐**（`9e138134`）：日序下拉 3.25rem → 3.75rem，单测守住宽度 token。RG `quick` `Pass`。
- **M2-2 `TimePicker` 无入口留白**（`fd8e4c67`）：input / wheel 按内容收敛，both 保留 11.5rem；几何 E2E 断言留白 ≤0.5px。RG `standard` `Pass`。

### M3 动效与现代化审计（2 条）

- **M3-1 动效审计**（`0d46de80`）：99 组件逐项登记 transition / keyframes / token / reduce 分支，输出 P1 / P2 / P3 清单。RG `standard` `Pass`。
- **M3-2 动效首批修正**（`963b113e`）：5 个组件补 token 过渡；修复 SwipeAction 内联 transition 覆盖 reduce 的缺陷，补双路径回归。RG `standard` `Pass`。

### M4 国际化二期（5 条）

- **M4-1 复数 / 插值工具**（`2320ca9c`）：内部 `plural.ts`，`Intl.PluralRules` + 缺词形回落。RG `standard` `Pass`。
- **M4-2 语言批次 1**（`facadadc` / `5e47a46a`）：`it-IT` / `nl-NL` / `pl-PL` 各 139 键，分发与台账同步。RG `standard` `Pass`。
- **M4-3 语言批次 2**（`18c75f9e` / `18f11296`）：`tr-TR` / `vi-VN`，缺包回落登记。RG `standard` `Pass`。
- **M4-4 语言批次 3**（`f62fce3d` / `7790be20`）：`th-TH` / `id-ID`，`id-ID` 图表回落 `EN`。RG `standard` `Pass`。
- **M4-5 映射 / 文档 / 台账**（`bdeaf483` / `4d8f4311`）：下界 17 / 15，17 语 / 20 exports 键同步。RG `standard` `Pass`。

### M5 移动端组件补全（4 条）

- **M5-1 `SearchBar` 实现**（`752efeee`）：复用 Input / Button / ProgressSpinner，覆盖输入、清除、取消、提交、loading、空态、禁用。RG `standard` `Pass`。
- **M5-2 `SearchBar` 文档面**（`12fba088` / `2104ddc0` / `08803d6c`）：中英页、示例、四类登记面、E2E、a11y、矩阵；移动指南旧配方改写。RG `standard` `Pass`。
- **M5-3 `List` + `NoticeBar` 实现**（`93c9ab26`）：列表三态与通告条语义色调 / 关闭 / action。RG `standard` `Pass`。
- **M5-4 `List` + `NoticeBar` 文档面**（`f2446d39` / `d68c2199` / `ed74f9b6`）：中英页、示例、登记面、E2E、a11y、矩阵。RG `standard` `Pass`。

### M6 移动端流畅度（2 条）

- **M6-1 性能探针与预算**（`7abada51`）：`check:mobile-perf`，首屏 / 长列表 / 动画帧 / gzip 包体，预算落 JSON。RG `standard` `Pass`。
- **M6-2 触摸 / 滚动 / 键盘避让**（`e627f34f`）：9 个移动组件核对；Cell 按下反馈、SearchBar 聚焦余量 + E2E；真机未覆盖项登记。RG `standard` `Pass`。

### 阶段总结

- **6 条主线 / 17 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.5.0`。
- **质量门**：`pnpm verify` 全绿（**4282 例单测**、build、docs build、governance 全链）；定向 E2E / a11y / 性能 / locale 守卫通过。
- **CI**：`a9982922` 的 Test `47154406558`、Security Alerts `47154406740`、TODO `47154406840`、CodeQL `47154403874` 全 success；`f57789f7` 的 Deploy `47152772112` success。
- **长期任务**：第 57 轮门槛复核（2026-12-04），两组任务无待执行批次，条件触发 1 项维持；详见 [`recurring.md`](../recurring.md) §3。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态与 Phase 53 行）/ `todo-archive.md`（本块入窗、Phase 48 迁出）/ `archive/index.md`（phase-48 行与迁出时点）/ `governance/index.md`（归档记录行）/ `.session` 同批切换。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改。

### 未覆盖边界

- **真机**：iOS `dvh`、触摸滚动惯性、OTP 自动填充、触摸拖拽手感、低端机帧率 / 内存仍无真机执行。
- **国际化**：7 语文案未做母语审校；`nl` / `vi` / `th` 编辑器与 `id` 图表为缺包回落。
- **内容压力**：默认装饰性边框 1.24:1 未改（全局 token 议题）；省略号组件不纳入「不裁切」断言。
- **动效**：P2 硬编码时长 / P3 未声明 reduce 兜底未逐项回收。

### 遗留与后续候选

- **真机与跨内核取证**：见 [Backlog](../backlog.md) §1.5。
- **国际化母语审校、RTL 与 `xl` 断点**：见 [Backlog](../backlog.md) §1.4 / §1.6。
- **边框 token 3:1 评估**：全局视觉变更，需单独立项并重冻结视觉基线。
- **`1.6.0` 发布**：继续积压，发包须用户最终授权。
