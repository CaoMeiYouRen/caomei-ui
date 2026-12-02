# Reka UI 2.12.0 适配与迁移注意

> 时间：2026-12-02
> 触发：Phase 50 M6（用户 2026-12-02 指令「`reka-ui` 2.12.0 适配还是得有」）。
> 性质：**依赖升级与行为适配记录**。范围与验收口径见 [Phase 50 登记批次](./2026-12-01-phase50-registration.md) §2 M6。

## 1. 依赖变化

- `reka-ui` 2.11.0 → **2.12.0**（精确版本），`pnpm-lock.yaml` 同提交。
- 上游 peer 下限提高到 `vue >= 3.5.22`；本包 `peerDependencies.vue` 同步为 `^3.5.22`，README / getting-started / version-policy / architecture 同步。
- 新增 `@formkit/drag-and-drop@0.9.0` 属 M4-1，与本升级无耦合。

## 2. 行为变化与适配

| 变化 | 影响 | 本库适配 |
| :--- | :--- | :--- |
| Tooltip / Popover / HoverCard 内容改为 `defineAsyncComponent` | 内容在动态导入完成后才挂载，`$el` 初始为注释占位 | `useOpenStateIsolation` 增加异步内容根支持：open 模式用 body `MutationObserver` 等待插入，内容移除即回退；popover / dropdown-menu / context-menu 根 provide `openStateKey`，内容 inject 后按根开合同步回退 |
| Stepper 触发器把描述并入可访问名 | `aria-labelledby` 同时指向标题与描述，`aria-describedby` 仅在消费方另行命名时输出 | `CaomeiStepperTrigger` 只在标题与描述都缺席时清空 `aria-labelledby`；组件页「无障碍」补说明 |
| `useBodyScrollLock` 默认不再把 `body.margin-right` 置 0，`padding-right` 在原值上叠加滚动条宽 | overlay E2E 的几何推导需按新语义更新 | `overlay-collaboration.e2e.ts` C3 单层 / 栈改为宽度变化 0、padding 叠加、margin 保持原值 |
| Combobox 空态改为 `role="option"` + `aria-disabled="true"` | 选项计数需排除空态 | AutoComplete 用例按类名排除空态并显式断言其语义 |
| Tooltip / Popover 等内容异步化后，集合 / 删除按钮的登记时序变化 | 相关单测在点击前需等待一次异步刷新 | TagsInput / InputOtp 等用例补 `nextTick` / `flushPromises` |

## 3. 消费方可见影响

- 公共组件 API 无破坏性变更；`Tooltip` / `Popover` / `HoverCard` 首次打开的内容挂载晚一个微任务（视觉上无感知，动画仍在内容挂载后播放）。
- `Stepper` 的读屏名称会同时包含描述文本；如需保持「标题为名、描述为说明」的旧读法，可在外层显式提供 `aria-label` / `aria-labelledby`。
- 依赖要求的 Vue 最低版本提高；Vue 3.5.0–3.5.21 的消费方需先升级。

## 4. 验证

- `pnpm test`：232 文件 / 4223 用例全绿。
- `pnpm typecheck` / `pnpm build` / `pnpm check:build` / `pnpm check:nuxt` 通过。
- Overlay E2E：C3 4 例通过；其余 overlay 规格在 desktop 档按单文件运行复核（受夹具加载负载影响，批量并发会超时，单文件为稳定口径）。
- 未覆盖：mobile / tablet 档 overlay、异步 chunk 加载失败、forceMount 实例替换与 SSR 水合后的属性建立时序。

## 5. PR #86

- Dependabot PR #86（`reka-ui` 2.11.0 → 2.12.0）与本地等效提交一致；**2026-12-02 已按用户授权关闭**，并注明本地等效提交 `b499e650`。
