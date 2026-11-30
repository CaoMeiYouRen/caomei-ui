# Phase 48 M1：门禁既有红点清理

> 时间：2026-11-30
> 触发：[Phase 48 登记批次](./2026-11-30-phase48-registration.md) §2 的 M1-1 ~ M1-4（D2 = 全部 4 条门禁红点）。
> 性质：**批次治理记录**。逐条目记录根因判定、处置方式与取证读数；`todo.md` 只保留状态。

本记录只承载**根因与处置**。四条红点均在 Phase 47 归档时登记为「既有红点、不在归档批次内自动升级」，本批次逐条归因后收口。

## 1. M1-1 `hit-target` RadioButton 命中区

### 1.1 现象

`test/e2e/hit-target.e2e.ts` 在 desktop 档失败，报：

```text
caomei-hit-target caomei-radio-button #0：视觉盒 68×20 超过 18px（命中区应不可见）
```

同一次运行还暴露出同源问题：P2 族 `Breadcrumb 链接`（28×20 / 56×20）与 `DataTable 排序按钮`（46×20）同样被判违规。

### 1.2 根因

探针把「控件盒的 18px 上限」套用到了**复合宿主**上。三者的命中区宿主都不是控件本体，而是含文本的根节点：

- RadioButton 根 = 指示器（18×18）+ 标签文本，宽随文本、高取标签的行盒；
- Breadcrumb 链接与 DataTable 排序按钮的宽高都由表头 / 链接文本的内容行盒决定。

文本行盒取 `line-height: normal`，随浏览器与字体解析变化（本环境 14px 文本为 20px）。因此 18px 上限对这三类宿主**不存在可成立的字面契约**：它既不是控件尺寸，也不是布局契约，任何字体度量变化都会把它打红。取证：`src/components/radio-group/radio-button.vue` 自基线冻结（`8b2583b3`）后无尺寸改动，指示器仍为 18×18（采集装置的 `hit-form.radio-indicator` 键未漂移），仅复合宿主的行盒高度读到 20px。

> 结论：**不是源码回归，是探针口径错误**（登记条目允许「调整探针口径」）。

补一条对账：冻结基线时该键读到 18px，当前环境读到 20px。差异来自**运行环境字体度量**（`--caomei-font-sans: system-ui`，14px 文本的 `line-height: normal` 解析值不同），不是组件样式变更；基线是否按当前环境重冻结由 **M1-3** 收口（见 §3）。

### 1.3 处置

`test/e2e/helpers/hit-target.ts` 引入 `COMPOSITE_HOST` 判据：

- 复合宿主只要求「宿主短边 < 24px」——命中区必须是**不可见扩展**，而不是把视觉盒放大到命中区尺寸；
- 控件盒族（Checkbox 18 / Switch 22 / Slider 18 / ColorPicker 滑柄 18 / P0 清除按钮）保持原固定上限，继续锁定控件本体未被放大；
- RadioButton 的根、Breadcrumb 链接、DataTable 排序按钮改用 `COMPOSITE_HOST`；
- 新增负向对照：程序化插入 68×24 命中区宿主，`COMPOSITE_HOST` 口径必须报「宿主短边」违规（否则新分支失去判别力）。原有「20px 普通按钮不通过探针」对照保留。

控件本体的 18px 契约由采集装置的 `hit-form.radio-indicator` 锁定；根节点视觉盒由采集装置 `hit-form.radio` 与 `test:visual` 兜底。常驻用例「P1 目标是不可见扩展：宿主短边仍 < 24px」与新口径**同源**，不构成第二道锁（若需第二道锁，应在 P1 用例内显式断言指示器 18×18）。

### 1.4 取证

- `pnpm exec playwright test test/e2e/hit-target.e2e.ts`：mobile / tablet / desktop 三档各 **8 passed**。
- 负向对照（复合宿主 24px 高、20px 普通按钮）两例均通过。

## 2. M1-2 `responsive` 极矮视口面板边界

### 2.1 现象

`test/e2e/responsive.e2e.ts`「极矮视口下面板收敛到可用高且内容可纵向滚动可达」在 mobile 档失败：

```text
探针视口下未触发可用高上限（面板高 269 ≥ 内容高 269），本用例失去判别力
```

### 2.2 根因

探针口径而非组件缺陷。用例在验收视口（390×844）量得日期面板自然内容高 269px，随后把视口压到 420px 再打开面板，期望 Reka 写入的可用高上限生效。但「可用高」取决于触发器在视口中的位置与面板翻转方向：

- 触发器被滚到顶端时，面板向下展开，下方可用高约 `420 − 触发器行高 − 偏移 ≈ 380px`，大于 269px，上限不生效；
- 触发器靠下时面板向上展开，可用高被压到 ~186px，上限生效。

同一 420px 探针高下实测过两种结果：mobile 档读到 capped = 269（未触发，红），tablet / desktop 档读到 capped = 186（触发，绿）——差别就在触发器滚动位置与面板翻转方向。

### 2.3 处置

`SHORT_PROBE_HEIGHT` 由 420 改为 **240**。判据：日期面板自然高约 269px；240px 视口下无论面板向哪一侧翻转，最大可用高（视口 − 触发器行高 − 偏移）都显著小于 269px，上限必然生效，用例判别力不再依赖滚动位置。断言本身不改（`capped.height < contentHeight` + 视口内 + 纵向滚动可达）。

### 2.4 取证

- 修复前：mobile 档 `capped 269 ≥ content 269` 失败。
- 修复后：mobile / tablet / desktop 三档各 **1 passed**；探针读数（`capped`）三档均 < 269，`overflow-y: auto` 且 `scrollHeight > clientHeight`（滚动降级通道仍被覆盖）。
