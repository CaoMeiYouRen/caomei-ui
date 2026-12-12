# Phase 63 M2-1：Paginator 根样式层级 / 特异性契约

- **时间**：2026-12-12
- **条目**：Phase 63 M2-1（Paginator 根样式层级 / 特异性契约）
- **性质**：只读复算 + 契约登记；不改组件默认样式
- **输入**：[Phase 61 M1-1 下游视觉反馈](./2026-12-10-phase61-m1-1-downstream-visual-feedback.md) §5.4；Phase 63 登记 §7 风险处置

## 1. 下游用例复算

来源：`momei/pages/admin/snippets/index.vue`（只读）。

| 位置 | 写法 | 目标属性 |
| :--- | :--- | :--- |
| `:80-86` | `<CaomeiPaginator … class="paginator-custom" />` | 根节点宿主类 |
| `:315-319` | `.pagination-wrapper .paginator-custom { background: transparent !important; border: none !important; padding: 0 !important; }` | 背景 / 边框 / 内边距 |

复算结论：

- **根节点从未声明这三个属性**。`v1.5.0` / `v1.6.0` / `v1.7.0` 发布包中 `.caomei-paginator` 规则体只有 `display` / `flex-wrap` / `align-items` / `gap`（见 `caomei-auth/.session/tmp/caomei-ui-eval/v150|v160/package/dist/components/paginator/*.css` 与当前源码）。
- 因此 `!important` 对这三个属性**不承担任何特异性竞争**，属从 PrimeVue 时期沿用的防御写法；宿主类（含宿主 scoped 属性）已能命中组件根。
- 真正需要约束的是：根节点已声明的 4 个结构属性（`display` / `flex-wrap` / `align-items` / `gap`）。其中 `gap` 有公开 token；`display` / `flex-wrap` / `align-items` 是**结构契约**，不承诺可被宿主类无条件覆盖（等特异性下由注入顺序决定）。

## 2. 决策

**登记钩子（方案 1），不改基类特异性。**

- 根节点 class / style / 其余 attrs 的透传即公开钩子：`inheritAttrs: false` + `v-bind="forwardedAttrs"` 落在 `PaginationRoot`（根 `<nav>`）。
- 根已声明的 `gap` 由 `--caomei-paginator-gap` 覆盖；其余结构属性需要改变时用**外层容器**承担（如把 `display: flex` 给包装层），不通过提高宿主选择器特异性硬压。
- 不采用「降特异性」：Vue scoped 会给规则追加 `[data-v-*]`，`:where()` 无法消除该属性选择器的特异性；且结构属性被宿主类意外覆盖会让换行与对齐失稳，收益低于风险。

## 3. 契约

| 项 | 契约 |
| :--- | :--- |
| 根节点 | `<nav class="caomei-paginator">`；宿主传入的 `class` / `style` / `id` / `data-*` 与其余 attrs 全部落在该节点 |
| 根基类声明 | 仅 `display` / `flex-wrap` / `align-items` / `gap` 四项；新增声明必须同步本契约与契约测试 |
| 间距 | `--caomei-paginator-gap`（默认 4px） |
| 其余覆盖钩子 | `--caomei-paginator-*` 见组件页「样式定制」表 |
| 宿主类 | 对根未声明的属性（背景 / 边框 / 内边距 / 外边距等）直接生效，**不需要** `!important` |
| 结构覆盖 | `display` / `flex-wrap` / `align-items` 需要改变时由外层容器承担，不承诺根类覆盖 |

契约测试：`test/contracts/paginator-root-hook.test.ts` 锁定「attrs 落点 + 根声明面」。

## 4. 下游升级指引

- 可删除 `.paginator-custom` 上的三个 `!important`；保留等价声明即可。
- 若下游确需改根 `display` / 换行行为，改用包装层：

```css
.pagination-wrapper { display: flex; align-items: center; }
.pagination-wrapper .caomei-paginator { --caomei-paginator-gap: 6px; }
```

- 本仓不修改 `momei`；升级时按本节复核。

## 5. 落点

| 文件 | 动作 |
| :--- | :--- |
| `test/contracts/paginator-root-hook.test.ts` | 新增：attrs 透传 + 根声明面锁定 |
| `docs/components/paginator.md`、`docs/i18n/en-US/components/paginator.md` | 新增「根节点样式钩子」小节与升级指引 |
| `docs/design/governance/2026-12-12-phase63-m2-1-paginator-root-hook.md` | 本记录 |

## 6. 边界

- 不改 Paginator 源码；不修改下游仓库。
- 不覆盖「每页条数」选择器的内部字段高度适配（Phase 29 既有契约）。
- 组件页「样式定制」表的 9 个变量保持原口径。
