# Phase 54 M1-2：宽屏文档 / 示例 / 矩阵影响面

> 时间：2026-12-04
> 性质：**只出清单，不改代码与文档口径**。依赖 [M1-1 立项包](./2026-12-04-phase54-m1-1-xl-evaluation.md) 的阈值与方向结论（1536 / `min-width` 增强档）。
> 上游：[Phase 54 登记批次](./2026-12-04-phase54-registration.md) §2 M1-2。

## 1. 现有宽屏覆盖核验

| 面 | 实测 | 结论 |
| :--- | :--- | :--- |
| 定向档 | `wide-1536`（1536×960）与 `desktop-1920`（1920×1080）在 `playwright.config.ts` 的 `MATRIX_VIEWPORTS` 中 | 档位存在 |
| 承载面 | 两个 project 均带 `only: 'responsive'`，`testMatch = '**/responsive.e2e.ts'` | **只跑响应式 spec**，不跑其余（`responsive.e2e.ts` 之外）的 E2E |
| 断言内容 | 浮层落视口 / 不窄于触发器、日历面板上限、换行不裁切、滚动成员不被裁切、键盘聚焦滚入、页面与 section 无横向溢出 | 均为**不回归**口径 |
| 宽屏专属断言 | 无「≥1536 时栅格 / 容器 / 表格密度按 `xl` 生效」用例 | **缺增强形态的判定力** |
| 档位漂移守卫 | `responsive.e2e.ts` 的 `矩阵档口径` 用例用 `DIRECTED_VIEWPORTS` 对账 project 名、宽度与 `testMatch` | 新增 `xl` 档**必须同步该常量**，否则机检失败 |

**结论**：现有宽屏档证明「宽屏下窄屏规则不误伤、页面不溢出」，不证明「宽屏增强形态生效」。立项后需补一条可判定断言，而不是只加媒体查询。

## 2. 文档影响清单

| 优先级 | 文件 | 需改内容 | 触发 |
| :--- | :--- | :--- | :--- |
| P0 | `docs/design/responsive.md` | §2 断点表、方向例外、白名单；§4 验收补「`xl` 生效」；宽屏形态登记放 §4 或新增宽屏小节（§3 是窄屏行为矩阵，只保留条件指针） | 立项即改 |
| P0 | `docs/standards/development.md` | §7 断点句 | 立项即改 |
| P0 | `docs/design/design-spec.md` | §2.3 指针与字面量口径 | 立项即改 |
| P1 | `docs/components/col.md` + `docs/i18n/en-US/components/col.md` | 「响应式断点」节补 `xl` 语义与示例；API 表补 `xl` | 栅格实现后 |
| P1 | `docs/components/row.md` + `docs/i18n/en-US/components/row.md` | 若新增容器 token，补「容器宽度」使用说明 | 容器 token 后 |
| P2 | `docs/components/data-table.md` + `docs/i18n/en-US/components/data-table.md` | 表格密度属 Phase 52 草案，**尚未立项**；若单独立项，须先定义与 `[data-density='touch']` 轴的优先级，再补 API 文档 | 单独立项后 |
| P2 | `docs/guide/mobile.md` + `docs/i18n/en-US/guide/mobile.md` | 「断点语义」/「Breakpoint semantics」节与宽屏边界的关系（当前只讲窄屏），中英同步 | 立项后 |
| P3 | `docs/design/components.md` | 能力总览是否需要 `xl` 行 | 收口评估 |

## 3. 示例影响清单

| 优先级 | 文件 | 需改内容 |
| :--- | :--- | :--- |
| P1 | `docs/examples/col/responsive.vue` + `docs/i18n/en-US/examples/col/responsive.vue` | 现有示例只演示 `span / md / sm`；补 `xl` 分支（≥1536 时跨度变化），并保留窄屏口径；英文副本独立存在，须同步内容 |
| P2 | `docs/examples/col/offset-order.vue` + `docs/i18n/en-US/examples/col/offset-order.vue` | 可选：补 `xl` 的 offset / order 覆盖示例；英文副本同步 |
| P3 | `docs/examples/row/gutter.vue` + `docs/i18n/en-US/examples/row/gutter.vue` | 可选：宽屏 gutter 是否随档变化（当前不随档，无需改） |

`docs/examples/dialog/breakpoints.vue` 的断点键是使用方数据（1199 / 575），不受库内 `xl` 影响，**不改**。英文示例是独立副本（非符号链接），任何示例改动都须中英成对提交；若采纳表格密度档，另需同步 `docs/examples/data-table/density.vue` 与英文副本。

## 4. 矩阵影响清单

| 优先级 | 载体 | 需改内容 |
| :--- | :--- | :--- |
| P0 | `docs/guide/mobile-readiness.md` + `docs/i18n/en-US/guide/mobile-readiness.md` | 若 `xl` 改变组件宽屏形态，需在对应行「已知边界 / 依据」列登记；**中英同步**，并跑 `pnpm docs:check:mobile-matrix` 复核生成口径计数 |
| P1 | `test/e2e/responsive.e2e.ts` | 命中侧复用 `wide-1536`；未命中侧以 `desktop`（1280）为代表，并补单测「未传 `xl` 时无变量注入」；`DIRECTED_VIEWPORTS` 仅在新增档时同步 |
| P1 | `playwright.config.ts` | 仅在需要独立 `xl` 档时新增；优先复用 `wide-1536`，避免矩阵档膨胀 |
| P2 | `docs/design/responsive.md` §4 | 补宽屏验收断言的判定口径 |

**建议**：不新增 `xl-1536` project。命中侧复用 `wide-1536`，未命中侧用 `desktop`（1280）代表；`1536` 是边界端点而非「档内内部点」，因此不声称单档即可覆盖 ≤1535 的逐像素边界，边界侧由单测「未传 `xl` 零变化」兜底。

## 5. 优先级与成本

| 批次 | 内容 | 估算 |
| :--- | :--- | :--- |
| B1 | 三处规范 + `col` 中英文档 + `responsive` 中英示例 + E2E 断言 | 7–9 文件 / 0.5–1 人日 |
| B2 | 容器 token 文档 + 矩阵页（中英） + `mobile.md` 中英宽屏边界说明 | 5–6 文件 / 0.5 人日 |
| B3 | 表格密度文档 + 中英示例（仅在单独立项采纳时） | 3–4 文件 / 0.5 人日 |

> P3（`docs/design/components.md` 能力总览）与收口评估项不进 B1–B3，按需单独处理。

## 6. 结论

- 宽屏影响的**主体是规范与文档口径**，不是新增大量页面；验证由 `wide-1536`（命中侧）+ `desktop` 1280（未命中侧）+ 未传 `xl` 单测共同承载。
- 立项后按 B1 → B2 → B3 推进；未立项时本文只作为 [M1-1](./2026-12-04-phase54-m1-1-xl-evaluation.md) 的配套影响面，不产生文档改动。
- 与 M3-2（视觉基线重冻结成本）的交叉点：宽屏形态若改变默认截图，需合并评估重冻结成本。

## 7. 复算

```bash
rg -n "wide-1536|desktop-1920" playwright.config.ts
rg -n "DIRECTED_VIEWPORTS|FULL_MATRIX_PROJECTS" test/e2e/responsive.e2e.ts
rg -n "响应式断点|Responsive breakpoints" docs/components/col.md docs/i18n/en-US/components/col.md
node scripts/docs/check-mobile-matrix-counts.mjs
```
