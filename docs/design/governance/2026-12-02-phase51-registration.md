# Phase 51 登记批次：移动端第二批、安全收口与移动文档债

> 时间：2026-12-02
> 触发：用户 2026-12-02 就[第三十六轮范围评估](./2026-12-02-next-stage-scope-evaluation-36.md) 裁定 **D1 = B（移动端第二批）/ D2 = 本阶段不发布 / D3 = `PinchZoom` + `SwipeNavigate` + `Signature`·`IndexBar`·`Calendar` 取证 / D4 = 21 页矩阵首批 + 模板清扫 / D5 = 三条安全告警全部处置**。
> 性质：**阶段登记**。范围与验收口径的唯一载体为本记录 §1 / §2；`todo.md` 只保留编号 / 主线 / 条目 / 验收状态。

## 1. 范围决定

### 1.1 取向

- **主线**：移动端第二批（`PinchZoom` / `SwipeNavigate`）与条件触发取证；两条告警链（`glob` #77 / `minimatch` #81·#84，共三条告警）处置；移动端文档债（矩阵首批 + 模板口径复核）。
- **依据**：[Phase 50 M1-3 评估](./2026-12-02-phase50-m1-3-mobile-component-reevaluation.md) 判定 `PinchZoom` 为下一批 P1、`SwipeNavigate` 只定契约；[第三十六轮评估](./2026-12-02-next-stage-scope-evaluation-36.md) §1 的 Dependabot #77 / #81 / #84 三条 medium 告警；Phase 50 归档遗留的 21 个组件页矩阵。
- **不发布**：本阶段不执行 `pnpm release`，`latest` 维持 `1.5.0`；`1.6.0` 顺延到下一发布窗口，发包须用户最终授权。
- **`axe-core` PR #95 不在本阶段**：它是 `axe-core` 4.14.0 → 4.14.1 的 devDependency 例行升级，不属于 D5 的「三条安全告警」授权范围；按常规 PR 处置，候选见 [Backlog](../../plan/backlog.md) §1.6。

### 1.2 容量

- **5 条主线 / 9 条原子条目**（2 + 2 + 2 + 1 + 2 = 9）。主线数在[规划规范 §6](../../standards/planning.md) 的 3–6 区间；条目数低于 10–15 建议下限，原因是本轮多为「告警收口 / 条件判定 / 文档复核」串行小动作，按粒度约束不拆凑数（与第三十六轮评估 §4 同口径）。
- 单条按「实现与单测」/「文档·示例·矩阵」拆分，避免越过 §5 的 10 文件 / 800 行上限；`M5-1` 只取矩阵首批 **10 个组件页**（只改中英两份矩阵文件），余量 11 页登记 Backlog。

### 1.3 前置

- 无。安全告警为 `development` 作用域，不阻塞组件实现；`M1-1` 与 `M1-2` 涉及同一 override 文件，按顺序提交，各自保持 lock 可解析。

## 2. 原子条目

### 2.0 排序留痕

> [规划规范 §3.1](../../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)：登记时把候选行分数写入登记记录作为排序留痕。

| 条目 | 重要 | 紧急 | 建议 |
| :--- | :-: | :-: | :-: |
| M1-1 `glob` 双链覆盖与验证 | 5 | 5 | 首排 |
| M1-2 `minimatch` 链处置与 PR #105 收口 | 5 | 5 | 首排 |
| M2-1 `PinchZoom` 实现与单测 | 4 | 2 | 排期 |
| M2-2 `PinchZoom` 文档、示例、E2E 与矩阵 | 4 | 2 | 排期 |
| M3-1 `SwipeNavigate` 触发判定与实现 | 3 | 2 | 延后 |
| M3-2 `SwipeNavigate` 文档与 E2E（或契约文档） | 3 | 2 | 延后 |
| M4-1 `Signature` / `IndexBar` / `Calendar` 事件视图取证 | 3 | 1 | 延后 |
| M5-1 21 个组件页矩阵映射（首批 10 页） | 2 | 1 | 延后 |
| M5-2 矩阵模板口径复核 | 2 | 1 | 延后 |

### M1 安全告警处置（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M1-1 | `glob` 双链覆盖与验证 | `pnpm overrides` 增加 `glob@14 ^14.0.6` 与 `glob@13 ^14.0.6`；`pnpm why glob` 不再解析到受影响版本；`lint:md` / `docs:build` / `test:nuxt-smoke` / `pnpm test` 四项全绿（`js-beautify` 的 glob 调用点另以 CLI 通配符 smoke 单独取证——`@vue/test-utils` 不调用该 CLI）；关闭 Dependabot #77。任一项失败则回退 override、记录阻塞点并保持告警 | `pnpm-workspace.yaml` / `pnpm-lock.yaml` | 无 |
| M1-2 | `minimatch` 链处置与 PR #105 收口 | `typescript-eslint` 升级到 8.74.0（原生依赖 `minimatch ^11.0.1`）；`pnpm overrides` 增加 `editorconfig@^3 → ^4.0.2`、`readdir-glob@^3 → ^4.0.0`（执行期补登：`nitropack → archiver → readdir-glob@3` 是 `10.2.6` 的第四条父链，登记时漏列）与 `minimatch@^10 → ^11.0.9`（10.x 防回流，当前无请求方），与 M1-1 的 `glob@^13` 共同消除 `10.2.6` 链；`minimatch@3.1.5` 低于两条告警区间下界（7.0.0 / 7.4.0），因 commitizen → glob 7 内部字段依赖保留并留痕；`pnpm why minimatch` 不再解析到 `10.2.6`；`lint` / `typecheck` / `test` / `docs:build` 全绿；Dependabot #81 / #84 关闭；PR #105 关闭并注明本地等效提交。任一项失败则回退 `editorconfig` / `readdir-glob` override、记录阻塞点并保持 #81 / #84 open | `package.json` / `pnpm-workspace.yaml` / `pnpm-lock.yaml` / PR | M1-1 |

### M2 `PinchZoom`（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M2-1 | 实现与单测 | 双指缩放 + 拖动 + 双击放大 / 复位（`min` ↔ `doubleTapScale`）；`min` / `max` / 受控 `scale`；缩放按钮与键盘 `+` / `-` / `0` 兜底；边界钳位与取消回弹；手势区域 `touch-action` 精确声明；SSR 下 setup 不访问 `window`；单测覆盖边界、取消、钳位、键盘、多指跟踪、第三指介入与 `pointercancel` | `src/components/pinch-zoom/`（`pinch-zoom.vue` / `types.ts` / `index.ts` / 单测）、`src/index.ts`、`src/locale/types.ts` + 10 语种、`src/nuxt/components.ts`、`test/a11y/fixtures.ts`、`docs/components/locale.md` + 英文版、`scripts/governance/check-locale-keys.test.mjs`（执行期补登：locale 结构守卫、Nuxt 零漂移、a11y 预算与 locale 台账互为契约，拆批无法各自保持全绿；实际 21 文件 / +975 −25，超 §5 建议阈值，属契约强制合并） | 无。**不直接复用** `useSwipeGesture` 的单指判定；只复用阈值 / 回弹 / 取消语义与 `touch-action` 约定，双指跟踪在组件内实现；不新增运行时依赖 |
| M2-2 | 文档、示例、E2E 与矩阵 | 中英组件页 + 2 个双语示例 + 侧栏 / 总览 / 组件设计 §5 / 画廊 / a11y 夹具 / 矩阵行；Playwright 触屏捏合与按钮 / 键盘兜底用例；320 / 390 档通过 | `docs/components/pinch-zoom.md` / `docs/i18n/en-US/components/pinch-zoom.md` / `docs/examples/pinch-zoom/` + 英文版 / 侧栏 / 总览 / §5 / §11 / 画廊 / 矩阵 / `test/e2e/`（执行期补登：侧栏 / 总览 / §5 / §11 / 画廊 / 矩阵 / 示例引用守卫互为双向集合，拆批必留红态；实际 21 文件 / +660 −12（不含本记录）、新增约 600 行，含矩阵计数守卫脚本与用例） | M2-1 |

### M3 `SwipeNavigate`（2 条，含触发判定）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M3-1 | 触发判定与实现 | 先按 [Phase 50 M1-3 契约](./2026-12-02-phase50-m1-3-mobile-component-reevaluation.md) §3 判定「页面级切换需求 + 壳层路由方案」是否满足：**满足**则实现容器 + 受控 `index`，距左右边缘 20px 内不启动、纵向占优放弃、上一页 / 下一页按钮与方向键、读屏播报页码，不接管路由与历史；**不满足**则只更新契约文档并回填 Backlog，条目标记「未实现（触发未满足）」并留痕 | `src/components/swipe-navigate/`（实现分支）/ `docs/design/governance/`（判定记录） | 无 |
| M3-2 | 文档与 E2E（或契约文档） | **实现分支**：中英组件页 + 示例 + 矩阵行 + E2E（触屏滑动 / 键盘 / 边缘保护）；**未实现分支**：契约文档补齐浏览器边缘 / 纵向滚动冲突与无障碍兜底（共存边界与触发条件已由 M3-1 落契约），不写实现承诺 | `docs/components/swipe-navigate.md` 等 / `test/e2e/` / Backlog | M3-1 |

### M4 移动端条件触发取证（1 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M4-1 | `Signature` / `IndexBar` / `Calendar` 事件视图取证 | 按三条标准与 caomei-todo / 下游三仓页面级证据逐项裁定「进库 / 配方 / 延后」；`Calendar` 事件视图另判数据模型（全天 / 跨天 / 时区）与视图范围；产出评估记录并回填 Backlog，不实现 | `docs/design/governance/`（评估记录）/ `docs/plan/backlog.md` | 无 |

### M5 移动端文档债（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M5-1 | 21 个组件页矩阵映射（首批 10 页） | 首批按组件目录字母序取 **10 个**：`anchor` / `carousel` / `collapsible` / `combobox` / `context-menu` / `countdown` / `editable` / `hover-card` / `menubar` / `navigation-menu`；中英矩阵逐行补行，每行按组件根样式与真实行为填写，不沿用模板串档。余量 11 个（`picker` / `qrcode` / `splitter` / `statistic` / `sticky` / `tag-group` / `tour` / `tree` / `tree-select` / `tree-virtualizer` / `watermark`）登记 Backlog | `docs/guide/mobile-readiness.md` / `docs/i18n/en-US/guide/mobile-readiness.md` | 无 |
| M5-2 | 矩阵模板口径复核 | 复跑 `rg -n "默认 max-width token" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md`、`rg -n "inline-flex" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md` 与 `rg -n "width: ?100%" docs/guide/mobile-readiness.md docs/i18n/en-US/guide/mobile-readiness.md`；对 `badge` / `radio-group` / `rating` / `password` 四行逐行对照组件根样式，确认无「默认 max-width token」「`inline-flex` 写成 `width:100%`」等模板串档；有命中则修正，零命中则记录复核结论并在本阶段条目 / `todo.md` 标记闭环 | `docs/guide/mobile-readiness.md` / `docs/i18n/en-US/guide/mobile-readiness.md` | 无 |

## 3. 非目标

- 不发布（`latest` 维持 `1.5.0`）；`1.6.0` 顺延，发布须用户最终授权。
- **`axe-core` / PR #95 不在本阶段**：不占阶段条目，按常规 PR 处置；如需纳入另行授权。
- `Signature` / `IndexBar` / `Calendar` 事件视图本阶段**只取证不实现**；`FloatingBubble` / `NumberKeyboard` 不做独立组件；`NoticeBar` / `SearchBar` / `Grid` / `List` 配方示例不在本阶段。
- `DragSort` 跨容器 / 自动滚动补证、overlay mobile / tablet、真机验收、Firefox / Safari 实机取证不在本阶段（见 [Backlog](../../plan/backlog.md)）。
- 不做 RTL、国际化二期、`xl` 断点、破坏性 API、Tailwind / UnoCSS、自动发布、修改下游仓库、新增运行时依赖。
- **`SwipeNavigate` 回退口径**：若触发判定不满足，`M3-1` 只落契约文档并回填 Backlog，`M3-2` 只落契约文档；阶段容量按实际交付对账，收口记录留痕。

## 4. 执行顺序与提交

1. `M1-1` → `M1-2` 顺序执行（同一 override 文件，避免 lock 冲突）。
2. `M2-1` / `M4-1` / `M5-2` 可并行；`M2-2` 依赖 `M2-1`；`M3-1` 先做触发判定，再决定 `M3-2` 分支；`M5-1` 独立。
3. 每条独立提交、独立 Review Gate；阶段收口时执行长期任务门槛复核轮，并同步 `todo.md` / `roadmap.md` / `.session`。
4. 安全条目（M1）与文档条目（M5）不共享文件面，不合并提交；M1-1 / M1-2 虽同改 `pnpm-workspace.yaml`，但为两个独立告警链，按顺序各自提交并各自验证。

## 5. Review Gate

- 登记批次本身按 `standard` 审计（范围、容量、条目四要素、载体同步、无预写完成态）。
- **复发约束**：登记记录 §2 必须含「重要 / 紧急」排序留痕（本记录 §2.0），口径与 [规划规范 §3.1](../../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定) 一致；本记录不复写规则本体。
- **结论**：R1 `standard` Reject → R2 `standard` Pass；findings 与用时见[第三十六轮评估](./2026-12-02-next-stage-scope-evaluation-36.md) §8。

## 6. 载体同步

- `todo.md`：当前进行中阶段 Phase 51、6 列进度表（5 行）、9 条原子条目表。
- `roadmap.md`：§1 当前态句与阶段表 Phase 51 行（5 主线 / 9 条，构成对账 2 + 2 + 2 + 1 + 2 = 9）。
- `governance/index.md`：Phase 51 登记行与第三十六轮评估行。
- `backlog.md`：先补登记 Phase 50 遗留 7 条（§1.5 四条 / §1.6 两条 = `minimatch` 与跨内核取证 / §1.11 一条），再移出本阶段 8 条（`PinchZoom` / `SwipeNavigate` / `Signature` / `IndexBar` / `Calendar` 事件视图 / `glob` / `minimatch` / 矩阵模板清扫），并补登 `axe-core` 例外候选与矩阵覆盖余量 11 项。
- `.session/current-task.yaml` / `runtime-state.json`：Phase 51、0 / 9（gitignored，不进提交物）。
