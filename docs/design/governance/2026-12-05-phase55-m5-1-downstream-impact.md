# Phase 55 M5-1：下游影响与收口

> 时间：2026-12-05
> 性质：交付收口记录。范围与验收口径见 [Phase 55 登记批次](./2026-12-05-phase55-registration.md) §1 / §2；审计来源见 [UI 设计审计](./2026-12-05-ui-design-audit.md)。
> 本阶段不发布，`latest` 维持 `1.5.0`。

## 1. 交付状态

| 条目 | 状态 | 提交 / 证据 |
| :--- | :--- | :--- |
| M1-1 DataTable 命中区 | 已交付 | `f6ff5f02`；Gate Pass；`hit-target.e2e.ts` 9/9（含 P2 4 条） |
| M1-2 Password 命中区 + 方案 A | 已交付 | `565c070a`；Gate R2 Pass；中心距 25.33px；sm/md/lg 三档 |
| M1-3 命中区 E2E 扩展 | 已交付 | 由 M1-1 / M1-2 的 `hit-target.e2e.ts` 与 `password-hit-target.e2e.ts` 覆盖（合并到 `f6ff5f02` / `565c070a`）；负向对照以 P0 20px 按钮证明探针判别力，未新增同形按钮克隆 |
| M2-1 Button 内容行高 | 已交付 | `38e8db87`；12/14/16px `scrollHeight === clientHeight` |
| M2-2 Button 定向断言 | 已交付 | `57c8a590`；内容行高、按钮高 28/36/44、居中断言 |
| M2-3 Button 视觉基线 | 已交付 | 16 张视觉基线重冻结（button / form / paginator / time-picker / momei button / P0 命中区 / wide Form）；`test:visual` 59/59；`capture:styles` 0 差异；1px 裁剪归因见 §2.1 |
| M3-1 Password 示例 label | 已交付 | `e6474856`；中英 states 示例 4 个 label |
| M3-2 示例占位符守卫 | 已交付（评估结论） | `cd308cd0`；通用守卫误报高，转 Backlog AST + 白名单 |
| M4-1 Stepper 窄屏 | 已交付 | 本记录；`stepper-title.vue` / `stepper-description.vue` 加 `min-width: 3em`，`stepper-narrow.e2e.ts` 通过 |
| M5-1 下游影响与收口 | 已交付 | 本记录 |

- 合计：**10 / 10 已交付**。

## 2. 下游影响

| 变更 | 下游可见变化 | 实测 / 依据 | 建议 |
| :--- | :--- | :--- | :--- |
| M1-1 DataTable | 视觉 0；14→24 透明命中区 | 变更前 `geometries.json`：最近相邻 41 / 142px；E2E 9/9 | 无；组合场景已由 `hit-target` P2 用例覆盖 |
| M1-2 Password | 视觉盒尺寸 / 颜色 0；clearable 实例 clear 图标左移 8px、suffix 间距 4→12px、输入可用宽 −8px | 变更前 `geometries.json` 17.33px；方案 A 目标 25.33 = 17.33 + 8（复测 25.328px，sm/md/lg）；E2E 中心距 ≥24 / suffix 8px | 重跑 Password 视觉基线；非 clearable 实例无变化 |
| M2 Button | 文字墨迹位置不变；14px 下 content box 14→17.5px（12 / 16px 为 15 / 20px）；按钮高 28/36/44 不变 | 变更前 `geometries.json`：content h=14 / 中心 356 / 基线 361；14×1.25=17.5（复测 17.5）；基线 361 为居中推导，待 M2-3 capture 复核 | 刷新按钮截图基线；14px 下自定义 `height: auto` 约 +3.5px |
| M3 Password 示例 | 仅文档示例可访问名 | `typecheck:docs` + Gate Pass | 无 |
| M3-2 守卫 | 仅 Backlog 候选 | 评估记录 | 无 |

### 2.1 caomei-auth workaround

- caomei-auth 现有项目级 `.caomei-button__content { line-height: 1.25 }` workaround 可删除；库默认已为 1.25，若保留也只会形成同值冗余。
- 若下游通过 `.caomei-button { line-height: X }` 依赖继承，请改用 `--caomei-button-content-line-height`，避免被内容层显式行高覆盖。

### 2.2 视觉基线归因（M2-3）

- `hit-target-390-*`：Password clear 图标左移 8px，clear↔toggle 中心距 17.5→25.33px；其余为整体 1px 裁剪位移。
- `button-*` / `preset-momei-button-*` / `paginator-*` / `time-picker-*`：Button content `line-height: 1 → 1.25` 引起文字约 1px 垂直位移；图像几何不变。
- `form-*` / `wide-form-*`：`#form` 高度 466.375 在两种 `line-height` 下相同，差异为页面 y 变化 0.75px 后截图裁剪取整的 1px 位移；边框色逐像素一致。
- 后续夹具 reflow 时优先核对 `boundingBox` / `scrollHeight`，区分「内容盒变化」与「裁剪位移」。

## 3. 发布说明

- 本阶段不发布；`1.6.0` 继续积压，发包须用户最终授权。
- 若后续随 `1.6.0` 发布，建议在 release note 标注：DataTable / Password 命中区补齐、Button 单行行高修复、Password 示例可访问名补齐；无公共 API / props / slots / events 变更，无新增运行时依赖。

## 4. 未覆盖 / follow-up

- **M2-3**：已交付（16 张视觉基线重冻结；`test:visual` 59/59；`capture:styles` 0 差异）。
- **M4-1**：已按布局修复交付（标题 / 描述 `min-width: 3em`，不再塌成单字列）；极窄场景仍建议垂直形态。
- **M3-1 suggest**：状态名 label 可后续改为「密码（校验失败）」式命名；中英第 4 条 label 语义可对齐。
- **M3-2**：通用 placeholder 守卫已登记 Backlog。

## 5. 验证

- `pnpm typecheck`：通过。
- `pnpm typecheck:docs`：通过。
- `hit-target.e2e.ts`：9/9；`password-hit-target.e2e.ts`：desktop / mobile / tablet 均通过；`button-line-height.e2e.ts`：2/2；`stepper-narrow.e2e.ts`：1/1。
- `vitest`：DataTable 177 / Password 26 / Button 69 / Stepper 21 通过。
- `test:visual`：59/59；`capture:styles`：0 差异（398 项）。
- `check:planning-numbers`：0 处命中。
- Review Gate：M1-1 Pass、M1-2 R2 Pass、M2-1 / M2-2 Pass（M2-3 待人工确认）、M3-1 Pass、M3-2 评估通过、M4-1 R2 Pass。
