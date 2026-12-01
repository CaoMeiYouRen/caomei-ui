# 下游三仓组件用量与自研件取证（2026-12-01）

> 触发：用户 2026-12-01 就[第三十五轮范围评估](./2026-12-01-next-stage-scope-evaluation-35.md) §5 D4 裁定「先做下游三仓用量取证」。
> 性质：**只读取证**。用于收敛「新组件第二批」候选集；不构成组件立项、不分配阶段编号、不写 `todo.md`。

## 1. 方法与基线

- **仓库与基线**：`CaoMeiYouRen/caomei-auth`（master `b32cdd4e`）/ `CaoMeiYouRen/momei`（master `b5c0ddf5`）/ `CaoMeiYouRen/dependfix`（master `954d023d`），2026-12-01 实时读取。
- **取数方式**：`gh api repos/CaoMeiYouRen/<repo>/tarball/master` 流式解包，扫描 `*.vue` / `*.ts`；不落盘、不修改下游仓库。
- **下游依赖版本**：`caomei-auth` = `1.5.0`；`momei` = `^1.4.0`；`dependfix` = `1.4.0`。
- **计数口径**：库内组件按 `Caomei[A-Z][A-Za-z]+` 唯一名统计（含 `<...Stub>` 测试桩与类型名，分析时剔除）；下游自研件按模板标签 `<[A-Z][A-Za-z0-9]+`（剔除 `Caomei*` 与已知框架标签）与 `from '[~@]/components/...'` 引用频次统计。
- **边界**：只扫源码，不含文档与 node_modules；不统计字符串形式的动态组件名；测试桩（`CaomeiXxxStub` / `XxxStub`）不计入使用面。

## 2. 库内组件使用（去重）

| 库组件 | caomei-auth | momei | dependfix | 备注 |
| :--- | --: | --: | --: | :--- |
| Button | 362 | 877 | 178 | 三仓最高频 |
| Message | 49 | 129 | 116 | 全局反馈 |
| Tag | 23 | 318 | 167 | 标签 / 状态 |
| Input | 29 | 207 | 39 | — |
| Select | 30 | 158 | 45 | — |
| DataTable | 36 | 82 | 38 | 管理端主表 |
| Dialog | 4 | 143 | 23 | — |
| Card | 0 | 106 | 82 | — |
| Checkbox / RadioGroup / RadioButton | 7 | 38 / 17 / 20 | 2 | 表单 |
| Form / FormItem | 47（FormItem） | — | — | 仅 caomei-auth 显式使用 |
| Tabs（含 List / Trigger / Content） | 2 | 30 | 4 | — |
| Textarea | 6 | 37 | 5 | — |
| Switch | — | 68 | 10 | — |
| Divider | — | 68 | — | — |
| Skeleton | — | 31 | — | — |
| ProgressSpinner / ProgressBar | — | 38 / 12 | 1 | — |
| Paginator | — | 8 | 2 | — |
| DatePicker | 6 | 14 | 2 | — |
| Drawer | — | 13 | 2 | — |
| Avatar | 3 | 13 | 1 | — |
| Tooltip（含 Trigger / Content） | 6 | 5 | — | — |
| Accordion（含 Item） | 6 | 7 | — | — |
| DropdownMenu（含 Trigger / Content / Item） | 2 | 11 | — | — |
| Popover（含 Trigger / Content） | — | 17 / 15 / 13 | — | — |
| InputNumber | 2 | 57 | — | — |
| TagsInput / Slider / Toolbar / SplitButton / AutoComplete / SelectButton / Image / Password / Alert / Badge / ConfigProvider / ConfirmDialog / ToastProvider | 各有 | 各有 | 各有 | 见 §5 复算命令 |

- **覆盖声明**：§2 = **26 行**（按表格顺序逐行可核：`Button` / `Message` / `Tag` / `Input` / `Select` / `DataTable` / `Dialog` / `Card` / `Checkbox`·`RadioGroup`·`RadioButton` / `Form`·`FormItem` / `Tabs` / `Textarea` / `Switch` / `Divider` / `Skeleton` / `ProgressSpinner`·`ProgressBar` / `Paginator` / `DatePicker` / `Drawer` / `Avatar` / `Tooltip` / `Accordion` / `DropdownMenu` / `Popover` / `InputNumber` / 末行 13 个名称族）。子部件（`Tabs` 的 List·Trigger·Content、`Tooltip` 的 Trigger·Content、`Accordion` 的 Item、`DropdownMenu` 的 Trigger·Content·Item、`Popover` 的 Trigger·Content）归并到父组件行；末行 13 个名称族为 `TagsInput` / `Slider` / `Toolbar` / `SplitButton` / `AutoComplete` / `SelectButton` / `Image` / `Password` / `Alert` / `Badge` / `ConfigProvider` / `ConfirmDialog` / `ToastProvider`。**本表不设派生合计**，核对方式为逐行比对键集合。复算：`sed -n '/^## 2/,/^## 3/p' <file> | grep -c '^|'`（含表头与分隔行，数据行 = 结果 − 2）。`src/components` 现有 **94 个目录**，其余组件在三仓均无显式使用（属零用量，不构成本轮缺口证据）；无静默豁免。

## 3. 下游自研件（模板标签频次）

### 3.1 caomei-auth

| 自研件 | 频次 | 性质 |
| :--- | --: | :--- |
| `BaseTooltip` | 98 | 迁移包装件（库 Tooltip 之外加统一间距 / 主题） |
| `BaseInputV2` | 60 | 迁移包装件（`v2` 命名，非缺口） |
| `BaseDialogV2` | 22 | 迁移包装件 |
| `BasePasswordV2` | 14 | 迁移包装件 |
| `BaseStatusBadge` | 11 | 业务状态徽标 |
| `SendCodeButtonV2` | 9 | 业务（验证码发送倒计时） |
| `Captcha` | 6 | 业务件（需后端校验） |
| `BasePhoneInputV2` | 6 | 业务件（区号 / 格式，依赖第三方） |
| `PasswordStrength` | 3 | **通用件候选**（密码强度指示） |
| `ThemeToggle` | 2 | **通用件候选**（主题切换，库有 composable 无组件） |
| `LanguageSwitcher` | 1（import） | **通用件候选**（库有 locale，无切换器） |

### 3.2 momei

| 自研件 | 频次 | 性质 |
| :--- | --: | :--- |
| `SettingFormField` | 166 | **设置页字段组合**（label / 描述 / 错误 / 布局） |
| `SettingInput` | 85 | 设置页输入组合 |
| `AppTooltip` | 82 | 库 Tooltip 的全局包装（**需核对增强项**） |
| `InstallationFieldStatus` | 32 | 安装向导状态（业务） |
| `SettingPassword` | 20 | 设置页密码组合 |
| `AdminPageHeader` | 18 | 页面头（库 `NavBar` / `Toolbar` 可承接） |
| `SettingTextarea` | 13 | 设置页文本域组合 |
| `LanguageSwitcher` | 1（import） | **通用件候选**（库有 locale，无切换器） |
| `TableOfContents` / `PostTocDrawer` | 1 / 1 | **候选（与 `Anchor` 重叠，待评估）** |
| `ConfirmDeleteDialog` / `DemoBanner` / `FeedbackEntryButton` | 各 1–2 | 包装件（`ConfirmDialog` 业务化）或业务件 |

### 3.3 dependfix

| 自研件 | 频次 | 性质 |
| :--- | --: | :--- |
| `FilterBar` / `FilterField` / `RepoFilterBar` / `RunFilterBar` / `AlertFilterBar` | 5 个文件同模式 | **管理端筛选栏候选**（同模式在 3 个视图重复） |
| `ChartCanvas` | 1 | 包装件（库 `Chart` 的容器） |
| `ScansSummaryCards` / `RunOutcomeBreakdown` | 各 1 | 业务统计卡（库 `Statistic` 可承接） |
| `RepoView` / `AlertView` / `RunView` 等 | 各 3–7 | 业务视图 |

- **覆盖声明**：§3 共 **25 行**（§3.1 = 11；§3.2 = 10；§3.3 = 4），与各表行数一致。三仓自研件按「模板标签频次」枚举；`caomei-auth` 与 `momei` 另以 import 路径交叉核对，`dependfix` 走 Nuxt 自动导入（`from '.../components/...'` 零命中），故以模板标签为准。每个进入 §4 映射的行都有明确出处，无静默豁免。

## 4. 候选映射与判定

| 候选 | 证据 | 现有库能力 | 判定 |
| :--- | :--- | :--- | :--- |
| **设置页字段组合**（`SettingFormField` / `SettingInput` / `SettingPassword` / `SettingTextarea`） | momei 166 / 85 / 20 / 13 | `Form` + `FormItem` + 字段组件；无 rules 引擎 | **进候选**：先做字段组合层与错误展示契约；rules 引擎单独立项 |
| **筛选栏 `FilterBar` / `FilterField`** | dependfix 3 个视图同模式 | 无 | **进候选**（管理端通用组合件） |
| **语言切换器 `LocaleSwitcher`** | caomei-auth + momei 各 1 | `ConfigProvider` + locale 注册，无切换器 | **进候选**（两仓自研，通用性高） |
| **密码强度指示** | caomei-auth 3 | `Password` 无强度指示 | **进候选**：优先作为 `Password` 增强（非新组件） |
| **主题切换按钮 `ThemeToggle`** | caomei-auth 2 | theme composable，无组件 | 延后（下游可自行组合） |
| **目录 `TableOfContents`** | momei 1（另 `PostTocDrawer` 1） | `Anchor` | 待评估（与 `Anchor` 语义重叠，可能只补示例） |
| `AppTooltip` 增强项核对 | momei 82 | `Tooltip` | **取证项**：先读实现确认是否只是全局配置包装，避免造重复组件 |
| `Captcha` / `PhoneInput` | caomei-auth 6 / 6 | 无 | **不纳入**：业务件 + 第三方依赖（区号 / 校验服务） |
| `AdminPageHeader`（momei） | 18 | `NavBar` / `Toolbar` | **不纳入**：页面头组合可由既有件承接 |
| `ConfirmDeleteDialog`（momei）/ `ChartCanvas`、`ScansSummaryCards`（dependfix） | 1–2 / 1 / 1 | `ConfirmDialog` / `Chart` / `Statistic` | **不纳入**：包装件或已有等价能力 |

## 5. 结论与建议

- 库内**基础组件覆盖充分**：三仓高频面集中在 Button / Message / Tag / Input / Select / DataTable / Dialog / Card，均已稳定使用；缺口不在「缺少基础件」。
- 缺口集中在下游**自研组合件**：设置页字段组合（momei 面最大）、管理端筛选栏（dependfix 三处同模式）、语言切换器（两仓各一份）、密码强度指示。
- **建议新组件第二批取 2–3 条**（按用户确认）：设置页字段组合层（含错误展示）、`FilterBar`、`LocaleSwitcher`；密码强度作为 `Password` 增强附带；`AppTooltip` 先做 1 条取证再决定是否补 `Tooltip` 配置项。
- **Form rules 引擎**属结构性能力缺口（momei 设置页组合按 import 路径 16 + 15 + 9 + 6 = 46 次显式引用，可作需求证据），但成本显著大于单条组件，建议单独立项评估，不并入第二批。

## 6. 复算命令

```bash
# 库内组件使用（三仓）
for r in caomei-auth momei dependfix; do
  gh api repos/CaoMeiYouRen/$r/tarball/master | tar -xzO --wildcards '*.vue' '*.ts' 2>/dev/null \
    | grep -oE 'Caomei[A-Z][A-Za-z]+' | sort | uniq -c | sort -rn
done

# 下游自研件（模板标签）
for r in caomei-auth momei dependfix; do
  gh api repos/CaoMeiYouRen/$r/tarball/master | tar -xzO --wildcards '*.vue' 2>/dev/null \
    | grep -oE '<[A-Z][A-Za-z0-9]+' | sed 's/^<//' | grep -v '^Caomei' | sort | uniq -c | sort -rn
done

# 基线
for r in caomei-auth momei dependfix; do gh api repos/CaoMeiYouRen/$r/commits/master --jq '.sha[0:8]'; done
```
