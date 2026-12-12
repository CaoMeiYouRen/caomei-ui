# Phase 63 M4-1：`ActionSheet` 多档高度设计与契约

- **时间**：2026-12-12
- **条目**：Phase 63 M4-1（`ActionSheet` 多档高度设计与契约）
- **性质**：只读评估 + 设计契约；不改组件源码
- **输入**：`caomei-todo/docs/design/06-caomei-ui-reevaluation.md` §5（底部面板多档高度）；Phase 63 登记 §2 / §7

## 1. 取证

| 项 | 读数 | 来源 |
| :--- | :--- | :--- |
| 现默认 | 底部 Drawer `height: min(90dvh, var(--caomei-drawer-size, 420px))`（`md` 档 420px） | `src/components/drawer/drawer.vue` |
| `ActionSheet` 现状 | 固定 `size="md"`，不暴露高度档位 | `src/components/action-sheet/action-sheet.vue` |
| 下游现状 | 需要多档时改用 `CaomeiDrawer` 自定义，不 fork `ActionSheet` | `caomei-todo` 06 §5 |
| 下游实际页面 | 仓库内未检索到底部多档 `Drawer` 的当前用法；属文档化组合缺口 | `caomei-todo` 只读扫描 |

结论：**go（最小 API）**。理由：

1. 能力缺口真实存在且下游已用 workaround，但只有单一下游、无当前页面级重复实现；
2. 改动是**纯增量**：`Drawer` 已具备 320 / 420 / 560 三档与 `min(90dvh, …)` 收敛、安全区与内部滚动，`ActionSheet` 只是没有透出；
3. 不新增组件、不新增依赖、默认形态（`md` 420px）不变，回归面可控；
4. 若后续出现第二个下游或需要非档位高度，再评估 `auto` / 百分比档，不在本阶段扩面。

## 2. API 契约

| Prop | 类型 | 默认 | 说明 |
| :--- | :--- | :--- | :--- |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 高度档位，映射 Drawer 的 320 / 420 / 560px（受 `min(90dvh, …)` 收敛）；默认与现状逐值一致 |
| `height` | `string \| number` | — | 显式高度上限：数字按 px，字符串原样（如 `'60vh'`、`'calc(100dvh - 8rem)'`）；设置后覆盖 `size`。非法值（非有限数 / ≤0 / 空串）忽略并告警一次 |

优先级：`height` > `size` > Drawer 默认（420px）。

实现方式：`size` 透传给 `CaomeiDrawer`；`height` 解析后以内联 `--caomei-drawer-size` 写到 Drawer 内容层（内联声明优先于档位类，且不新增全局变量）。

### 滚动与安全区

- 面板高度仍由 Drawer 的 `min(90dvh, --caomei-drawer-size)` 计算；正文 `overflow: auto`，取消项常驻底部。
- 底部内边距继续叠加 `--caomei-safe-area-bottom`；`height` 只改高度上限，不绕过安全区。
- 键盘弹出时 visual viewport 收缩由 Drawer 既有 `--caomei-visual-viewport-height` 承担，不新增逻辑。

### 无障碍

- 模态语义、可访问名、焦点移入 / 回归、Esc 与遮罩关闭全部沿用 Drawer，不新增分支。
- 高度变化不改变 DOM 顺序与可访问名；条目不因高度不足被隐藏（滚动可达）。

## 3. 落点

| 文件 | 动作 |
| :--- | :--- |
| `src/components/action-sheet/types.ts` | 新增 `size` / `height` 类型与注释 |
| `src/components/action-sheet/action-sheet.vue` | 透传 `size`；解析 `height` 并写内联变量 |
| `src/components/action-sheet/action-sheet.test.ts` | 档位透传 / 默认不变 / `height` 覆盖 / 非法值忽略 |
| `docs/components/action-sheet.md`、`docs/i18n/en-US/components/action-sheet.md` | API 与高度档位、安全区 / 滚动说明 |
| `docs/examples/action-sheet/heights.vue`（中英） | 三档 + 自定义高度示例 |
| M4-3 | 移动端矩阵、E2E、视觉基线；记录 420px 默认形态零回归 |

## 4. 边界

- 不做 `auto` 内容高度、不做百分比档位、不做上下方向面板（`ActionSheet` 固定底部）。
- 不修改 Drawer 的档位值；不新增 CSS 全局变量。
- 不改变默认 `md` 形态；默认 420px 的视觉基线在 M4-3 复核。
- 下游升级窗口由用户另行裁定（本阶段不发布 `1.8.0`）。
