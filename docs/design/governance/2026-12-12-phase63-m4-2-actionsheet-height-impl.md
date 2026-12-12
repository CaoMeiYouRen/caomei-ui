# Phase 63 M4-2：`ActionSheet` 多档实现

- **时间**：2026-12-12
- **条目**：Phase 63 M4-2（`ActionSheet` 多档实现）
- **性质**：组件 API + 测试 + 中英文档 + 示例
- **输入**：[M4-1 设计与契约](./2026-12-12-phase63-m4-1-actionsheet-height-design.md)

## 1. 实现

| 变更 | 内容 |
| :--- | :--- |
| `ActionSheetProps` | 新增 `size?: DrawerSize`（默认 `md`）与 `height?: string \| number` |
| 透传 | `size` 直接传给 `CaomeiDrawer`；默认 `md` 与改动前逐值一致 |
| `height` 解析 | 数字：有限且 > 0 → `${n}px`；字符串：`trim()` 后非空原样；设置后以内联 `--caomei-drawer-size` 写到 Drawer 内容层，优先于档位类 |
| 非法值 | 非有限数 / ≤0 / 空串忽略并 `warnDev` 一次；回退 `size` 档位 |
| 未改变 | 默认高度（`md` 420px / `min(90dvh, …)`）、正文滚动、取消项常驻、安全区、键盘 viewport、a11y 语义 |

实现细节：`Drawer` 的档位类用 `:where()` 在内容层声明 `--caomei-drawer-size`，内联变量可稳定覆盖；`height` 不新增全局 token，也不写 `!important`。

## 2. 测试

`src/components/action-sheet/action-sheet.test.ts` 新增 5 例：

| 用例 | 断言 |
| :--- | :--- |
| 默认档位 | 内容层带 `--md`，无内联 `--caomei-drawer-size` |
| `size="lg"` | 内容层带 `--lg`，不带 `--md` |
| `height="60vh"` | 内联变量为 `60vh` |
| `size="lg"` + `height=320` | 档位类仍为 `--lg`，内联变量 `320px`（height 优先） |
| 非法 `height`（0 / 空串） | 无内联变量，`console.warn` 仅 1 次 |

`pnpm exec vitest run src/components/action-sheet/action-sheet.test.ts`：**14 passed**（含既有 9 例）。

## 3. 文档与示例

- `docs/components/action-sheet.md`、`docs/i18n/en-US/components/action-sheet.md`：新增「高度档位」小节（档位值、`height` 优先级、上限非自适应、滚动 / 安全区 / 键盘边界）。
- 既有「焦点与滚动」改为「默认 `md` 档受 `min(90dvh, 420px)` 约束」，并指向高度档位。
- 新增中英示例 `docs/examples/action-sheet/heights.vue`（320 / 420 / 560 / 60vh 四个入口）。

## 4. 验证与边界

- `vitest`（ActionSheet）**14 passed**；`typecheck` 通过；`eslint` 通过；docs 注册表 / 示例引用 / i18n 对等 / integrity 通过。
- 未在真实浏览器验证高度：M4-3 覆盖移动端矩阵、E2E（档位与自定义高度）、视觉基线。
- 默认形态零回归的像素证据在 M4-3；本项只保证 DOM / 内联变量契约。
- 不改变 Drawer 档位值；不新增依赖；不发布 `1.8.0`。
