# Phase 63 M3-2：`Image` 预览视觉基线条目

- **时间**：2026-12-12
- **条目**：Phase 63 M3-2（`Image` 预览视觉基线条目）
- **性质**：视觉回归装置扩面 + 基线新增
- **输入**：Phase 61 M1-1 §5.5（`Image` 预览无视觉基线）；既有 `docs-image-preview-zoom.e2e.ts`（行为 / 尺寸）

## 1. 基线条目

| 项 | 内容 |
| :--- | :--- |
| 用例 | `test/visual/components.visual.ts` → 形态轴 `image-preview`（`setup: 'image-preview'`） |
| 目标 | `.caomei-image__preview-content`（占满 1280×800 视口，含工具条 / 关闭按钮 / 预览图） |
| 主题 | `image-preview-light.png` / `image-preview-dark.png`（各 1280×800） |
| 夹具 | `#basic-layout-image`（`CaomeiImage preview`）；先经 `#basic-layout-image-toggle` 注入 data URI，再点击预览入口 |
| 判别力前置 | 断言预览图 `complete && naturalWidth > 0`——图未渲染时基线只剩工具条，覆盖不到「图被压成 0×0」的缺陷路径 |
| 下界守卫 | `MIN_FORM_AXIS` 7 → 8 |

## 2. 验证

| 项 | 结果 |
| :--- | :--- |
| 新增基线 | `--update-snapshots` 写入 2 张（light 45,034 B / dark 44,151 B，均 1280×800） |
| 正常复跑 | `playwright test --config playwright.visual.config.ts -g "Image 预览"` → **16 passed**（过滤词命中整个形态轴 describe，8 个轴面 × 亮暗全部通过） |
| 负向对照 | `VISUAL_NEGATIVE_CONTROL=1` 同过滤 → **2 failed**（`image-preview-light` / `-dark` 均产生 diff），失败路径成立 |
| 负向注入 | `.caomei-image__preview-toolbar { padding: 24px !important; }`（只影响该轴面，差异归因清晰） |

## 3. 与行为用例的分工

- `docs-image-preview-zoom.e2e.ts` 守**行为**：预览图实际尺寸 > 100、缩放 / 还原、点击空白关闭、键盘；
- 本基线守**像素外观**：工具条布局、关闭按钮、预览图与遮罩的合成结果（亮 / 暗）；
- 两者互补：行为用例可捕获 0×0，基线可捕获「尺寸正确但样式错位 / 颜色回退」。

## 4. 未纳入面（登记）

| 未纳入 | 原因 |
| :--- | :--- |
| 放大 / 旋转 / 拖动后的预览态 | 交互序列多，像素结果依赖指针轨迹；行为由 E2E 承担，暂不冻结像素 |
| 360 / 390 移动端预览 | 属移动端矩阵批次；本批固定 1280×800 |
| 其他视口（1536 / 1920） | 与宽屏基线批次分开，避免单批 > 8 张 |
| 文档站预览页外观 | 由 `docs-image-preview-zoom.e2e.ts` 与文档站构建承担，不重复冻结 |

## 5. 边界

- 不改 `Image` 组件样式；只新增基线与用例。
- 基线随用例同提交；重冻结须在治理记录留痕。

## 6. CI 补充（2026-12-12）

- 首次推送 `4658fed2` 的 Visual job 仅在这两条基线失败（各约 2% 像素差异，69 passed）。
- 根因：预览内容为 `fixed` 满视口且本身透明，元素截图会叠加背后的页面；页面滚动位置随夹具高度 / 环境漂移，导致遮罩下内容跨环境不一致。
- 处置：视觉夹具给 `.caomei-image__preview-content` 加不透明主题底色（仅测试作用域），只锁定预览内容本身；遮罩颜色由 Dialog / Drawer 基线覆盖；重冻结两张基线后复跑通过。
