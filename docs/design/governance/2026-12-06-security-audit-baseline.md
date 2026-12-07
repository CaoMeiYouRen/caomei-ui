# Phase 57 M4-2：安全审计基线（2026-12-06）

## 1. 结论

- 首次专项安全审计（security-guardian 方法）：**pass**，无 critical / high。
- 计数：critical 0 / high 0 / medium 1 / low 4。
- `audit-state.json`：`lastSecurityAudit` = 2026-12-06 / `deep` / `pass`。

## 2. 覆盖矩阵

| 面 | 结论 | 证据 |
| :--- | :--- | :--- |
| 输入处理（XSS / 注入） | 通过 | `src/**` 生产代码 0 处 `v-html` / `innerHTML` / `eval` / `new Function` / `document.write`（命中全在 `*.test.ts`） |
| 密钥与日志 | 通过 | 仓库内仅测试占位 `ghp_abc`；`.env.local` 单 key、未跟踪且被 `*.local` 忽略；无密钥日志 |
| 供应链 | 通过 | overrides 收敛 + `minimumReleaseAge`；dependabot 仅 patch / minor；豁免文件为空；安全告警 critical / high 为 0 |
| 构建 / 发布 | 通过 | 无 `preinstall` / `postinstall`（`prepare: husky` 仅本地开发）；`files` 仅 dist 与许可；npm OIDC（无 NPM_TOKEN）；`persist-credentials: false`；release 权限最小化 |
| 文档站 XSS | 通过 | theme 无 `v-html`；demo key 走 registry 白名单；postMessage 校验 origin / source |
| 鉴权 / 权限 | N/A | 纯前端组件库，无服务端鉴权面 |

## 3. Findings

| ID | 级别 | 位置 | 说明 | 缓解 / 跟踪 |
| :--- | :--- | :--- | :--- | :--- |
| SEC-B01 | medium | `.gitignore:13` | 仅 `*.local` 兜住 `.env.local`，`git check-ignore .env` 未忽略，与「禁提交 `.env`」红线不一致 | **2026-12-07 已修复**：补 `.env` / `.env.*` + `!.env.example` |
| SEC-B02 | low | `src/components/rich-text-editor/rich-text-editor.vue:108-127` | 复核 `md-editor-v3@7.1.2`：markdown-it 显式 `html: false`（原始 HTML 转义），并可选 `XSSPlugin`；真实残余面为 mermaid / katex / echarts 预览与 `iframe` 白名单（启用时） | 文档补「信任边界」说明；下游回显不可信内容时自行消毒 |
| SEC-B03 | low | `color-picker-panel.vue:243`、`qrcode.vue:157`、`data-table.vue:1048`、`menu-item.vue:41` | style / src / href 直通 props，无 `javascript:` 协议校验（消费方数据边界） | href 类组件可加协议白名单 |
| SEC-B04 | low | `.github/workflows/*.yml` | Actions 钉 major tag（`@v7` / `@v6`）非 SHA；符合项目规范，可再收紧（含第三方 `codecov/codecov-action@v7`） | 视需要改为 SHA 钉定 |
| SEC-B05 | low | `docs/.vitepress/theme/components/demo-preview-page.vue:58-63` | URL `preset` 未校验即写 `dataset`（仅样式名，赋值本身安全） | 可加白名单校验 |

> 状态：SEC-B01 已于 2026-12-07 修复；SEC-B02 ~ B05 为低风险跟踪项（文档 / 白名单层面），均不阻断发布；无 critical / high。
>
> 2026-12-07 补充：`pnpm audit` 报告 dev 链 `ws` 1 high（GHSA-37g9-w4hg-h9qr），同日以 `ws@^8: ^8.23.0` 覆盖重锁至 8.23.1，复查 `pnpm audit` 为 0。

## 4. 门禁与复算

```bash
pnpm check:security-alerts
rg -n "v-html|innerHTML|eval\\(|new Function|document\\.write" src --glob '!*.test.ts'
git check-ignore .env
```

- `check:security-alerts`：critical 0 / high 0（medium 1 / low 1 为已登记待依赖图刷新的 glob / minimatch 项）。
- 依赖侧处置见 [M3-1](./2026-12-06-phase57-m3-1-dependency-advisories.md) / [M3-2](./2026-12-06-phase57-m3-2-commitizen-upgrade.md)。

## 5. 未覆盖边界

> 档位说明：`lastSecurityAudit.depth = deep` 表示「全仓静态安全审计」；`security-guardian` 不分档，UI 审计的 `standard` / `deep` 定义不适用于本字段。

- 未做第三方依赖的逐包源码审计（依赖树 1600+ 包）；以 Dependabot / overrides / lockfile 为供应链证据面。
- 无服务端，鉴权 / 越权 / SSRF 等面不适用；富文本信任边界属下游责任，已在 finding 中声明。
- 本地 `node_modules` 可能残留已移除的旧包目录（不在锁与依赖树中），本地扫描前可清理。
