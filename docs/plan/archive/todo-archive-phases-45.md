# 待办归档（深度归档）：Phase 45

> 从主窗口迁出：2026-12-02（Phase 50 归档时）。正文逐字保留，仅链接深度机械调整。

## Phase 45：新组件第二批（轮播、水印与菜单交互）（**2026-11-27 完成并归档；本阶段不发布**）

- 时间：2026-11-26 用户就[第三十轮范围评估](../../design/governance/2026-11-26-next-stage-scope-evaluation-30.md) D1–D5 裁定后登记；2026-11-26 ~ 11-27 交付 **6 条主线 / 15 条原子条目**并完成阶段归档（用户指令「开始归档」）。
- 范围与授权：**Carousel 3 / Watermark 2 / Menubar 3 / NavigationMenu 3 / HoverCard 3 / 导出与 a11y 1**，构成对账 **3 + 2 + 3 + 3 + 3 + 1 = 15**；本阶段**不发布**（`latest` 维持 `1.4.0`，`1.5.0` 发布收口留在 [Backlog](../backlog.md) §1.6「已决策待窗口」，2026-11-29 之前不列入规划）。范围与验收口径的唯一载体见 [Phase 45 登记批次](../../design/governance/2026-11-26-phase45-registration.md) §1 / §2；归档对账见 [Phase 45 归档批次](../../design/governance/2026-11-27-phase45-archive.md)。
- 非目标：不发布、可选 peer 结构改进、`glob` 跨 major、真机验收、国际化二期 / RTL、`xl` 断点、质量与治理存量、破坏性 API、除 `embla-carousel-vue` 外的新增运行时依赖、自动发布。

### M1 Carousel 轮播（3 条）

- **M1-1 依赖与 locale 基础**（`5d42b9ad`）：`embla-carousel-vue@8.6.0` 进运行时依赖（5 → 6）、tsdown external、lockfile、第三方许可三包（上游不随包提供 LICENSE，正文取自固定 commit）；新增 `carousel.prev` / `next` / `slide` 三键（10 语 + 中英台账），命名空间 41 → 42、键 120 → 123，台账「键覆盖」列接入机检。RG R1 `deep` Reject（1 blocker / 3 warning / 5 suggest）→ R2 `quick` Pass。
- **M1-2 组件实现与测试**（`20abf94a`，经 PR #76 合入）：水平 / 垂直、`loop`、`slidesPerView` / `gap`、`v-model:index`（按页）、上一页 / 下一页 / 指示点、键盘与拖拽；受控索引在挂载与 `reInit` 先按外部模型定位、越界钳位 / 取模并回写，退化测量（容器未布局）不覆盖外部值；`role="region"` / `aria-roledescription` 与每页「第 n 张 / 共 m 张」。RG R1 `standard` Reject（1 blocker / 8 warning / 3 suggest）→ R2 `quick` Reject（1 blocker / 1 warning）→ R3 `quick` Pass。
- **M1-3 文档、示例与回归**（`9bd3ff99`）：中英组件页 + 基础 / 多图双语示例、侧栏 / 总览 / §11 / §5 登记面、`carousel.e2e.ts` 5 例（等宽分页、按钮与指示点、键盘 Home·End、拖拽、循环回绕、纵向整页吸附）。RG R1 `standard` Reject（1 blocker / 4 warning / 3 suggest）→ R2 `quick` Pass。

### M2 Watermark 水印（2 条）

- **M2-1 实现与测试**（`60c22ce7`）：离屏 canvas 平铺水印（文本 / 图片、旋转、透明度、间距、偏移、层级）；平铺尺寸按旋转包围盒、字号在画布尺寸重置后重设；`MutationObserver` / `ResizeObserver` 变更合并到下一任务重建、卸载断开；遮罩 `aria-hidden`，根与插槽保持可访问。RG R1 `standard` Reject（2 blocker / 3 warning / 3 suggest）→ R2 `quick` Pass。
- **M2-2 文档与回归**（`327513b9` / `cb5e16b9`；`ad7c5dee` 修正示例资源）：中英组件页 + 文本 / 图片双语示例、侧栏 / 总览 / §11 / §5 登记面、`watermark.e2e.ts` 4 例（遮罩语义与正文可读、删除后重建、卸载离开 DOM、主题切换重绘）；组件补主题观察（含 `prefers-color-scheme`）与遮罩删除恢复。RG R1 `standard` Reject（1 blocker / 3 warning（+1 附随）/ 5 suggest）→ R2 `quick` Pass。

### M3 Menubar 菜单栏（3 条）

- **M3-1 组件实现与测试**（`d87ed8d9`）：封装 Reka Menubar 五层（菜单栏 / 菜单 / 触发器 / 内容 / 条目）、受控 `modelValue` 与 `loop`；面板经 portal 渲染（命名空间化非 scoped 样式），条目支持禁用与快捷键提示；键盘方向键 / Home / End / Esc 与焦点归还。RG R1 `standard` Reject（2 blocker / 4 warning / 2 suggest）→ R2 `quick` Pass。
- **M3-2 浮层档位与 E2E 清单**（`75b82755`）：`--caomei-menubar-z-index`（默认 dropdown）落 viewport、`overlay-panels` 清单 11 → 12 / 守卫计数 15 → 16；明确非模态语义（不接入整页隔离）并补契约用例。RG R1 `standard` Reject（1 blocker / 3 warning / 1 suggest）→ 非模态澄清 → R2 `quick` Pass。
- **M3-3 文档、示例与回归**（`5d15fee1`）：中英组件页（含非模态语义与 16 个样式变量）+ 基础 / 分组双语示例、侧栏 / 总览 / §11 / §5 登记面、`menubar.e2e.ts` 4 例（点击开 / 外部关、打开态切换、键盘与 Esc 回焦、禁用条目）。RG R1 `standard` Reject（1 blocker / 3 warning / 5 suggest）→ R2 `quick` Pass。

### M4 NavigationMenu 导航菜单（3 条）

- **M4-1 组件实现与测试**（`0bc9f921`）：封装 Reka NavigationMenu（根 / 触发器 / 内容 / 链接）、共享内容视口、受控 `modelValue`；触发器以 `#content` 插槽承载面板、面板默认 `role="group"` 并可覆盖；视口消费 Reka 尺寸变量，键盘 `ArrowDown` / `Esc` 与悬停展开。RG R1 `standard` Reject（1 blocker / 5 warning / 5 suggest）→ R2 `quick` Reject（1 blocker / 1 warning）→ R3 `quick` Pass。
- **M4-2 浮层档位与 E2E 清单**（`41b7f9e3`）：视口补 `--caomei-navigation-menu-z-index`（默认 dropdown）、清单 12 → 13 / 守卫计数 16 → 17，模态内夹具两个触发器；panel 选择器按容器限定。RG R1 `standard` Pass（1 warning / 3 suggest）。
- **M4-3 文档、示例与回归**（`4f96af64`）：中英组件页（`#content` 契约、非模态、16 个样式变量）+ 基础 / 内容面板双语示例、侧栏 / 总览 / §11 / §5 登记面、`navigation-menu.e2e.ts` 5 例（点击 / 悬停开合、切换、ArrowDown 与 Esc、面板落在视口内含阴影与描边）。RG R1 `standard` Pass（4 warning / 3 suggest）。

### M5 HoverCard 悬停卡片（3 条）

- **M5-1 组件实现与测试**（`8e9fef8a`）：封装 Reka HoverCard（触发器 / 内容 / 箭头）、`openDelay` / `closeDelay`、方位与偏移；禁用触发器渲染纯按钮（原生 disabled 不拦指针事件，故不接 Reka 触发器），悬停不展开；单测覆盖延迟、聚焦 / Esc、portal 位置与受控 `open`。RG R1 `standard` Reject（1 blocker / 3 warning / 5 suggest）→ R2 `quick` Pass（1 warning / 2 suggest）。
- **M5-2 浮层档位与 E2E 清单**（`1c7a4fdd`）：内容补 `--caomei-hover-card-z-index`（默认 dropdown）、`overlay-panels` 支持 `hover` 打开方式，清单 13 → 14 / 守卫计数 17 → 18；面板断言加唯一性守卫。RG R1 `standard` Pass（1 warning / 3 suggest）。
- **M5-3 文档、示例与回归**（`ed20357a`）：中英组件页（延迟、非模态、禁用语义、`as` 固定为按钮）+ 基础 / 延迟双语示例、侧栏 / 总览 / §11 / §5 登记面、`hover-card.e2e.ts` 5 例（悬停开合、聚焦与 Esc、延迟、禁用不展开、层级 1050）；`check-design-catalog` 新增「已实现组件不得出现在未纳入句」不变式。RG R1 `standard` Pass（2 warning / 4 suggest）。

### M6 导出与 a11y 登记（1 条）

- **M6-1 包根导出与 a11y 受检面**（`8028c513`）：五个组件的包根导出 / Nuxt 清单 / a11y 夹具（预算 92）随各自条目落地；本条补 Nuxt 冒烟（`playground/nuxt` 渲染五组件 + HTML / CSS 标记锚定 `class` 属性形态）并复核 `test` / `check:resolver` / `check:nuxt`。RG R1 `standard` Pass（2 warning / 3 suggest）。

### 阶段总结

- **6 条主线 / 15 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.4.0`。
- **提交对账**：执行窗口 `git log --oneline --no-merges 4eaa10bc..44acd006` → **21**（16 条条目交付 + 1 条示例资源修复 + 3 条 `docs(plan)` 状态同步 + 1 条前序遗留文档提交）；归档提交另计。推送：M1-1 / M1-2 经 PR #76（`84c83105`，3 提交）、M1-3 与状态同步直推 master（`9bd3ff99` / `0a6851a2`，2 个提交）、M2 ~ M6 经 PR #77（`44acd006`，15 提交含 1 条状态同步），CI 全绿。
- **质量门**：`pnpm test` **214 文件 / 3976 例**；`typecheck` / `typecheck:docs` / `lint:check` / `lint:css` / `lint:md` / `docs:check` / `docs:build` / `governance:check` / `build` / `check:build` / `check:resolver` / `check:nuxt` 全绿；定向 E2E：carousel 5、watermark 4、menubar 4、navigation-menu 5、hover-card 5。
- **长期任务**：第 49 轮（Phase 45 收口门槛复核）已于 2026-11-27 执行（见 [`recurring.md`](../recurring.md) §3），并修复 1 处 Carousel 绕过共享 label 契约的回归；本阶段不发布，发布前复核仍留给发布窗口。
- **wisdom 蒸馏**：`.session/wisdom.md` 活跃 14 条（< 阈值 20，不蒸馏）。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-rg-counts` / `check:governance-counts` / `check:archive-index` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 条目表 / 进度表）/ `roadmap.md`（§1 当前态、Phase 45 行与 §5）/ `todo-archive.md`（本块入窗、Phase 40 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-40 行、文件表与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **发布**：本阶段不发布，`1.5.0` 发布收口（门槛复核 / 发布 / 发布后校验 / 下游回收）未执行。
- **视觉基线**：五个新组件尚未进入 `capture:styles` 采样面，暗色与响应式的像素级回归由 E2E 与后续冻结批次承接。
- **真机验收**：轮播拖拽、水印真实设备像素表现、菜单触屏长按仅浏览器设备视口模拟，无真机执行。
- **E2E 环境**：本机全量 `pnpm test:e2e` 存在 320 视口溢出等既有环境差异（已在 `84c83105` 基线复现，非本阶段引入），以 CI 视觉与质量门为准。

### 遗留与后续候选

- **`1.5.0` 发布收口**：留在 Backlog「已决策待窗口」，2026-11-29 之前不列入规划，等待窗口与用户授权。
- **可选 peer 结构改进**：让「未安装且未使用」也能构建，已登记 Backlog 排期象限，需用户裁定。
- 其余条件触发候选见 [Backlog](../backlog.md)；启动需用户明确授权。
