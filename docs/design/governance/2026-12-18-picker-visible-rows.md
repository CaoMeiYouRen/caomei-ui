# Picker 默认可视行数调整与滚轮高度调研

> 时间：2026-12-18
> 性质：**用户反馈修复 + 设计调研记录**（不登记阶段编号、不构成发布授权）。
> 输入：用户 2026-12-18 反馈 Picker 滚轮高度偏高，期望只展示当前选中项与相邻两个选项，并要求核对主流组件库实现；同日后续评估后裁定采用**有界自动行数**（上限 7，暴露 `minVisibleCount` / `maxVisibleCount`，显式 `visibleCount` 仍固定覆盖）。

## 1. 现象与根因

- 反馈截图：`/components/picker` 基础用法仅 3 个省份、默认选中首项 `zj`。
- 修复前 `CaomeiPicker` 默认 `visibleCount: 5`、`itemHeight: 36`：列高 `36 × 5 = 180px`、上下各留 `72px`，整组高 `190px`。
- 选中项居中：首项居中的代价是上方留 2 行空白、下方依次显示 2 个选项，短列表因此显得上重下空；这不是 CSS 计算错误——实测 `column clientHeight 180 / scrollHeight 252 / scrollTop 0`，选中项中心与列中心偏差 `0px`。
- 另外 Picker 未提供选中带 / 上下渐隐遮罩（TimePicker wheel 有选中带），空白区没有视觉锚点，进一步放大「空高」观感。

## 2. 主流组件库调研（2026-12-18，发布产物源码判读）

查询日期 2026-12-18；版本取当日 npm（npmmirror registry）`latest`，默认值、行高与遮罩表达均来自发布产物源码与样式（源码判读，未运行各库）。

| 库（版本） | 默认可见行数 / 高度 | 行高 | 选中与遮罩表达 | 取证状态 | 来源 |
| --- | --- | --- | --- | --- | --- |
| Vant Picker（4.10.2） | `visible-option-num` 默认 `6`，`option-height` 默认 `44` → 264px | 44px | `.van-picker__mask` 上下渐变遮罩 + `.van-picker__frame` 居中框 | 源码判读 | [官方文档](https://vant-ui.github.io/vant/#/zh-CN/picker)；发布产物 `vant@4.10.2`：`lib/picker/Picker.js`（`optionHeight: 44` / `visibleOptionNum: 6`）、`lib/picker/index.css` |
| TDesign Mobile Vue Picker（1.17.3） | `DEFAULT_HOLDER_HEIGHT = 200` | `DEFAULT_ITEM_HEIGHT = 40` → 5 行 | `.t-picker__indicator` 选中底块 + `.t-picker__mask--top` / `--bottom` 渐变遮罩 | 源码判读 | [官方文档](https://tdesign.tencent.com/mobile-vue/components/picker?tab=api)；发布产物 `tdesign-mobile-vue@1.17.3`：`esm/picker/picker.class.js`、`es/picker/style/index.css` |
| Ant Design Mobile PickerView（5.43.0） | `--height: 240px` | `--item-height: 34px` → 约 7.1 行（约 7 行） | `.adm-picker-view-mask-top` / `--bottom` 渐变遮罩 + `--middle` 1px 上下框 | 源码判读 | [官方文档](https://mobile.ant.design/zh/components/picker-view)；发布产物 `antd-mobile@5.43.0`：`es/components/picker-view/picker-view.css` |

发布产物完整链接（unpkg）：

- Vant 4.10.2：<https://unpkg.com/vant@4.10.2/lib/picker/Picker.js>、<https://unpkg.com/vant@4.10.2/lib/picker/index.css>。
- TDesign Mobile Vue 1.17.3：<https://unpkg.com/tdesign-mobile-vue@1.17.3/esm/picker/picker.class.js>、<https://unpkg.com/tdesign-mobile-vue@1.17.3/es/picker/style/index.css>。
- Ant Design Mobile 5.43.0：<https://unpkg.com/antd-mobile@5.43.0/es/components/picker-view/picker-view.css>。

结论：

1. 移动 Web 主流组件库默认可见行数多为 **5–7 行**（以上三库源码判读：Vant 4.10.2 为 6 行 × 44px / TDesign Mobile Vue 1.17.3 为 5 行 × 40px / Ant Design Mobile 5.43.0 为 240px ÷ 34px ≈ 7.1 行），并非 3 行；本仓修复前 5 行 / 180px 低于这些默认高度，不是异常偏高。
2. 用户期望的「当前选中项 + 上下相邻各一项」对应 **3 行**（更接近部分原生滚轮的紧凑形态）；在只有 3 个选项且选中首项时，5 行会显著放大上方空白。
3. 所有实现都保持**选中项居中**：首 / 末项时一侧留空是轮盘居中的预期行为，不应通过不居中或截断选项来消除。

## 3. 决策与实现（含 2026-12-18 后续裁定）

- 初版（R1 / R2 审查时）：按用户反馈先将 `visibleCount` 默认值由 `5` 改为 `3`，`itemHeight` 保持 `36`，默认列高 `108px`、上下各 `36px`、整组 `118px`。
- 最终默认（R2 后用户裁定，取代固定默认 3）：未传 `visibleCount` 时按**所有列最大选项数**有界自动取行数 `clamp(最大选项数, minVisibleCount, maxVisibleCount)`；默认 `minVisibleCount = 3`、`maxVisibleCount = 7`，多列共用同一行数以保证列高与选中行对齐：
  - 0–3 个选项 → 3 行（列高 `108px`、上下各 `36px`、整组 `118px`）；
  - 4 → 4 行、5 → 5 行（列高 `180px`、整组 `190px`）、6 → 6 行、7 个及以上 → 7 行（列高 `252px`、整组 `262px`）。
  - 自动结果为 4 / 6 行时沿用既有偶数公式（上下各露出半行相邻项、选中项仍居中）。
- 显式 `visibleCount` 保持固定覆盖且优先于自动与上下限（适合表单 / 弹窗等需要稳定页面高度的场景）；`minVisibleCount` / `maxVisibleCount` 仅作用于自动模式：非正或非有限值回退默认，`maxVisibleCount < minVisibleCount` 时按 `minVisibleCount` 收口。
- `TimePicker` 滚轮列保持 5 行不变（独立形态，不随 Picker 调整）。
- 基础示例（中英）初始值保持 `js`（中间项）：自动 3 行时完整呈现选中项与上下相邻项；未选择时回退首项且不写入模型的语义不变。
- 文档同步：`docs/design/design-spec.md` §6、中英组件页与 1.8.0 升级注意更新为最终口径（自动 3–7 行、`minVisibleCount` / `maxVisibleCount`、显式 `visibleCount` 优先、奇偶提示与多列取最大）。
- 未纳入本次：居中选中带 / 上下渐隐遮罩（另立设计项）；除 Picker 外的组件不应用自动行数。
- 已知边界：首 / 末项选中时另一侧仍保留 `(实际行数 - 1) / 2` 行空白以维持选中项居中；`columns` 运行期选项数变化会使 Picker 高度变化（118–262px），需要稳定高度时请显式传 `visibleCount`。

## 4. 验证与证据

| 项 | 命令 / 方式 | 结论 |
| --- | --- | --- |
| 定向单测 | `pnpm vitest run src/components/picker/picker.test.ts` | 30 passed；覆盖默认自动 3 行、4 选项 → 4 行、8 选项封顶 7 行、多列取最大选项数、`minVisibleCount` / `maxVisibleCount` 升降边界、非法值回退与 `max < min` 收口、显式 `visibleCount` 优先、非法显式 `visibleCount`（0 / -2 / NaN / Infinity）按未传进入自动 |
| 定向 E2E | `pnpm exec playwright test test/e2e/picker.e2e.ts` | 26 passed / 1 skipped（desktop 触屏用例按设计跳过）；新增「8 选项自动封顶 7 行（列高 252 / 留白 108 / scrollHeight 504）」与「3 选项 + minVisibleCount=5 → 5 行（180 / 72）」三项目档结构 |
| 挂载对齐时序稳定 | 滚动吸附用例在 `scrollTo` 前等待 `WHEEL_SCROLL_IGNORE_MS + 50` | 追加夹具后首次全量跑 tablet / desktop 各 1 例失败（挂载期 200ms 程序化对齐忽略窗口与测试原生滚动竞态）；等待后 26 passed / 1 skipped，单测 29 passed |
| 文档构建 | `pnpm docs:build` | 通过（VitePress 2.0.0-alpha.21 / Vite 8.4.4） |
| 静态门禁 | `pnpm docs:check`（新记录暂存后纳入 `docs:check:integrity` 受检面）/ `pnpm lint:check` / `pnpm typecheck` / `pnpm lint:md:check` / `pnpm governance:check`（含 `check:design`） | 通过 |
| 负向判别力 | 临时将 `resolvedVisibleCount` 改为固定 `props.visibleCount ?? 3` 后跑单测 | 4 例失败（自动扩展 / 多列 / min-max / 非法回退），恢复后与备份 `diff` 零输出；最终单测 30 passed |

### 4.1 UI 验证（专项）

- `ui-audit-depth`: `standard`（组件默认布局 / 间距改动 + 中英文档示例；`deep` 项不适用）。
- 被测：构建产物 `docs/.vitepress/dist` + `vitepress preview`，`/components/picker` 与 `/en-US/components/picker`；覆盖矩阵 = 中 / 英 × 亮 / 暗 × 1440×900 / 834×1112 / 390×844，共 12 格。
- 实测（12 格一致）：
  - `.picker-demo .caomei-picker` 高 `118px`、列高 `108px`、列宽 `96px`、选项行高 `36px`、`padding-block: 36px`、`box-sizing: border-box`、`clientHeight 108`、`scrollHeight 180`；
  - 选中项 `江苏 / Jiangsu` 居中：桌面档中心偏差 `0px`，平板 / 移动档 `-1px`（字体缩放取整，≤1px 容差）；`scrollTop` 36–37px；
  - 可见标签恒为 3 项（浙江 / 江苏 / 广东 或 Zhejiang / Jiangsu / Guangdong）；
  - 页面横向溢出 `0px`；console error / pageerror 均为 0；暗色格 `html.dark` 生效。
- 截图原始证据（gitignored）：`test-results/picker-visible-rows/{zh,en}-{desktop,tablet,mobile}-{light,dark}.png`。文档修订后（2026-12-18）对最终 `docs:build` 产物复跑同一 12 格矩阵，指标一致（`test-results/picker-visible-rows/recheck.json`）。
- 未覆盖边界：320 / 360 / 414 / 1024 / 1536 / 1920 视口；真实触屏手势由 E2E mobile 档覆盖但不在文档站案例内；选中带 / 遮罩（未实现项）。

## 5. 文档与载体同步

- `src/components/picker/picker.vue` / `types.ts`：未传 `visibleCount` 时按最大列选项数有界自动（默认 3–7 行）；新增 `minVisibleCount` / `maxVisibleCount` props 与 JSDoc；显式 `visibleCount` 固定覆盖并优先于上下限。
- `docs/components/picker.md` / `docs/i18n/en-US/components/picker.md`：行高与可见行数契约、自动 3–7 / 上下限 props / 显式覆盖优先级；保留建议奇数、偶数半行与 `itemHeight` 同步说明。`docs/design/design-spec.md` §6 行同步最终口径。
- `docs/design/governance/2026-12-14-release-1.8.0-upgrade-notes.md`：登记 Picker 默认可见行数由固定 5 改为有界自动（3–7 行，`minVisibleCount` / `maxVisibleCount` 默认 3 / 7，显式 `visibleCount` 固定覆盖）的消费方可见默认外观变化。
- `docs/examples/picker/basic.vue` / `docs/i18n/en-US/examples/picker/basic.vue`：初始选中中间项，自动 3 行演示完整呈现 3 项并居中。
- `docs/design/governance/index.md`：登记本记录（最终自动口径）。
- 测试：`src/components/picker/picker.test.ts`、`test/e2e/picker.e2e.ts`、`test/e2e/fixtures/app.vue`（追加 8 选项自动列与 3 选项 `minVisibleCount=5` 夹具）。

## 6. 复核基线

`src/components/picker/picker.vue`、`src/components/picker/types.ts`、`src/components/picker/picker.test.ts`、`test/e2e/picker.e2e.ts`、`test/e2e/fixtures/app.vue`、`docs/components/picker.md`、`docs/i18n/en-US/components/picker.md`、`docs/examples/picker/basic.vue`、`docs/i18n/en-US/examples/picker/basic.vue`、`docs/design/design-spec.md`、`docs/design/governance/2026-12-14-release-1.8.0-upgrade-notes.md`、`docs/design/governance/index.md`、本记录。

## 7. Review Gate

- **R1**（`standard`，2026-12-18）：**Reject**（1 blocker / 2 warning / 1 suggest）。blocker：治理记录 §2 跨库矩阵缺逐库版本、来源与取证状态（规划规范 §9）；warning：新记录未暂存导致 `docs:check:integrity` 未覆盖、Picker 默认行数变化未登记 1.8.0 升级注意；suggest：偶数 `visibleCount` 半行显示未写入主档与设计规范。
- **R1 修复**：§2 补齐三库版本 / 官方文档 / 发布产物源码路径 / unpkg 链接与「源码判读」列（Vant 4.10.2 6×44 / TDesign Mobile Vue 1.17.3 5×40 / Ant Design Mobile 5.43.0 240÷34≈7.1），索引摘要同步带版本表述；记录 `git add` 后 `docs:check:integrity` 覆盖该文件；升级注意补 Picker 条目；中英组件页与设计规范补「建议奇数 / 偶数半行」说明。
- **R2 复审**（`standard`，2026-12-18T01:45:36+08:00 发起，01:48:36 返回，实测约 3 分 0 秒，未超 10 分钟时间盒）：**Pass**（0 blocker / 0 warning / 0 suggest；RG-B01、RG-W01、RG-W02、RG-S01 全部关闭）。本轮仅复核上述修复点与 6 个范围文件，来源数值经 unpkg 发布产物实时抽查一致；审查记录见 `artifacts/review-gate/2026-12-18-picker-visible-rows.md`（gitignored）。
- **R3 最终实现复审**（`standard`，2026-12-18T02:18:28+08:00 发起，02:21:14 返回，实测约 2 分 46 秒，未超 10 分钟时间盒）：**Pass**（0 blocker / 0 warning / 1 suggest RG-S02）。审查范围：Picker 范围 13 个 staged 文件；独立抽查 `picker.vue` / `types.ts` / `picker-column.vue` / `use-wheel-column.ts` / 测试 / 文档；独立复跑单测 29 passed；确认有界自动、上下限 props、显式 `visibleCount` 优先级、非法值回退、多列取最大、运行时响应与文档 / 升级注意 / 索引一致。RG-S02：非法显式 `visibleCount` 的文档口径与单测未补。
- **R4 delta 复审**（`quick`，按 AI 协作规范 §3.4 显式声明新增预算 1 轮；2026-12-18T02:22:59+08:00 发起，02:23:35 返回，实测约 37 秒，未超 5 分钟时间盒）：**Pass**（RG-S02 已关闭；补充 `types.ts` 与中英组件页非法 `visibleCount` 回退口径，并新增 0 / -2 / NaN / Infinity 回退自动的断言；最终单测 30 passed；无待复查项）。审查记录见 `artifacts/review-gate/2026-12-18-picker-visible-rows.md`（gitignored）。
