# Phase 50 M1-2：`DragSort` 依赖与无障碍评估

> 时间：2026-12-02
> 触发：Phase 50 登记批次 M1-2（[登记记录](./2026-12-01-phase50-registration.md) §2）；用户 D8 裁定「先出评估，未评估前不引入依赖」。
> 性质：**评估记录（零实现、零依赖安装）**。结论决定 M4-1 的落地路径。

## 1. 评估口径与证据来源

- **五轴**：体积（min / gzip，树摇前）、许可、SSR（模块求值期是否访问 `window` / `document`）、触屏（Pointer / Touch、长按、自动滚动）、键盘替代（方向键排序、焦点保持、读屏可读）。
- **证据来源**（2026-12-02 实时读取）：
  - npm registry `latest` 元数据（版本、license、依赖、peer、unpackedSize、provenance）。
  - Bundlephobia size API（min / gzip）。
  - 发布 tarball 源码检索（`package/index.mjs`、`package/dist/*.js`）：`typeof window` / `typeof document` 守卫、`onBeforeUnmount`、`pointerdown` / `pointermove` / `touchmove`、`keydown`、`aria-*`。
- **不采用**：原生 HTML5 Drag and Drop（移动端支持差，登记记录已列非目标路径）。

## 2. 候选对比

| 候选 | 版本 / 许可 | 体积（min / gzip） | 依赖与 peer | SSR | 触屏 | 键盘替代 |
| :--- | :--- | ---: | :--- | :--- | :--- | :--- |
| `@formkit/drag-and-drop` | 0.9.0 / MIT | 53.6 KB / **14.1 KB** | 运行时 0；`@marko/runtime-tags` 为 optional peer | `isBrowser = typeof window !== 'undefined'`，非浏览器直接返回；Vue 适配层用 `onBeforeUnmount` 清理 | Pointer Events + `longPress` 配置 + 合成滚动（`handleSynthScroll`），支持多父容器 | 只有 `Escape` 取消；**无方向键排序**；有 `aria-selected` 与焦点处理 |
| `vue-draggable-plus` | 0.6.1 / MIT | 41.9 KB / **14.5 KB**（dist 内含 SortableJS） | 运行时 `@types/sortablejs`；SortableJS MIT | 顶层有 `typeof document` 守卫，但 SortableJS 内部大量 `window` 访问；SSR 需实测 | 成熟（SortableJS touch 事件、自动滚动、`group` 跨容器） | 无方向键排序；需自建 |
| 自研 Pointer 内核 | — | 0（复用 `useSwipeGesture` 与共享工具） | 0 | 完全可控 | 长按、自动滚动、跨容器都要自写 | 完全可控 |
| 原生 HTML5 DnD | — | 0 | 0 | 浏览器事件 | 移动端支持差 | 无 | 

- **体积口径**：均为 Bundlephobia 的 tree-shaken 前主入口读数，不是本库最终增量；接入后仍以消费方树摇探针为准。
- **许可口径**：两个第三方库均 MIT；`@formkit/drag-and-drop` 0.9.0 带 npm provenance/attestation，registry 元数据可核。

## 3. 结论

- **M4-1 采用 `@formkit/drag-and-drop@0.9.0`（精确版本，不加 `^`）**，理由：
  1. 唯一同时满足「零运行时依赖 + SSR 守卫 + Pointer 触屏 + 长按 + 自动滚动」的候选；
  2. 体积与本库现有可选内核（如 `qrcode` 异步 chunk 8.8 KB gzip）同一量级，且只在 `DragSort` 使用时进入消费方产物；
  3. Vue 适配层自带卸载清理，可与本库 `onBeforeUnmount` 纪律对齐。
- **键盘替代不依赖该库**：M4-2 自建「上移 / 下移按钮 + 焦点保持 + `aria-live` 位置播报」；库的 `Escape` 取消只作为手势中断补充。
- **自研 Pointer 内核不作为首选**：虽然零依赖，但长按区分、自动滚动、跨容器与滚动竞争的成本高于本阶段容量；若上文失败条件触发，再回退自研。

## 4. 失败条件（触发任一即回退自研或暂缓 M4）

1. **SSR 泄漏**：`pnpm build` 后 `pnpm check:nuxt` 或 SSR 渲染路径出现 `window` / `document` 求值错误。
2. **许可/来源异常**：license 非 MIT、provenance 校验失败或包内容与 registry 元数据不符。
3. **触屏不可用**：Playwright 390 档长按拖拽、自动滚动或跨容器排序无法稳定通过；或手势与页面纵向滚动冲突无法通过配置消除。
4. **体积超限**：消费方树摇探针中 `DragSort` 未使用时不进入产物、使用时增量超过 **20 KB gzip**。
5. **键盘替代不可行**：无法在不侵入库内部状态的前提下实现焦点保持与顺序回写。

## 4.1 接入形态与体积边界

- `@formkit/drag-and-drop` 作为**直接依赖**随包安装；tsdown 将其 external 化，`dist/components/drag-sort/drag-sort.js` 仅保留 `import { useDragAndDrop } from '@formkit/drag-and-drop/vue'`（产物 7.0 KB），内核代码不进入本库单文件。
- 未使用 `DragSort` 的消费方由打包器 tree-shaking 丢弃该 chunk；但依赖仍会随 `caomei-ui` 安装，这是「为 P0 拖拽排序换取零运行时依赖内核」的代价。
- 本阶段未新增独立树摇门禁；体积失败条件 4 以消费方探针实测增量 > 20 KB gzip 为准。

## 5. 未覆盖边界

- 未在真实 iOS / Android 设备验证长按延迟与滚动惯性；仅以源码能力与后续 Playwright 移动档为准。
- 未比较 `vuedraggable`（Vue 2 时代）与 `sortablejs` 直接接入；二者与 `vue-draggable-plus` 同内核，收益不增。
- 未评估该库 0.x 的 API 稳定性承诺；M4-1 以精确版本 + 组件层隔离（不把库类型暴露给消费方）降低升级成本。

## 6. 后续动作

- M4-1：接入依赖并实现受控顺序、长按拖拽、自动滚动、跨容器边界；单测覆盖排序与回滚。
- M4-2：键盘上移 / 下移、焦点保持、位置播报。
- M4-3：中英文档、示例、矩阵行与 Playwright（触屏档 + 键盘替代）。
