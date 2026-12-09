# Phase 60 M3-2 治理小项回写（RG-PS13 / RG-PS14 / beta 跟踪）（2026-12-09）

- 范围：把 Phase 59 遗留的三项治理小项落到载体——RG-PS13（实现类条目默认文件面注记）、RG-PS14（`menu.item.checked-indicator` 采样锚点耦合、注释失真、扩面交付记录缺席）、beta 发布插件转正跟踪复核。
- 依据：Phase 59 归档遗留（[Phase 59 归档批次](./2026-12-09-phase59-archive.md) §遗留）、[第四十四轮范围评估](./2026-12-09-next-stage-scope-evaluation-44.md) C5 / C6 / C6b、[Phase 60 登记批次](./2026-12-09-phase60-registration.md) §2 M3-2。

## 1. RG-PS13 实现类条目默认文件面注记

- 载体：[规划规范 §5.1](../../standards/planning.md#_5-1-条目字段与提交-审计粒度) 新增一条——实现类条目（组件新增 / 修复、测试补强）的「文件面」默认写 `src/components/<name>/**` 与对应文档页，不逐文件枚举；超出默认集（跨组件、`src/index.ts` 导出、`src/locale/*`、`test/capture/**`、依赖 / 构建配置）须在条目行显式追加；粒度与评审按「默认集 + 追加集」计。
- 复算：`pnpm check:standards-redundant:strict` → 0 处命中。

## 2. RG-PS14 采样锚点与承载

### 2.1 锚点去 `svg` 耦合

- 变更：`menu.item.checked-indicator` 的选择器由 `.caomei-dropdown-menu__item[aria-checked="true"] .caomei-dropdown-menu__indicator svg` 改为 `... .caomei-dropdown-menu__indicator > [data-state="checked"]`（Reka 的单选指示器节点），属性仍为 `width / height / color`。
- 理由：原锚点把 `CaomeiIcon` 的具体渲染实现（`<svg>`）写进基线契约；改锚后换 svg 图标或换图标组件不改变读数（换字体字形会改变 `width`），而**指示器未渲染**（选中态接线断开）时选择器不命中，`capture.mjs` 记 `__missing` 并触发受检面不变量——判别力保留。`height` 读数是指示器节点的行盒高度，不反映图标纵向尺寸；图标尺寸由 `width` 守护。
- 契约变更（有意的基线变化）：`height` 由 `14px`（svg 的 1em）变为 `19.5938px`（指示器节点的行盒高度），`width` / `color` 不变；`capturedAt` 随重冻结更新，`chromiumVersion` 保持 `159.0.8154.6`。
- 复算与判别力：
  - `node test/capture/capture.mjs --freeze` → 408 项写入；随后 `node test/capture/capture.mjs` → `0 差异：408 项`；
  - 负向对照（`CAOMEI_SRC` 指向移除 `DropdownMenuItemIndicator` + `CaomeiIcon` 的变异副本）→ `受检面不变量失败：选择器未命中 1 项（menu.item.checked-indicator）`，采集拒绝写入；
  - `npx vitest run test/capture/capture.test.mjs` → 23 passed（键预算 398 → 408 属 Phase 59 M4-1 的扩面时点值；本条不增减键集合）。

### 2.2 注释失真

- `test/capture/panel-item-samples.mjs` 头注释改为「逐样本各展开一次面板，先按需预置悬停再读取样式，覆盖 `[data-highlighted]` 与 `[aria-checked]` / `[data-state="checked"]`」。
- `test/capture/capture.mjs` 循环注释由「展开一次菜单，先测高亮态再测选中态」改为「逐样本各展开一次面板（每样本独立开合），先按需悬停再读样式」。

### 2.3 扩面交付记录（补 Phase 59 M4-1）

| 项 | 内容 |
| :--- | :--- |
| 扩入面 | 共 10 键：`menu.item.highlighted`、`menu.item.checked-indicator`、`select.item.highlighted` / `select.item.checked`、`multi-select.item.highlighted` / `multi-select.item.checked`、`combobox.item.highlighted` / `combobox.item.checked`、`auto-complete.item.highlighted` / `auto-complete.item.checked`。除 `menu.item.checked-indicator` 采指示器 `width` / `height` / `color` 外，其余采 `[data-highlighted]` / `[data-state="checked"]` 的 `background-color` / `color` |
| 夹具面 | `test/capture/fixture/app.vue` 的 `panel:dropdown-states` / `panel:select` / `panel:multi-select` / `panel:combobox` / `panel:auto-complete` 用例 |
| 未纳入面 | ① 选中项的 `border-color` / `outline` 未采（当前选中态无描边规则）；② 指示器与文字的间距、指示器显隐过渡未采（属动效面）；③ `dropdown-menu` 复选框项（`checkbox-item`）的选中态未采（夹具未含复选菜单）；④ 键盘导航高亮（`data-highlighted` 的指针预置 vs 键盘预置差异）只取指针路径 |
| 计数口径 | 采样键 408 项；本条不改变键集合，只改一个键的选择器与读数 |

## 3. beta 发布插件转正跟踪复核

- 复核时点：2026-12-09。
- 寄存器读数（`npm view <pkg> dist-tags --json`）：
  - `@semantic-release/commit-analyzer` → `beta: 14.0.0-beta.5`、`latest: 13.0.1`；
  - `@semantic-release/release-notes-generator` → `beta: 15.0.0-beta.4`、`latest: 14.1.1`。
- 结论：两插件仍无 stable（`latest` 仍低于实际生效 beta 主版本），转正跟踪**维持延后**；Backlog §1.6 行回填本次复核日期与版本读数，复算主判据为 `npm view <pkg> dist-tags --json`（两包各一次），`semantic-release --dry-run`（固定提交集）仅作辅证。

## 4. 非目标

- 不实现传输 / 组件行为变更；不删除 `test/capture` 既有采样键；不改发布配置与工作流；不予 `1.7.0` 发布面引入新门禁。

## Review Gate

- R1（audit-depth `standard`）：**Reject**。blocker 2（记录 §1 链接层级错误致 `docs:check:links` 失败；扩面交付记录漏 `auto-complete` 两键与 `panel:auto-complete` 夹具）；warning 2（键预算 398 → 408、全称断言过宽）。
- R2（delta 复审，`quick`）：**Pass**。链接改 `../../standards/planning.md`，扩面改 10 键逐项枚举，键预算与断言措辞修正。
