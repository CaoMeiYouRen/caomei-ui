# Cascader 级联选择

级联选择用于从多级树形选项中选择一条路径，常见于省 / 市 / 区与组织层级。`v-model` 保存从根到叶的完整值路径。

## 基础用法

`options` 是带 `children` 的选项树；点击有子级的条目会展开下一列，点击叶子提交完整路径并关闭面板。

<demo
    vue="../examples/cascader/basic.vue"
    ssg="true"
/>

## 行为

- `changeOnSelect`（默认 `false`）为真时，点击仍有子级的父节点也会立即提交当前路径。
- `clearable`（默认 `true`）在有值时显示清除按钮；清除后模型为空数组。
- `separator`（默认 ` / `）控制触发器上路径文案的连接符。
- `disabled` 禁用触发器与清除按钮；单个选项的 `disabled` 只阻止该节点。
- 面板宽度随列内容收缩，不再按触发器的 `min-width` 撑满：悬停高亮铺满整列，右侧不留不可命中的空白；列宽由 `--caomei-cascader-column-min-width`（默认 `10rem`）与 `--caomei-cascader-column-max-width`（默认 `16rem`）控制，超长文案在列内省略；面板上限为 `min(40rem, 可用宽)`，列容器在此基础上扣除面板内边距与边框；列和达上限时在列容器内横向滚动，面板自身不出现横向裁剪。

## 受控与数据

- `v-model` 为值路径数组；空数组或 `null` 表示未选择。
- 组件不修改 `options`；按值路径解析展示文案，任一级缺失时按未选择处理。
- 值类型与 `Select` 一致，仅接受 `string | number`。

## 无障碍

- 触发器是原生 `button`，带 `aria-expanded`；可用 `label` 命名，组件会把 `label` 与当前可见文案（占位或已选路径）合并为 `aria-label`，满足 Label in Name（WCAG 2.5.3）。
- 面板每列是 `role="listbox"`，条目是 `role="option"` 并带 `aria-selected` / `aria-disabled`；可用 Enter / Space 选择。
- 清除按钮是独立按钮，带可访问名；不与触发器嵌套。

## 与 Select 的边界

- 只有**两级及以上**的层级选择才用 Cascader；单层选项请用 `Select`。
- 需要搜索过滤、远程加载或虚拟滚动时另行评估，当前版本不内置。

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-cascader-column-min-width` | `10rem` | 每列最小宽度 |
| `--caomei-cascader-column-max-width` | `16rem` | 每列最大宽度；超长文案在列内省略 |

## 移动端适配

- 320 / 390 / 768 三档一致：列容器上限为 `min(40rem, 可用宽)` 扣除面板内边距与边框后横向可滚，面板随可用宽收敛（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 级联列不折行改写：超出部分在列容器内横向滚动，列宽不被压到不可读；面板整体仍落在视口内。
- 已知边界：`80vw` 与 popper 可用宽取更严者，极窄屏下列数多时依赖横向滚动。

<ComponentApi name="cascader" />
