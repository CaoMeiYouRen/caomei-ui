# Rating 评分

Rating 用于收集或展示分值：默认 5 颗星、整星步进，可开启半星；只读与禁用两态都可用。

## 基础用法

`v-model` 是数字分值（未选择时为 `0`）。评分区域的可访问名按「显式 `label` > 透传 `aria-label` > 当前语言的内建文案」取值（只读态取只读文案）。

<demo
    vue="../examples/rating/basic.vue"
    ssg="true"
/>

## 最大分值与步进

- `max`：渲染的星级数量，默认 `5`；键盘方向键与点击都按该数量取值。
- `step`：`1`（默认，整星）或 `0.5`（半星）。半星模式下每颗星是一个 24px 指针目标：指针在星内左半预览 / 选中 `x.5`，右半选中 `x`；step 级 `role="radio"`（每星两个、共 10 个）仍保留，供键盘与读屏按 0.5 步进操作。
- 分值按 `step` 取最近一格展示：`0.5` 步进下 `2.3` 显示为 `2.5`；这只影响着色，不会回写模型，也不改变 `aria-checked`（模型仍由交互更新）。

## 只读与禁用

- `readonly`：展示当前分值但不可交互（不可聚焦、不可改值），评分区域带 `aria-readonly`。
- `disabled`：语义为停用，视觉上降低不透明度；同样不可交互。
- 两者都会关掉悬停预览，避免只读态跟随指针变化。

## 无障碍

- 根元素为 `role="radiogroup"`，名称按「显式 `label` > 透传 `aria-label` > 内建文案」取值（可交互 / 只读各一条兜底）。
- 每个可交互步进是 `role="radio"`，可访问名即该步进的数值（如 `3.5`）；单位语义由区域名提供，避免各语言单复数错误。
- 键盘：`Tab` 进入当前分值或第一项，方向键（← → ↑ ↓）移动并提交，`Space` 选中当前项。
- 命中区：整星步进每颗星接入 `24×24` 不可见命中区（挂到步进元素），半星模式每颗星接入 `24×24` 不可见命中区（挂到星级容器，按指针 x 取半星）；视觉盒均保持图标尺寸，默认星间距按图标尺寸反推，保证相邻目标中心距 ≥24px（WCAG 2.5.8）；相邻独立评分实例之间请保留 ≥24px 间距。半星模式的边界见下方移动端适配。

## 表单集成

评分与其它状态型字段共用同一套字段契约：`id` / `name` / `label` / `invalid` 直接传给组件即可，放在 `CaomeiFormItem` 内时由插槽作用域把 `id` 与 `aria-*` 绑定到评分根（`role="radiogroup"`）；`name` 存在时经隐藏控件提交当前分值。

```vue
<CaomeiFormItem label="服务评分" name="score" hint="用于统计整体满意度" :error="errors.score">
    <template #default="{ id, name: fieldName, invalid, ...aria }">
        <CaomeiRating
            :id="id"
            v-bind="aria"
            :name="fieldName"
            v-model="form.score"
            :invalid="invalid"
        />
    </template>
</CaomeiFormItem>
```

未评分时模型为 `0`，可交互态下只要传了 `name` 就会提交 `score=0`（`readonly` / `disabled` 不提交）；组件不提供「空值」态——需要「未评分不提交」时请在提交前自行判断并剔除该字段。

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-rating-icon-size` | 随 `size` 档位 | 图标尺寸（`sm` / `md` / `lg`） |
| `--caomei-rating-gap` | 整星与半星都按图标尺寸自动补足（不小于 `--caomei-space-1`） | 星级间距；默认保证相邻目标中心距 ≥24px |
| `--caomei-rating-empty-color` | `--caomei-color-control-border` | 空星颜色 |
| `--caomei-rating-fill-color` | `--caomei-color-primary-text` | 填充星颜色 |

## 从 PrimeVue 迁移

| PrimeVue `Rating` | 本组件 |
| --- | --- |
| `v-model` 数字分值 | 同名 |
| `stars` | `max` |
| `cancel`（再次点击清零） | `clearable` |
| `readonly` | 同名（另有 `aria-readonly`） |
| `disabled` | 同名 |
| 图标由模板 / 样式槽决定 | 内建 `star` 语义图标，可用 `provideIconOverrides()` 替换 |

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档随内容排布（`inline-flex`），整行宽度由使用方容器决定，无专属窄屏规则（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 星级图标取 `--caomei-rating-icon-size`（按 `size` 档映射字号 token），`data-density="touch"` 下随档位放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 命中区：整星与半星模式（`step=0.5` 每颗星一个指针目标）在所有尺寸档与触摸密度下均由默认间距与不可见命中区满足 24×24；半星星间距由原先的 `--caomei-space-1` 改为与整星相同的自动补足（`md` 由 4px 变为 9px，评分行宽相应增加）。

<ComponentApi name="rating" />
