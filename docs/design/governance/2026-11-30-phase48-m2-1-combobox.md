# Phase 48 M2-1：`Combobox` 实现与测试

> 时间：2026-11-30
> 触发：[Phase 48 登记批次](./2026-11-30-phase48-registration.md) §2 的 M2-1（裁决 D4 = 直接实现）。
> 性质：**条目实现记录**。承载能力边界、API 形态与验证读数；`todo.md` 只保留状态。

## 1. 形态与能力边界

用户裁决 D4 要求「直接实现」，同时写明「仍须写清与 `AutoComplete` / `Select` 的能力边界，避免重复建设」。四者的交互与模型契约如下：

| 组件 | 输入行为 | 模型取值 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `Select` | 触发器不可输入；面板只做列表选择 | 选项值（`OptionValue`） | 选项数可控、无需输入筛选 |
| `MultiSelect` | 内联输入筛选；选中项以值片呈现 | 选项值数组 | 多值 + 筛选 |
| `AutoComplete` | 输入自由文本，建议可点选也可不选 | **任意字符串**（含自由文本） | 搜索建议 / 标签式自由录入 |
| **`Combobox`** | 内联输入筛选；关闭态显示选中项文本 | **只能取自 `options`**（单值，`null` = 未选） | 选项多、需要键入筛选、但业务值必须在受控集合内 |

关键判据是**提交语义**：`AutoComplete` 允许提交不在建议里的自由文本，`Combobox` 不会——输入只用于过滤，模型只由选项写入。因此 `Combobox` 不是 `AutoComplete` 的重复能力，也不能用 `AutoComplete` + `strict` 简单替代（后者仍以字符串为模型、不提供选项集合的展示值映射与单值清除语义）。

**未纳入本组件**（避免与既有组件重叠）：多值（`MultiSelect` 承担）、自由文本提交（`AutoComplete` 承担）、分组选项与异步加载（按需再评估）。

## 2. API 与实现要点

- **Props**：`options` / `optionLabel` / `optionValue` / `placeholder` / `size` / `disabled` / `invalid` / `required` / `name` / `id` / `label` / `bodyLock` / `showClear` / `clearLabel` / `emptyText` / `openLabel` / `openOnFocus`。
- **模型**：`defineModel<OptionValue | null>`，单值；Reka 回写数组时取首项，其余按 `null`。
- **显示值**：`ComboboxInput` 的 `display-value` 按选项表把模型映射回文本；模型值不在选项表中时回落为原始字符串（不抛错）。
- **过滤**：复用 Reka `ComboboxRoot` 内建过滤，选项带 `text-value`；`ComboboxEmpty` 承载空结果。
- **受控 / 开合**：`v-model:open` 由组件持有（用于兄弟隔离与焦点归还），`open-on-focus` 默认 `true`、`open-on-click` 恒开，贴合「输入即筛选」。
- **无障碍**：输入框 `role="combobox"` 由 Reka 提供；关闭态省略 `aria-controls`、开启态指向面板 id（复用 `_shared/panel-idref`）；`invalid` → `aria-invalid`；`label` 优先于透传 aria-label。
- **焦点与隔离**：复用 `_shared/use-open-state-isolation`，展开时给背景兄弟补 `inert`；Escape 关闭后把焦点归还输入框；展开态 Tab 先收起面板并把焦点交给字段前后的下一个控件。
- **表单**：`name` 交给 Reka 生成隐藏输入，`required` 直接作用于它（原生校验生效）。

**文案复用决策**：`emptyText` / `openLabel` / `clearLabel` 的默认值取自既有 `multiSelect` 命名空间（「无匹配选项」「展开选项」「清除」语义与 `Combobox` 完全一致）。这样避免为 3 个通用词新增命名空间并同步 10 语台账（约 12 个文件）——与单条目 10–14 文件的粒度约束冲突。独立命名空间列为 i18n 二期候选，消费方现在即可用 props 覆盖。

## 3. 验证

- `pnpm vitest run src/components/combobox/combobox.test.ts`：**18 passed**（含展开态键入替换、展开态清除、空串未选三例）（占位与可访问名、已选显示、未知值回落、展开、输入过滤、空态与文案覆盖、点选回填、禁用选项、`disabled`、`invalid`、字段映射、`#option` 插槽、清除与焦点归还、`required` + `name` 原生校验、展开态键入替换、展开态清除、空串未选）。
- `pnpm vitest run test/a11y`：**106 passed**（含新增 `CaomeiCombobox` 夹具，预算 98 → 99）。
- `pnpm check:components-overview` / `check:class-prefix` / `check:locale-keys` / `check:design-catalog` / `check:reka-trigger-usage`：均通过。

## 4. 与后续条目的衔接

组件页、双语示例、侧栏 / 总览 / 组件设计 §5 / 画廊登记与 `combobox.e2e.ts` 属 **M2-2**；本记录的 §1 边界表将原文落入组件页「与相近组件的区别」小节。

## 5. Review Gate R1 修复与浏览器验证

R1（`standard`）判 **Reject**：1 项门禁红（`check:overlay-z-index` 未登记锚定面板）、缺浏览器验证、`todo.md` 预写 Gate 结论；另 3 项 warning。修复如下：

### 5.1 门禁与载体

- `test/e2e/fixtures/overlay-panels.json` 登记 `combobox`（`#overlay-combobox` / `.caomei-combobox__content`），夹具在 `#overlay-in-dialog` 段补一例；`check:overlay-z-index` 恢复通过（锚定面板与 E2E 清单 15 项联动）。
- `todo.md` 的 M2 审计列回到 `待补`，Gate 通过后再写 `Pass`。
- `docs/components/locale.md` / 英文页的 `multiSelect` 消费组件列补 `Combobox`，反映共用同一组文案键的关系。

### 5.2 单值与输入态修正

- **输入框改为受控值 + 复位入口**：`inputModel` 由组件维护（关闭态 = `displayValue`，展开态清空），
  清除 / 展开时通过 Reka `ComboboxCancel` 复位 `filterSearch`。只改 DOM 值会被 ListboxFilter 的内部值
  在下次渲染 patch 回来；只派发合成 `input` 又会触发 `highlightFirstItem` 与关闭态重开面板。
- **清除后一致**：展开态清除后输入为空、过滤复位为全量选项、高亮停在已选项、`data-filled` 移除；
  关闭态清除若因回交焦点触发 `openOnFocus`，同一 tick 内收回展开；真实浏览器与单测双重覆盖。
- **空串模型按未选择处理**：`modelValue=""` 显示占位、不渲染清除按钮，与 `Select` 的「未选 = null」口径一致。
- 删除 `update:modelValue` 中不可达的数组分支（单值不产生数组回写）。

### 5.3 浏览器验证（`testing.md` §5.1）

夹具新增 `#combobox-form`（`sm` / `md` / `lg` 三档 + 后续控件）。Playwright 在 **desktop 与 mobile 两档**实跑 10 例通过：

- 面板 Portal 到 `body`、不落回卡片 / 夹具段；宽 ≥ 触发器宽、右侧不越出视口；触发器靠页底时向上翻转并紧贴触发器；
- 展开前后 `document.documentElement.scrollWidth / scrollHeight` 不变（宿主页无横向溢出与布局位移）；
- 字段高度随 `sm < md < lg` 递增；
- Escape 关闭并把焦点归还输入框；展开态 Tab 收起面板并离开字段（不因 `openOnFocus` 重新打开）；
- 展开 → 键入「按浏览」→ 清除：输入为空、选项恢复 6 项、`data-filled` 移除；关闭态清除不展开；
- 暗色（`.dark`）下字段背景改变、面板与字段可区分、文本色可辨；
- 读数（1280×900 / desktop）：展开前后 `documentElement.clientWidth = scrollWidth = innerWidth = 1280`（横向滚动条 0）、`scrollHeight` 均为 22485、`layout-shift` 累计 **CLS = 0**；面板实际位置由 popper 包裹层（`position: fixed`）承担、内容根为 `static`，rect 落在视口内。

另跑 `overlay-stacking.e2e.ts`（desktop）**2 passed**，覆盖「模态内浮层必须高于模态内容」含新增 Combobox 用例。

### 5.4 行数说明

本条目共 **14 文件 / 约 +1.18k 行**（组件 588、单测 21 例 346、类型 93、登记与记录 ~145），超过单条目 800 行建议上限。不拆分的理由：组件、单测与三层登记（导出 / Nuxt / a11y）是同一交付面，拆开后任一中间态都无法通过 `check:components-overview` / a11y 预算与自身单测；文件数 14 恰在登记的 10–14 上限内。提交按显式路径暂存，避免卷入同期用户报项（wheel / time-picker / date-picker）改动。
