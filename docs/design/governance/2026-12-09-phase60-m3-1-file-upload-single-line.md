# Phase 60 M3-1 `FileUpload` 单行上传形态评估（2026-12-09）

- 范围：对照下游 `momei` 的单行上传字段（`momei/components/app-uploader.vue`，commit `e969894f`）与库内 `FileUpload`，判断「单行上传」应做成 `FileUpload` 变体、独立组合件，还是继续留在下游。**本条只出结论，不实现。**
- 依据：[Phase 58 M1-2 组件候选登记](./2026-12-07-phase58-m1-2-component-candidate-registration.md)（单行上传变体 3 / 2）、[Phase 60 登记批次](./2026-12-09-phase60-registration.md) §2 M3-1；下游取证为只读快照。

## 1. 两端现状

| 维度 | `momei` `AppUploader` | 库内 `FileUpload` |
| :--- | :--- | :--- |
| 形态 | `InputGroup` + `Input`（显示 / 编辑 URL）+ 图标 `Button`（上传，带 `loading`）+ 隐藏原生 `input[type=file]` + 整块拖放 | `advanced` 拖放区 + 文件列表；`basic` 紧凑选择按钮 + 已选文案 |
| 模型 | `v-model` 为 **URL 字符串** | `v-model` 为 **`File[] \| null`**（对外惯用 `File[]`，模型允许 `null`） |
| 上传 | 组合件内 composable 直传（`type` / `postId` 上下文，成功后回写 URL） | 不传输；`customUpload` 抛 `uploader({ files })` 由业务上传 |
| 扩展点 | `#extra` 插槽（如封面预览按钮） | `default` / `file` 插槽 |
| 使用面 | `momei` 6 个文件、8 处（友链封面、站点图标、文章封面等）；已核对的 8 处均带 `#extra` | 组件库公开 API |

## 2. 形态差异

1. **值语义不同**：单行上传的产物是「已上传资源的 URL」，`FileUpload` 的产物是「待上传的 `File[] | null`」。做成同一组件的变体意味着 `v-model` 类型随 `mode` 变化（`File[] | null` ↔ `string`），类型层与运行时都要分叉，且 `required` / 校验 / 清空语义在两个形态下不一致。
2. **状态机不同**：单行上传有「已上传 / 上传中 / 失败重试」三态与 URL 回写，`FileUpload` 只有选择与列表管理；`auto` + `customUpload` 虽能抛事件，但结果回写与三态展示仍要业务实现。
3. **布局是组合而非形态**：`InputGroup` + `Input` + `Button` 已是库内既有组合，下游组合件只在其上加拖放与上传编排——这部分是业务能力，不是视觉形态。

## 3. 结论

- **采用「留下游」**：不新增 `FileUpload` 单行变体，也不在本阶段抽出独立组合件。理由：唯一证据来源是 `momei` 单仓，且其差异集中在值语义与上传编排（业务层），抽到库里会把业务上传契约带进组件库。
- **补充配方文档（记录性，不实现）**：单行上传的可复用结构为 `InputGroup` + `Input`（URL 值）+ 图标 `Button`（`loading` 表达上传中）+ 隐藏原生 file + `#extra` 插槽；拖放与直传由使用方 composable 承担。该结论登记在本文与 Backlog §1.11 的说明句，不新增组件页。
- **重新评估条件**：出现**第二个**下游需要同样的单行上传字段，**且**其上传编排与 `momei` 高度一致时，再评估抽出独立组件（暂命名 `UploadField`，**不是** `FileUpload` 的变体）；届时须同时给出 `File[]` 与 `string` 两种值语义的边界。

## 4. 非目标与后续

- 非目标：不实现变体 / 新组件、不改 `FileUpload` 现有 props / 插槽 / 事件、不改下游仓库。
- 后续：本条结论只影响 Backlog 文案；`1.7.0` 发布面不受影响。

## Review Gate

- R1（audit-depth `quick`）：**Reject**。blocker 1（重新评估条件在记录与 Backlog 两处「或 / 且」不一致）；suggest 2（`#extra` 绝对化、模型类型 `File[]` 应为 `File[] | null`）。
- R2（delta 复审，`quick`）：**Pass**。两处条件统一为「且」，suggest 已采纳。
