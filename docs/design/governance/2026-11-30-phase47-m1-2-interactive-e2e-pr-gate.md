# Phase 47 M1-2：交互 E2E 接入 PR 门禁与负向对照

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M1-2**（接线与负向对照），族划分与预算依据 [M1-1 记录](./2026-11-30-phase47-m1-1-e2e-family-classification.md)。
> 性质：**门禁接线记录**。本记录承载接线形态、既有失败修复、负向对照与周回归语义裁定。

## 1. 接线形态

按 D4「PR 门禁只纳入交互族 spec」，在 `.github/workflows/test.yml` 新增三个并行 job：

| job name | 族 | 命令 | 超时 |
| :--- | :--- | :--- | :---: |
| `Interactive E2E (overlay)` | 浮层 22 spec | `pnpm exec playwright test <files> --project=desktop` | 25 min |
| `Interactive E2E (form)` | 表单 13 spec | 同上 | 25 min |
| `Interactive E2E (data-display)` | 数据展示 17 spec | 同上 | 25 min |

- 三 job 均用 `fail-fast` 语义（默认独立失败），任一失败即 PR 检查失败。
- `.github/mergify.yml` 的 dependabot 自动合并条件同步新增三条 `check-success`；`check:dependabot-policy` 双向对账通过。
- 不采用 GH Actions `matrix`：`check:dependabot-policy` 只能静态解析字面 job name（理由见 M1-1 §2）。

## 2. 接线前既有失败修复

M1-1 浮层族首轮 4 例失败中 3 例为确定性失败，接线前修复：

| 失败 | 根因 | 修复 |
| :--- | :--- | :--- |
| `date-picker-granular` 320 视口页面级横向溢出 × 2 | `#mobile-shell-sticky` 夹具 `.shell-fixture` 固定 `width: 320px`，叠加 section 左侧留白后在 320 视口右缘达 346px；该 spec 断言的 `documentElement.scrollWidth` 被无关 section 污染 | `.shell-fixture` 增加 `max-width: 100%` 与 `box-sizing: border-box` |
| `overlay-stacking` 内联 ColorPicker 几何前置不成立 | 点击模态触发器把页面滚回上方，`#inline-color-picker` 离开 1280×800 视口 | 该用例先 `setViewportSize({ width: 1280, height: 1200 })` 再 `reload()`，让触发器与内联面板同屏 |
| `hover-card` 聚焦展开（并行偶发） | 并行负载下 `focus()` 可能落在可聚焦性就绪前，面板未展开 | 先重试 `focus()` + `toBeFocused()`，再断言面板；不放宽面板断言 |

- **复跑读数**：`date-picker-granular` + `overlay-stacking` 定向 6 / 6 通过；`hover-card` 单文件 5 / 5 且 5 次重复全绿。
- **全量交互族复跑（修复后）**：`pnpm exec playwright test <52 spec> --project=desktop` → **233 passed / 1 skipped / 0 failed**，本地 7.4 min（跳过项为 desktop 档不执行的触屏条件用例）。
- **既有失败登记**：`hover-card` 偶发按 [测试规范 §6.1](../../standards/testing.md) 记录为并行负载偶发；修复后 5 次重复 + 全量复跑均未复现。

## 3. 负向对照

- 做法：临时把 `test/e2e/form.e2e.ts` 的两处 `toHaveText('已提交：草梅')` 改为 `toHaveText('负向对照：必然失败')`，运行 `pnpm exec playwright test test/e2e/form.e2e.ts --project=desktop`。
- 结果：**2 failed / 3 passed**，失败信息为 `unexpected value "已提交：草梅"`，证明门禁命令对表单族断言具备判别力。
- 恢复：用备份覆盖回原文件，`git diff --stat test/e2e/form.e2e.ts` 为空；随后全量交互族复跑 0 failed（见 §2）。
- 留痕：失败日志保存在本地 `test-results/negative-control.log`（gitignored），关键行已摘录本节。

## 4. 周回归 `continue-on-error` 语义

- **保持非阻断**：周回归 `test:e2e` 与 `test:e2e:gallery` 仍为 `continue-on-error: true`，承载三档全量矩阵与布局 / 视觉族，不与 PR 关键路径争抢时长。
- **失败必须可见**：新增 `Report E2E outcome (non-blocking)` 步骤（`if: always()`），任一步骤失败时写 `::warning::` 与 step summary；避免「作业绿灯但 E2E 实际失败」的静默。
- **转阻断条件**：PR 交互门禁连续 4 周全绿后，删除周回归 E2E 步骤的 `continue-on-error`，转为阻断。若出现「PR 门禁绿、周回归同类失败」，先排查档位差异（移动 / 平板档），不得直接放宽断言。

## 5. 验证

- ★ `python3 -c "import yaml; yaml.safe_load(...)"`：`test.yml` / `regression-weekly.yml` / `mergify.yml` 均可解析。
- ★ `pnpm check:dependabot-policy` → OK（三个新 job 与 `check-success` 双向一致）。
- ★ 交互族 52 spec desktop 全量 → 233 passed / 1 skipped / 0 failed（本地 7.4 min，低于 25 min 预算；命令 `pnpm exec playwright test <52 spec> --project=desktop`）。
- ★ 负向对照 → 2 failed（断言值不符），恢复后 0 failed。
- **未实测**：CI runner 实际用时与三 job 并行总时长；首次 CI 运行后回填 M1-1 §3。

## 6. 边界

- PR 门禁只覆盖 desktop 档；`mobile` / `tablet` 档的触屏语义由 M2 补齐、周回归承载。
- 未把布局与视觉族（29 spec）纳入 PR 门禁，维持 D4 裁定。
