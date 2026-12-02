# 待办归档深度分片：Phase 46

> 迁出自 [todo-archive.md](../todo-archive.md) 主窗口（2026-12-03 Phase 51 归档批次；机械迁移：相对链接深度按目录层级调整，正文不改写）。

## Phase 46：依赖治理与新组件第三批（**2026-11-29 完成并归档；`1.5.0` 发布收口于归档后按用户授权执行**）

- 时间：2026-11-27 用户就[第三十一轮范围评估](../../design/governance/2026-11-27-next-stage-scope-evaluation-31.md) 裁定 D1 = B 且备注「A + B」、D2 / D4 / D5 同批后登记；2026-11-29 完成并归档。登记时点 **7 条主线 / 20 条原子条目**，执行期 M1（可选 peer 结构改进 2 条）按用户 2026-11-29 裁定移出至 [Backlog](../backlog.md) §1.6，**归档口径 6 条主线 / 18 条原子条目**（构成对账 2 + 2 + 4 + 4 + 4 + 2 = 18）。
- 范围与授权：许可证策略门禁 2 / 版本升级影响面 2 / 浮层与文档收口 4 / Editable·TagGroup 4 / TreeVirtualizer·Picker 4 / Sticky 2；本阶段登记为不发布，`1.5.0` 发布收口在归档后按用户授权单独执行。范围与验收口径的唯一载体见 [Phase 46 登记批次](../../design/governance/2026-11-27-phase46-registration.md) §2。
- 非目标：发布（登记时点）、RTL / 国际化二期、真机验收、`xl` 断点、DataTable 虚拟滚动、Form rules、破坏性 API、自动发布。

### M2 许可证策略门禁（2 条）

- **M2-1 SPDX 判定与测试**（`4daad4aa`）：新增 `scripts/governance/license-policy.mjs`（tokenize / 解析 / 阻断-告警-通过三档、`OR` 最宽松 `AND` 最严格、未识别 fail-closed、`EXTRA_ALLOWED_LICENSES` 优先放行），`check-licenses` 接入策略层并把「缺 `license` 字段」由 warning 收紧为 error；36 + 4 例测试。RG `standard` `Pass`。
- **M2-2 规范与发布口径**（`4daad4aa`）：安全规范 §6 改写为可执行门禁入口，发布指南中英同步分档与放行清单路径。

### M3 版本升级影响面评估（2 条）

- **M3-1 消费方可见变化清单**（`29535173`）：新增 `scripts/release/diff-consumer-impact.mjs`（复用 `gen-component-meta` 的 SFC 抽取，含 props 默认值；输出组件 / props / events / slots、`--caomei-*` 变量与类名增删），以 1.3.0 → 1.4.0 历史差分回放断言；裁定 `check:api-surface` 不并入自动门禁。RG `standard` `Pass`。
- **M3-2 下游回归接入与文档**（`9467a2fe`）：`Downstream Compat` 矩阵增补 `critical-command` / `visual-command` 与两个条件步骤（momei 全覆盖、caomei-auth 仅视觉、dependfix 均未覆盖并登记风险），发布指南 §10 / §10.1 中英改为「清单 + 回归」流程，新增矩阵结构契约测试（4 例）。RG `standard` `Pass`。

### M4 浮层与文档收口（4 条）

- **M4-1 Cascader 面板改 TreeSelect 口径**（`1d8921ec`）：面板规则迁入命名空间化非 scoped 块，新增 `cascader-panel.e2e.ts` 几何守卫（修复前 padding 12px → 修复后 4px，成对证据）。RG `standard` `Pass`。
- **M4-2 浮层 `inert` 首击语义**（`d7ce032b`）：共享模块在 `pointerdown` 的 `window` 捕获阶段取真实目标并补派一次 `click`，非模态浮层一次点击即激活、模态浮层保持「只关闭不激活」；a11y 与 4 个浮层 E2E 回归绿。RG `standard` `Pass`。
- **M4-3 英文总览镜像列表对齐**（`53782fed`）：英文「Chinese documentation」列表按中文总览重建（64 → 86 项），`check-components-overview` 扩展为两侧镜像对账。RG `standard` `Pass`。
- **M4-4 Phase 39 归档块补节与守卫**（`252fde87`）：新增 `check-archive-sections.mjs`（6 项必填、17 例单测）并接入 `governance:check`，Phase 39 归档块补「未覆盖边界」。RG `standard` `Pass`。

### M5 Editable 与 TagGroup（4 条）

- **M5-1 Editable 实现与测试**（`016ce826`）：`CaomeiEditable` 及 Area / Preview / Input / 三个触发器共 7 个部件，`defineModel` 受控值、根节点 `data-disabled`，10 例单测。RG `standard` `Pass`。
- **M5-2 Editable 文档与 E2E**（`d34e5107`）：中英组件页 + 双语示例 4 + 5 个登记面 + 导出 / Nuxt / a11y 夹具，`editable.e2e.ts` 6 例。RG `standard` `Pass`。
- **M5-3 TagGroup 实现与测试**（`e4c367ae`）：`CaomeiTagGroup` 及 Item / ItemText / ItemDelete，`remove` 由根节点接住并逐值派发，删除触发器两档可访问名；8 例单测。RG `standard` `Pass`。
- **M5-4 TagGroup 文档与 E2E**（`d0b7b6d0`）：中英组件页 + 双语示例 4 + 5 个登记面 + 夹具，`tag-group.e2e.ts` 5 例。RG `standard` `Pass`。

### M6 TreeVirtualizer 与 Picker（4 条）

- **M6-1 TreeVirtualizer 实现与测试**（`433178b7`）：根节点即固定高度滚动容器 + Reka `TreeVirtualizer`，5 例单测（渲染窗口上界、虚拟层高度随展开折叠）。RG `standard` `Pass`。
- **M6-2 TreeVirtualizer 文档与 E2E**（`55103619`）：中英组件页 + 双语示例 4 + 5 个登记面，`tree-virtualizer.e2e.ts` 5 例。RG `standard` `Pass`。
- **M6-3 Picker 实现与测试**（`24f2b71f`）：抽出 `use-wheel-column`（吸附 / 动量收敛 / 程序化对齐忽略窗口 / 键盘）供时间轮与新组件复用，`CaomeiPicker` + `PickerColumn`，11 例单测。RG `standard` `Pass`。
- **M6-4 Picker 文档与 E2E**（`1de4270a`）：中英组件页 + 双语示例 4 + 5 个登记面，`picker.e2e.ts` 5 例。RG `standard` `Pass`。

### M7 Sticky（2 条）

- **M7-1 实现与测试**（`4beb3dcd`）：原生 `position: sticky`，以滚动容器内容区顶边为判定基准，`data-stuck` / `data-constrained` + `change` 事件；7 例单测。RG `standard` `Pass`。
- **M7-2 文档与 E2E**（`8a04c4a2`）：中英组件页 + 双语示例 4 + 5 个登记面，`sticky.e2e.ts` 4 例。RG `standard` `Pass`。

### 阶段总结

- **6 条主线 / 18 条原子条目全部交付**；M1 按用户裁定移出至 Backlog。质量门：`pnpm test` 223 文件 / 4096 例；`typecheck` / `typecheck:docs` / `lint:check`（`--max-warnings 0`）/ `lint:css:check` / `lint:md:check` / `build` / `check:build`（24 exports）/ `check:resolver` / `check:nuxt` / `governance:check` / `docs:check` 全绿；目标 E2E（desktop）cascader 3 / first-click 3 / editable 6 / tag-group 5 / tree-virtualizer 5 / picker 5 / sticky 4 全通过；PR #80 CI 全绿后以 merge commit `bfe0f884` 合入。
- **Review Gate**：登记 R1~R3 `Pass`（见登记批次 §6）；逐条 RG 见各条目的 `artifacts/review-gate/2026-11-2*-phase46-*.md`，本次归档批次另见 [Phase 46 归档批次](../../design/governance/2026-11-29-phase46-archive.md) §5。
- **发布**：本阶段登记为不发布；归档后按用户 2026-11-29 授权执行 `1.5.0` 发布收口（`release.yml`）。

### 未覆盖边界

- **可选 peer（chart / editor）未改造**：`qrcode` 一族已随 `1.5.0` 改为直接依赖并机检摇树（`check:qrcode-treeshake`）；`vue-echarts` + `echarts`、`md-editor-v3` 两族仍在 Backlog 等裁定。
- **`1.5.0` 产物不含发布后修正**：若发布后发现缺陷，按下一 patch 处理，不回改 tag。
- **E2E 仅 desktop 档**：本阶段新增 5 个组件的触屏语义（拖拽 / 惯性滚动 / 长按）未在 mobile / tablet 档取证。
- **真实设备**：iOS `dvh`、触摸滚动惯性、OTP 自动填充维持既有「未执行」状态。
- **虚拟化的静态审计缺口**：`TreeVirtualizer` 在无布局引擎环境下不渲染行，axe 的 `aria-required-children` 以环境限制例外登记，仅由真实浏览器 E2E 覆盖。

### 遗留与后续候选

- **M1 可选 peer 结构改进（chart / editor）**：见 [Backlog](../backlog.md) §1.6，含 A / B / C 三案与「建议 C」。
- **体积优化**：`qrcode` 可直接依赖后仍有体积优化空间（`uqr` 约 −55% gzip），属独立候选。
- **PR #80 分批复核**：27 个提交 / 6 条主线体量较大，建议按主线复核（已合并，供追溯）。
- 其余条件触发候选见 [Backlog](../backlog.md)；启动需用户明确授权。

