# Phase 57 M3-4：VirtualList 视觉基线（2026-12-06）

## 1. 结论

- `VirtualList` 纳入 `test:visual` 采样面：新增 `#ds-virtual-list` 确定性夹具（40 项、行高 28、根高度 196）、采样登记 `virtual-list`、下界守卫 16 → 17；夹具按测试规范追加在 `<main>` 末尾（`#virtual-list` 之后）。
- 生成两张基线 `virtual-list-light.png` / `virtual-list-dark.png`，复跑 0 差异；字体覆盖自检通过。

## 2. 采样面增量

| 项 | 变化 |
| :--- | :--- |
| `SAMPLE_SECTIONS` | + `{ id: 'ds-virtual-list', name: 'virtual-list' }` |
| `MIN_SECTIONS` | 16 → 17 |
| 常驻负向对照 | + `#ds-virtual-list { padding: 24px !important; }`（判别力自证） |
| 基线 | + 2 张（亮 / 暗） |
| 夹具 | `test/e2e/fixtures/app.vue`：`#ds-virtual-list` + `visualListItems`（40 项固定），位于 `<main>` 末尾 |

夹具刻意与 e2e 的 1 万行列表解耦：行数、内容、行高与视口都固定，避免基线随 e2e 夹具调整漂移。

## 3. 验证

```bash
# 生成（仅本受检面）
npx playwright test --config playwright.visual.config.ts --update-snapshots -g "virtual-list"

# 复跑（0 差异）+ 全量视觉（含夹具顺序变更后的 61 例）
npx playwright test --config playwright.visual.config.ts -g "virtual-list|字体已加载"
npx playwright test --config playwright.visual.config.ts

# 判别力自证（预期 2 failed，注入态不得 update）
VISUAL_NEGATIVE_CONTROL=1 npx playwright test --config playwright.visual.config.ts -g "virtual-list"
```

- 结果：复跑 `-g "virtual-list|字体已加载"` 3 passed（字体覆盖 + 亮 / 暗）；`npx playwright test --config playwright.visual.config.ts` 全量视觉 61 passed（4.5m）；`VISUAL_NEGATIVE_CONTROL=1 ... -g "virtual-list"` 负向对照 2 failed（预期）。
- 环境：Playwright 1.65.1 / Chromium revision 1255 / 本机 Linux（与既有基线同环境）；字体子集自检覆盖 `item-`、数字与 `·`。

## 4. 边界

- 仅冻结默认形态（垂直、固定行高）；默认 `scrollbar: 'hover'` 在非悬停截图下不出现轨道 / 滑块，故滚动条与密度 / 横向 / 空态等形态仍由 e2e 与组件页覆盖，未纳入像素基线。
- 基线只在本机生成，CI `Visual` job 首跑由 PR 复核（与既有流程一致）；治理索引当前 523 条记录。
