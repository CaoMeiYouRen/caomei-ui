# Phase 65 M2-1 Card filled 独立钩子

- **时间**：2026-12-13
- **条目**：Phase 65 M2-1
- **性质**：组件样式钩子（非破坏性新增）
- **输入**：[Phase 63 M2-2 记录](./2026-12-12-phase63-m2-2-centralized-variable-declarations.md)、[Phase 65 登记批次](./2026-12-13-phase65-registration.md) §2 M2-1

## 1. 变更

```css
.caomei-card--filled {
    background: var(--caomei-card-filled-bg, var(--caomei-card-bg, var(--caomei-color-bg-elevated)));
}
```

- 新增 `--caomei-card-filled-bg`，只作用于 `filled` 变体。
- 未设置时回退 `--caomei-card-bg`，再回退 `--caomei-color-bg-elevated`；既有 `--caomei-card-bg` 覆盖语义不变。
- `outlined` / `elevated` 不消费新钩子。
- 不集中声明默认值（保持 Phase 63 的低特异性覆盖口径）。

## 2. 验证

| 项 | 结果 |
| :--- | :--- |
| `playwright test test/e2e/card-surface.e2e.ts --project=desktop` | **2 passed**（旧钩子兼容 / 新钩子优先 / outlined 不受影响） |
| `pnpm capture:styles` | **420 项 0 差异**（默认值未变） |
| `vitest run test/contracts/disclosed-variable-declarations.test.ts` | **5 passed**（filled 回退链断言同步；CI 首跑发现旧断言仍按两条 fallback 计数） |
| `eslint` / `lint:css:check` / `lint:md:check` | 通过 |
| 文档 | `card.md` / `card.md`（en-US）样式定制表 + `theming.md` §4.1 口径同步 |

E2E 夹具（`#card-surface`）：

- `#card-filled-bg`：只设 `--caomei-card-bg: rgb(1, 2, 3)` → 背景 `rgb(1, 2, 3)`；
- `#card-filled-hook`：同时设旧钩子与 `--caomei-card-filled-bg: rgb(4, 5, 6)` → 背景 `rgb(4, 5, 6)`；
- `#card-outlined-hook`：只设 filled 钩子 → 与默认 outlined 背景一致。

## 3. 边界

- 不改变 `--caomei-card-bg` 的默认值或既有覆盖行为；不新增集中声明。
- 未新增视觉基线面；`capture:styles` 的 card 采样已覆盖默认计算值，E2E 覆盖钩子语义。
- 下游无需迁移；需要只覆盖 filled 时改用新钩子。

## 4. 未覆盖面

- `hoverable` / `as` 等其他 Card 行为不受影响，未重复验证。
- 暗色主题下钩子解析同一套 CSS 变量，未单独加暗色用例（`capture:styles` 覆盖默认暗色采样）。
