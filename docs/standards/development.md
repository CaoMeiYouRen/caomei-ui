# 开发规范

本文档定义 caomei-ui 的技术栈、编码风格、组件 API 设计与目录结构约定。

## 1. 技术栈

| 类别 | 选型 | 说明 |
|------|------|------|
| 语言 | TypeScript（严格模式） | 禁止 `any` 逃逸，优先 `unknown` + 类型收窄 |
| 框架 | Vue 3.5.x + Composition API + `<script setup>` | 单文件组件 |
| 底层 primitives | Reka UI | 无样式、无障碍 |
| 样式 | CSS variables + 原生 CSS/SCSS | **禁止 Tailwind / UnoCSS** |
| 构建 | tsdown | 库产物（ESM + 类型声明 + CSS） |
| 表格 | @tanstack/vue-table | headless |
| 图标 | @lucide/vue | 不造图标 |
| 测试 | Vitest + Playwright | 见 [测试规范](./testing.md) |
| 发布 | semantic-release | 见 [发布指南](../guide/release.md) |

> `@tanstack/vue-table` v9 为 feature-based API：用 `tableFeatures({})` + `useTable({ features, columns, data })`（v8 的 `getCoreRowModel` 已移除），渲染用 `FlexRender`；特性集抽为模块级常量共享。

## 2. 目录结构

```
src/
├─ components/<name>/     # 单个组件（kebab-case 目录 + kebab-case.vue + types.ts + index.ts）
├─ composables/           # useToast / useConfirm / useTheme / useLocale / provideLocale
├─ _shared/               # 跨层内部工具（composables 与 components 共用；与 components/_shared/ 的区别见下）
├─ locale/                # 组件内建文案（17 语；预注册 zh-CN / en-US，其余经 locale/<code> 子路径按需引入）
├─ styles/                # tokens 与基础样式
├─ icons/                 # 图标封装
├─ resolver/              # unplugin-vue-components resolver
├─ nuxt/                  # Nuxt 模块（子路径导出）
├─ types.ts
└─ index.ts
playground/               # 本地开发/演示环境（不发布）

docs/                     # VitePress 文档站
examples/                 # 集成示例（不发布）
test/                     # 单元与 E2E 测试
```

> `src/_shared/` 与 `src/components/_shared/` 的分工：前者供 **composables 与 components 跨层共用**（置于 `components/` 之下会使 composables 反向依赖 components），后者只供组件之间复用。

## 3. 命名约定

- 目录与文件：统一 `kebab-case`；组件目录与组件文件均为 kebab-case（如 `components/data-table/data-table.vue`）；文档站主题组件同样遵循（如 `theme/components/component-api.vue`）。
- 组件对外名称：`Caomei` + `PascalCase`（如 `CaomeiButton`、`CaomeiDataTable`）；模板中亦可写作 kebab-case（如 `<caomei-button>`）。
- 常量：`UPPER_SNAKE_CASE`。
- 类型/接口：`PascalCase`，优先 `interface`（联合类型用 `type`）。
- 工具函数：`camelCase`。
- CSS 变量：`--caomei-*`（语义化命名，如 `--caomei-color-primary`）。

## 4. TypeScript 准则

- 开启 `strict`，禁止 `any`；对外 API 的所有 props / emits / slots 必须有显式类型。
- 优先 `interface` 定义 props/emits；用 `defineProps<Props>()` 泛型写法。
- 使用 `withDefaults` 或默认值语法为可选 props 提供默认值。
- 不导出未使用的类型；`src/index.ts` 只导出公共 API。
- 类型导入使用 `import type`。

## 5. Vue 组件准则

- 统一使用 `<script setup lang="ts">`。
- 组件顺序：`<script setup>` → `<template>` → `<style>`。
- 受控组件使用 `defineModel` 或显式 `modelValue` + `update:modelValue`。
- 组件必须支持 `class` 透传（根元素继承 attrs，必要时 `inheritAttrs: false` + `v-bind="$attrs"`）。
- 状态最小化：组件内优先 `ref` / `computed`，不在组件库引入全局 store。
- 插槽（slots）用于内容定制，props 用于行为控制，CSS variables 用于视觉定制。
- 不在渲染函数中做重计算；大列表/表格使用虚拟滚动（`@tanstack/vue-virtual`）。
- 包装型表单组件（根为 wrapper）使用 `inheritAttrs: false` + `useAttrs()`：`class` / `style` 留在根元素；`name` / `form` / `required` 透传到内层表单控件，`id` / `aria-*` 透传到可聚焦控件（统一复用 `_shared/use-attr-forwarding`），避免语义落到不可聚焦 wrapper 而失效。
- 派生组件（根为另一组件）同样使用 `inheritAttrs: false` + `useAttrs()`，并显式剔除由内部状态管理的保留属性（如 Password 的 `type`），避免外部透传覆盖内部语义。
- 布尔假值不输出到 ARIA：对非 special-boolean 属性使用 `value || undefined`，避免 `:aria-required="false"` 被渲染为 `aria-required="false"`。
- 受控数值输入：聚焦期间不因外部 model 变化回填文本，失焦与步进统一 `clamp(round(value))` 规范化；`step` 非正回退为 1，`precision` 取 0–20 的整数（与 `minFractionDigits` / `maxFractionDigits` 同域）、超出按未提供处理；取整用的 `10 ** n` 需做有限性守卫，极大值乘 factor 会溢出为 `Infinity` 并污染模型。
- 封装 Reka NumberField：显式 `:step-snapping="false"` 以保留「加 step」语义；展示上限不得低于取整精度（`precision` 不得单独压低 `formatOptions.maximumFractionDigits`，否则 Reka 会按上限格式化并在失焦回读时截断模型），上限取 `maxFractionDigits` 与 `precision` 的较大值、取整仍放在包装层；`autocomplete` 需条件绑定（primitive 内建 `off`，显式 `undefined` 会覆盖）。
- Vue 模板同一元素只允许一个无参 `v-bind`；多个需在脚本内合并为单一对象（如 `{ ...rootAttrs, ...controlAttrs }`）再绑定。
- Reka 组件 provide 的状态在子组件卸载时不复位（如 Avatar 图片加载状态）；需要随 `src` 复位时用 `:key` 重挂 Root。
- Reka 内建英文可访问文案（Pagination 翻页按钮、`ComboboxTrigger` 的 `Show popup`）不可本地化；包装层透传 `aria-label` 可经 fallthrough 覆盖，文案统一走 locale。
- Reka `ProgressRoot` 传 `modelValue=null` 时输出 `data-state="indeterminate"` 且不输出 `aria-valuenow`；行内指示器用 `as="span"`。
- live region（`role="status"` / `"alert"`）只包住文本内容，交互控件留在其外，避免控件名并入播报。
- `defineModel()` 与 `defineProps<接口>()` 不得同时声明 `modelValue`：重复声明会让该 prop 失效（`defaultValue` 静默不生效）；对外 props 接口不含 `modelValue`。
- 泛型组件（`<script setup generic="T extends object">`）的 `v-model` 不做写回方向的类型校验：`defineModel<T>()` 放宽取值类型后，消费方以更窄类型的 `ref` 绑定不会报错，也不再受类型保护；泛型组件的取值契约须用运行时收窄（如 `_shared/option` 的 `resolveOptionValue`）与测试兜底，不依赖类型系统。
- 封装 Reka Combobox 多选时，`required` 必须交 `ComboboxRoot`（空数组时渲染 required 隐藏控件触发原生校验）；`name` 仅在 `<form>` 内生成隐藏控件，数组值命名 `name[index]`。
- Reka `Accordion` / `Collapsible` 在 `unmountOnHide=false` 时以 `hidden="until-found"` 保留收起内容（支持页内查找）；Tabs 收起内容用普通 `hidden`。
- Reka `ToggleGroup` 的 `VisuallyHiddenInput` 会把对象型 `modelValue` 展开为 `name[key]`、数组型为 `name[i]`；以占位对象维持受控时须仅在有效选中时传 `name`，否则占位值进入表单提交。
- Reka `ToggleGroup` 单选点击已选项会返回 `undefined`（允许取消）；实现「必有一选中项」需让 primitive 始终受控并在包装层忽略 `undefined`。
- SSR 直出的 `<img>` 若在水合前已完成加载，`load` 事件不会重放；水合组件需在 `onMounted` 以 `img.complete`（配合 `naturalWidth`）兜底状态。
- Reka `TimeField`（2.10.4）的 `dayPeriod` 判定只识别英文 `PM/pm/p.m.`（`useDateFormatter`），非英文 12 小时制会把「下午」判为 `AM`；`useDateField` 的提交流程再按该错误日序做 `hour±12`，使显示与写回同时出错。多语种 12 小时制时间输入不应直接封装该 primitive，需自建小时换算与日序文案（日序经 `Intl.DateTimeFormat#formatToParts` 取）。
- Reka `AlertDialogContent` 不屏蔽 `escapeKeyDown`（2.10.4），Esc 仍关闭；`AlertDialogAction` / `Cancel` 的 DialogClose onClick 先于包裹组件自身 click 触发，结算应做顺序无关的意图捕获 + `nextTick` + 请求 id。
- 容器型控件的可访问名须遵守 WCAG 2.5.3：无条件设置 `aria-label` 会覆盖可见文案，应仅在自定义（可能无可见文本）内容时生效。
- 派生 / 包装组件的根不得出现「条件兄弟节点」：与主元素并列的条件块会把根编译为 Fragment（条件不成立也留 `<!--v-if-->`），使 `v-show` 与组件级指令静默失效；需要并列内容时改用单元素包裹层，`class` / `style` 仍留在根。
- 自适应高度测量：先把 `height` 置 `auto` 再读 `scrollHeight` 才能收缩；`ResizeObserver` 按 `clientWidth` 去重（高度写回会触发自身回调）；元素不可见（`scrollHeight` 为 0）时清空高度而非写 0。
- 同一元素同时 `v-bind` 与 `v-model` 时，运行期 `v-bind` 对象含 `modelValue` 且后写的胜：`v-model` 必须写在 `v-bind` 之后，否则半受控场景静默退回旧值；回归须覆盖「传 `modelValue` 但不回写」的半受控路径（全受控用例对两种顺序都通过，无判别力）。
- 包装 Reka 触发器（`PopoverTrigger` 等）需 `as-child` + 自持 `<button>` + `inheritAttrs: false`，否则组件级 `class` / `style` / `id` / `data-*` 会被 Reka 根吞掉且无告警；由组件管理的属性（`aria-label` / `type` 等）在文档写明取舍。
- 上游未透传某个可访问名 prop 时（如 `DatePickerCalendar` 的 `calendarLabel` 硬编码英文），应组合其更底层的 primitive 并在包装层接管文案；fallthrough 只在 primitive 确实接受并转发该属性时有效，硬编码文案或组件内不转发的属性无法靠它覆盖。
- 集成 Reka 日期 primitive 的模型为 `DateValue`，构造器来自 `@internationalized/date`（`reka-ui/date` 子路径只提供部分 helper，且在 `moduleResolution: Node` 下不可解析）；公开 API 保持原生 `Date`，转换收敛在 `_shared/date`。
- 时间类输入自建时：原生 `<input type="number">` + `change` 钳位、非法 / 空输入回滚 DOM 到模型值、`readonly` / `disabled` 在 handler 内二次守卫；`type="number"` 下 `Number('') === 0`，空串须单独判为「不改写」。
- 组合 Reka Alpha primitive 时，包装层覆盖不到的动态可访问文案需逐一接管：`aria-valuetext`（thumb 拼英文通道名）、`aria-label`（色板项用英文色名，且内层不转发 `aria-hidden`，需自有包裹层遮罩）。
- primitive 的 anatomy 不可改：如 `ColorAreaThumb` 必须嵌套在 `ColorAreaArea` 内，否则区域键盘（keydown 落在 area）与拖拽（pointer capture 落在 thumb）都会失效。
- 封装 Reka Dialog 模态时 `DialogContent` **不自动输出 `aria-modal`**，须显式声明；自定义触发器必须包在 `<DialogTrigger>` 内——`DialogContentImpl` 仅在活动元素非 `body` 时才回退记录 `triggerElement`，而 `onCloseAutoFocus` 会抑制 FocusScope 的「回到先前焦点元素」兜底，Safari / 触摸下（按钮不获焦）关闭后焦点会落回 `body`。
- `v-bind="attrs"` 之后并列 `:prop="可能为 undefined 的值"` 会经 `mergeProps` **删除**透传值（`undefined` 不被跳过）。凡「组件有意见才输出」的属性一律条件展开 `...(cond ? { x } : {})`。
- 深层响应式数据里放 Vue 组件对象（如带 `icon: Component` 的选项表）会触发「made a reactive object」告警并被 Proxy 包裹；整体替换、从不原地变更的归档对象用 `shallowRef`（`markRaw` 只能拦新建代理）。
- 包装型触发器 `as-child` 复用自定义按钮时，其硬编码外观类会合并到子元素并与子元素样式竞争；提供显式样式豁免 prop（`unstyled`）而不是在 `asChild` 时静默跳过类名。
- 受控 / 非受控双模式：**props 变化 → 同步内部值**（显式来源），**其他依赖变化 → 只钳位内部现值**，不得用 props 覆写用户已改的内部状态；事件载荷里的派生值必须按本次载荷自身推算（把新值作为入参传给派生函数），不能用当前 props。
- 组件间复用（如 Paginator 内嵌 Select）会把被复用组件的交互契约带进宿主：新控件默认不受宿主 `disabled` 等约束，必须显式透传并补对应用例，否则宿主的既有承诺出现用例覆盖不到的缝隙。
- 组件默认值变更会连带证伪迁移台账里的既有结论，须回扫全部载体（中英组件页 / 主题 / 设计规范 / 评估与交接记录）并给受影响用量留可复现命令。
- `useSlots()` 返回的是对 `instance.slots` 的**实时对象**（Vue 3.5 为内部原型链对象，`getCurrentInstance().slots` 等价），不是 setup 期快照；插槽存在性判断放在模板渲染期，不要据「setup 期读到空对象」写技术论断。
- `defineModel` 是「**本地值 + prop 同步**」而非「受控必须回写」：getter 返回内部 `localValue`（由 `watchSyncEffect` 从 prop 同步），setter 先写 `localValue` 再 emit。故父级传 `modelValue` 但**不监听** `update:modelValue` 时，组件写入仍立即反映到渲染（等价自持）；要区分真正的受控语义须用显式 props + 手动回写（`selection` / `sortField` 那类手写受控开关才是「不回写即冻结」）。
- Reka primitive 会在 `role=generic` 的元素上输出命名属性（如 `TagsInputItem` 的 `aria-labelledby`），而 ARIA 1.2 **禁止在 `generic` 上命名** → axe 报 `aria-prohibited-attr`。包装层的低成本修法是给该元素显式声明**允许命名且无必需父级**的角色（本库用 `role="group"`），修完 axe `V=0 / I=0` 且**无需新增例外清单条目**；反例 `role="listitem"` / `role="option"` 会引入必需父级校验（`aria-required-parent`）。
- `aria-controls` 只在目标元素**实际渲染**时输出：折叠 / 展开类控件的目标行 / 面板仅在展开态渲染，恒定输出会形成悬空 idref（axe `aria-valid-attr-value` 检查 id 引用存在性）。反之 `aria-expanded` 恒定输出、表达状态。

## 13. 引用型 ARIA 属性回归规则（M2-1 固化）

**定义**：`aria-controls` / `aria-describedby` / `aria-labelledby` / `aria-owns` / `aria-activedescendant` 等**引用其他元素 ID** 的 ARIA 属性，统称为「引用型属性」。

**核心规则**：**引用目标未渲染时，必须完全省略该属性** —— 不得输出空串、空格或残留 ID。

| 场景 | 正确做法 | 反例 |
|------|----------|------|
| 折叠面板 / 下拉菜单关闭态 | 省略 `aria-controls` | `aria-controls=""` 或保留旧 ID |
| 无描述元素 / 无标题元素 | 省略 `aria-describedby` / `aria-labelledby` | 输出空串或指向不存在 ID |
| `forceMount` / `unmountOnHide=false` 导致目标始终在 DOM | 可恒定输出 | — |

**实现模式**：
```ts
// 条件展开：有目标才输出
...(panelId ? { 'aria-controls': panelId } : {})

// 关联目标缺席时条件输出：Reka 无条件绑定 aria-describedby，
// 需在包装层接管并过滤空值
const attrs = computed(() => {
  const base = { ...forwardedAttrs }
  if (!hasDescription.value) delete base['aria-describedby']
  if (!hasLabelledby.value) delete base['aria-labelledby']
  return base
})
```

**回归守卫**：
- 任何引用型属性的增删 / 条件逻辑变更，属「渲染契约类改动」
- 同批必须复跑 `pnpm capture:styles`（含 a11y 夹具 Chromium 复验），基线 diff 为 0 才可提交
- CI 守卫见 M2-2（进入 `verify` 常驻链，阻断模式）

**SSR 取舍**：服务端 HTML 不带引用型属性（关闭态面板未挂载），水合后由客户端建立；`capture:styles` 夹具须同步此口径（SSR 构建不跑浏览器验证，E2E 负责覆盖）。

- **新增 locale 文案键有 3 处载体**：`src/locale/types.ts`（类型）+ 10 个语种文件（`check-locale-keys` 覆盖结构与占位符）+ `docs/components/locale.md` 及英文页的「命名空间 → 文案键」穷尽式索引表（`check-locale-ledger` 对账）。加键前先 `rg` 台账行并同批更新；台账守卫会拦截漏列 / 多列。

## 6. 组件 API 设计约定

- **分层解耦**：primitive 层（Reka UI）→ 封装 / 自建层（Reka 封装，或原生元素 + 样式 / 变体）→ 复合层（多组件组合）。
- **优先封装 Reka UI**：仅在 Reka UI 缺失对应组件或无法满足设计需要时自建（见[组件设计 §1.1](../design/components.md#_1-1-实现方式决策原则)）。
- 变体通过 `variant` / `size` / `tone` 等受控枚举 props 提供，不通过散落布尔量堆叠。
- `label` 统一表示不可见可访问名（映射 `aria-label`）；可见标签文本使用语义化 prop（如 Checkbox 的 `text`），避免同一 prop 在不同组件语义分叉。**已登记例外（2026-11-24）**：`Statistic.label` 与 `DescriptionsItem.label` 是**可见标签**（`Statistic` 另以 `aria-labelledby` 复用为数值区的可访问名），与本条相反；两者都是展示型组件、标签即页面文案，改名为独立 prop 会破坏既有用法而无下游收益，故按本条第二分支登记为例外（中英组件页已显式声明差异）。撤回条件：展示型组件引入独立可见标签 prop 的迁移窗口（或每次 major 前复核），或下游出现「同名 prop 语义混淆」的实例；此后新增同类用法须逐条复核并显式登记，**不得直接沿用本例外**。该约定仅约束组件对外 props；值对象字段（如 `SelectOption.label`）沿用「显示文本」的生态惯例。**已登记例外（2026-12-08）**：`LanguageSwitcher.label` 是**可访问名前缀**（与可见的当前语言自称组合成名称），不是纯 `aria-label` 映射；该控件以开关形态展示当前值，名称必须包含可见文本（WCAG 2.5.3），故保留片段语义。显式 `label` 优先、缺省时透传 `aria-label` 生效的优先级不变。撤回条件：语言切换器改用独立可见标签 prop，或 UI 约定不再要求名称包含可见值。优先级与空串语义单点定义在 `_shared/use-label-attrs`（`labelAttrs` / `useLabelAttrs` / `resolveLabelName`）：显式 `label` 优先于透传 `aria-label`，缺省或空串时透传值生效，带语言兜底文案的组件再回退语言文案。
- 默认样式**极简可用**（具名预设 `minimal`，缺省即它），必须能被 CSS variables 或 `class` 100% 覆盖。
- 公共 API 变更必须考虑向后兼容；破坏性变更走 major 版本，提交前按 [Git 规范 §2 / §3](./git.md) 完成人工确认并记录 `Breaking-Review:`。
- 组件 `types.ts` 的 JSDoc 以中文为主，并按需用 `@en` 标签补充英文（供文档站英文 API 表使用，约定见[文档与演示站设计 §10](../design/documentation-site.md)）。

## 7. 样式规范

- 使用 CSS variables 承载设计 token，语义化命名，禁止硬编码品牌色到组件内部。
- 暗色模式通过 `.dark` class 或 `[data-theme="dark"]` 切换；系统跟随为显式开启（根元素 `data-scheme="auto"`），见 [设计规范](../design/design-spec.md)。
- 组件样式与使用方 SCSS(BEM) 共存时，保持低特异性，便于覆盖。
- 响应式由组件内部媒体查询处理，断点约定为 640 / 768 / 1024px（`@media` 不支持 CSS 变量，不使用 token）；断点语义、窄屏行为矩阵与验收标准见[响应式设计](../design/responsive.md)。
- 禁止引入 Tailwind / UnoCSS；如需 Tailwind 用户适配，另提供可选 preset 文档（不内置依赖）。
- CSS 变量默认值不声明在 scoped 根选择器（`.comp[data-v]` 特异性高于消费方 `.comp`）：基类不预声明默认值、消费处 `var(--x, fallback)`，档位类用 `:where()` 归零特异性；自建布局容器同样遵守。
- 组件自身命名空间的 `--caomei-<comp>-*` 声明必须落在含 `:where(` 的选择器内（档位 / 变体块），基类只以 `var(--x, fallback)` 消费；全局 token 覆写（如 ConfirmDialog 覆写 `--caomei-color-*`）与跨组件传参不在此限。`check:design` 的 scoped 变量声明守卫为预算 0。
- `:where()` 档位 / 变体块只声明 CSS 变量，不得直接声明属性；`check:design` 的档位块属性守卫为预算 0。规则面取 `src/types.ts` 的受控枚举修饰符（尺寸 / 变体 / 语气）；`skeleton` / `tabs` / `data-table` 等结构型低特异性布局覆盖不在其列。**尺寸档位类本身必须以 `:where(...)` 出现**（`check:design` 的尺寸档位选择器守卫 `[tier-where]` 为预算 0；判定口径为「任一层包围括号是 `:where(`」，故 `:where(:not(.x--sm))` 与 `:not(:where(.x--sm))` 均放行；属性选择器取值内的引号内容不计入规则面）——「档位块属性守卫」只审查已用 `:where()` 的块，无法拦截「档位类直接作为选择器主体」的形态。本守卫规则面**只含尺寸档位**（`sm` / `md` / `lg` / 组件级扩展档 `xlarge`），不含变体 / 语气（后者的档位块本就声明属性，由 G2 兜住变量声明）；结构修饰符可与尺寸档位复合而保持常规特异性（如 `.caomei-badge--dot:where(.caomei-badge--lg)`）。
- 焦点可见统一走[设计规范 §2.5 的焦点环 token](../design/design-spec.md)：交互组件的 `:focus-visible` 以 `outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color)` 表达，偏移以 `outline-offset: var(--caomei-focus-ring-offset, <本组件默认>)` 消费（保留各组件既有的正 / 负偏移语义）；输入类控件的外发光焦点走 `--caomei-field-focus-*`；自绘外发光型（DatePicker / InputOtp / TimePicker / TimeInput / ColorPicker 输入 / Editable 输入 / AutoComplete / Combobox / MultiSelect / TagsInput）消费 `--caomei-focus-glow`，且必须同时有 ≥3:1 的边框跃迁或段位 2px 中性下划线，三套并列不互相替代。组件内不得再写 `outline: 2px solid var(--caomei-color-primary)` 的裸组合。**不存在全局 `:focus-visible` 规则**：各组件自行声明；文本录入控件（含段位 / 原生 input）一律走中性外发光 + 中性边框或下划线，按钮 / 链接保留描边环（浏览器仅在键盘聚焦时命中）。**`--caomei-focus-ring-offset` 不在根上预设**（否则 `var(..., fallback)` 的 fallback 恒不可达，内嵌组件的负偏移会被压平）：各组件保留自身默认值作 fallback，下游需要统一时自行覆盖。两类组件例外并保留自身颜色钩子：`Message` 关闭按钮（`currentcolor`）与 `Image` 预览关闭按钮（`--caomei-color-on-solid`，深底白环）。声明层由 `test/contracts/focus-ring-tokens.test.ts` 守卫；消费面由 `test/contracts/focus-ring-consumption.test.ts` 锁定（含两处深底 / 反色例外）。
- 浮层层级与局部层叠统一走 `--caomei-z-*`（清单见[设计规范 §2.5](../design/design-spec.md)）：组件内禁止数字 `z-index`（含 DataTable 冻结列、焦点成员抬升），`check:design` 的 `z-index` 预算为 0。
- 浮层档位语义由 `check:overlay-z-index` 守卫（`governance:check` 链内，预算 0）：① **锚定浮层面板必须高于模态内容**——面板经 portal 挂到 `body`、与模态内容同处根层叠上下文，档位低于 `--caomei-z-modal` 时在 Dialog / Drawer 内会被模态卡片盖住（面板档位取 `--caomei-z-dropdown` 及以上）；② `--caomei-z-overlay` 只允许用于 `__overlay` 遮罩、`--caomei-z-modal` 只允许用于登记的模态内容选择器；③ 浮层档位必须以 `var(--caomei-<comp>-z-index, var(--caomei-z-<档位>))` 声明（钩子名与组件目录一致，防拼写漂移静默回退）；④ 浮层档位不得落在会被**静态变体**（如 `ColorPicker` 的 `--inline`）继承的基类选择器上——`z-index` 对 flex item 同样生效；⑤ 档位表顺序 `overlay < modal < dropdown < tooltip < toast` 自证 + 受检面下界。真实渲染由 `test/e2e/overlay-stacking.e2e.ts` 守卫（受检面板清单（见 `test/e2e/fixtures/overlay-panels.json`）在模态内的绘制顺序：面板与模态内容重叠区中心的命中必须落在面板内，且补偿后模态内容**根节点与后代**都须可命中）；受检面板清单登记于 `test/e2e/fixtures/overlay-panels.json`，与 `check:overlay-z-index` 的 **T10 双向对账**——`src` 中声明锚定浮层档位的组件必须逐项出现在清单、反之亦然，新增 portal 浮层组件而未补清单即 `governance:check` 失败。
- 同一规则内不得重复声明同名属性（含自定义属性）：后写覆盖先写、先写者恒为死代码（调色 / 改值时易误改被覆盖的那条），`check:design` 的重复声明守卫 `[dup-decl]` 为预算 0，**无例外清单**。注意「先写安全值、后写 `color-mix()`」这类写法**不构成渐进增强回退**：后写声明含 `var()` 时不会被解析期丢弃，而是级联选中后在计算值期非法 → 置 `unset`（同下一条 IACVT 机制），故先写值在任何引擎都不会生效；需要渐进增强时应改用 `@supports (color: color-mix(in srgb, red, blue))` 或自定义属性中间变量 + 单条声明。规则面为**平铺规则**（`scanRules` 不展开 CSS 嵌套内部）。
- 禁用态不透明度只走 `--caomei-disabled-opacity`：组件内禁止 `opacity: 0.5 / 0.6` 字面量（`@keyframes` 的动画中间态除外，不同值档位不得顺手归并），`check:design` 的不透明度守卫为预算 0。
- 类名前缀拼写由 `check:class-prefix` 守卫（`governance:check` 链内，预算 0）：`src/**` 样式区（`.vue` 的 `<style>` 块与 `.css` / `.scss`）中的类名令牌，**以 `ca` 开头者必须以 `caomei-` 开头**——前缀写错（`caumei-` / `caum-`）会让规则**永不命中**、样式静默失效（2026-09-29 0.4.0 修复的缺陷类）。受检面内实测零误报、允许名单为空（名单受反向校验，条目失效即报错）；边界：`docs/**` 示例与 `playground/**` 不在面内，模板侧拼写与「以其它字母开头」的拼写错误不在面内（后者需另立规则）。
- 列表标记由 `check:list-markers` 守卫（`governance:check` 链内）：组件模板含 `<li>` / `as="li"` 时须在**同一文件**声明 `list-style: none` / `list-style-type: none`（列表容器或项自身均可；跨组件父级复位不代替）；受检面下界与哨兵防收窄，primitive 动态渲染的条目由组件级 E2E 兜底。
- 区块间距压缩须覆盖全部合法邻接组合（`header+body` / `body+footer` / `header+footer`）；条件渲染会产生直邻组合，避免仅依赖 `+` 选择器漏判而出现双倍间距。
- 同特异性规则由源码顺序决定胜负：`striped` 与 `hover` 同时命中时，`hover` 必须声明在 `striped` 之后。
- portal / popper 挂载的子组件 scoped `data-v` 落在包裹层，`.comp__content[data-v-x]` 不命中；改用命名空间化的非 scoped 规则。Reka 嵌套子组件（如 `CheckboxIndicator`）不回传父级 scoped `data-v`，可在父级默认插槽内自绘（代价：丢失 `Presence` / `forceMount` 动画）。浮层子部件的共享样式宜集中到 Content 的非 scoped 命名空间块。
- 列表语义容器（如 Toast 视口 `<ol>`）的几何重置用叠加类（`.x.x`）提升特异性，定位 / 布局仍保持单类低特异性；`position: fixed` 元素宽度用 `100%` 而非 `100vw`，避免含滚动条导致左右留边不对称。
- Vue scoped `<style>` 会把 `@keyframes` 名重写为 `name-<hash>`；消费层无法引用被重写的 keyframes，动画开关须由组件暴露 `animation-name` / `animation-duration` / `animation-iteration-count`。
- 文档站动效层 `docs/.vitepress/theme/motion.css` 的 `caomei-demo-*` keyframes 是组件 scoped keyframes 的**副本**（名称不可跨文件引用），由 `check:demo-keyframes` 守卫（`governance:check` 链内，预算 0）：逐个副本须与组件源 `@keyframes` body **空白 / 注释无关地等价**、未登记的副本即失败、映射悬空（源改名）即失败、受检面下界防收窄；新增副本须在守卫的 `KEYFRAME_MAP` 登记。
- 动效 token 契约由 `check:motion-contract` 守卫（`governance:check` 链内，预算 0）：默认 / `data-motion="expressive"` / `prefers-reduced-motion` 三组声明须齐全；`src/**` 的 `transition` / `animation` / `*-duration` / `*-delay` 不得含裸时长（加载类循环动画按白名单逐项放行）；禁止 `transition: all`；被消费的 `--caomei-motion-*` 必须已登记；4 个必选 reduce 来源须含兜底；受检面下界防收窄。新增一次性动效须消费 motion token，加载类需在守卫白名单登记。
- Stylelint `selector-not-notation: complex` 要求 `:not(a, b)` 而非 `:not(a):not(b)`。
- 组件内列表项需显式重置 `margin`：宿主列表样式（如 VitePress `.vp-doc li + li`）会渗透抬高组件 `li`。
- 组件内部的语义文本节点（`p` / `h1`–`h6`）须显式声明 `line-height`（标题另需复位 `padding` / `border` / `letter-spacing`）：宿主正文排版（VitePress `.vp-doc p` / `.vp-doc h2`、Tailwind Typography）会**直接命中**这些节点，靠组件根节点继承挡不住——曾导致提示条图标浮到标题上方、`Result` / `PageHeader` 标题多出分隔线与 24px 留白。合成宿主规则由 `test/e2e/host-prose-typography.e2e.ts` 守卫，文档站构建产物由 `test/e2e/docs-prose-typography.e2e.ts` 守卫（`pnpm test:e2e:gallery` 链内）。
- 表格单元格内放 inline-flex 组件（如复选框）会因基线对齐产生约 1px 行高抖动，选中态指示器出现时更明显；用 `display: flex` 包裹容器承载可消除，单元格高度取 max 后与文本列一致。
- 组件 scoped 规则不得为**单点封顶 / 裁剪**声明几何属性（`overflow-y` / `max-height` 等）：这会抬高特异性、挡住消费方覆盖，使使用层叠加的封顶 / 裁剪配方失效；能依赖原生默认行为时不在组件内声明。**例外：作为组件契约的滚动容器轴对声明**（如 TabList 的 `overflow-x: auto` + `overflow-y: hidden`）——两轴必须成对声明，否则未声明那一轴的 `visible` 会被 CSS overflow 计算规则改成 `auto`，把本不该滚动的越界内容变成滚动条；该例外须写入源码注释并由契约测试守护。
- CSS 变量被 `border` 等**简写**消费时，语义非法值会触发 invalid at computed-value time，令**整条声明被丢弃**（如圆环 `border` 消失、元素不可见），而非回退默认。接受这类 prop 的组件必须做**白名单**校验（合法长度 / 关键字）而非注入字符黑名单；负向取证除宽度外还须断言 `border-style`。
- 存量 CSS 钩子提升为 prop 时，缺省路径必须逐值不变：仅「提供时」以内联同名变量覆盖（内联声明在层叠中高于作者选择器，与 `:where()` 归零特异性无关），未提供时仍由档位类给出与改造前一致的默认值；验收覆盖「不传 → 档位默认」与「传 → 覆盖档位」两条路径，文档写明非法值也回退。
- 渲染正确性若依赖 **CSS 层叠 tie-break**（注入规则与 scoped 基线同特异性、靠源序取胜）：happy-dom 单测只能证明规则文本存在、不能证明渲染结果变了，必须改由真实浏览器取 computed style 作证据；承重假设（含「Portal 目标 / 样式注入位置变更须复核」）要写入设计文档与源码注释。
- 共享字段外壳 `.caomei-field` 的 `height: var(--caomei-field-height)` 是**单行控件契约**：内容高度可超过单行的字段组件（如 `Textarea`）必须在自身根规则覆盖 `height: auto`，否则内部折行内容与滚动条会画到边框之外；声明层由 `test/contracts/field-shell.test.ts` 守卫，真实几何由 `test/e2e/field-overflow.e2e.ts` 守卫。
- `CaomeiRichTextEditor` 根类必须同时声明 `width: 100%` 与 `min-width: 0`：组件常作为 grid / flex 项使用，而编辑器内核工具栏为 `nowrap`、min-content 宽度远大于视口，缺 `min-width: 0` 时会被撑破父容器、在窄屏下单点抬高整页宽度（横向溢出交回内核工具栏自身滚动）；声明层由 `test/contracts/rich-text-editor-layout.test.ts` 守卫，真实几何由 `test/e2e/rich-text-editor-overflow.e2e.ts` 守卫（独立夹具入口 `/rich-text-editor.html`，宿主为 `display: grid` 压力容器）。
- `CaomeiTabList` 的列表类必须**成对**声明 `overflow-x: auto` 与 `overflow-y: hidden`（可写简写 `overflow: auto hidden`，两值语法为「横 纵」；Stylelint 的 `declaration-block-no-redundant-longhand-properties` 会要求合并长写），纵向排布覆盖必须保持 `overflow: visible`：触发器靠 `margin-bottom: -1px`（纵向排布为 `margin-right: -1px`）让边框盒越出内容盒 1px，好让激活指示条压住列表边框；只声明 `overflow-x` 时另一轴计算为 `auto`，这 1px 纵向越界会被渲染成**多余的纵向滚动条**，且滚轮在列表上滚动会把内容顶起 1px（真实 Chromium 实测：`scrollHeight` 38 > `clientHeight` 37、`scrollTop` 由 0 变 1；纵向置 `hidden` 后裁剪行为与 `auto` 像素级一致、滚轮不再生效）。声明层由 `test/contracts/tabs-list-overflow.test.ts` 守卫（解析有效两轴取值），真实几何与用户滚动由 `test/e2e/tabs-list-overflow.e2e.ts` 守卫。
- `CaomeiTabList` 列表的**横向分隔线**用「内容盒之下 1px 内边距 + 内阴影」表达（不得再用 `border-bottom`）：`overflow` 非 `visible` 时在**内边距盒**处裁剪，原 `border-bottom` 位于边框盒、比内容盒低 1px，与激活指示条（触发器 `margin-bottom: -1px` 越界 1px）错行、无法被盖住；改为内边距盒底边的内阴影后，2px 指示条正好落在该 1px 上把它整行盖住，且列表总高与分隔线像素位置逐值不变。纵向排布保持原 `border-right`（`overflow: visible` 不裁剪），并须重置横向的 `padding-bottom` / `box-shadow`。声明层由 `test/contracts/tabs-list-separator.test.ts` 守卫，真实几何与像素由 `test/e2e/tabs-indicator.e2e.ts` 守卫。

## 8. 构建与产物

- 使用 tsdown 构建：`unbundle` 逐模块 ESM + 逐模块 `.d.ts` + `css.inject`（产物 JS 保留 CSS import，供消费方按需 tree-shaking；见 [架构设计 §4](../design/architecture.md)）。
- `vue`、`reka-ui` 与 `embla-carousel-vue` 必须 external，不打包进产物；可选 peer 依赖 `md-editor-v3` 与运行时依赖 `@vavt/cm-extension` 同样 external。
- `package.json` 声明 `sideEffects`（`**/*.css`）以支持 tree-shaking。
- 子路径导出：`caomei-ui`、`caomei-ui/theme.css`、`caomei-ui/resolver`、`caomei-ui/nuxt`；`theme.css` 是基础层（tokens + 暗色 + `.caomei-root` + 品牌预设）唯一入口，**不提供单体全量样式**。
- `rolldown-dts` 可能在 `dist/index.d.ts` 留下裸副作用导入；只要该包可解析且列于 `dependencies` 即可接受，不得据此宣称「公开类型面零第三方引用」。
- **可选 peer 依赖遇字面量动态 `import()` 在消费方打包器下仍被静态解析**：`peerDependencies`（+ `peerDependenciesMeta.optional`）只解决「`npm install` 不强制拉取、公共类型面可解析」，**不解决「未安装即可构建」**（模块图中的字面量动态 `import()` 同样会被解析，未安装时无论是否使用对应组件都会构建期报错，消费方 fixture 实测见 `pnpm check:optional-peer`）——字面量 `await import('pkg')` 会被 Vite / Rolldown 在消费方构建期解析，未安装即构建硬报错（与「未安装时运行期降级」的文档口径矛盾）；同理包根 `.d.ts` 若 `import type` 该 peer，未安装消费方 `tsc` 也会失败。要让「可选」名副其实须三选一：① 提升为常规 `dependencies`；② bundler-ignore / 运行期按 specifier 字符串加载并在文档明确必须安装；③ 拆分独立子路径入口。**判据**：unbundled 产物中该 peer 的 import 命中为 0 只证明**未使用**面，不证明**未安装**面——须用最小消费方 fixture 分别实测「未安装但未使用」与「未安装却使用」两条路径。

## 9. 代码生成准则

- 优先复用项目中已有的工具函数、类型与 composables，不重复实现。
- 最小改动原则：只改必须改的，不做无关重构。
- 显式优于隐式；早返回，少嵌套；不吞异常，不空 catch。
- 新增依赖前确认无功能相近的已有依赖。
- 脚本与测试不得隐式依赖 `.session/`、`temp/` 等 git 忽略目录文件的存在性（本地有、CI 无会导致行为分叉）。

## 10. 公共逻辑抽取与复用

- **抽取门槛**：同一模式在 ≥3 处出现且语义一致，并且抽取后净收益为正（一致性 / 可测性提升大于新增的间接层）；三项同时成立才实施。
- **不得为抽取而抽取**：仅「写法相似」而语义、契约或可访问名不同的模式不合并；未达门槛的候选按长期任务制度登记，不立即实施。
- **落点**：组件间共享落 `src/components/_shared/`；**跨层（composables 与 components）共享**落 `src/_shared/`（置于 `components/` 之下会形成层级回路）；对外公开的能力落 `src/composables/` 并从包根导出。三者均使用显式返回类型。
- **行为不变**：抽取不得改变对外 props / emits / slots 与渲染结果（DOM 结构与可访问属性逐项不变）；需要调整行为时按独立条目处理。
- **单点定义**：同一契约只在一处定义（如类名拼接顺序、ARIA 透传优先级、布尔假值处理），引用处不得重新内联。
- **引用点同步**：抽取后清理全部内联副本，禁止新旧实现并存；但**不同值档位不得顺手归并**（如 `0.5` 并入 `0.6`）——那是视觉 / 行为变更，须独立验收与用户裁决。
- **测试**：抽取出的共享单元补针对性单测；既有组件行为断言沿用，不得为配合抽取而放宽。
- **净收益判据**：表达式级重复（如 `x || undefined`、`props.x ?? locale.value.ns.key`）抽成 helper 往往使调用点更长，属负收益；有正收益的是「语义单点 + 类型收窄 + 多处同构块」。

## 11. 质量门

以下检查必须全部通过：

- `pnpm lint`（ESLint 零 error）
- `pnpm lint:css`（Stylelint，涉及样式时；受检面含 `src/**`、文档站主题 `docs/.vitepress/theme/**` 与文档站示例 `docs/examples/**` / `docs/i18n/en-US/examples/**`）
- `pnpm lint:md`（文档改动时）
- `pnpm typecheck`（`vue-tsc --noEmit` 零 error）
- `pnpm typecheck:docs`（文档站类型检查，`vue-tsc -p docs/tsconfig.json` 零 error）
- `pnpm test`（全部通过）
- `pnpm build`（无报错，发布前对产物冒烟）

> **阶段收口必须执行 `pnpm typecheck:docs`**：`pnpm verify` 与 CI `Test` 的 Quality 作业已覆盖该命令，本条只补阶段收口验证集（含 D 阶段自检与阶段末验证）的执行义务，不新增 CI 步骤。

## 12. Lint 与类型解析约定

- 统计某 lint 规则的违规数时，口径必须写成「**启用后的配置 + 命令 + 范围**」：规则在预设中被设为 `off` 时，报告 0 只代表「未启用」而非「零违规」。
- 块注释内写字面 glob 的 `*/`（如 `./.vitepress/**/*.ts`）会**提前闭合注释**，其后文本被当作代码（ESLint 报 `Parsing error`、vue-tsc 报 TS1443/TS1127）。`.d.ts` 声明不生效时，先看是否有解析错误，再怀疑 include / projectService 归属。
- ESLint 的 type-aware 检查与 `vue-tsc` 的解析链不同：后者经 `@vue/language-core` 解析 SFC，前者走原生 TypeScript。项目未声明 `declare module '*.vue'` 时，组件导入会退化为 `any`，使 `mount()` 返回 `VueWrapper<any, any>` 并触发成片的 unsafe 族误报。
- 通配 `*.vue` 声明是「以降低模块解析诊断换取类型链可用」的取舍：任何 `.vue` 结尾的说明符都会解析成功，路径拼错不再报 TS2307；前提是失败仍闭合（由 `pnpm build` 与 `pnpm test` 的模块解析兜底），且边界须写入声明注释。
- ESLint 9 扁平配置**不自动读取 `.gitignore`**：构建产物目录（如 `docs/.vitepress/.temp`、`.nuxt`、`dist`）必须在 `ignores` 中显式列出，否则本地跑过一次构建后 lint 会把产物当源码扫（实测 12 万+ 报错）；CI 干净检出不会暴露，属「只在开发者本地复现」的假失败。
- **文件末尾换行**：仓库 `.editorconfig` 声明 `[*] insert_final_newline = true`，所有受版本控制的文本文件须以 `\n` 结尾；该规格由 `check:final-newline` 守卫（接入 `governance:check`）机检。漂移有实际后果——`npm version`（`@npmcli/package-json`）改写清单时会补入末尾换行，使暂存 diff 多出一个非版本行 hunk，令 `check-review-gate-artifacts` 的「发布元数据豁免」失效并阻断发布（2026-10-08 `npm version 0.6.0` 受阻即此因）。
- **暂存区卫生**：提交前**索引版必须等于工作区版**（同一文件不得「既有暂存又有未暂存改动」，即 `AM` / `MM` 族形态）；规则的**单点定义**在 [AI 协作规范 §9](./ai-collaboration.md) 的「复审 / 提交前的暂存区卫生」，机检由 `check:staging-hygiene` 守卫承担（`pre-commit` 钩子内、与 `check-review-gate-artifacts` 同层；**不接入** `governance:check`——它只在提交路径有意义，CI 干净检出必然跳过），判别规则与失败码见该脚本文件头。

## 工程陷阱与本地环境

> 面向维护者、AI 与 CI 的执行细节；人类上手流程见[开发指南](../guide/development.md)。

- **被 `defineProps<ImportedType>()` 引用的 `types.ts`** 改动后，dev server 可能给出半陈旧 HMR 产物；行为异常时先重启 dev server 再排查源码。
- **Vite / VitePress 以 `codeSplitting: false` 打包 config**：相对路径的动态 import 会被内联（config 加载即引入该依赖），无法借此延迟加载。
- **`docs:preview` 服务旧构建产物**；`pkill -f "vitepress preview"` 不匹配真实进程名（`vitepress.js preview`），浏览器验证应改用 dev server 或按端口重启 preview。
- **不可静态分析的 `import(变量)`** 会让 Vitest / Vite 注入 `/@vite/client` helper，含 shebang 的 `.mjs` 解析失败；产物加载冒烟应放子进程执行。
- **仓库内 Nuxt fixture** 通过 `node_modules` 软链（等价 `link:`）消费构建产物；脚本须用 `realpath` 比对目标后再决定复用 / 重建。
- **引入 Nuxt fixture 后**须同步 `.gitignore`（`.nuxt` / `.output`）、ESLint `ignores` 与根 `tsconfig` `exclude`，否则 `eslint .` 会扫描产物、`vue-tsc` 会因缺自动导入类型报错。
- **`vitepress preview` 不消费 `--host`**（1.6.4 与 2.0.0-alpha.21 的 `serve()` 均只读取 `port` / `root` / `base`）；写进文档的 CLI 开关必须核源码或实测。
- **`--single-process` 下** `newContext()` 可成功但 `newPage()` 报 Target closed；浏览器自动化须避开该组合。
- **`pnpm commit`（commitizen）有独立 Node 下限**（当前 `^22.23.5 || ^24.22.3 || >=26.13.1`），低于该版本时交互式提交会失败；CI 不调用它，普通 `git commit` 不受影响。
