# InputNumber 步进按钮宽度动态化（用户反馈）

> 时间：2026-12-18
> 性质：**用户反馈修复 + 设计规则更新**（不登记阶段编号、不构成发布授权）。
> 触发：用户反馈手机端 InputNumber 步进按钮可点范围过窄（2026-12-13 为保住数值区将按钮压到 24–27px），要求改为随容器宽度动态调整——窄容器让位数值区，容器宽度足够时放大按钮，特别窄的场景不做额外考虑。

## 1. 背景与问题

- 2026-12-13 的规则（[记录](./2026-12-13-input-number-stepper-width.md)）：按钮宽 `clamp(24px, 控件高度 × 75%, 27px)`，固定上限 27px；默认 `12rem`（192px）字段宽下 `sm` / `md` / `lg` 分别为 24 / 27 / 27px，11 位分组数字 `40,000,000,000` 完整可见。
- 该规则保证了数值区，但宽容器中按钮仍被压在 24–27px，触摸目标（特别是 44px 级）无法随可用空间增长；默认 `max-width: 12rem` 仍保留，触摸密度 `data-density="touch"` 下上限为 `none`，此时宽容器有空间放大按钮。
- 本轮只调整按钮宽度本身（视觉盒即点击目标），不改变字段外壳宽度契约、不引入不可见命中区扩展、不改组件 API。

## 2. 规则与实现

`src/components/input-number/input-number.vue` 的尺寸档位变量改为：

```css
--caomei-input-number-button-width: clamp(24px, 14%, min(var(--caomei-control-height-<size>), 44px));
```

- **动态**：首选值 `14%` 按按钮包含块（`.caomei-input-number` 内容盒，步进按钮存在时外壳左右内边距为 0）解析；容器越宽按钮越大，窄容器让位数值区。
- **下限 24px**：WCAG 2.5.8 目标尺寸下限（[`响应式设计` §5](../responsive.md) 既有口径）。
- **上限 `min(控件高度, 44px)`**：默认密度为 `sm 28 / md 36 / lg 44px`，触摸密度（控件高度 36 / 44 / 52px）下 `md` / `lg` 封顶 44px、`sm` 封顶 36px；视觉高度仍随控件内容高。
- **默认上限不变**：`--caomei-input-number-max-width: 12rem` 保持；触摸密度下 `none`（`[data-density='touch']` 既有规则）；`--caomei-input-number-button-width` 保持公开覆盖点，使用方可在自己的类或内联变量覆盖。
- **不变**：`controls="false"` 时保留原字段内边距；`disabled` / `readonly` 不改变尺寸；不新增依赖、不改 props / events / slots。

## 3. 实测读数

真实 Chromium（`deviceScaleFactor` 默认 1）在 `test/e2e/fixtures` 的同宽宿主中测得；宽容器样本显式把 `max-width` 设为 `none`，默认档 `192px` 与 `12rem` 上限同值。全部样本填入并提交 `40000000000`（展示 `40,000,000,000`，文本宽 `111px`）。

| 字段宽 | 密度 / 档位 | 按钮宽（单个） | 字段高（按钮高） | 数值区 `clientWidth` | 数值 `scrollWidth` | 11 位完整可见 |
| --- | --- | --- | --- | --- | --- | --- |
| 160px | 默认 / `md` | 24px | 36px（34px） | 102 | 111 | 否（极窄边界） |
| 170px | 默认 / `md` | 24px | 36px（34px） | 112 | 112 | 是 |
| 192px | 默认 / `md` | 26.59px | 36px（34px） | 129 | 129 | 是 |
| 240px | 默认 / `md` | 33.31px | 36px（34px） | 163 | 163 | 是 |
| 288px | 默认 / `md` | 36px（封顶） | 36px（34px） | 206 | 206 | 是 |
| 320px | 默认 / `md` | 36px（封顶） | 36px（34px） | 238 | 238 | 是 |
| 358px | 默认 / `md` | 36px（封顶） | 36px（34px） | 276 | 276 | 是 |
| 390px | 默认 / `md` | 36px（封顶） | 36px（34px） | 308 | 308 | 是 |
| 192px | 默认 / `sm` | 26.59px | 28px（26px） | 129 | 129 | 是 |
| 192px | 默认 / `lg` | 26.59px | 44px（42px） | 129 | 129 | 是 |
| 320px | 默认 / `sm` | 28px（封顶） | 28px（26px） | 254 | 254 | 是 |
| 320px | 默认 / `lg` | 44px（封顶） | 44px（42px） | 222 | 222 | 是 |
| 358px | 触摸 / `sm` | 36px（封顶） | 36px（34px） | 276 | 276 | 是 |
| 358px | 触摸 / `md` | 44px（封顶） | 44px（42px） | 260 | 260 | 是 |
| 358px | 触摸 / `lg` | 44px（封顶） | 52px（50px） | 260 | 260 | 是 |

- 默认 `12rem`（192px）下三档按钮均 `26.59px`、数值区 `129px`，11 位分组数字完整；`170px` 宽下按钮落到 24px 后数值区 `112px` 仍能完整显示（上一轮 27px 上限下 170px 为裁切边界），`160px` 起数值区不足（102 < 111）为极窄已知边界（用户明确不额外考虑）。
- 触摸密度宽容器下按钮达到 44px 封顶（移动端文档页实际可用宽 300px 时按 `14%` 得 41.72px，桌面文档页 646px 时封顶 44px）。

## 4. 验证与证据

| 项 | 命令 / 方式 | 结论 |
| --- | --- | --- |
| 定向单测 | `pnpm vitest run src/components/input-number/input-number.test.ts` | 52 passed |
| 尺寸 / 密度 / 动效 E2E | `pnpm exec playwright test test/e2e/component-geometry.e2e.ts test/e2e/density.e2e.ts test/e2e/form-motion.e2e.ts --project=desktop` | 19 passed；新增动态宽度用例覆盖 160 / 192 / 240 / 320 / 360px 与触摸密度 44px |
| 负向对照 | 临时把 `md` 规则还原为 `clamp(24px, calc(var(--caomei-control-height-md) * 0.75), 27px)` 后跑动态宽度用例 | 失败（期望 24，实得 27，exit 1）；恢复后与备份 `diff` 零输出，再跑通过 |
| 计算样式基线 | `pnpm capture:styles` → `pnpm capture:styles:freeze` → `pnpm capture:styles` | 初跑 11 处差异：3 项 `tier.input-number-button.*` 预期变化（24/27/27 → 28/36/44） + 8 项存量中性焦点基线漂移（2026-12-14 决策后基线未重冻结，当前计算值与决策一致：边框 `rgb(26, 26, 26)`、`box-shadow color(srgb 0.101961 0.101961 0.101961 / 0.12) 0 0 0 2px`）；重冻结后 420 项 0 差异。`capturedAt` 与 `chromiumVersion`（159.0.8154.6 → 160.0.8195.19）由 `capture:styles:freeze` 自动更新。 |
| 静态质量门 | `pnpm lint:check` / `pnpm typecheck` / `pnpm typecheck:docs` / `pnpm lint:md:check` | 通过。`pnpm lint:css:check` 全仓报 14 处未改动 docs 示例（carousel / splitter 模板内联 style 属性）的存量错误，对受影响文件用 `git show 5b990c49:<file>` 取基线版本并以 `pnpm exec stylelint --stdin-filename <file>` 复跑可复现；本批改动的 `.vue` 文件单独 stylelint 通过。 |
| 文档与治理 | `pnpm docs:check` / `pnpm governance:check` / `pnpm docs:build` | 通过 |

### 4.1 UI 验证（专项）

- `ui-audit-depth`: `standard`（单组件布局 / 触控目标样式 + 中英组件页 / 设计文档同步；不涉及全站矩阵）。
- 被测：`pnpm docs:build` 产物 + `vitepress preview`，`/components/input-number` 与 `/en-US/components/input-number`。
- 覆盖矩阵：中 / 英 × 亮 / 暗 × 1440×900 / 390×844，共 8 格（`test-results/input-number-dynamic/{zh,en}-{desktop,mobile}-{light,dark}-{default,touch}.png`，gitignored）。
- 实测（8 格一致，console error / pageerror 0，页面横向溢出 0）：
  - 默认 `12rem`：字段宽 192px、高 36px、按钮 26.59×34px、数值区 `129/129`、`40,000,000,000` 完整可见、外壳左右内边距 0。
  - 宽容器普通密度（覆盖 `--caomei-input-number-max-width: none`）：字段宽 646px（桌面）/ 300px（移动），按钮 36×34px。
  - 宽容器触摸密度（`data-density="touch"`）：字段高 44px；桌面按钮 44×42px、移动 41.72×42px；数值区 `207/207` 完整可见。
  - 暗色格 `html.dark` 生效；亮 / 暗均无样式或溢出异常。
- 未覆盖边界：320 / 360 / 414 / 768 / 1024 / 1536 / 1920 视口文档页；真实触屏手势；Firefox / WebKit；`--caomei-input-number-button-width` 下游覆盖场景（由 E2E 默认值覆盖，公开变量契约不变）。

## 5. 文档与载体同步

- `src/components/input-number/input-number.vue`：三档按钮宽度变量改为动态 `clamp(24px, 14%, min(控件高度, 44px))`。
- `test/e2e/component-geometry.e2e.ts`：默认 11 位数字可见用例保留，新增动态宽度 / 触摸密度用例（160 / 240 / 320 / 360px 与 44px 上限）。
- `test/capture/baseline.json`：重冻结（3 项按钮宽 + 4 项存量中性焦点入口的 8 个属性）。
- `docs/components/input-number.md` / `docs/i18n/en-US/components/input-number.md`：移动端适配段落改为动态宽度口径。
- `docs/design/theming.md` §4.1 / §5.2：按钮宽度变量说明与触摸密度派生说明。
- `docs/design/design-spec.md` Input 家族行：补充 InputNumber 按钮动态规则。
- `docs/design/responsive.md` §1 非目标、§3 #14、§5 决策 ①：补充 InputNumber 动态按钮例外与实测入口。
- `docs/guide/mobile.md` / `docs/i18n/en-US/guide/mobile.md`、`docs/guide/mobile-readiness.md` / `docs/i18n/en-US/guide/mobile-readiness.md`：触摸密度 / 移动就绪矩阵口径。
- `docs/design/governance/2026-12-14-release-1.8.0-upgrade-notes.md`：更新 InputNumber 升级注意条目为动态宽度口径。
- `docs/design/governance/index.md`：登记本记录。

## 6. 复核基线

`src/components/input-number/input-number.vue`、`test/e2e/component-geometry.e2e.ts`、`test/capture/baseline.json`、`docs/components/input-number.md`、`docs/i18n/en-US/components/input-number.md`、`docs/design/theming.md`、`docs/design/design-spec.md`、`docs/design/responsive.md`、`docs/guide/mobile.md`、`docs/i18n/en-US/guide/mobile.md`、`docs/guide/mobile-readiness.md`、`docs/i18n/en-US/guide/mobile-readiness.md`、`docs/design/governance/2026-12-14-release-1.8.0-upgrade-notes.md`、`docs/design/governance/index.md`、本记录。

## 7. Review Gate

- **R1**（`standard`，2026-12-18T01:45:36+08:00 发起，01:54:25 返回，实测约 8 分 49 秒，未超 10 分钟时间盒）：**Pass**（0 blocker / 0 warning / 3 suggest）。审查范围：InputNumber 相关 15 个 staged 文件；Picker 独立条目不在范围。独立复验：定向单测 52 passed、geometry InputNumber 2 passed、改动 `.vue` stylelint 通过、`docs:check:integrity` 通过、`git diff --cached --check` 通过；确认 `14%` 按 `.caomei-input-number` 内容盒解析（192px 下 26.6px）、默认 12rem 上限保持、触摸密度三档封顶 36/44/44px、基线 3 项按钮宽 + 8 项存量焦点漂移可接受。审查记录见 `artifacts/review-gate/2026-12-18-input-number-dynamic-button-width.md`（gitignored）。
- 非阻塞 suggest 登记为后续项：RG-S01 动态宽度 E2E 仅覆盖 `md` 档（补 `sm` / `lg` 触摸封顶断言）；RG-S02 基线元数据说明（本记录 §4 已补注）；RG-S03 1.8.0 升级注意 InputNumber 条目待发布前改为 `1.7.0 → 1.8.0` 净变化口径。
