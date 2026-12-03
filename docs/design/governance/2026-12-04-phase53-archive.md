# Phase 53 归档批次：体验现代化、移动端补全与国际化二期

> 时间：2026-12-04
> 性质：**阶段归档**。范围与验收口径的唯一载体仍是 [Phase 53 登记批次](./2026-12-03-phase53-registration.md) §1 / §2；本记录只承载交付、质量门、Review Gate、边界与遗留。

## 1. 阶段名称与时间

- 阶段：Phase 53（体验现代化、移动端补全与国际化二期）。
- 登记：2026-12-03；全部条目交付：2026-12-03；归档：2026-12-04（用户指令「推送后监控 CI，然后归档」）。
- 本阶段**不发布**，`latest` 维持 `1.5.0`；`1.6.0` 继续积压，发包须用户最终授权。

## 2. 交付内容与提交记录

**6 条主线 / 17 条原子条目全部交付**（构成对账 2 + 2 + 2 + 5 + 4 + 2 = 17）。

### M1 真实用户内容压力回归（2 条）

- **M1-1 内容压力装置**（`07f5565b`）：新增 `content-stress.e2e.ts` / helper / 8 面夹具，运行时伪本地化保留 DOM 与事件；负向对照证明重叠 / 裁切判据。
- **M1-2 断言与受检面**（`f105ee2f`）：320 / 390 / 768 + 200% 根字号断言不裁切、不遮挡、文字 4.5:1、语义边框 3:1；同批修复 `SearchBar` 长取消文案溢出与 `NoticeBar` 边框 1.50:1；装饰性边框 1.24:1 作为全局 token 议题保留。

### M2 日期时间体验收口（2 条）

- **M2-1 `DatePicker` 内嵌时间**（`9e138134`）：日序下拉默认宽 3.25rem → 3.75rem，与 `TimePicker` 对齐；单测守住宽度 token。
- **M2-2 `TimePicker` 无入口留白**（`fd8e4c67`）：`input` / `wheel` 以 `max-width: fit-content` 收敛，`both` 保留 11.5rem 档位；几何 E2E 断言无入口左右留白 ≤0.5px。

### M3 动效与现代化审计（2 条）

- **M3-1 审计**（`0d46de80`）：99 组件逐项登记 transition / keyframes / token / reduce 分支，输出 P1 / P2 / P3 清单；`SwipeAction` 受控动画结论入记录。
- **M3-2 首批修正**（`963b113e`）：5 个组件补 token 过渡；发现并修复 `SwipeAction` 内联 `transition` 覆盖 `prefers-reduced-motion` 的真实缺陷，补常规 / reduce 双路径回归。

### M4 国际化二期（5 条）

- **M4-1 复数 / 插值工具**（`2320ca9c`）：内部 `src/locale/plural.ts`，`Intl.PluralRules` + 缺词形回落；不改现有文案键。
- **M4-2 语言批次 1**（`facadadc` / `5e47a46a`）：`it-IT` / `nl-NL` / `pl-PL` 各 139 键，分发登记与中英台账同步；图表 / 编辑器映射补齐。
- **M4-3 语言批次 2**（`18c75f9e` / `18f11296`）：`tr-TR` / `vi-VN`；`vi-VN` 编辑器缺包回落 `en-US`。
- **M4-4 语言批次 3**（`f62fce3d` / `7790be20`）：`th-TH` / `id-ID`；`id-ID` 图表缺包回落 `EN`，`th-TH` 编辑器回落 `en-US`。
- **M4-5 映射 / 文档 / 台账**（`bdeaf483` / `4d8f4311`）：内建语言与子路径下界抬到 17 / 15；中英 locale 页、README、架构、版本策略、release 后校验同步为 17 语 / 20 exports 键。

### M5 移动端组件补全（4 条）

- **M5-1 `SearchBar` 实现**（`752efeee`）：复用 Input / Button / ProgressSpinner；输入、清除、取消、回车提交、loading、空态插槽、禁用；`v-model` 受控。
- **M5-2 `SearchBar` 文档 / 示例 / E2E / 矩阵**（`12fba088` / `2104ddc0` / `08803d6c`）：中英页与双语示例、侧栏 / 总览 / 设计 Tier 2 / 画廊 / 矩阵 / a11y；移动指南旧「不提供 SearchBar」配方改写。
- **M5-3 `List` + `NoticeBar` 实现**（`93c9ab26`）：List 标题 / 加载 / 空态 / 页脚；NoticeBar 语义色调 / 图标 / 关闭 / action；复用既有 locale 键。
- **M5-4 `List` + `NoticeBar` 文档 / 示例 / E2E / 矩阵**（`f2446d39` / `d68c2199` / `ed74f9b6`）：中英页与示例、四类登记面、真实浏览器 / a11y / 矩阵回归。

### M6 移动端流畅度（2 条）

- **M6-1 性能探针与预算**（`7abada51`）：`pnpm check:mobile-perf`；独立轻量夹具采集首屏 / 500 行长列表 / 500ms 动画帧 / gzip 包体；预算落 JSON。
- **M6-2 触摸 / 滚动 / 键盘避让**（`e627f34f`）：9 个移动组件逐项核对；Cell 按下反馈、SearchBar 聚焦滚动余量 + E2E；真机未覆盖项登记。

### 阶段内收尾

- **规划回填**（`f57789f7`）：17 条状态、提交哈希、审计列与容量回填。
- **CI 修复**（`a9982922`）：`time-picker.e2e.ts` 宽度断言同步「input 收敛 / both 保留档位」，修复 Test 工作流 `Interactive E2E (form)`。

## 3. 质量门结果

- `pnpm verify` 全绿：lint / stylelint / lint-md / `vue-tsc` / docs typecheck / **4282 例单测** / build / `check:build`（38 个 exports 产物）/ resolver / Nuxt / qrcode treeshake / `docs:build` / `governance:check`。
- 定向 E2E：content-stress 5/5、search-bar 6/6、list-notice-bar 3/3、mobile-shell + search-bar 18/18、swipe-action 8/8、component-geometry 8/8、time-picker 9/9；a11y 114/114。
- 性能：`pnpm check:mobile-perf` 通过（首屏 3024–4412 ms、长列表 1–2 / 8–11 ms、31–33 帧 / 最大间隔 16.8 ms、JS 386.4 KB / CSS 135.7 KB gzip）。
- 语言：`check-locale-keys`（17 语 / 47 命名空间 / 139 键）、`check-locale-ledger`（按需 15 语 / 15 条子路径）通过。
- CI：`a9982922` 的 Test run `47154406558`、Security Alerts `47154406740`、TODO `47154406840`、CodeQL `47154403874` 全 success；`f57789f7` 的 Deploy `47152772112` success（测试修复提交未改文档，未触发 Deploy）。

## 4. Review Gate 结论与轮次

- 逐条落盘 `artifacts/review-gate/2026-12-03-phase53-*.md` 与 `2026-12-04-*`；结论均为 `Pass`。
- 归档批次为 `standard` 审计：范围 / 容量 / 载体同步 / 无预写完成态 / 提交哈希可定位；无 blocker / warning。
- 轮次与问题计数以各条目工件为准，本记录不复写。

## 5. 未覆盖边界

- **真机**：iOS `dvh`、触摸滚动惯性、OTP 自动填充、触摸拖拽手感、低端机帧率 / 内存仍无真机执行。
- **性能**：探针为夹具级烟测，不是生产 RUM；首屏受 headless 与 Vite 首次编译影响。
- **国际化**：7 语文案未做母语审校；`nl` / `vi` / `th` 编辑器与 `id` 图表为缺包回落。
- **内容压力**：默认装饰性边框 1.24:1 未改（全局 token 议题）；省略号组件不纳入「不裁切」断言。
- **动效**：P2 硬编码时长 / P3 未声明 reduce 兜底未逐项回收。

## 6. 遗留问题与后续候选

- **真机与跨内核取证**：见 [Backlog](../../plan/backlog.md) §1.5。
- **国际化母语审校与 RTL**：见 [Backlog](../../plan/backlog.md) §1.4。
- **边框 token 3:1 评估**：全局视觉变更，需单独立项并重冻结视觉基线。
- **`IndexBar` / `Signature` / `Calendar` 事件视图 / `SwipeNavigate` / `NumberKeyboard` / `FloatingBubble`**：维持 Backlog 条件触发。
- **`1.6.0` 发布**：继续积压，发包须用户最终授权。

## 7. 长期任务门槛复核（第 57 轮）

- 触发：Phase 53 收口（用户指令「推送后监控 CI，然后归档」）。
- 结论：两组长期任务均无待执行批次；条件触发 1 项维持（表单控件公共 props 契约后续候选）；已判定不纳入 5 项维持。
- 取证：Phase 53 新增的 `SearchBar` / `List` / `NoticeBar` 均不接字段契约、不使用 `useAttrForwarding` 重复面；§2.1 计数沿用第 56 轮（`useLabelAttrs` 23 / `labelAttrs` 21 / 模板级 3 / 继承契约 15 / 含内联同名字段 66 / `useFocusControl` 4 / `useAttrs()` 20），未发生漂移。`capture:styles` 由 CI Visual 作业承担，`pnpm verify` 全绿。
- 详见 [`recurring.md`](../../plan/recurring.md) §3 第 57 轮。

## 8. 回扫口径

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 无进行中阶段、Phase 53 行与深链）/ `todo-archive.md`（Phase 53 入窗、Phase 48 迁出）/ `archive/index.md`（phase-48 行与迁出时点）/ `governance/index.md`（本记录行）/ `.session` 同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改。
