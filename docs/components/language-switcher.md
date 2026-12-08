# LanguageSwitcher 语言切换器

下拉式语言切换器：列出候选语言并回写选择。组件只负责切换 UI，不直接修改 `ConfigProvider` 的语言；候选默认取已注册的内建语言，展示名为各语言的自称。

## 基础用法

`v-model` 回写选中语言，再交给 `CaomeiConfigProvider :locale` 完成实际切换。

<demo
    vue="../examples/language-switcher/basic.vue"
    ssg="true"
/>

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `locales` | `CaomeiLocale[]` | 已注册语言 | 候选语言；缺省取 `caomeiLocales` 的键 |
| `modelValue` | `CaomeiLocale` | — | 受控当前语言（`v-model`）；缺省跟随 `useLocaleCode()` |
| `label` | `string` | `''` | 可访问名前缀（如「语言」）；缺省时名称由当前语言承担 |
| `disabled` | `boolean` | `false` | 禁用触发器 |

## 事件

| 事件 | 载荷 | 说明 |
|------|------|------|
| `update:modelValue` | `CaomeiLocale` | 选中语言变化；受控时父级须回写 |
| `change` | `CaomeiLocale` | 与 `update:modelValue` 同源，便于只监听变化 |

## 交互与无障碍

- **命名**：`label` 作为可访问名前缀，与当前语言自称一起组成名称；`label` 是唯一命名入口，传入时透传的 `aria-label` 会被覆盖，未传时透传值生效。
- **候选语言**：默认只列已注册语言，避免切到未注册语言后静默回落；可用 `locales` 显式指定。未注册语言仍可传入，但运行期文案会回落 `zh-CN`（见[内建文案与语言](./locale)）。
- **展示名**：来自 `Intl.DisplayNames`，结果随运行环境 ICU 版本变化，不同 Node / 浏览器可能略有差异。
- **键盘与读屏**：触发器是原生 `button`，菜单项为 `menuitemradio`；Enter / 方向键 / Esc 由 DropdownMenu 提供。
- **属性落点**：`id` / `data-*` / `aria-*` 与事件监听都落到触发器 `button` 上，`class` / `style` 合并到同一元素。
- **非受控语义**：不传 `modelValue` 时组件跟随 `useLocaleCode()`，选择只更新内部展示，不会改动 `ConfigProvider`。

## 样式定制

无专属变量：触发器沿用 Button（`ghost` + `sm`），菜单沿用 DropdownMenu 的 token。

<ComponentApi name="language-switcher" />
