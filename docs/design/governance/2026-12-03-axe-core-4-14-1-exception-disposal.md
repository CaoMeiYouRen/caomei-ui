# `axe-core` 4.14.1 例外重裁定与升级

> 时间：2026-12-03
> 触发：阶段外处置 PR #95（dependabot `axe-core` 4.14.0 → 4.14.1）；4.14.1 下 `CaomeiDatePicker` / `CaomeiPopconfirm` 的 `aria-valid-attr-value` 例外不再命中，a11y 守卫反向断言失败。
> 性质：**依赖升级与例外清单裁定记录**，不涉及组件实现。

## 1. 上游变化

- axe-core 4.14.1 修复 `aria-valid-attr-value` 的 `aria-controls` 复核口径（上游 #5408）：仅在 IDREF 缺失时置 `needsReview`，popup 存在时不再要求人工复核。
- 因此 4.14.0 时点「带 `aria-haspopup` 即无条件 needsReview」的结论**自 4.14.1 起不再成立**；相关历史记录（2026-09-26 / 2026-11-24）保留为时点值，不复改正文。

## 2. 处置

- `package.json`：`axe-core` `^4.13.0` → `^4.14.1`，把裁定与版本下限绑定。
- `test/a11y/exceptions.ts`：删除 `CaomeiDatePicker` 与 `CaomeiPopconfirm` 的 `aria-valid-attr-value` incomplete 例外各 1 条；其余例外不动。
- 等价断言（删除例外的依据，均已在位）：
  - `src/components/date-picker/date-picker.test.ts`：受控 open 时 `aria-controls` 指向面板。
  - `src/components/popconfirm/popconfirm.test.ts`：展开时触发器 `aria-controls` 指向面板 id。
- 悬空引用仍会被 axe 判 `needsReview`（4.14.1 仅在 IDREF 缺失时触发），因此不受检面收窄。

## 3. 验证

- `pnpm exec vitest run test/a11y/a11y.test.ts`：111 / 111 通过（`CaomeiDatePicker` 仅剩 `label-content-name-mismatch` 例外，`CaomeiPopconfirm` 零例外）。
- `pnpm test`：234 文件 / 4249 例通过。
- `lint:check` / `typecheck` / `lint:md:check` / `docs:check:links` / `check:governance-records` / `check:planning-numbers` 通过。
- `axe-core` 仅在 `devDependencies`，无运行时 / peer 引用。

## 4. 后续

- 防复发增强（未纳入本次最小改动）：为「悬空 `aria-controls` 仍触发该规则」补一条正向对照用例。
- PR #95 按本记录关闭并注明等效提交。
