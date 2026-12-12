# Phase 63 M1-1：Form / FormItem 节奏审计与契约

- **时间**：2026-12-12
- **条目**：Phase 63 M1-1（Form / FormItem 节奏审计与契约）
- **性质**：只读审计 + 契约设计；不改默认值、不改组件源码
- **输入**：[Phase 63 登记批次](./2026-12-12-phase63-registration.md) §2 M1-1；[Phase 61 M1-1 下游视觉反馈](./2026-12-10-phase61-m1-1-downstream-visual-feedback.md) §5.1 / §5.2
- **下游口径**：`caomei-auth` 只读（D5）；工作区升级改动不作为稳定事实，覆盖点按 `styles/_form.scss` 现有内容复算

## 1. 现状取证

### 1.1 组件默认消费面

| 落点 | 选择器 / 变量 | 默认消费 | 证据 |
| :--- | :--- | :--- | :--- |
| 字段纵向节奏 | `.caomei-form-item { gap }` | `--caomei-form-item-gap` → `--caomei-space-1`（4px），**标签 / 控件 / 帮助 / 错误共用同一 gap** | `src/components/form/form-item.vue` 样式块 |
| 标签字号 | `.caomei-form-item__label` | `--caomei-form-item-label-font-size` → `--caomei-font-size-sm`（12px） | 同上 |
| 标签行高 | 同上 | 字面量 `1.4`（不可覆盖） | 同上 |
| 帮助 / 错误字号 | `__hint` / `__error` | `--caomei-form-item-message-font-size` → `--caomei-font-size-sm`（12px） | 同上 |
| 帮助 / 错误行高 | 同上 | 字面量 `1.4`（不可覆盖） | 同上 |
| 字段间节奏 | `.caomei-form { gap }` | `--caomei-form-gap` → `--caomei-space-4`（16px） | `src/components/form/form.vue` 样式块 |

浏览器实测（`test/capture/baseline.json`，1280×800）：

| 采样键 | 读数 |
| :--- | :--- |
| `form.item` | `display: flex` / `flex-direction: column` / `gap: 4px` |
| `form.label` | `font-size: 12px` / `line-height: 16.8px` / `gap: 4px` |
| `form.hint` / `form.error` | `font-size: 12px` / `line-height: 16.8px` |
| `form.root` | `gap: 16px` |

推导（默认值，md 控件 36px）：无消息字段高约 56.8px（标签 16.8 加间距 4 加控件 36）；带帮助行约 77.6px（再加消息间距 4 与消息行 16.8）；带错误行同高。

### 1.2 `caomei-auth` 覆盖复算（7 处）

来源：`caomei-auth/styles/_form.scss`（`$font-size-base = 1rem`，见 `styles/_theme.scss`）。

| # | 位置 | 覆盖内容 | 解决的问题 | 归属 |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `_form.scss:210` | `--caomei-form-item-gap: 0.5rem` | 迁移前字段内节奏为 8px | 变量覆盖 |
| 2 | `_form.scss:211` | `--caomei-form-item-label-font-size` | 迁移前标签 16px（组件默认 12px） | 变量覆盖 |
| 3 | `_form.scss:212` | `--caomei-form-item-message-font-size` | 迁移前帮助 / 错误 16px | 变量覆盖 |
| 4 | `_form.scss:216-218` | `.caomei-form-item__label { line-height: normal }` | 迁移前标签行高 `normal`（≈1.2），组件默认 1.4 会撑高每个字段 | 选择器级（行高无钩子） |
| 5 | `_form.scss:221-224` | `__error` / `__hint { margin-top: -0.25rem }` | 迁移前「控件 → 消息」间距 4px；组件单一 gap 8px，需负 margin 回拉 4px | 选择器级（无分组 gap 钩子） |
| 6 | `_form.scss:221-224` | `__error` / `__hint { line-height: normal }` | 迁移前消息行高 `normal` | 选择器级（行高无钩子） |
| 7 | `_form.scss:246-248` | `.auth-card .caomei-form-item { margin-bottom: 1.5rem }` | 认证卡片字段间距 24px（`FormItem` 单独使用，未包 `CaomeiForm`） | 宿主布局（非组件缺口） |

复算结论：

- **真缺口是 3 个钩子**：标签行高、消息行高、消息与控件间距。它们当前只能靠选择器覆盖（#4 ~ #6），而 #5 的负 margin 依赖 #1 的 8px 取值，属耦合覆盖——下游改 gap 档位会同时破坏消息间距。
- #1 ~ #3 是既有已披露变量（`--caomei-form-item-*` 已在组件内消费，但未在组件页「样式定制」表披露）；M1-2 补文档即可，不改默认。
- #7 属宿主布局：`FormItem` 支持单独使用；包在 `CaomeiForm` 内时字段间距由 `--caomei-form-gap` 承担。无需新增逐项 margin 钩子，升级指引给出等价写法。
- **默认值变化**：本契约新增钩子的默认值全部等于现状（gap 4px / 行高 1.4），下游不设置时渲染逐值不变。

## 2. 契约

### 2.1 变量面

| 变量 | 默认 | 消费点 | 状态 |
| :--- | :--- | :--- | :--- |
| `--caomei-form-item-gap` | `--caomei-space-1` | 标签 / 控件 / 消息的统一间距回退（历史口径，保留兼容） | 既有 |
| `--caomei-form-item-label-gap` | `var(--caomei-form-item-gap, var(--caomei-space-1))` | 标签 → 控件 | **新增** |
| `--caomei-form-item-message-gap` | `var(--caomei-form-item-gap, var(--caomei-space-1))` | 控件 → 帮助 / 错误；帮助 / 错误之间 | **新增** |
| `--caomei-form-item-label-font-size` | `--caomei-font-size-sm` | 标签字号 | 既有 |
| `--caomei-form-item-label-line-height` | `1.4` | 标签行高 | **新增** |
| `--caomei-form-item-message-font-size` | `--caomei-font-size-sm` | 帮助 / 错误字号 | 既有 |
| `--caomei-form-item-message-line-height` | `1.4` | 帮助 / 错误行高 | **新增** |
| `--caomei-form-item-label-color` / `-required-color` / `-required-gap` / `-hint-color` / `-error-color` / `-invalid-label-color` | 现状 | 颜色与必填标记间距 | 既有（本次只补披露） |
| `--caomei-form-gap` | `--caomei-space-4` | `CaomeiForm` 字段间节奏 | 既有（本次补披露） |

默认等价条件：`label-gap` / `message-gap` 未设置时回退到 `--caomei-form-item-gap`，后者未设置时回退 `--caomei-space-1`；行高未设置时回退 1.4。三者同时满足时，标签 / 控件 / 消息的行盒与间距与 M1-2 之前**逐值一致**。

### 2.2 结构契约

- `FormItem` 根保持 `display: flex; flex-direction: column`，内部顺序固定为「标签 → 控件 → 帮助 → 错误」；间距从统一 `gap` 改为**分段落 margin**（标签 `margin-block-end`、消息 `margin-block-start`），不改变元素顺序与 DOM。
- 末行不产生额外外边距：消息行只设 `margin-block-start`，容器不设 `padding-block-end`；字段底部留白仍由宿主 / `--caomei-form-gap` 决定。
- 失败态仍由 `.caomei-form-item--invalid` 与 `__error[role=alert]` 表达；本次不新增类名、不改 `aria-describedby` 计算。
- 标签 / 消息行高使用无单位数值（继承字号），下游设 `normal` / `1.2` / `1.5` 均合法。

### 2.3 下游等价写法（升级指引）

| 现覆盖 | 新写法 |
| :--- | :--- |
| `--caomei-form-item-gap: 0.5rem` + 消息负 margin | `--caomei-form-item-label-gap: 0.5rem`；`--caomei-form-item-message-gap: 0.25rem`（不再需要负 margin） |
| `__label { line-height: normal }` | `--caomei-form-item-label-line-height: normal` |
| `__error` / `__hint { line-height: normal }` | `--caomei-form-item-message-line-height: normal` |
| `.auth-card .caomei-form-item { margin-bottom: 1.5rem }` | 保持宿主布局；若字段包在 `CaomeiForm` 内，改用 `--caomei-form-gap: 1.5rem` |

## 3. M1-2 实现落点

| 文件 | 动作 |
| :--- | :--- |
| `src/components/form/form-item.vue` | 容器 `gap` 改为分段落 margin；新增 4 个变量消费；默认值等价 |
| `src/components/form/form.test.ts` | 补「默认等价 / 覆盖生效」的单测（DOM 结构 + 变量消费源码契约） |
| `docs/components/form.md`、`docs/i18n/en-US/components/form.md` | 新增「样式定制」表与节奏覆盖示例 |
| `docs/examples/form/rhythm.vue`、`docs/i18n/en-US/examples/form/rhythm.vue` | 下游等价写法的可运行示例 |
| `test/capture/fixture/app.vue`、`test/capture/capture.mjs` | 新增 `form:override` 采样，锁定覆盖值生效 |
| `docs/design/governance/2026-12-12-phase63-m1-2-form-rhythm.md` | 实现记录 + 默认值变化登记（本次无默认变化） |

## 4. 边界

- 不改默认字号 / 行高 / 间距；不引入 `:where()` 重组或新类名。
- 不覆盖 `FloatLabel`、字段组件自身的行高与尺寸档位；不处理多列表单栅格（宿主职责）。
- `caomei-auth` 的 `--caomei-font-size-md: 1rem` 与控件高度覆盖属字段尺寸面，不进入 M1 契约。
- 不修改下游仓库；升级指引仅记录在组件文档与本节。

## 5. 验收

- 契约表覆盖 7 处下游覆盖逐项等价写法，无「既未声明也未披露」的变量。
- M1-2 实现后 `capture:styles` 默认采样 0 差异，`form:override` 采样逐项命中覆盖值。
- M1-3 复跑对比度与 `test:visual`，记录 before / after（预期无差异）。
