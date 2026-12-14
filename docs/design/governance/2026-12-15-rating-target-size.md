# Rating 默认整星命中区修复与半星边界记录

> 时间：2026-12-15
> 性质：**用户反馈修复 + 设计调研记录**（不登记阶段编号、不构成发布授权）。
> 输入：用户 2026-12-15 追问 Rating 命中区尺寸；要求「先解决默认整星，半星合规问题先记录」。

## 1. 背景

修复前，`src/components/rating/rating.vue` 使用 Reka `RatingItemIndicator`：每个 step 一个 `RadioGroupItem`。

- `md` 档图标 16px、`gap: 4px` → 相邻星中心距 20px；
- `step=0.5` 时每星两个 step 按钮，半星按钮宽 50%（`md` 为 8px），且未悬停 / 未选中时透明但仍可点击；
- 按 WCAG 2.2 SC 2.5.8（24×24 或间距豁免；Note 1 把按位置取值的控件视为一个 target），默认 `md` 档整星与半星均不达标（修复前 `lg` 整星图标 24px 本已达标）。

## 2. 主流实现调研（2026-12-15）

数据来自各库当前 npm 最新版默认主题 / 源码（2026-12-15 查询）：Element Plus 2.14.9、Ant Design 6.7.4、MUI 9.6.0、Naive UI 2.45.3、TDesign Vue Next 1.21.1、Arco Design Vue 2.59.0、Vuetify 4.4.0、PrimeVue 5.0.6；WCAG 口径来自 W3C《Understanding SC 2.5.8 Target Size (Minimum)》（2026-11-16 更新）。默认主题值，不含用户覆盖。

| 组件库 | 默认单星 | 间距 | 中心距 | 半星实现 | 默认 24px |
| --- | --- | --- | --- | --- | --- |
| Element Plus | 18px（small 14） | margin-right 6px | 24px | 整星一个点击区，`offsetX` 判左右半 | 过（间距临界）；small 20px 不过 |
| Ant Design | 20px（small 15） | margin 8px | 28px | 每星一个目标，指针 x 判半星 | 过；small 23px 不过 |
| MUI | 24px（small 18 / large 30） | 0 | 24px | 每星一个 radio，root 指针 x 百分比判半星 | 过（24×24）；small 不过 |
| Naive UI | 20px（16/20/24） | margin-left 6px | 26px | 每星一个点击区，`offsetX` 判半星 | 过；small 22px 不过 |
| TDesign | 24px 默认 | gap 4px | 28px | 每星一个点击区，`clientX` 与星中线比较 | 过（24×24） |
| Arco | 24px | margin-right 8px | 32px | 左右半区各绑定点击（各 12px） | 整星过；半星拆成 12px |
| Vuetify | 48px 图标按钮（compact 28px） | 0 | 48px | 两个 48px 按钮用 `clip-path` 裁左半（各 24×48） | 过（compact 时半星 14px 不过） |
| PrimeVue | 16px | gap 4px | 20px | 无半星 | 不过 |

调研结论：

1. 本次 8 库默认主题范围内（按尺寸判据，不计 WCAG 其他例外），整星达标只有两条路径：目标本身 ≥24×24（MUI / TDesign / Arco / Vuetify），或间距豁免使相邻中心距 ≥24px（Element Plus / Ant Design / Naive UI）。
2. 小尺寸档普遍不达标：Element Plus small 20px、MUI small 18px、Naive UI small 22px、Ant Design small 23px；PrimeVue 默认 16+4=20px 与修复前的 `md` 档相同。
3. 半星主流为**每星一个目标、指针在星内按 x 坐标选择 0.5 / 1**（8 库中 5 库：Element Plus / Ant Design / MUI / Naive UI / TDesign）；WCAG 2.5.8 Note 1 把这种按位置选值的控件计为一个 target。Vuetify 另以 48px 按钮裁半保留 24px 半星目标；Arco 拆成左右 12px 半区；PrimeVue 无半星。
4. 修复前我们基于 Reka 的每个 step 一个 `role="radio"` 按钮，半星是独立小目标，纯 CSS 加 24px 伪元素会与其他 step / 相邻星重叠，不能直接套 `caomei-hit-target`。

## 3. 本轮决策与实现

按用户指示：**先解决默认整星，半星合规问题先记录**。

### 3.1 默认整星（`step=1`）

- 模板：`isWholeStar`（`grid === 1`）时为 `RatingItemIndicator` 增加 `caomei-hit-target`；半星模式不加。
- 命中区：复用 `.caomei-hit-target::after` 将单星命中区扩到 `--caomei-hit-target-min`（24px），**视觉盒保持图标尺寸**（`sm` 14 / `md` 16 / `lg` 24 / touch `md` 18）。
- 防裁切与定位：新增 `.caomei-rating__step.caomei-hit-target { position: absolute; overflow: visible; }`，避免全局原语的 `position: relative` 覆盖步进绝对定位，也避免整星不需要的 `overflow: hidden` 裁掉 `::after`；半星模式继续保留 `overflow: hidden`。
- 间距：根节点在整星步进增加 `caomei-rating--whole` 类，仅该类将默认 `gap` 由 `--caomei-space-1` 改为按命中区反推：
  `max(var(--caomei-space-1), calc(var(--caomei-hit-target-min, 24px) - var(--caomei-rating-icon-size) + 1px))`；半星步进保持既有 `--caomei-space-1`（`md` 4px）不变。
  - `sm` 14px 图标 + 11px = 25px 中心距；`md` 16px + 9px = 25px；`lg` 24px + 4px = 28px；
  - `data-density="touch"`：`sm` 16px + 9px = 25px；`md` 18px + 7px = 25px；`lg` 27px + 4px = 31px；
  - 1px 余量：相邻 24px 命中区在中心距恰好 24px 时切边相接，Chromium 对 `::after` 的命中边界会让后绘制元素接管，24px 方框内侧 0.5px 探针会命中相邻星；加 1px 后 `expectHitTargetGeometry` 实测通过。
  - 使用方仍可通过 `--caomei-rating-gap` 覆盖整星 / 半星间距；文档注明整星默认保证中心距 ≥24px。
- 视觉变化：图标尺寸不变；仅默认整星步进 `md` 档星级间距 4 → 9px、`sm` 4 → 11px、`lg` 保持 4px，评分行宽随之增加（5 星 `md`：96 → 116px）；半星步进外观不变。

### 3.2 半星（延后）

- `step=0.5` 时保持现状：仍为每星两个独立 step 指示器（`md` 半星约 8px 宽），不加 `caomei-hit-target`，星间距也保持 `--caomei-space-1`（`md` 4px）；视觉与语义均不变。
- 合规问题已登记 [Backlog §1.1](../../plan/backlog.md#_1-1-组件增强候选)：Rating 半星指针目标合规（重要 3 / 紧急 2 / 延后），待改为「单星一个指针目标 + 指针 x 取半星」，同时保留 step 级 keyboard / 读屏语义与测试。

## 4. 验证与证据

| 项 | 命令 / 方式 | 结论 |
| --- | --- | --- |
| 定向单测 | `pnpm vitest run src/components/rating` | 16 passed；新增「默认整星步进接入 24px 命中区原语，半星保持独立指示器」 |
| 定向 E2E | `pnpm exec playwright test test/e2e/rating.e2e.ts` | 12 passed（mobile / tablet / desktop × 4 用例）；新增整星命中区几何用例，覆盖默认 `sm` / `md` / `lg` 与触摸密度 `sm` / `md` / `lg` 共 6 组，每组 5 个目标，调用 `expectHitTargetGeometry`（24×24 命中、方框外不命中、相邻中心距 ≥24、视觉盒保持图标尺寸）；半星用例补计算样式断言 `gap: 4px`（保持既有间距） |
| 负向对照 1 | 临时移除 `caomei-hit-target` 绑定，仅跑 desktop 几何用例 | 1 failed（命中区探针失败）；已还原 |
| 负向对照 2 | 临时把 `gap` 改回 `--caomei-space-1`，仅跑 desktop 几何用例 | 1 failed（24px 命中区内 (11.5, 0) 等未命中）；已还原 |
| 视觉基线 | `pnpm exec playwright test --config playwright.visual.config.ts --update-snapshots -g "rating"` 后 `pnpm test:visual` | 仅 `rating-light.png` / `rating-dark.png` 重冻结；全量 73 passed。星形区域实测 96 → 116px；旧基线生成于 2026-11-16，早于夹具 2026-11-21 为固定 BackTop 按钮加 `translate(-5rem, -5rem)` 避让，右缘 `bg-elevated` 色块为存量伪影，重冻结后清除；新夹具 section 已追加至 `<main>` 末尾，不移动既有受检面 |
| 静态质量门 | `pnpm verify:static` / `pnpm lint:md:check` | 通过（eslint / stylelint / lint-md / vue-tsc / typecheck:docs） |
| 文档与治理 | `pnpm docs:check` / `pnpm governance:check` | 通过（链接 / i18n / 索引一致性 / 规划守卫 / 表格列数等） |

## 5. UI 验证（专项）

- `ui-audit-depth`: `quick`（单组件局部间距 / 命中区样式改动）。
- 被测：工作区源码（`docs:gen` + VitePress dev），`docs/components/rating.md` 与 `docs/i18n/en-US/components/rating.md` 两个页面。
- 覆盖矩阵：zh / en × light / dark × 1440×900 / 390×844，`reducedMotion: 'reduce'`；每页 2 个 Rating（整星 + 半星）。
- 实测结论：8 个组合全部通过；console error 0 / pageerror 0；页面横向溢出 0。
  - 整星（`caomei-rating--whole`）：`gap: 9px`、`--caomei-rating-icon-size: 16px`、步进视觉盒 16×16、`::after` 24×24、中心距 25px、`caomei-hit-target` 5 个、`overflow: visible`。
  - 半星（`step=0.5`）：`gap: 4px`、步进视觉盒 8×16（10 个）、`caomei-hit-target` 0 个、`overflow: hidden`、`::after` 无内容（已知边界保持现状）。
- 截图原始证据：`test-results/ui-rating-audit/rating-{zh,en}-{1440,390}-{light,dark}.png`（gitignored）。
- 未覆盖边界：768 及 deep 全视口矩阵、320 / 360 / 414 / 1024 / 1536 / 1920、docs build 产物、真机、a11y 树快照、视觉美观度人工复核；本次不改颜色 / 文案 / 交互语义，半星表现与已知边界见 §3.2。

## 6. 文档与载体同步

- `docs/components/rating.md` / `docs/i18n/en-US/components/rating.md`：更新命中区说明、`--caomei-rating-gap` 默认值说明、已知边界（整星已满足；半星待改造并指向 Backlog）。
- `docs/design/governance/2026-12-14-release-1.8.0-upgrade-notes.md`：登记 Rating 默认整星间距变化（md 4→9 / sm 4→11 / lg 不变）与半星保持现状、目标合规待改造边界。
- `docs/plan/backlog.md`：新增半星指针目标合规候选。
- `docs/design/governance/index.md`：登记本记录。
- `.session/` 为 gitignored 任务态，不作为提交物。
- `docs/design/responsive.md` §3 #16 / §4 断言 7 与 `docs/guide/mobile.md` 的命中区清单沿用 P0 / P1 / P2 历史批次口径，本批不在其中追加 Rating；Rating 整星接入由本记录、组件页与 `rating.e2e.ts` 承载（有意边界）。

## 7. Review Gate

- **R1 代码分区**（audit-depth `standard`，时间盒 10 分钟；2026-12-15T02:55:55+08:00 发起，两分区并行，返回记录时 03:03:11，实测约 7 分 16 秒，未超时）：**Reject**。blocker 1：新增 `#rating-sizes` 夹具 section 插在既有 `#ds-rating` 之前，违反「新增夹具 section 追加到 `<main>` 末尾」纪律；warning 1：反推 `gap` 同时作用于半星；suggest 2：触摸密度仅测 `md`、相邻实例命中区外扩未文档提示。
- **R1 文档 / 治理分区**（audit-depth `standard`，同一时间盒与并发窗口，未超时）：**Pass**。warning 3：英文组件页缺命中区 bullet；「所有尺寸档与触摸密度满足 24×24」超出已测矩阵；半星间距实际随根 `gap` 变化；suggest 3：调研结论 1 补范围限定、`responsive.md` / `mobile.md` 清单口径、Backlog「主流」补可复算依据。
- **R1 修复**：`#rating-sizes` 移至 `<main>` 末尾并补触摸密度 `sm` / `md` / `lg`；反推 `gap` 限定 `.caomei-rating--whole`（半星保持 `--caomei-space-1` 4px，E2E 断言）；英文页补命中区 bullet；中英组件页补相邻实例间距提示；记录与 Backlog 调整表述并补清单边界说明；重跑单测 / E2E / 视觉基线 / 静态与文档治理检查。
- **R2 复审**（两个分区并行，2026-12-15T03:16:50+08:00 发起，返回记录时 03:22:12，实测约 5 分 22 秒，未超 10 分钟时间盒）：代码分区 **Pass**（0 blocker / 0 warning；R1 blocker、半星间距作用域、触摸密度覆盖均关闭）；文档 / 治理分区 **Pass**（0 blocker / 0 warning；R1 warning 均关闭；4 条 follow-up suggest 已顺手采纳：记录 §1 限定 `md` 档、英文页 Backlog 链接标注 Chinese、Backlog 写明 WCAG 2.5.8 Note 1、升级注意补触摸密度整星间距）。
