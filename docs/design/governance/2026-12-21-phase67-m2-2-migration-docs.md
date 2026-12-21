# Phase 67 M2-2：剩余迁移 / 组件页文档补齐（N14 + N4 文档示例）

- **时间**：2026-12-21
- **条目**：Phase 67 M2-2（N14 + N4 文档示例）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[2026-12-20 下游反馈汇总](../../plan/drafts/2026-12-20-downstream-feedback-consolidated.md) N14 / N4
- **批次**：第 1 批（迁移指南侧）+ 第 2 批（组件页侧），两批均已交付
- **边界**：仅文档；不改源码 / API / 依赖 / 发布配置 / 下游仓库；不把未验证假设写成已解决

## 1. 第 1 批范围（迁移指南侧）

- `docs/guide/primevue-migration.md` 与英文版：
  - 迁移前置章节由「1.8.0 注意」更新为「版本注意」，同步 `1.9.0` 已交付项（Select / AutoComplete `required`、MultiSelect 宽度上限根声明移除、Dialog `maximizable` 与 `--caomei-z-global`、`registerLocale` 运行期响应、DataTable `tableStyle`），保留 1.8.0 升级路径说明；
  - 新增「主题与样式覆盖」入口（链接 `overriding-styles`）、Password 外层标签、Message `#icon` / Button `label` 与多根 / Avatar 尺寸档 / ProgressSpinner 任意尺寸提示、npm 包内容（`package.json#files` 仅声明 `dist/` 与 `THIRD-PARTY-LICENSES`，npm 自动包含 `package.json`、README、LICENSE 等元文件；不含 CHANGELOG / 迁移说明）；
  - 新增「宽度上限对照」表（Select / MultiSelect / AutoComplete / DatePicker / TimePicker / InputNumber / Input / Textarea 默认上限、覆盖 token 与作用域）。
- `docs/guide/vuetify-migration.md` 与英文版：`required`、`maximizable` 与宽度上限说明更新为 `1.9.0` 口径。

## 2. 依据核实

| 事实 | 依据 |
| :--- | :--- |
| 1.9.0 已交付项与 1.8.0 差异 | [1.9.0 升级指南](../../release-notes/1.9.0-upgrade.md)、[1.9.0 发布说明](../../release-notes/1.9.0.md)、Phase 67 登记记录 |
| 宽度上限默认值与覆盖 token（Select 20rem；MultiSelect / AutoComplete 回退 select；DatePicker 12 / 15 / 18 / 13rem；TimePicker `input` 为 `fit-content`、`wheel` / `both` 为 11.5 / 8.5 / +3.75rem；InputNumber 12rem；Input / Textarea 无上限；触摸密度放开范围） | [主题与样式设计 §4.1](../theming.md)、`src/styles/theme.css`、`src/components/select/select.vue`、`src/components/multi-select/multi-select.vue`、`src/components/auto-complete/auto-complete.vue`、`src/components/date-picker/`、`src/components/time-picker/`、`src/components/input-number/` |
| Password 继承 Input 的 `label`（映射 `aria-label`）；外层 `<label>` 与 `label` prop 不应同时作为名称来源 | `docs/components/input.md` 可访问名节、`docs/components/password.md` 无障碍节、`src/components/password/password.vue` |
| Button `label` 仅可访问名 / `tooltip` 多根；Message `#icon` 1em 对齐；Avatar 尺寸档与 CSS 变量；ProgressSpinner `--caomei-progress-spinner-size` 在组件元素自身声明 | `docs/components/button.md`、`docs/components/message.md`、`docs/components/avatar.md`、`docs/components/progress-spinner.md`、`src/components/message/message.vue`、`src/components/progress-spinner/progress-spinner.vue` |
| npm 包内容不含 CHANGELOG / 迁移说明 | `package.json` `files` 仅声明 `dist` 与 `THIRD-PARTY-LICENSES`（npm 自动包含 `package.json`、README、LICENSE 等元文件） |

## 3. 第 1 批验证

- `pnpm lint:md:check`：exit 0
- `pnpm docs:check`：exit 0（含 i18n parity / 链接 / 锚点 / 示例引用）
- `pnpm docs:build`：exit 0
- 结构对账：`primevue-migration` 中英 H2 均为 7；`vuetify-migration` 未改章节结构

## 4. 第 1 批 Review Gate

- 独立 reviewer（当前会话内 `subagent`，`quick`，时间盒 ≤5 分钟）：
  - R1 **Reject**：1 blocker（RG-B1 治理记录依据链接误写 `../design/theming.md` 致 `docs:check:links` 失败）；3 warning（RG-W1 npm tarball 表述不准确、RG-W2 TimePicker `input` / `wheel` / `both` 档位未区分、RG-W3 缺 `docs:build` 证据）。R1 实测用时 ≤4 分 28 秒（起 18:33:49，至 R2 发起时点 18:38:17 的上界）。
  - R2 **Pass**：RG-B1、RG-W1（指定修复点）、RG-W2、RG-W3 全部关闭；0 blocker / 0 新增 blocker；1 条非阻塞 warning（治理记录 §1 npm 措辞残留，提交前已同步修正）。R2 实测用时 ≤2 分 15 秒（起 18:38:17，返回后首个宿主时间戳 18:40:32）。
- 工件：`artifacts/review-gate/2026-12-21-phase67-m2-2-migration-docs-review.md`（本地留存）。

## 5. 第 2 批（组件页侧）

### 5.1 范围

- `docs/components/password.md` / 英文版：无障碍节补「可访问名来源二选一」（`label` prop 或外层 `<label for="id">` + `id`，不要同时使用）。
- `docs/components/message.md` / 英文版：样式定制节补自定义 `#icon` 尺寸不是 1em 时的对齐说明（内建 `margin-top: 0.25em` 按 1em 设计）。
- `docs/components/progress-spinner.md` / 英文版：样式定制节补任意尺寸示例（组件根类 / 内联 `style` 覆盖 `--caomei-progress-spinner-size`）与「祖先含 `html:root` 会被元素级档位值盖过」的说明。
- 核对 `DataTable` / `Toast` / `Button` / `Avatar` 既有组件页与迁移指南已覆盖 N14 对应条目（列 API / `tableStyle` / 受控 selection 说明、Toast/Confirm Provider、Button `label` 与多根、Avatar 尺寸档与变量），不再改动；15 语 loader 示例已由 [内建文案与语言](../../components/locale.md)「按需引入语言」覆盖（中英同步），迁移指南已链接该页。

### 5.2 验证

- `pnpm lint:md:check`：exit 0
- `pnpm docs:check`：exit 0（含 i18n parity / 链接 / 锚点 / 示例引用）
- `pnpm docs:build`：exit 0
- 真实 Chromium 计算样式（`vitepress preview` + headless Playwright，`/components/progress-spinner`）：默认 `.caomei-progress-spinner` 宽高 `24px`；`html:root` 设 `--caomei-progress-spinner-size: 40px` 时仍为 `24px`（证实祖先覆盖被元素级档位值压过）；组件根类设 `48px` 时宽高 `48px`、`stroke` `4px`；内联 `style` 设 `64px` 时宽高 `64px`。

### 5.3 剩余批次

- 无（M2-2 两批完成）。

### 5.4 Review Gate

- 独立 reviewer（当前会话内 `subagent`，`quick`，时间盒 ≤5 分钟）：
  - R1 **Pass**：0 blocker / 0 warning / 3 非阻塞 suggest（治理记录「两批均已交付」措辞、Password「叠加 / 冲突」措辞收紧、迁移指南 ProgressSpinner「作用域」改为「元素自身」）；建议已按回填前修正。R1 实测用时 ≤2 分 40 秒（起 18:46:14，至 R2 发起时点 18:48:54 的上界）。
  - R2 **Reject**：1 blocker（RG-B1 治理记录引用的本地工件当时尚未落盘）；上轮 3 条 suggest 全部关闭；无 warning / 新增 suggest。R2 实测用时 ≤1 分 23 秒（起 18:48:54，返回后首个宿主时间戳 18:50:17）。
  - R3 **Pass**：RG-B1 已关闭（工件已落盘且引用一致）；0 blocker / 0 warning / 0 suggest；无需再开 Review Gate。R3 实测用时 ≤2 分。
- 工件：`artifacts/review-gate/2026-12-21-phase67-m2-2-component-docs-review.md`（本地留存）；第 2 批完成即 M2-2 两批完成。
