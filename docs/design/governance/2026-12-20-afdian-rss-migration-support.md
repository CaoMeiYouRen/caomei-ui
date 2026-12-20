# 2026-12-20 afdian-linker / rss-impact-next 迁移护航首批交付

- **时间**：2026-12-20
- **性质**：下游迁移能力交付与真实验证记录（不登记阶段编号，不构成发布授权）
- **输入**：[七家下游反馈汇总](../../plan/drafts/2026-12-20-downstream-feedback-consolidated.md)、[Backlog](../../plan/backlog.md)
- **边界**：最小改动、向后兼容；不改下游仓库、不 push、不发布；D1~D5 未单独裁定的项按调研推荐与最小风险推进

## 1. 交付面

| 项 | 结果 | 载体 |
| :--- | :--- | :--- |
| P0 `Select` / `AutoComplete` 必填语义（N1） | 新增 `required?: boolean`：Select 透传 Reka `SelectRoot`，触发器输出 `aria-required="true"` 并在 `name` 时作用于隐藏原生 `select`；AutoComplete 输入框输出 `aria-required="true"` 并在 `name` 时作用于隐藏表单控件；`allowEmptyValue` 开启后原生校验失效时开发期告警；`FormItem` 插槽 `required` 可直接绑定 | `src/components/select/{types.ts,select.vue}`、`src/components/auto-complete/{types.ts,auto-complete.vue}`；单测 `select.required.test.ts` / `auto-complete.required.test.ts` |
| P0/P1 `Dialog` `maximizable`（N10 部分） | 新增 `maximizable` / `maximizeLabel` / `restoreLabel`；头部最大化 / 还原按钮，全屏视口铺满且暂不应用 `breakpoints`；关闭后恢复默认尺寸；抛 `maximize` / `unmaximize`；新增 17 语 `dialog.maximize` / `dialog.restore` 文案与内置图标 | `src/components/dialog/{types.ts,dialog.vue}`、`src/icons/internal-icons.ts`、`src/locale/*.ts` |
| P0/P1 `registerLocale` 运行期响应（N12） | 注册表保持普通对象，新增内部响应式版本号；`provideLocale` 的文案 / 语言标识 computed 读取版本号，已创建 provider 在后续注册或更新语言后自动重算；`use-locale` 测试覆盖响应式生效与重复注册 | `src/locale/index.ts`、`src/_shared/locale-registry.ts`、`src/composables/use-locale.ts` |
| P0/P1 迁移文档与 Vuetify 指南（N5 / N14 部分） | PrimeVue 迁移页中英新增「迁移前置与 1.8.0 注意」（Node >=22、`@lucide/vue` 直接依赖、Select required/null 哨兵、MultiSelect max-width 过渡、FormItem 间距、Dialog 自动分层与 maximizable、DataTable 列 API、Toast/Confirm、i18n 注册）；新增中英 Vuetify 迁移指南与导航；Select / AutoComplete / Form / Dialog / Locale 组件页中英同步；1.8.0 升级指南补下游迁移补充与核对清单 | `docs/guide/primevue-migration.md`、`docs/guide/vuetify-migration.md`、`docs/release-notes/1.8.0-upgrade.md` 及对应英文页 |
| `Select` `null` 选项（rss「全部 / 未分类」） | 维持 Backlog §3 不采纳 `null` 选项；文档明确改用 `''` 哨兵 + `allowEmptyValue` 并在 API 边界转换 `null` | Select / AutoComplete / Vuetify / PrimeVue 迁移文档 |
| Backlog / 规划同步 | 移出已交付 N1 / N5 / N12；N10 收窄为提交中防关闭（`busy`）；N14 保留剩余细项；历史归档同步；`todo.md` 维持现状（不复写已交付内容） | `docs/plan/backlog.md`、`docs/design/governance/2026-12-09-backlog-history-archive.md` |

## 2. 兼容性与风险

- 新增 props / events / 文案键均为 additive，不改变既有默认行为；`Dialog` 未传 `maximizable` 时头部与行为不变。
- `AutoComplete` / `Select` 的 `required` 仅新增可选 prop；未传时 Select 沿用 Reka `aria-required="false"` 输出口径，不改变既有 DOM 行为。
- `registerLocale` 从「仅先注册」变为「运行期也可重算」：原先依赖 provider 快照的用法不变，延迟注册改由响应式版本触发；仍建议渲染前 `await` 注册以避免首帧回落与未注册告警。
- 新增 `maximize` / `restore` 两键需补齐全部 17 语（已按既有风格补写，非 zh-CN / en-US 待母语复核）。
- 未做项：N7 DataTable `setPageSize` 双 `page`（不在本轮 afdian/rss 迁移缺口内，保留 Backlog）；N8 主题覆盖契约文档；N9 受控 selection 文档/API；N10 的 `busy` 防关闭；N11 Toast 去重/响应式；N13 reduced-motion；N14 剩余组件页与工程细项；低优先 N2/N3/N4 保留 Backlog。

## 3. 验证与浏览器证据

- **静态/治理门禁**（执行于本轮工作区）：`pnpm lint:check`、`pnpm lint:css:check`、`pnpm lint:md:check`、`pnpm typecheck`、`pnpm governance:check`、`pnpm docs:check`、`pnpm build` 全部通过（详见提交记录与 Review Gate 工件）。
- **单测**：新增 / 更新 `select.required.test.ts`、`auto-complete.required.test.ts`、`dialog.test.ts`、`use-locale.test.ts`、`internal-icons.test.ts`；全量 `pnpm test` 通过（测试环境需规避宿主全局 gpg 路径：`GIT_CONFIG_GLOBAL=/dev/null pnpm test`，否则既有 git 夹具单测因 `/mnt/c/.../gpg.exe` 不存在失败，与本轮改动无关）。
- **真实浏览器（ui-validator）**：Playwright Chromium 在 `desktop`（1280×800）与 `mobile`（390×844）两档运行 `test/e2e/migration-features.e2e.ts`，覆盖亮 / 暗两主题：
  - `Select` / `AutoComplete` 在 FormItem 集成下 `aria-required="true"`，隐藏原生 `select[name="fruit"]` / `input[name="tag"]` 带 `required`，`form.checkValidity()` 为 `false`；`FormItem` 的 `aria-labelledby` / `aria-describedby` / `aria-invalid` 生效。
  - `Dialog` 最大化后 `aria-label` 由「最大化」切换为「还原」，`aria-pressed` 同步，`maximize` 事件计数为 1；面板包围盒与视口宽高差 ≤ 1px、无横向溢出；还原后 `unmaximize` 计数为 1、关闭后恢复默认尺寸。
  - 打开态 axe 抽检（`aria-allowed-attr` / `button-name`）0 违规；亮 / 暗主题均无 console error / pageerror。
  - 复跑命令：`node_modules/.bin/playwright test test/e2e/migration-features.e2e.ts --project=desktop --project=mobile`。
- **未覆盖边界**：未运行下游 afdian-linker / rss-impact-next 真实迁移工程验证（下游未迁移）；未覆盖 Firefox / WebKit；非 zh-CN / en-US 文案待母语复核；视觉美观度仅做几何 / 可访问性 / 主题切换断言。

## 4. 文件面

- 源码：`src/components/select/`、`src/components/auto-complete/`、`src/components/dialog/`、`src/icons/internal-icons.ts`、`src/locale/`、`src/composables/use-locale.ts`、`src/composables/use-locale.test.ts`、`src/_shared/locale-registry.ts`
- 测试：`src/components/select/select.required.test.ts`、`src/components/auto-complete/auto-complete.required.test.ts`、`src/components/dialog/dialog.test.ts`、`test/e2e/migration-features.e2e.ts`、`test/e2e/fixtures/migration-features*`
- 文档与规划：`docs/components/{select,auto-complete,form,dialog,locale}.md`、`docs/i18n/en-US/components/*` 对应页、`docs/guide/{primevue-migration,vuetify-migration}.md` 及英文页、`docs/.vitepress/config.ts`、`docs/release-notes/1.8.0-upgrade.md`、`docs/plan/backlog.md`、`docs/design/governance/2026-12-09-backlog-history-archive.md`、本记录与索引
