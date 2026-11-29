# 待办归档（深度归档）：Phase 41

> 从主窗口迁出：2026-11-29（Phase 46 归档时）。正文逐字保留，仅链接深度机械调整。

## Phase 41：表单校验、日期形态扩展、移动端能力补齐与治理收尾（**2026-11-23 完成并归档；本阶段不发布**）

- 时间：2026-11-22 用户就[第二十五轮范围评估](../../design/governance/2026-11-22-next-stage-scope-evaluation-25.md)裁定 D0 ③ / D1 ① / D2 ① / D3 ③，并就[第二十六轮移动端补充评估](../../design/governance/2026-11-22-mobile-support-scope-evaluation.md)裁定 D0' ① / D1' ① / D2' ① 后登记；2026-11-22 交付、2026-11-23 完成阶段归档（用户指令「开始归档」）。
- 范围与授权：表单校验 **4** / 日期形态 **2** / 治理与可达性 **2** / 移动组件 **3** / 移动文档 **4**，构成对账 **4 + 2 + 2 + 3 + 4 = 15**；本阶段**不发布**（`latest` 维持 `1.4.0`）。范围与验收口径的唯一载体见 [Phase 41 登记批次](../../design/governance/2026-11-22-phase41-registration.md) §1 / §2；归档批次见 [Phase 41 归档批次](../../design/governance/2026-11-23-phase41-archive.md)。
- 非目标：P2 组件（Statistic / Countdown，延后）、发布、国际化二期 7 语、Tree / TreeSelect、RTL、DataTable 虚拟滚动、宽屏 / `xl`、单 Demo 抽屉、通用 Picker 实现、手势件、NumberKeyboard / NoticeBar / List / Grid、依赖与工具链升级、破坏性 API、新增运行时依赖、2.0。

### M1 表单校验能力（4 条）

- **M1-1 接线探针与契约**（`5a5eaeca`；记录见 [接线契约](../../design/governance/2026-11-22-form-validation-wiring-contract.md)）：Reka `FormRoot` / `FieldRoot` / `FieldControl` 对 13 个字段的一次性探针——值读取 0 / 13、`aria-invalid` 落可访问控件 4 / 13、字段名落点 10 / 13、提交聚焦天然可聚焦 4 / 13；写定 `errors` / `validate` / `validation-mode` 作用面与 `invalid` / `error` 优先级；登记 §2 的 fallback 已按「直连不可用」触发。RG R1 `Reject` → R2 `Reject` → R3 `Pass`。
- **M1 机制裁定（取 A）**（`33692f08`）：用户裁定取 A 路径——`FormItem` 可选且只读的 `modelValue` 值通道 + 内部注册汇总 `values` + 自持校验态，`FieldError` 渲染改为等价自有渲染；阶段条目维持 15。
- **M1-2 最小实现**（`43e30959` / `ad9b3617`）：`CaomeiForm` 承接 `errors`、提交校验通过才 emit `submit`、失败聚焦文档顺序首个无效字段；`FormItem` 透传 `validate` / `validation-mode`；优先级 受控 `error` > 本地校验 > 服务端 `errors` > 仅 `invalid`；值变更即清除服务端错误（版本令牌 + 同步清除）；异步提交序号与在飞结果作废；包入口类型导出。RG R1–R3 `Reject` → §3.5 缩面复核 `Pass`（批次 1）；批次 2 `quick` 收敛 `Pass`。
- **M1-3 文档 / 示例 / 迁移表**（`5557e490`）：中英组件页新增内建校验节与三条路径示例（必填 / 跨字段 / 服务端回填）；迁移表改写 rules DSL 边界。RG `quick` `Pass`。
- **M1-4 双通道回归与 a11y**（`8c98c847`）：内建校验 E2E（提交拦截、聚焦、服务端让位、`aria-describedby`）、a11y 打开态夹具（含渲染守卫）、受控优先级用例强化为真双值共存。RG `standard` `Reject`（夹具位移扰动视觉基线）→ 修复复验 `Pass`。

### M2 日期选择器形态扩展（2 条）

- **M2-1 `month` / `year` 模式与测试**（`9ed50ad3`）：`selectionMode` 扩为 4 值，值仍为 `Date` 并按粒度归一化；新增月 / 年面板（min/max 禁用、方向键与 Home/End 跳过禁用项、`listbox` + `aria-readonly`）；`showTime` 告警并忽略；13rem 宽度档位；8 例单测 + 4 例 E2E（320 几何、axe 亮暗、对比度、禁用态）。RG R1 / R2 `Reject` → R3 收束 `Pass`。
- **M2-2 文档与登记面**（`6b7d8bb2`）：中英组件页「月 / 年选择」节与示例；迁移表补 `view` 映射并从「未实现」清单移除；`theming.md` / `design-spec.md` 补 13rem 档位；几何门禁补档位下界。RG `quick` `Reject`（表格行被吞）→ 修复复验 `Pass`。

### M3 治理与可达性收尾（2 条）

- **M3-1 issue #71 失效指引收口与关闭**（`2ee7f8f2`）：`todo-archive.md` 改为纯前向命名口径、`planning.md` §7 去掉存量豁免；回写结论并关闭 issue #71（completed）。RG `quick` `Pass`。
- **M3-2 可访问名残留收口**（`cb900dfd`）：`time-picker/wheel-column.vue` 模板级 `:aria-label="label"` 改走 `labelAttrs`；补空标签 / 非空标签断言与源码守卫；组件模板级残留复测 0。RG `quick` `Pass`。

### M4 移动组件（3 条）

- **M4-3 SearchBar 配方与示例**（`905c38f6`）：移动端指南补搜索栏配方（清除 / 取消 / 提交 / 空态）与中英示例；明确库内不提供 SearchBar 组件。RG `quick` `Reject`（`variant="text"` 不存在）→ 修复 `Pass`。
- **locale：`navBar` 与月年翻页文案**（`b5cac5a3`）：新增 `navBar`（`label` / `back`）命名空间与 `datePicker.prevYear` / `nextYear`，10 语 + 台账 + 版本策略计数同批。RG `quick` `Reject`（台账未同步）→ 修复 `Pass`。
- **M4-1 NavBar 实现与测试（例外项）**（`3dcebe5a`）：路由级页头（返回 / 标题 / 尾部操作、吸顶、视口级安全区），不接 vue-router、`back` 事件交使用方；Nuxt 与 a11y 登记；5 例单测 + 4 例 E2E。RG `standard` `Pass`（W1 / W2 同批修）。**例外标注**：不满足 `caomei-todo` §11.5 三条标准第 1 条、第 2 条存疑，按用户 D1' ① 例外立项。
- **M4-2 NavBar 文档与登记面（例外项）**（`afd5778a`）：中英组件页 + 示例 + 侧栏 / 总览 / 画廊 / §5 登记；Toolbar 与 NavBar 单点边界；例外声明写入页面。RG `quick` `Pass`（W 项同批修）。

### M5 移动文档（4 条）

- **M5-1 移动端就绪矩阵**（`9e20cab6`）：72 行逐组件页矩阵（320 / 390 / 768、降级策略、已知边界），分类为 §3 模式 49 行 + 源码有规则但 §3 未登记 7 行 + 随容器收敛 16 行；中英同步。RG `quick` `Reject`（映射失真 / 漏映射）→ 修复 `Pass`。
- **M5-2 高流量页移动说明 A**（`04efb791`）：DataTable / Dialog / Form / Tabs 中英移动节。RG `quick` `Reject`（Tabs 把浏览器滚动写成组件保证等）→ 修复 `Pass`。
- **M5-3 高流量页移动说明 B**（`68a532b1`）：FileUpload / Switch / Drawer / Popover 中英移动节。RG `quick` `Pass`（2W 同批修）。
- **M5-4 壳层示例与英文同步（含真机清单）**（`7c2fe5d2`）：NavBar（吸顶）+ 搜索栏 + 列表 + 底部操作条 + Tabbar 的可运行壳层；壳层吸顶 E2E 断言；真机清单（iOS `dvh` / 触摸滚动 / OTP 自动填充）显式「未执行（无真机）」并给替代证据。RG `quick` `Reject`（sticky 未生效）→ 修复 `Pass`。

### 阶段总结

- **5 条主线 / 15 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.4.0`。
- **提交对账**：窗口 `git log --oneline --no-merges eaaf261b..3be624ab` → **19**（含 locale 批次与 locale 键基线同步各 1；归档提交另计 1 个）。
- **质量门**：`pnpm test` **196 文件 / 3725 例**通过；`pnpm build` + `check:build`（24 个 exports）通过；`pnpm governance:check` exit 0；`test:visual` **50 / 50**；E2E 定向（form / date-picker-granular / nav-bar / mobile-shell / geometry / responsive）全绿；`pnpm docs:build` 成功。
- **Review Gate**：15 条逐项 Pass（含 5 次 Reject 后修复）；M1-2 批次 1 按 §3.5 缩面收束；归档批次见 [Phase 41 归档批次](../../design/governance/2026-11-23-phase41-archive.md) §5。
- **长期任务**：第 **46** 轮门槛复核（2026-11-23，Phase 41 收口轮）——见 [长期任务](../recurring.md)。
- **wisdom 蒸馏**：`pnpm distill:wisdom --check` → 活跃 2 条（< 阈值 20，不蒸馏）。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-index` / `check:archive-rg-counts` / `check:governance-counts` / `check:design` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 条目表 / 进度表）/ `roadmap.md`（§1 当前态与 Phase 41 行）/ `todo-archive.md`（本块入窗、Phase 35 迁出、口径句与行数）/ `archive/index.md`（phase-35 行、文件表与迁出时点）/ `recurring.md`（第 46 轮与触发义务句）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **真实设备与示例类型检查**：iOS `dvh`、触摸滚动、OTP 自动填充仍无真机执行（M5-4 清单显式记录「未执行（无真机）」）；`docs/examples/**` 在 `typecheck:docs`（`vue-tsc -p docs/tsconfig.json`）受检面内，但本轮验证集未含该命令，示例 props 拼写实际依赖 Review Gate 拦截（已拦下 `variant="text"`；补跑 `pnpm typecheck:docs` 通过）。
- **NavBar 例外**：不满足 §11.5 三条标准第 1 条、第 2 条存疑；文档与组件页已标注，撤回时需重算阶段条目。
- **`month` / `year` 导航可访问名**：已补动作语义（`prevYear` / `nextYear`）；月 / 年模式不支持取消选择，`preventDeselect` 仅 `single` 生效。

### 遗留与后续候选

- **表单校验的后续面**：`errors` 的「新对象 = 重新下发」语义、`aria-invalid` 在 9 个字段被显式绑定覆盖的逐字段清单（仅机制选 B 时需补）、真实浏览器聚焦断言已由 M1-4 覆盖。
- **移动端候选**：导航按钮可访问名的 10 语扩展已交付；真机验收、通用 Picker、手势件等维持 [Backlog](../backlog.md) 候选。
- **issue #71 已关闭**；issue #73（破坏性提交人工审查）已在 Phase 40 收口；其余条件触发候选见 [Backlog](../backlog.md)，启动需用户明确授权。
