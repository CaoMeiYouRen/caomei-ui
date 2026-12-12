# Phase 63 M3-1：焦点采样面扩面

- **时间**：2026-12-12
- **条目**：Phase 63 M3-1（焦点采样面扩面）
- **性质**：回归装置扩面 + 基线重冻结（D4 授权）
- **输入**：[Phase 61 M1-1 §5.5](./2026-12-10-phase61-m1-1-downstream-visual-feedback.md)（焦点采样面扩面）；既有 `test/contracts/focus-ring-consumption.test.ts`

## 1. 扩面内容

`test/capture/capture.mjs` 新增 `FOCUS_RING_SAMPLES`（8 条），逐条对应夹具 `[data-cap="focus-ring:<name>"]`，强制 CDP `:focus-visible` 后读取 `outline-color` / `outline-style` / `outline-width` / `outline-offset`。

| 采样键 | 组件目录 | 目标元素 | 冻结读数（offset） |
| :--- | :--- | :--- | :-: |
| `focus-ring.paginator` | paginator | `.caomei-paginator__control` | 2px |
| `focus-ring.tabs` | tabs | `.caomei-tabs__trigger` | -2px |
| `focus-ring.checkbox` | checkbox | `.caomei-checkbox__control` | 2px |
| `focus-ring.switch` | switch | `.caomei-switch` | 2px |
| `focus-ring.slider` | slider | `.caomei-slider__thumb` | 2px |
| `focus-ring.tag` | tag | `.caomei-tag__close` | 1px |
| `focus-ring.toolbar` | toolbar | `.caomei-toolbar__button` | -2px |
| `focus-ring.message` | message | `.caomei-message__close` | 2px（非主色例外，`rgb(75,85,99)`） |

- 采样键预算：**412 → 420**（`test/capture/capture.test.mjs` 的 `DECLARED_KEY_BUDGET`）。
- 冻结：`pnpm capture:styles:freeze` → 420 项；随后 `pnpm capture:styles` → 0 差异（本批提交前复跑）。

## 2. 负向对照（判别力）

- 变异副本：`/root/projects/caomei-ui/.temp/m31-mutant/src`（仓内，`CAOMEI_SRC` 指向），仅把 `paginator.vue` 的焦点环回退偏移 `2px` 改为 `1px`。
- 运行：`CAOMEI_SRC=<mutant>/src pnpm capture:styles` → **1 处差异 / exit 1**：`focus-ring.paginator | outline-offset | 基线=2px | 当前=1px`。
- 结论：新增采样对「偏移写错」有判别力；其它 7 条同批采样未改动，差异隔离到单一变异点。
- 副本仅本地留存（`.temp/` 已被 `.gitignore` 排除），不入库。

## 3. 未纳入面（登记）

| 未纳入 | 原因 |
| :--- | :--- |
| 浮层 / 菜单 / 模态内控件（Dialog / Drawer / DropdownMenu / Popover / Select 面板等） | 需交互开合，静态采样段无法覆盖；交互态由各组件 E2E 的 `:focus-visible` 断言承担 |
| `Image` 预览关闭按钮 | 深底反色例外，保留组件自身颜色钩子；属 `focus-ring-consumption` 契约登记的例外 |
| `box-shadow` 焦点环形态（如 Input 字段 `:focus-within`） | 现有采样以 `outline-*` 为契约；`box-shadow` 由字段状态采样（`state.input.*` 等）承担 |
| 小屏 / 触摸密度下的焦点环 | 媒体查询与密度轴不在 1280×800 单一视口采样面内；由移动端矩阵 E2E 承担 |
| 其余 67 个组件目录 | 本批为**批次抽样**（8 条），非全量；后续批次按同一模式扩面，预算随之上调 |

## 4. 与既有契约的关系

- `test/contracts/focus-ring-consumption.test.ts` 守「组件源码消费 `--caomei-focus-ring-*`」的声明面（含例外白名单）；
- 本批采样守「真实浏览器计算值」；两者互补：源码改了但采样未覆盖时不报错，采样覆盖的 8 条可拦住取值回归。
- `focus-ring.message` 采到非主色（`rgb(75,85,99)`）是有意冻结的例外读数，不得改成主色。

## 5. 边界

- 不改变任何组件样式；不新增运行时依赖。
- 不删除既有采样；预算只增不减（下调需治理记录说明收窄依据）。
