# Phase 56 登记批次：1.6.0 发布收口、通用虚拟列表与 UI 一致性

> 时间：2026-12-05
> 触发：用户就[第四十轮范围评估](./2026-12-05-next-stage-scope-evaluation-40.md) 决策 **D1 = A（发布 + 虚拟列表 + 质量小项）/ D2 = 本周末窗口内发布 / D3 = 封装 Reka `ScrollAreaVirtualizer` / D4 = 四项质量小项全取 / D5 = 三仓复验**。
> 性质：**阶段登记**。范围与验收口径的唯一载体为本记录 §1 / §2；`todo.md` 只保留编号 / 主线 / 条目 / 验收状态。
> 基线：`master` = `8cd125d6`；`latest` = `1.5.0`。

## 1. 范围决定

### 1.1 取向

- **主线**：`1.6.0` 发布收口；通用虚拟列表；UI 一致性与动效小项；阶段收口。
- **发布先行**：`1.6.0` 覆盖 Phase 47 ~ 55 的累积变更，先于本阶段新实现发布；虚拟列表与一致性小项随下一版本发布。
- **新增能力**：通用虚拟列表封装 Reka `ScrollAreaVirtualizer`，**不新增直接运行时依赖**；动态行高与固定行高均纳入验收。
- **一致性小项**：Combobox 图标命中区、示例 placeholder-as-label AST 守卫、首页 `<main>` landmark、动效 P2 / P3 回收，四项全取。
- **发布授权**：D2 已选本周末窗口；`pnpm release` / Release workflow 执行前仍须用户最终确认。

### 1.2 容量

- **4 条主线 / 13 条原子条目**（4 + 4 + 4 + 1 = 13），在 3 ~ 6 条主线、10 ~ 15 条建议区间内。
- 单条 ≤10 文件 / ≤800 行；M2-3 文档条目按「中英页面 + 示例 + 共用登记面」预计 8 ~ 12 文件，**10 文件为软上限**：超过 10 在提交说明注明，超过 12 拆「文档 / 示例 / 登记面」。

### 1.3 前置

- **M1-1** 依赖干净工作区与 HEAD CI 全绿；发布 tag 从 `master` 出。
- **M1-2** 依赖用户最终授权；发布走 OIDC / `Release` workflow；按累计 `feat` 判定预期版本为 `1.6.0`。
- **M2-1** 依赖 `reka-ui@2.12.0` 已导出 `ScrollAreaVirtualizer`；`@tanstack/vue-virtual` 为传递依赖。若 pnpm 严格布局下无法仅依赖 Reka 入口完成封装，**停止并报告，不擅自新增直接依赖**。
- **M3-2** 使用既有 `vue/compiler-sfc` 子路径（Vue 包导出，已可解析），不新增包；不直接依赖未声明的 `@vue/compiler-sfc`。
- **M3-3** 以 VitePress 主题层兜底；上游 home layout 无 `<main>`，修复不得改变视觉布局。
- **M3-4** 以 [Phase 53 动效审计](./2026-12-03-phase53-motion-audit.md) §2.3 为清单；只处理真实声明，注释不回改。

## 2. 原子条目

### 2.0 排序留痕

| 条目 | 重要 | 紧急 | 建议 |
| :--- | :-: | :-: | :--- |
| M1-1 发布前门槛与 API 差分 | 4 | 4 | 首排 |
| M1-2 `1.6.0` CI 发布与发布后校验 | 4 | 4 | 首排 |
| M1-3 版本句 / CHANGELOG / 文档站同步 | 3 | 3 | 排期 |
| M1-4 三仓下游复验 | 3 | 3 | 排期 |
| M2-1 虚拟列表形态与依赖取证 | 4 | 2 | 排期 |
| M2-2 虚拟列表实现与导出 | 4 | 2 | 排期 |
| M2-3 虚拟列表文档 / 示例 / 登记面 | 3 | 2 | 排期 |
| M2-4 虚拟列表单测 / E2E / 性能回归 | 3 | 2 | 排期 |
| M3-1 Combobox 图标命中区 | 2 | 1 | 延后 |
| M3-2 示例 placeholder-as-label AST 守卫 | 2 | 1 | 延后 |
| M3-3 首页 `<main>` landmark | 1 | 1 | 延后 |
| M3-4 动效 P2 / P3 回收 | 2 | 2 | 延后 |
| M4-1 阶段收口与第 61 轮门槛复核 | 3 | 3 | 排期 |

> M3-1 ~ M3-4 的独立优先级仍为「延后」；因 D4 裁定四项全取，本轮纳入执行。M1-1 含发布前第 60 轮门槛复核，M4-1 为阶段收口第 61 轮。

### M1 `1.6.0` 发布收口（4 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M1-1 | 发布前门槛、长期任务第 60 轮复核与 1.5.0 → 1.6.0 API 差分 | **发布前执行长期任务第 60 轮门槛复核（代码复用治理 + 样式重复收敛）并在 `recurring.md` 留痕**；发布节奏复核按 D2 决策记录；`check:api-surface` 对 `1.5.0` 输出仅新增 / 无破坏；`pnpm verify` 全绿；周回归与视觉基线通过；发布说明草案覆盖 Phase 47 ~ 55（含 Phase 55 Button 行高 / Password 间距）；确认预期版本 `1.6.0` | `docs/design/governance/**` / `docs/plan/recurring.md` / `docs/guide/release.md`（若需） | 干净工作区；HEAD CI 绿 |
| M1-2 | `1.6.0` 经 CI 发布与发布后校验 | 用户最终授权后触发 `Release`；run success；`npm view caomei-ui@1.6.0 version`、registry tarball、GitHub Release 与 tag 校验；临时目录安装冒烟通过 | `.github/workflows/release.yml`（只读）/ `docs/design/governance/**` | M1-1；用户授权 |
| M1-3 | 版本句 / CHANGELOG / 文档站同步 | README / roadmap §1 / `version-policy` 版本句与 `1.6.0` 一致；`docs:check:version` 通过；CHANGELOG 由 semantic-release 生成并回推；文档站部署 success | `README.md` / `docs/plan/roadmap.md` / `docs/guide/version-policy.md`（若需）/ `CHANGELOG.md`（生成物） | M1-2 |
| M1-4 | 三仓下游复验 | `caomei-auth` / `momei` / `dependfix` 在发布 tag 触发或手动复验；记录 run ID、结果与 follow-up；不修改下游仓库 | `docs/design/governance/**` | M1-2 |

### M2 通用虚拟列表（4 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M2-1 | 形态与依赖取证 | 核实 Reka `ScrollAreaVirtualizer` 导出与 props（`options` / `overscan` / `estimateSize` / `horizontal`）；确认 `@tanstack/vue-virtual` 为传递依赖；给出固定 / 动态行高、`data-density` 重设、SSR、键盘与 a11y、受控 API 与最终组件名（拟 `CaomeiVirtualList`）；不新增直接依赖 | `docs/design/governance/**` | Reka 2.12 |
| M2-2 | 实现与导出 | 组件支持 `items`、`item-height` / `estimate-size`、`overscan`、空态与插槽；滚动窗口化后 DOM 节点有界；类型、`index.ts` 导出与 resolver 映射齐备；SSR 不报错 | `src/components/virtual-list/**` / `src/index.ts` / `src/resolver/**` | M2-1 |
| M2-3 | 文档 / 示例 / 登记面 | 中英组件页 + 示例 + API 表；侧栏 / 总览 / §11 / 画廊 / 移动矩阵 / a11y 夹具按实际需要登记；如出现空态文案，补 locale 台账与基线 | `docs/components/**` / `docs/i18n/en-US/components/**` / `docs/examples/**` / 共用登记面 | M2-2 |
| M2-4 | 单测 / E2E / 性能与视觉回归 | 单测覆盖窗口计算、动态行高、overscan、空态、SSR；E2E 覆盖滚动到底、键盘、resize、density；10k 行夹具 DOM 节点有界；视觉基线仅在实际纳入采样面时重冻结 | `test/**` / `test/e2e/**` / `test/visual/**`（若需） | M2-2 |

### M3 UI 一致性与动效小项（4 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M3-1 | Combobox 图标触发按钮命中区 | 接入 `.caomei-hit-target`，视觉盒不变、命中区 ≥24×24；输入框 / 触发器等价目标仍可开面板；补中心距与等价目标断言 | `src/components/combobox/combobox.vue` / `test/e2e/**` | 无 |
| M3-2 | 示例 placeholder-as-label AST 守卫 | 使用 `vue/compiler-sfc` 解析示例；识别「仅 placeholder、无 label / aria-label」的表单控件，外层 `CaomeiFormItem` / `FloatLabel` 白名单；接入 `docs:check`；负向对照可命中 | `scripts/docs/**` / `test/**` / `package.json` | 无 |
| M3-3 | 首页 `<main>` landmark | 主题层补 `<main>` 或等价 landmark；首页与文档页 axe / landmark 断言通过；视觉布局 0 变化 | `docs/.vitepress/theme/**` / `test/e2e/**` | 无 |
| M3-4 | 动效 P2 / P3 回收 | P2：`auto-complete` / `button` / `image` / `progress-bar` 的真实时长字面量 token 化（注释不回改）；P3：`breadcrumb` / `carousel` 补 `prefers-reduced-motion` 兜底；`check:motion-contract` 与定向视觉通过 | 组件 `*.vue` / `test/**` | 无 |

### M4 阶段收口（1 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M4-1 | 阶段收口与第 61 轮门槛复核 | 交付对账、长期任务第 61 轮留痕、载体同步与归档前置检查；未覆盖边界与遗留候选落盘 | `docs/plan/**` / `docs/design/governance/**` | M1 ~ M3 |

## 3. 非目标

- 不发布 `1.7.0`；不把虚拟列表 / 一致性小项塞进 `1.6.0`（2026-12-05 执行修正：实际范围见 §4；原计划以用户最终裁定为准）。
- 不做 RTL、移动端四项条件候选、7 语母语审校、`typescript` 7 / `semantic-release` 26 升级、Storybook、多版本文档、RUM。
- 不做破坏性 API 变更；不新增运行时依赖；不修改下游仓库。
- 不为虚拟列表实现虚拟滚动版的 `DataTable` / `DataView`；只做平面列表封装。

## 4. 执行顺序与提交

1. `M1-1` → `M1-2` → `M1-3` → `M1-4`（发布先行；执行前取得用户最终授权）。
   > **执行修正（2026-12-05）**：用户指令「M1 发布收口与阶段收口最后执行」，实际顺序为 M2 → M3 → M1；因此从当前 `master` 发布的 `1.6.0` **同时包含 Phase 56 增量**（`VirtualList` / Combobox 命中区 / 文档站 landmark / 动效回收 / 示例守卫），原「发布先行」口径不再成立。
2. `M2-1` → `M2-2` → `M2-3` / `M2-4`（先定形态，再实现，再文档与回归）。
3. `M3-1` ~ `M3-4`（互相独立，可穿插）。
4. `M4-1`（阶段收口、长期任务第 61 轮）。
5. 每条独立提交、独立 Review Gate；阶段收口同步 `todo.md` / `roadmap.md` / `.session`。

## 5. 下游影响（本阶段专属）

| 变更 | 下游可见变化 | 影响面 | 风险 | 需下游动作 |
| :--- | :--- | :--- | :--- | :--- |
| `1.6.0` 发布 | 包含 Phase 47 ~ 55：移动组件、国际化二期、命中区、Button 行高、Password 间距等 | 全量 | 中 | 升级并重跑页面视觉基线；删除 caomei-auth 的 Button `line-height` workaround |
| 通用虚拟列表 | 新增可选组件，既有组件 0 影响 | 新增导出 | 低 | 无；长列表场景可选接入 |
| Combobox 命中区 | 视觉盒 0；清除态触发器侧 +8px 起始间距（clear ↔ trigger 中心距 17.33 → 25.33），透明命中区 → ≥24 | Combobox 图标按钮 | 低 | 无 |
| 首页 `<main>` | 仅语义结构 | 文档站首页 | 低 | 无 |
| 动效 P2 / P3 | 时长 token 化与 reduce 兜底；常规动效视觉基本不变 | 4 + 2 个组件 | 低 | 无 |
| 发布链 | OIDC + `Release` workflow；自动生成 tag / CHANGELOG | 发布维护 | 低 | 无 |

## 6. Review Gate

- 登记批次按 `standard` 审计（范围、容量、条目四要素、载体同步、无预写完成态、排序留痕、下游影响表）。
- 交叉核对：`todo.md` / `roadmap.md` 的 4 条主线 / 13 条原子条目与构成对账 4 + 4 + 4 + 1 = 13；Backlog 移出 **4 条**候选（通用虚拟列表、Combobox 命中区、placeholder 守卫、首页 landmark）。

## 7. 载体同步

- `todo.md`：Phase 56、4 行进度表 / 13 条原子条目。
- `roadmap.md`：§1 当前态与 Phase 56 行。
- `governance/index.md`：第四十轮评估与 Phase 56 登记行。
- `backlog.md`：移出通用虚拟列表、Combobox 命中区、placeholder 守卫、首页 `<main>` landmark；动效 P2 / P3 原非独立候选。
- `.session`：Phase 56、0 / 13（登记时点值，gitignored；当前读数以 `.session` 为准）。
