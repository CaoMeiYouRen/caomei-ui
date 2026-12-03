# Phase 52 登记批次：移动端第三批取证、国际化与宽屏评估、测试稳定与文档收口

> 时间：2026-12-03
> 触发：用户 2026-12-03 就[第三十七轮范围评估](./2026-12-03-next-stage-scope-evaluation-37.md) 裁定 **D1 = B（移动端第三批，先补页面级证据）/ D2 = 本阶段不发布 / D3 = 纳入 overlay E2E 稳定性 / D4 = 纳入矩阵余量 11 页 / D5 = 国际化二期与 RTL 纳入做评估（宽屏评估来自备注「B + C + D 中取一部分进行评估」）**，并注明「B + C + D 中取一部分进行评估」。
> 性质：**阶段登记**。范围与验收口径的唯一载体为本记录 §1 / §2；`todo.md` 只保留编号 / 主线 / 条目 / 验收状态。

## 1. 范围决定

### 1.1 取向

- **主线**：overlay E2E 稳定性（先止血）；移动端第三批页面级取证与按结论落地；国际化二期评估；宽屏 `xl` 评估；矩阵余量补齐。
- **依据**：[第三十七轮评估](./2026-12-03-next-stage-scope-evaluation-37.md) §1 / §3；Phase 51 的 M3-1 / M4-1 判定与契约；本轮 CI 事实（overlay 三类 flake）。
- **不发布**：本阶段不执行 `pnpm release`，`latest` 维持 `1.5.0`；`1.6.0` 继续积累，发包须用户最终授权。
- **评估不实现**：国际化二期、RTL、`xl` 断点只产出评估记录；不写实现承诺、不改公共 API。

### 1.2 容量

- **6 条主线 / 10 条原子条目**（构成对账 2 + 1 + 2 + 2 + 1 + 2 = 10）。主线数在 3–6 区间；条目数 10 处于建议下限，原因是移动端落地条目按「实现 / 文档」拆分，其余为取证与评估。
- 单条 ≤10 文件 / ≤800 行；M3 的实现路径若超限，按「实现 → 文档 / E2E」两批拆分。

### 1.3 前置

- M3 依赖 M2 的取证结论；M1-2 依赖 M1-1；其余独立。
- 下游仓库读取经 `gh api` 只读（不改下游、不落盘）。

## 2. 原子条目

### 2.0 排序留痕

| 条目 | 重要 | 紧急 | 建议 |
| :--- | :-: | :-: | :--- |
| M1-1 overlay flake 定位与修复 | 5 | 5 | 首排（已确认 master 多次红） |
| M1-2 稳定性守卫与口径 | 4 | 4 | 首排（随 M1-1） |
| M2-1 移动端四候选页面级取证 | 4 | 2 | 排期 |
| M3-1 按结论实现或补配方 | 4 | 2 | 排期（依赖 M2-1） |
| M3-2 实现文档 / 配方登记面 | 4 | 2 | 排期（依赖 M3-1） |
| M4-1 国际化二期评估 | 4 | 2 | 排期（用户指定方向） |
| M4-2 RTL 边界复核 | 3 | 1 | 延后 |
| M5-1 `xl` 断点评估 | 3 | 1 | 延后 |
| M6-1 矩阵余量 11 页 | 2 | 1 | 延后 |
| M6-2 矩阵计数与模板复核 | 2 | 1 | 延后 |

### M1 overlay E2E 稳定性（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M1-1 | 三类 flake 定位与修复 | 对三类失败各复现 ≥3 次并定位到具体选择器 / 时序（证据：`popconfirm` 取消按钮 strict mode run `46782105748` / `46937163602`、`tree-select` 面板几何 run `46937163602`、`popconfirm` 外部点击 `toBeHidden` run `46945819975`）；修复后定向用例 `--repeat-each=10` 全绿；master Test 连续 3 次 success。失败则回退改动并记录根因 | `test/e2e/popconfirm.e2e.ts` / `test/e2e/tree-select.e2e.ts` / `test/e2e/helpers/` / `test/e2e/fixtures/app.vue` | 无 |
| M1-2 | 稳定性守卫与测试口径 | 固化 flake 回归入口（定向 repeat 脚本或 CI job），文档写明使用方式；负向验证：临时回退 M1-1 修复后该入口能复现失败（exit 1） | `package.json` / `playwright.config.ts` / `docs/standards/testing.md` | M1-1 |

### M2 移动端第三批取证（1 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M2-1 | 四候选页面级证据与三条标准判定 | 按 [移动端支持范围评估](./2026-11-22-mobile-support-scope-evaluation.md) §2.1 的三条标准，经 `gh api` 只读扫描 `CaoMeiYouRen/caomei-todo`、`CaoMeiYouRen/caomei-auth`、`CaoMeiYouRen/momei`、`dependfix/dependfix`（`/repos/<slug>/tarball/<branch>` 或 contents API），检索 `*.vue` / `*.ts` 中的组件名、路由与页面文案，逐项给出 `Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 的页面级证据（或明确「未检索到」）与三条标准判定；产出取证记录并回填 Backlog；**不实现** | `docs/design/governance/`（取证记录）/ `docs/plan/backlog.md` | 无 |

### M3 移动端落地（2 条，依赖 M2）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M3-1 | 按取证结论实现最多 1 项，或补配方 | **命中路径**：选三项标准全部满足者实现；多候选同时满足时按「页面数 → 复用次数 → 实现成本」排序取第一（仍并列则交用户裁定）；「最多 1 项」为本阶段容量默认，非用户 D1 原文；含边界 / 取消 / 键盘 / SSR 单测与 `disabled` 口径；**不命中路径**：对最高优先候选补可复算配方（≥1 篇）并回填 Backlog。两者均不预写「必实现」 | `src/components/<候选>/`（或 `docs/design/governance/` 配方记录） | M2-1 |
| M3-2 | 实现文档 / 配方登记面 | **命中路径**：中英组件页、示例、E2E、侧栏 / 总览 / §5 / §11 / 画廊 / 矩阵 / a11y 夹具；**不命中路径**：配方所在载体登记与交叉链接 | `docs/components/<候选>.md` / `docs/i18n/en-US/components/<候选>.md` / `docs/examples/<候选>/` + 英文版 / `docs/.vitepress/config.ts` / `docs/components/index.md` + en / `docs/design/components.md` §5 / `docs/design/documentation-site.md` §11 / `docs/.vitepress/showcase-registry.json` / `docs/guide/mobile-readiness.md` + en / `test/a11y/fixtures.ts` / `test/e2e/<候选>.e2e.ts` | M3-1 |

### M4 国际化二期评估（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M4-1 | 语言集与复数插值评估 | 对 7 门二期 LTR（`it-IT` / `nl-NL` / `pl-PL` / `tr-TR` / `vi-VN` / `th-TH` / `id-ID`）给出译文资源、CI / 台账、维护成本与落地顺序；对复数与插值给出方案对比（内建 vs 引入库）与回退；产出评估记录，**不实现** | `docs/design/governance/` | 无 |
| M4-2 | RTL 边界复核 | 复核 RTL 影响面（`dir` 贯通、物理方向属性、图标镜像、回归基线）与触发条件；维持「不随二期」的结论或给出改判依据；**不实现** | `docs/design/governance/` | 无 |

### M5 宽屏评估（1 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M5-1 | `xl` 断点与 1536+ 规则评估 | 给出阈值、容器 / 栅格 / 表格密度规则、公共 API 影响面（兼容性 / semver）、成本与回退；产出评估记录，**不实现** | `docs/design/governance/` | 无 |

### M6 移动文档债（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M6-1 | 矩阵余量 11 页 | 补 `picker` / `qrcode` / `splitter` / `statistic` / `sticky` / `tag-group` / `tour` / `tree` / `tree-select` / `tree-virtualizer` / `watermark` 中英矩阵行，按组件根样式填写；计数守卫通过 | `docs/guide/mobile-readiness.md` / `docs/i18n/en-US/guide/mobile-readiness.md` | 无 |
| M6-2 | 矩阵计数与模板复核 | 复跑 `check-mobile-matrix-counts` 与三项模板串档检查；有命中则修正，零命中记录结论并闭环 | 同上 + `scripts/docs/check-mobile-matrix-counts.mjs`（如需） | M6-1 |

## 3. 非目标

- 不发布（`latest` 维持 `1.5.0`）；`1.6.0` 顺延，发包须用户最终授权。
- 国际化二期、RTL、`xl` 断点本阶段**只评估不实现**；不新增语言、不改公共 API、不加空断点。
- `Signature` / `IndexBar` / `Calendar` / `SwipeNavigate` 无页面级证据时不实现；不因「阶段要交付」而降低三条标准。
- 真机验收、跨内核取证、下游仓库修改、发布链路升级不在本阶段。

## 4. 执行顺序与提交

1. `M1-1` → `M1-2`（overlay 先止血）。
2. `M2-1` → `M3-1` → `M3-2`（取证后决定实现或配方）。
3. `M4-1` / `M4-2` / `M5-1` / `M6-1` 可并行；`M6-2` 依赖 `M6-1`。
4. 每条独立提交、独立 Review Gate；阶段收口执行长期任务门槛复核轮，并同步 `todo.md` / `roadmap.md` / `.session`。

## 5. Review Gate

- 登记批次按 `standard` 审计（范围、容量、条目四要素、载体同步、无预写完成态、排序留痕）。
- **复发约束**：§2.0 排序留痕为必填；条目验收须可复算（命令 / 复跑次数 / 计数）。
- 结论见归档前的登记审计记录。

## 6. 载体同步

- `todo.md`：当前进行中阶段 Phase 52、6 列进度表（6 行）、10 条原子条目表。
- `roadmap.md`：§1 当前态与阶段表 Phase 52 行。
- `governance/index.md`：第三十七轮评估与 Phase 52 登记行。
- `backlog.md`：矩阵余量行移出候选池（范围仅保留于本记录 §2 M6-1）；§1.5 说明段标注四个移动端候选正由 Phase 52 M2-1 复核。
- `.session`：Phase 52、0 / 10（gitignored）。
