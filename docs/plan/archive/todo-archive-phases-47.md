# 待办归档深度分片：Phase 47

> 迁出自 [todo-archive.md](../todo-archive.md) 主窗口（2026-12-03 Phase 52 归档批次；机械迁移：相对链接深度按目录层级调整，正文不改写）。

## Phase 47：门禁收口、可选 peer 内核注入与两个新功能（**2026-11-30 完成并归档；本阶段不发布**）

- 时间：2026-11-29 用户就[第三十二轮范围评估](../../design/governance/2026-11-29-next-stage-scope-evaluation-32.md) §5 裁定 **D1 = C（混合案）**、**D2 = D2-C（内核注入）**、**D3 = `Collapsible` + `DatePicker` 月 / 年范围**、**D4 = PR 门禁只纳入交互族 spec**；D5 默认落定（本阶段不发布）。2026-11-30 完成并归档（用户指令「开始归档」）。
- 范围与授权：**6 条主线 / 13 条原子条目**（构成对账 2 + 2 + 3 + 2 + 2 + 2 = 13）；范围与验收口径的唯一载体见 [Phase 47 登记批次](../../design/governance/2026-11-29-phase47-registration.md) §1 / §2；归档批次见 [Phase 47 归档批次](../../design/governance/2026-11-30-phase47-archive.md)。
- 非目标：发布、`Combobox`、RTL / 国际化二期、真机验收、`xl` 断点、DataTable 虚拟滚动、Form rules、破坏性 API（不采用子路径入口）、Tailwind / UnoCSS、自动发布、修改下游仓库、新增运行时依赖。

### M1 PR 门禁纳入交互 E2E（2 条）

- **M1-1 门禁划面与时长预算**（`f759138c`）：81 个 E2E spec 按浮层 / 表单 / 数据展示 / 布局与视觉四族划分（22 + 13 + 17 + 29 = 81），产出三并行 job 矩阵与 25 min 预算；三族 desktop 实测 198 s / 101 s / 104 s。RG `quick` `Pass`。
- **M1-2 接线与负向对照**（`049c1031`）：`test.yml` 新增 `Interactive E2E (overlay / form / data-display)` 三个 desktop 档 job，`mergify.yml` 同步三条 check-success；修复 `shell-fixture` 宽度、内联 ColorPicker 视口与 HoverCard 聚焦偶发；负向对照 2 failed 留痕后恢复，交互族全量 233 passed / 1 skipped。RG `standard` `Pass`。

### M2 Phase 46 新组件移动 / 平板档 E2E（2 条）

- **M2-1 新组件触屏语义用例**（`ced94c8e`）：新增 `touchDrag` 帮助函数（CDP 触摸序列）；Editable / TagGroup / TreeVirtualizer / Picker / Sticky 各 1 条移动与平板档用例，按 `hasTouch` 跳过桌面档。RG `quick` `Pass`。
- **M2-2 跨档矩阵与时长复核**（`c33e6dfa`）：全量 1428 例 / 1395 passed / 15 failed / 18 skipped / **47.6 min**（60 min 上限的 79%）；逐项归属既有红点与负载偶发，给出拆作业 / 分片 / 降档 / 调超时四级分流方案。RG `quick` `Pass`。

### M3 可选 peer 内核注入（3 条）

- **M3-1 内核注入契约与三路径取证**（`3499a716`）：`CaomeiChart` / `CaomeiRichTextEditor` 新增 additive `kernel`，注入优先、缺省回退运行期说明符；错误文案含安装命令；`check:optional-peer` 五路径全部构建成功，浏览器以注入内核与未注入失败占位双向取证。RG `standard` `Pass`。
- **M3-2 chart 族改造与文档**（`3499a716` / `d28d593e`）：图表注入 `VChart` 后画布实际绘制；消费方引入 `vue-echarts/style.css` 与语言包；中英文档、夹具与示例同步，未注入面渲染 `role="alert"` 占位。RG `quick` `Pass`。
- **M3-3 editor 族改造与文档**（`3499a716` / `27e054ac`）：编辑器注入 `MdEditor` + `config`；扩展语言包仍按需加载；中英文档、夹具与示例同步。RG `quick` `Pass`。

### M4 下游 `1.5.0` 复验与回收（2 条）

- **M4-1 下游兼容时窗适配**（`a12fc6f3`）：复核 `--config.minimumReleaseAge=0` + `pnpm_config_minimum_release_age=0` + 两条断言接线；run `46225224941` 三仓 override / 断言均 success。RG `quick` `Pass`。
- **M4-2 三仓复验与回收清单**（`ccf2b530`）：`momei` 关键流 + 视觉 success；`dependfix` / `caomei-auth` typecheck + build success；`caomei-auth` 视觉回归按未覆盖 + 风险登记；逐仓列出 `!important` / `white-space` / `vertical-align` / `:deep()` / `inert` 回收建议（不改下游）。RG `quick` `Pass`。

### M5 `Collapsible`（2 条）

- **M5-1 实现与测试**（`22f6365c`）：封装 Reka `CollapsibleRoot / Trigger / Content`，受控 / 非受控、禁用、卸载、根 `label` 语义；触发器省略不可靠 `aria-controls`，内容 `role="region"` + `aria-labelledby`；11 例单测。RG `standard` `Pass`。
- **M5-2 文档与 E2E**（`82319704`）：中英组件页 + 4 对示例 + 侧栏 / 总览 / 设计 §5 / 画廊登记；`collapsible.e2e.ts` 5 例三档全绿。无新增 locale 键。RG `quick` `Pass`。

### M6 `DatePicker` 月 / 年范围（2 条）

- **M6-1 实现与测试**（`19f10d08`）：`selectionMode` 新增 `month-range` / `year-range`，模型 `[Date, Date]` 按粒度归一化并排序；半开起点、第二次点击完成、同一周期清空；`showTime` 告警；67 例单测。RG `standard` `Pass`。
- **M6-2 文档与 E2E**（`d8870ea4`）：中英模式表 + 2 对示例；`date-picker-range.e2e.ts` 新增 3 例，三档 21 例全绿。RG `quick` `Pass`。

### 阶段总结

- **6 条主线 / 13 条原子条目全部交付**。质量门：`pnpm verify` exit 0；交互族 52 spec desktop 237 passed / 5 skipped；Collapsible 15 / 15；DatePicker 区间 21 / 21；`check:optional-peer` 五路径 success；CI run `46333547476` 全绿。
- **Review Gate**：逐条 RG `Pass`（本地 `artifacts/review-gate/2026-11-30-phase47-*.md`）；归档批次 RG 见 [Phase 47 归档批次](../../design/governance/2026-11-30-phase47-archive.md) §8。
- **发布**：本阶段不发布；2026-11-30 发布口径收紧为周更 + 最小间隔 5 天 + 仅周末决策 + 发包前最终授权。

### 未覆盖边界

- **全量 E2E 既有红点**：`hit-target` RadioButton 命中区与 `responsive` 极矮视口边界；`capture:styles` `hit-form.radio` 高度 18 → 20 漂移；画廊 Popconfirm 根类名断言失败。均与 Phase 47 无关，未自动升级。
- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充仍无真机执行。
- **下游**：`caomei-auth` 视觉回归在 CI 内不可覆盖；`dependfix` 关键流 / 视觉未覆盖。
- **内核注入**：webpack / esbuild-only 消费方未复验；图表非内置语言需消费方注册。

### 遗留与后续候选

- 门禁红点清理（hit-target / responsive / capture:styles / gallery Popconfirm）建议单独立项。
- 发布等待 2026-12-05 / 06 周末窗口并由用户最终授权；安全更新例外同样须授权。
- 其余候选见 [Backlog](../backlog.md)。
