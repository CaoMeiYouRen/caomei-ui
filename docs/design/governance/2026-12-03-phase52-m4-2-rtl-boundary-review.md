# Phase 52 M4-2：RTL 边界复核

> 时间：2026-12-03
> 性质：**只评估不实现**。复核 RTL 影响面（`dir` 贯通、物理方向属性、图标镜像、回归基线）与触发条件，维持或改判「不随二期」的结论。
> 上游：[国际化、组件缺口与移动端调研](./2026-11-18-i18n-component-and-mobile-research.md) §3.4；[Backlog §1.4](../../plan/backlog.md) 的 RTL 行。

## 1. 现状读数（2026-12-03）

| 面 | 读数 | 复算 |
| :--- | :--- | :--- |
| `dir` 贯通 | `ConfigProvider` 只接受 `locale` / `messages`，无 `dir`；库内无 `documentElement.dir` / `lang` 联动 | `rg -n "dir" src/components/config-provider` 无命中 |
| 物理方向属性 | **97 行 / 37 个组件文件**（`left` / `right` / `padding-*` / `margin-*` / `border-*` / `text-align`） | `rg -n "\b(left\|right)\s*:\|padding-(left\|right)\|margin-(left\|right)\|border-(left\|right)\|text-align:\s*(left\|right)\|inset-(left\|right)" src/components --glob '*.vue' --glob '*.ts'` |
| 逻辑属性 | **58 行**（`padding-inline` / `margin-inline` / `inset-inline` / `border-inline` / `text-align: start\|end`） | 同上命令的逻辑属性分支 |
| 热点文件 | `data-table` 10、`toast` 7、`drawer` 6、`carousel` 6、`tour` 5、`cascader` 4 | 按文件计数排序 |
| 方向性图标 | **26 处 / 14 个文件**（`ChevronLeft/Right`、`ArrowLeft/Right`、`Chevrons*`） | `rg -n "ChevronLeft\|ChevronRight\|ArrowLeft\|ArrowRight\|ChevronsLeft\|ChevronsRight" src/components` |
| 语言集 | 现有 10 门全为 LTR，无 RTL 语种 | `src/locale/index.ts` |
| 回归基线 | E2E / 视觉基线 / 捕获基线均无 `dir="rtl"` 档 | `playwright*.config.ts`、`test/capture/` |

> 与 2026-11-18 调研的差异：当时记录「18 个组件文件出现物理方向属性、逻辑属性 31 行」；两个月内新增 `PinchZoom` / `SwipeAction` / `DragSort` / `Tour` / `Splitter` 等组件，读数升至 **97 行 / 37 文件**、逻辑属性 **58 行**。RTL 成本随组件数增长，不是一次性的样式改写。

## 2. 影响面逐项

### 2.1 `dir` 贯通

- 需要三层：① `CaomeiConfigProvider` 新增 `dir?: 'ltr' | 'rtl'`（或只读 `documentElement.dir`）；② 提供 `useDirection()`，让浮层定位、图标、布局消费；③ SSR / Nuxt 下 `dir` 与 `lang` 的注入次序（服务端渲染前确定，避免 hydration 闪烁）。
- 这是**公共 API 增量**（新 prop + 新 composable），不是样式修补；`dir` 未贯通时，仅把页面改成 `dir="rtl"` 会让物理属性与图标继续朝 LTR 方向。

### 2.2 物理方向属性

- 97 行分布在 37 个文件，热点是 `DataTable`（列宽手柄、粘性列、排序图标）、`Toast`（`left/right` 定位）、`Drawer`（左右抽屉）、`Carousel`（前后按钮）、`Tour`（目标定位）。
- 其中一部分**不是**可机械替换的逻辑属性：`transform: translateX`、滚动方向、拖拽 / 手势方向、`scrollLeft` 计算需要按方向分支（`DragSort` / `SwipeAction` / `PinchZoom` / 虚拟列表）。
- 机械替换的风险：`inset-inline-start` 与 `left` 在**绝对定位 + 百分比**下的包含块差异、`border-inline-start` 与 `border-left` 在圆角拼接中的差异，必须逐组件回归，不能全仓 `sed`。

### 2.3 图标镜像

- 26 处方向性图标 / 14 个文件：日历前后翻页、分页首末页、Carousel、Cascader、Tree / TreeSelect 展开、NavBar 返回、Transfer 箭头等。
- 需要区分「方向性图标」（镜像）与「非方向性图标」（不镜像，如播放 / 暂停）；当前没有统一图标层，逐处加 `dir` 判断会散落。
- 推荐形态（未来实现时）：在组件内用逻辑图标名（`start/end`）而不是 `left/right`，由图标层按 `dir` 选择 `ChevronLeft/Right`；不要在模板里散落三元表达式。

### 2.4 回归基线

- E2E 需新增 `dir="rtl"` 档（至少 mobile / desktop 两档）覆盖：浮层碰撞避让、抽屉方向、表格粘性列、图标方向、滚动锁补偿。
- 视觉基线需新增 RTL 截图（否则 RTL 改动不可见）；`capture:styles` 的声明式采样不含 `dir` 变化，无法替代。
- 现无任何 RTL 用例，首次实现要同时建 3 条基线，成本与「再加几门 LTR」不同量级。

## 3. 三条判定

| 维度 | 结论 |
| :--- | :--- |
| 触屏 / 桌面不可用 | **未命中**：现有 10 门全 LTR，下游未出现 RTL 语种页面或用户反馈 |
| 无现成替代 | **不成立**：使用方可自行设置 `dir` + 覆盖样式，但库内组件会方向错乱，属「部分可用」而非「不可替代」 |
| 复用面 | **0 个页面**：三仓（`caomei-auth` / `momei` / `dependfix`）与 caomei-todo 均无 RTL 需求证据 |

## 4. 维护「不随二期」的结论

- 二期 7 门语言均为 LTR，**不引入 RTL**；RTL 语种不计入语言数量下限（沿用 2026-11-18 裁定）。
- 触发条件（任一）：
  1. 出现 RTL 语种（`ar` / `he` / `fa` / `ur`）的下游需求或用户反馈；
  2. 用户裁定单独立项 RTL 专项。
- 立项时的最小范围（供将来估时，不构成承诺）：
  - `CaomeiConfigProvider` 的 `dir` + `useDirection()`；
  - 37 个组件的物理属性逐项改逻辑属性，手势 / 滚动 / 粘性列按方向分支；
  - 26 处方向图标统一到逻辑图标名；
  - E2E 两档 + 视觉基线；预计 15–25 文件 / 5–8 人日（不含视觉基线重冻结）。
- 不做「半套 RTL」：只改 `dir` 不改图标与物理属性会让界面方向不一致，比不支持更糟。

## 5. 回填

- [Backlog](../../plan/backlog.md) §1.4 RTL 行补本记录链接与「`dir` 未贯通 / 97 行物理属性 / 26 处方向图标 / 无 RTL 基线」读数；维持延后。
- 本阶段不新增 `dir`、不改组件方向属性、不新增 RTL 基线。

## 6. 复算

```bash
# 物理方向属性（行数）
rg -n "\b(left|right)\s*:|padding-(left|right)|margin-(left|right)|border-(left|right)|text-align:\s*(left|right)|inset-(left|right)" \
  src/components --glob '*.vue' --glob '*.ts' | rg -v '\.test\.' | wc -l
# 逻辑属性（行数）
rg -n "padding-inline|margin-inline|inset-inline|border-inline|text-align:\s*(start|end)" \
  src/components --glob '*.vue' --glob '*.ts' | rg -v '\.test\.' | wc -l
# 方向性图标
rg -n "ChevronLeft|ChevronRight|ArrowLeft|ArrowRight|ChevronsLeft|ChevronsRight" src/components | rg -v '\.test\.' | wc -l
```
