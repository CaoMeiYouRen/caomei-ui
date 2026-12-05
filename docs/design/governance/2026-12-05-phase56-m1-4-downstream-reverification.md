# Phase 56 M1-4：三仓下游复验

> 时间：2026-12-05
> 触发：`1.6.0` 发布后，Release workflow 自动 dispatch `downstream-compat`（[M1-2](./2026-12-05-phase56-m1-2-1.6.0-release.md)）。
> 口径：只读复验，**不修改下游仓库**；失败项登记 follow-up。

## 1. 复验结果

- 运行：[`downstream-compat` run `47509707526`](https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/47509707526)（`workflow_dispatch`，HEAD `72fc872b`）。
- 目标版本：`caomei-ui@1.6.0`（`npm view caomei-ui version` 在 job 内解析为 1.6.0）。

| 仓库 | typecheck / build | 关键流 / 视觉 | 说明 |
| :--- | :--- | :--- | :--- |
| `caomei-auth` | ✅ success | ⚠️ 未覆盖 | 本次 job 的 critical / visual 命令为空；1.5.0 曾因 lockfile 供应链策略在 Visual regression 失败，本次未重跑该面 |
| `dependfix` | ✅ success | ⚠️ 未覆盖 | 本次 job 的 critical / visual 命令为空，仅验证 typecheck / build |
| `momei` | ✅ success | ❌ failure / skipped | critical 移动端 E2E 失败（`.admin-markdown-editor .cm-content` 不可见，mobile-chrome / mobile-safari）；critical 失败后 Visual regression skipped |

## 2. momei 失败根因

- momei 在 `components/admin/mavon-editor-client.client.vue` 使用 `CaomeiRichTextEditor`，**未传 `kernel`**。
- `1.6.0` 的可选 peer 内核加载为「优先 `kernel` 注入，缺省回退运行期说明符」；运行期说明符带 `@vite-ignore`，Vite 浏览器构建不会静态打包 `md-editor-v3`，浏览器中裸说明符无法解析 → 编辑器降级为加载失败占位，`.cm-content` 不出现。
- 该行为在 `optional-kernel.ts` 文件头与 README「可选 peer」段有记录，但 `1.6.0` 发布说明未显式写成迁移要求，导致下游未预期。

## 3. 处置

- **本仓**：已修正 `docs/release-notes/1.6.0.md` 与 GitHub Release 正文，新增「可选 peer 内核注入（迁移要求）」段与已知限制条目（见 [M1-3](./2026-12-05-phase56-m1-3-version-sync.md) §3）。
- **下游 follow-up（不在本仓修改）**：momei 在 `mavon-editor-client.client.vue` 接入 `CaomeiRichTextEditor` 时传入 `kernel`：
  ```ts
  import { MdEditor, config } from 'md-editor-v3'
  import 'md-editor-v3/lib/style.css'
  // <CaomeiRichTextEditor :kernel="{ MdEditor, config }" ... />
  ```
  Chart 接入时：`import VChart from 'vue-echarts'` + `import 'vue-echarts/style.css'`，传 `:kernel="{ VChart }"`；图表配置走 `option`，图表类型 / 组件 / 渲染器由消费方 `use([...])` 按需注册，语言包也由消费方导入。
- **再评估触发条件**：momei 完成 kernel 接入后重跑下游复验；若出现其他浏览器场景未传 `kernel` 的同类失败，评估在 1.6.x 补丁中恢复「浏览器可解析」的静态回退（需同时满足「未安装 peer 仍可构建」）。

## 4. 结论

三仓 typecheck / build 2 / 3 通过；关键流仅 momei 覆盖且失败，视觉未执行（momei 视觉 skipped，caomei-auth / dependfix 未配置）。momei 的失败为 1.6.0 可选 peer 迁移要求未在下游落地，属**设计取舍导致的消费方可见行为变更，非实现缺陷**。发布说明已修正，下游接入方式与再评估条件已登记。
