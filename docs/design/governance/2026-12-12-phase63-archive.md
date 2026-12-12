# Phase 63 归档批次（视觉收口与组件能力，`1.8.0` 预备）

- **时间**：2026-12-12 登记并完成
- **授权**：[第四十九轮范围评估](./2026-12-12-next-stage-scope-evaluation-49.md)（D1 = C 混合、D2 = C2 / C3 都纳入、D3 = `1.8.0` 等下一窗口、D4 = 允许重冻结、D5 = 下游只读）
- **登记**：[Phase 63 登记批次](./2026-12-12-phase63-registration.md)
- **发布**：**本阶段不发布** `1.8.0`；`latest` 维持 `1.7.0`

## 1. 交付总览

| 主线 | 原子条目 | 交付 | 提交 |
| :--- | :-: | :-: | :--- |
| M1 Form / FormItem 视觉节奏 | 3 | 3 / 3 | `2ad21581` / `460d29cb` / `c4009554` |
| M2 Paginator / 已披露变量 | 2 | 2 / 2 | `9abf6261` / `508c110a` |
| M3 回归装置（焦点 / Image） | 2 | 2 / 2 | `0e678c79` / `596ed9bc` |
| M4 `ActionSheet` 多档高度 | 3 | 3 / 3 | `60a47643` / `d182183c` / `1802964a` |
| M5 分组虚拟列表 | 3 | 3 / 3 | `cdeb14ce` / `e63ef569` / `8a70a39b` |
| M6 阶段收口与归档 | 1 | 1 / 1 | 本批次 |
| **合计** | **14** | **14 / 14** | — |

## 2. 逐主线交付

### M1 Form / FormItem 视觉节奏

- **M1-1 审计与契约**（`2ad21581`）：复算 `caomei-auth` 7 处覆盖，区分 3 个真缺口（标签行高 / 消息行高 / 消息间距）、3 个已披露变量、1 个宿主布局；契约新增 `--caomei-form-item-label-gap` / `-message-gap` / `-label-line-height` / `-message-line-height`，默认等价现状。
- **M1-2 实现**（`460d29cb`）：容器 `gap` 改分段落 margin，回退链 `label/message-gap → form-item-gap → space-1`；补契约测试 4 例 + 节点顺序用例；中英文档与节奏示例；顺手修复 `backlog.md` 表块缺分隔行（HEAD 既有门禁盲区）。
- **M1-3 复核**（`c4009554`）：`capture:styles` 408 → 412 项（+4 覆盖采样），8 条差异全部归属本次节奏拆分；重冻结后 0 差异；`test:visual` 61 passed；对比度契约 + a11y 120 passed、预设对比度 E2E 3 passed；颜色未改。

### M2 Paginator / 已披露变量

- **M2-1 根样式钩子**（`9abf6261`）：复算 `momei` 3 处 `!important`：根从未声明背景 / 边框 / 内边距，`!important` 非必要；登记「根 class/style 透传 + 根基类四属性声明面 + gap token」，不降特异性；契约测试锁定 attrs 落点与声明面；中英文档补根节点样式钩子。
- **M2-2 集中声明**（`508c110a`）：12 个下游点名钩子中 10 个进 `theme.css`（取值与组件回退等价）；`--caomei-card-bg`（变体相关，实测会把 filled 改白）与 `--caomei-date-picker-max-width`（尺寸档位）登记例外；MultiSelect 上限随触摸密度同层重算；`capture:styles` 412 项 0 差异；契约测试锁定声明面与例外。

### M3 回归装置

- **M3-1 焦点采样扩面**（`0e678c79`）：新增 8 条 `:focus-visible` / `outline-offset` 批次采样（paginator / tabs / checkbox / switch / slider / tag / toolbar / message），预算 412 → 420；变异副本回注 1px 偏移得 1 处差异；重冻结后 0 差异；登记浮层 / 反色 / `box-shadow` / 小屏未纳入面。
- **M3-2 Image 预览基线**（`596ed9bc`）：形态轴新增 `image-preview`（亮 / 暗 1280×800），先注入 data URI 并断言预览图 `naturalWidth > 0` 再截图；负向对照 2 张均失败；`MIN_FORM_AXIS` 7 → 8；登记缩放 / 移动端 / 宽屏未纳入面。

### M4 `ActionSheet` 多档高度

- **M4-1 设计与契约**（`60a47643`）：结论 **go（最小 API）**；`size`（sm / md / lg → 320 / 420 / 560px，默认 md）与 `height`（数字 px / CSS 长度，优先于 `size`）；复用 Drawer 的 90dvh 收敛、安全区与内部滚动；默认形态不变。
- **M4-2 实现**（`d182183c`）：`height` 以内联 `--caomei-drawer-size` 覆盖档位；非法值忽略并告警一次；补 5 例单测（14 passed）、中英文档与四档高度示例。
- **M4-3 E2E / 视觉**（`1802964a`）：1280 / 768 / 390 / 320 四档视口实测 `min(90dvh, 档位值)` 全部命中；默认 md 420px 零回归；新增 `action-sheet-md` / `-lg` 亮暗基线（420 / 560px），`MIN_FORM_AXIS` 8 → 10；负向对照 4 张均失败；sm 档溢出滚动与取消项常驻。

### M5 分组虚拟列表

- **M5-1 设计与契约**（`cdeb14ce`）：结论 **go（扩展 `VirtualList`）**；`groups` / `groupHeaderHeight` / `stickyGroupHeaders`；扁平行窗口化、默认插槽组内局部下标、`scrollToIndex` / `virtualItem.index` 扁平行下标；粘性头用顶部 `aria-hidden` 浮层；定义 `InfiniteScroll` / `DragSort` / `TreeVirtualizer` / 横向 / 动态行高边界与 1000 条性能预算。
- **M5-2 实现**（`e63ef569`）：分组扁平化、`#group-header` 插槽、粘性浮层；`groups` 优先并告警一次、横向忽略分组；平面模式零回归；补 6 例单测（13 passed）、中英文档与 1000 条示例。
- **M5-3 E2E / 性能**（`8a70a39b`）：1000 条 / 10 组实测可视 DOM 20 行、总高 32360；粘性 1 → 2 → 10；键盘、390 档、滚动到底 <2s 通过；平面 10k 行 E2E 5 passed；新增顶部 / 粘性亮暗基线（1232×289），`MIN_FORM_AXIS` 10 → 12；期间修复 `items` 运行期 undefined 崩溃（改为可选默认 `[]`）。

### M6 阶段收口与归档

- todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；第 68 轮长期任务门槛复核；本归档批次。

## 3. 质量门与验证

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm verify` | 通过（lint / lint:css / lint:md / typecheck / typecheck:docs / test / build / check:build / check:resolver / check:nuxt / check:qrcode-treeshake / docs:build / docs:check:i18n-routing / governance:check） |
| 单元测试 | 全量通过（首次 verify 因规划编号注释失败，修复后通过） |
| `capture:styles` | 420 项 0 差异（M3-1 重冻结后复跑） |
| `test:visual` | `pnpm test:visual`（M1-3）**61 passed**；`playwright test --config playwright.visual.config.ts -g "Image 预览"` **16 passed**；`playwright test --config playwright.visual.config.ts -g "ActionSheet@"` **4 passed**；`playwright test --config playwright.visual.config.ts -g "分组虚拟列表"` **4 passed**（全量合并计数未单次复跑） |
| 定向 E2E | `playwright test test/e2e/virtual-list-grouped.e2e.ts --project=desktop` **6 passed**；`playwright test test/e2e/virtual-list.e2e.ts --project=desktop` **5 passed**；`playwright test test/e2e/action-sheet-heights.e2e.ts --project=desktop` **18 passed**；`playwright test test/e2e/preset-contrast.e2e.ts --project=desktop` **3 passed** |
| 治理守卫 | `capture` 预算 420、`MIN_FORM_AXIS` 12；`check:governance-counts` / `planning-numbers` / `governance-records` / 归档守卫全绿 |
| 发布门禁 | 未触发（本阶段不发布 `1.8.0`）；`latest` 维持 `1.7.0` |

> 期间修复：`check:planning-numbers` 在契约测试注释中发现规划编号；`check:governance-counts` 在 3 份记录中发现算式 / 用例数归因问题；均已修复并复跑。

## 4. 第 68 轮长期任务门槛复核

- **代码复用治理**：`useLabelAttrs` 23 / `labelAttrs` 21 / 模板级 `:aria-label="label"` 4 / 继承契约 15 / 含内联同名字段 68 / `useFocusControl` 4 / `useAttrs()` 20；与第 67 轮逐项一致（Phase 63 未新增字段契约绕过）。条件触发候选（表单控件公共 props 契约）维持。
- **样式重复收敛**：`color-mix(in srgb, var(--caomei-color-text) 8%` → 2 文件（Select / Input，未达 ≥3）；field-shell 四组件共有声明 0（input 4 / textarea 1 / input-number 0 / tags-input 17，common 0）。无新增待执行批次。
- **结论**：待执行批次 **0 项**；条件触发 **1 项维持**；已判定不纳入 5 项维持；Phase 63 的 Form 节奏 / 变量集中声明 / 焦点环 / 浮层头样式均为单点或 token 化，不构成 ≥3 处重复模式。

## 5. 未覆盖边界

- 未发布 `1.8.0`；下游升级窗口由用户另行裁定。
- 未修改下游仓库（D5 只读）；`momei` / `caomei-auth` 的 `!important` 删除、Form 节奏迁移、ActionSheet / 分组列表采用均属下游动作。
- 未做真机验收（iOS `dvh` / 触摸惯性 / 安全区实际让位）与 RTL。
- 视觉装置：焦点采样为批次抽样（8 条），不是全量 75 个组件目录；Image 预览只冻结默认打开态（缩放 / 旋转 / 拖动未冻结）；分组列表只冻结顶部 / 粘性两态。
- 动态测量行高 + 粘性切换组合、`InfiniteScroll` / `DragSort` 组合未实测（设计已登记边界）。
- `test:visual` 全量合并计数未单次复跑；分区结果如上表。

## 6. 遗留与后续候选

- Backlog：Card filled 背景独立钩子（需授权；会改变下游覆盖语义）、分组列表动态测量 + 粘性组合、真机验收、RTL、模态完整层级栈、全屏 Dialog 配方、Release 单测去重等维持。
- 下游协同：`momei` / `caomei-auth` / `caomei-todo` 的升级与覆盖迁移按用户窗口执行；本仓只读。
- 本地提交未推送（需用户授权）；`1.8.0` 发布等下一窗口。

## 7. 阶段总结

- **交付**：14 / 14；6 条主线全部闭环；`latest` 维持 `1.7.0`。
- **Review Gate**：逐条 Pass（M1-1 ~ M5-3、M6-1）；主要 warning 为下游覆盖指引、派生 token 子树重设、视觉抽样面与全量计数未单次复跑。
- **长期任务**：第 68 轮已执行，待执行批次 0，条件触发 1 维持。
- **阶段编号**：Phase 63 归档；下一阶段编号待用户裁定，`1.8.0` 不在本阶段预分配。

## 8. CI 修复（2026-12-12）

- 首次推送 `4658fed2` 后 Test workflow 的 **Visual** job 仅在 Image 预览两条基线上失败（各约 2% 像素差异，69 passed）；Quality / Test & Build / 3 个交互 E2E / Cross-browser / Security Alerts / CodeQL / Deploy Pages / TODO 均 success。
- 根因：预览内容为 `fixed` 满视口且透明，元素截图叠加背后页面；页面滚动位置随夹具高度 / 环境漂移。
- 修复：视觉夹具为预览内容加不透明主题底色（仅测试作用域）并重冻结两张基线；遮罩颜色由 Dialog / Drawer 基线覆盖，详情见 [M3-2 记录](./2026-12-12-phase63-m3-2-image-preview-baseline.md) §6。
