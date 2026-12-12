# Phase 65 M1-1 单行上传字段形态评估（2026-12-13 复核）

- **范围**：复核 [Phase 60 M3-1](./2026-12-09-phase60-m3-1-file-upload-single-line.md) 的「留下游」结论是否仍成立；只评估，不实现。
- **依据**：[Phase 65 登记批次](./2026-12-13-phase65-registration.md) §2 M1-1；用户 2026-12-13 裁定「单行上传字段先评估再决定」。
- **快照**：`caomei-ui` `2340dcf0`；`momei` `c6e4e386`；`caomei-todo` `4875fde`；`dependfix` `1fd57d2f`；`caomei-auth` `3a344e76`。下游只读。

## 1. 复核口径

Phase 60 M3-1 的重新评估条件（两处载体已统一为「且」）：

> 出现**第二个**下游需要同样的单行上传字段，**且**其上传编排与 `momei` 高度一致时，再评估抽出独立组件（暂命名 `UploadField`，不是 `FileUpload` 的变体）。

本次逐项取证：① `momei` 当前用量；② 其余目标下游是否存在同类字段；③ 若存在，其上传编排是否与 `momei` 高度一致。

## 2. 取证

### 2.1 `momei`（唯一同类字段来源）

- `rg -l "<AppUploader" momei --glob '!node_modules' --glob '!docs'` → **5 个文件**；`rg -n` → **7 处**（Phase 60 快照为 6 文件 / 8 处，差异来自下游自身重构，不是新增采用方）。
- 形态：`InputGroup` + `Input`（URL 值）+ 图标 `Button`（`loading`）+ 隐藏原生 `input[type=file]` + 整块拖放 + `#extra` 插槽；上传由 `useAppUploaderField` 直传并回写 URL。
- 结论：仍属**单仓**证据。

### 2.2 其余目标下游

| 项目 | 同类「URL 输入 + 上传按钮 + 拖放」字段 | 实际形态 | 是否满足条件 |
| :--- | :-: | :--- | :--- |
| `caomei-auth` | 无 | 无文件上传字段 | 否 |
| `caomei-todo` | 无 | 附件区为 `<label>` + 隐藏原生 file；列表背景用 `CaomeiFileUpload`（拖放区 + 列表） | 否（形态不同） |
| `dependfix` | 无 | `credentials.vue` 为隐藏 `.pem` file input + `CaomeiButton`，值是证书内容而非 URL 字段 | 否（形态不同） |
| `afdian-linker` / `rss-impact-next` | 无 | 未检索到文件上传字段 | 否 |

> 检索口径：`rg -l "type=\"file\"|FileUpload|Upload" <repo> --glob '!node_modules' --glob '!dist' --glob '!coverage'`，逐仓人工判读形态；`caomei-todo` / `dependfix` 的命中已逐处核对。

## 3. 结论

- **维持「留下游」**：重新评估条件未满足——没有第二个下游需要同样的单行上传字段；现有 `caomei-todo` / `dependfix` 的上传形态与 `momei` 不同，不构成「上传编排高度一致」。
- **不新增 `UploadField` / `InputUpload` 组件，不做 `FileUpload` 变体**；M1-2 以本结论关闭，不交付代码。
- **保留既有配方**：`InputGroup` + `Input`（URL）+ 图标 `Button`（`loading`）+ 隐藏原生 file + `#extra`；拖放与直传由使用方 composable 承担（见 Phase 60 M3-1 §3）。
- **未来触发**：出现第二个下游且上传编排与 `momei` 高度一致时，再按独立组件评估；届时须同时定义 `string` 值语义、`uploader` 事件边界与上传三态责任。

## 4. 边界

- 本记录不修改 `FileUpload`、不新增组件页、不修改下游仓库。
- `momei` 用量为 2026-12-13 快照；后续新增采用方须重新取证。
- 若用户改判「即使单仓也做组件」，须另立条目并重新评估 API 与维护成本。

## Review Gate

- R1（`quick`）：**Pass**。取证覆盖四个目标下游；结论与 Phase 60 M3-1 的重新评估条件逐字对应；未把「momei 多处用法」误算为「第二个下游」。
