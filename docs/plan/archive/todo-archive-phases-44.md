# 待办归档（深度归档）：Phase 44

> 从主窗口迁出：2026-12-01（Phase 49 归档时）。正文逐字保留，仅链接深度机械调整。

## Phase 44：新组件批次（引导、二维码与布局交互）（**2026-11-26 完成并归档；本阶段不发布**）

- 时间：2026-11-25 用户就[第二十九轮范围评估](../../design/governance/2026-11-25-next-stage-scope-evaluation-29.md)后裁定「开始规划下阶段待办、本阶段不发布、时间估算不可靠」并登记；2026-11-25 ~ 11-26 交付 **5 条主线 / 10 条原子条目**并完成阶段归档（用户指令「完成所有条目后归档并推送，然后检查 CI 状态，修复问题」）。
- 范围与授权：**Tour 2 / QRCode 2 / ContextMenu 2 / Splitter 2 / Anchor 2**，构成对账 **2 + 2 + 2 + 2 + 2 = 10**；本阶段**不发布**（`latest` 维持 `1.4.0`，`1.5.0` 发布收口留在 [Backlog](../backlog.md) §1.6「已决策待窗口」，2026-11-29 之前不列入规划）。范围与验收口径的唯一载体见 [Phase 44 登记批次](../../design/governance/2026-11-25-phase44-registration.md) §1 / §2；归档对账见 [Phase 44 归档批次](../../design/governance/2026-11-26-phase44-archive.md)。
- 非目标：不发布、不做 Carousel / Watermark / Menubar / NavigationMenu / HoverCard、不做国际化二期 / RTL / `xl` 断点与宽屏基线 / 真机验收、不处理质量与治理存量（只登记 Backlog）、不做破坏性 API 与自动发布、除 `qrcode` 可选 peer 外不新增运行时依赖。

### M1 Tour 引导（2 条）

- **M1-1 核心与定位**（`e1ab4a65`，经 PR #74 合入）：自研全视口遮罩挖空 + 贴目标卡片；`steps` 驱动、`v-model:current` 受控、上一步 / 下一步 / 跳过 / 完成事件；滚动 / resize 重算、Escape 关闭并按「关闭瞬间焦点归属」归还；新增共享滚动锁（先测宽后隐藏滚动条 + `body` padding 补偿）。RG R1 `deep` Reject → R2 `standard` Reject → R3 `quick` Pass。
- **M1-2 文档 / locale 与回归**（`65057520`）：中英组件页 + 4 组双语示例、§11 / 侧栏 / 总览 / 组件设计 §5 登记面、`tour.e2e.ts`（遮罩覆盖、经典 15px 滚动条补偿、挖空对齐、滚动跟随、Esc 归焦、缺失降级）。RG R1 `standard` Reject → R2 `quick` Pass → R3 `quick` Pass。

### M2 QRCode 二维码（2 条）

- **M2-1 实现与可选 peer**（`22e49857`）：`CaomeiQRCode`（尺寸 / 容错 / 静区 / 前后景色 / 图标 / 插槽）；`qrcode` 可选 peer（peer + optional + devDependency + external + 许可）；异步编码请求序号防乱序、失败清空旧图并 `role="alert"`；新增消费方 fixture 实测四路径并据此改写可选 peer 口径。RG R1 `deep` Reject → R2 `standard` Reject → R3 `quick` Pass。
- **M2-2 文档 / peer 说明**（`f3655364`）：中英组件页 + 3 组双语示例、peer 安装说明，并统一 README / Chart / RichTextEditor / 架构文档的既有错误口径；`9636f7fa` 修正示例外链守卫漏检。RG R1 `standard` Reject → R2 `quick` Pass。

### M3 ContextMenu 右键菜单（2 条）

- **M3-1 实现与浮层接线**（`e5ecb6bb`）：封装 Reka ContextMenu（右键 / 触屏长按），数据条目支持图标 / 快捷键 / 危险 / 禁用 / command，另提供 Group / Label / Item / Separator；复用浮层隔离与受控开合；面板档位登记 E2E 清单（10 → 11）。RG R1 `standard` Pass。
- **M3-2 文档 / 回归**（`e90e232e`）：中英组件页 + 3 组双语示例；焦点归还改为组件自持（pointerdown 捕获 + 中性判定重试，消费方已接管则不抢回）；E2E 覆盖左键不打开、禁用项、触屏长按、Esc 归焦与背景隔离。RG R1 `standard` Reject → R2 `quick` Pass → R3 `quick` Pass。

### M4 Splitter 分栏（2 条）

- **M4-1 实现**（`9e525e0d`）：封装 Reka SplitterGroup / Panel / ResizeHandle；水平 / 垂直、min / max、collapsible、键盘 10% 调整；`v-model:layout` 受控（初值应用、外部写入应用、钳制回写），对 Reka 不发布局事件的 Enter 折叠按 `data-panel-size` 回读兜底。RG R1 `standard` Reject → R2 `standard` Reject → R3 `standard` Pass。
- **M4-2 文档 / 回归**（`caefa7db`）：中英组件页 + 4 组双语示例；E2E 覆盖 3px 分隔线与 13px 命中区、拖拽总和不变、键盘 10%、Enter 折叠回写、禁用无效与无横向溢出。RG R1 `standard` Pass → R2 `quick` Pass。

### M5 Anchor 锚点导航（2 条）

- **M5-1 实现**（`6287b52d`）：自研 scroll-spy；容器 / 窗口两种滚动源、`v-model:active` 受控、层级缩进、点击对齐判定线（容器只滚容器）、`pushState` 与 `hashchange` 同步、异常与畸形 hash 兜底、目标缺失保留原生锚点。RG R1 `standard` Reject → R2 `quick` Pass。
- **M5-2 文档 / 回归**（`0365c0a8`）：中英组件页 + 3 组双语示例；E2E 覆盖容器判定线与边界、点击只滚容器、落点双侧对齐（10–14px）与后退回上一节；补「外部写入不滚动」「修饰键放行」单测。RG R1 `standard` Reject → R2 `quick` Pass。

### 阶段总结

- **5 条主线 / 10 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.4.0`。
- **提交对账**：执行窗口 `git log --oneline --no-merges d7cddd66..0365c0a8` → **20**（10 条交付 + 9 条 `docs(plan)` 状态同步 + 1 条示例外链修复）；归档提交另计。
- **质量门**：`pnpm test` **209 文件 / 3901 例**；`typecheck` / `typecheck:docs` / `lint:css:check` / `lint:md:check` / `docs:check` / `docs:build` / `governance:check` / `build` / `check:build` / `check:resolver` / `check:nuxt` / `check:optional-peer` 全绿；定向 E2E：tour 9/9、overlay-stacking 2/2、context-menu 8 passed / 1 skipped、splitter 9/9、anchor 6/6。
- **长期任务**：本阶段不发布，周级门槛复核留给发布窗口。
- **wisdom 蒸馏**：`.session/wisdom.md` 活跃 10 条（< 阈值 20，不蒸馏）。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-rg-counts` / `check:governance-counts` / `check:archive-index` / `check:design` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 条目表 / 进度表）/ `roadmap.md`（§1 当前态、Phase 44 行与 §5）/ `todo-archive.md`（本块入窗、Phase 39 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-39 行、文件表与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **发布**：本阶段不发布，`1.5.0` 发布收口（门槛复核 / 发布 / 发布后校验 / 下游回收）未执行。
- **可选 peer 结构边界**：未安装 peer 时无论是否使用都会构建期失败（chart / editor / qrcode 同构），组件内降级只覆盖运行期加载失败。
- **真机验收**：触摸长按 / 拖拽 / OTP 自动填充仅浏览器设备视口模拟，无真机执行。
- **测试密度**：Splitter 指针拖拽仅有 E2E 像素断言；Tour 多实例并存、Anchor 多实例 hashchange 互扰未单列用例。

### 遗留与后续候选

- **`1.5.0` 发布收口**：留在 Backlog「已决策待窗口」，2026-11-29 之前不列入规划，等待窗口与用户授权。
- **可选 peer 改进**：让「未安装且未使用」也能构建（拆子路径 / 运行期说明符 / 提依赖三选一）已登记 Backlog 排期象限，需用户裁定。
- 其余条件触发候选见 [Backlog](../backlog.md)；启动需用户明确授权。
