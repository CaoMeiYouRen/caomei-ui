# 周审计（UI standard + 安全专项）：2026-12-11

## 1. 结论

- 本轮为**周审计**（非发版前审计）：UI 定向审计 `standard` 深度 + 安全专项。覆盖面内未发现 blocker，结论 **Pass（standard 范围）**；设计系统 `deep` 全矩阵未覆盖，见 §6。
- 安全：`check:security-alerts` 为 critical 0 / high 0 / medium 0 / low 0；`pnpm audit`（npmjs registry）无已知漏洞。本轮依赖、脚本、workflow、密钥与输入面改动未发现可确认缺陷；2 条非阻断建议见 §5。
- 状态：`lastUiAudit` 更新为 `2026-12-11` / `standard` / `pass`；`lastSecurityAudit` 同步更新为 `2026-12-11` / `pass`；`nextAudit` 为 `2026-12-18`。**未更新** `lastReleaseUiAudit`（本轮非发版前审计）。

## 2. 范围

- 基线：上次 UI 审计 `2026-12-06`（`36b7c802`）→ 本轮 `HEAD` `bd9da8ca`。
- `git log --since=2026-12-06 --oneline -- src docs .github` 共 102 个提交。
- UI 重点面：焦点环语义 token 与逐组件迁移、`PageHeader` / `NotificationPanel` / `LanguageSwitcher` 新组件、`Image` 预览旋转与双指缩放、`Drawer` 软键盘上移、`Toolbar` 769–1023px 换行、`Paginator` 区间文案与 locale、`NoticeBar` 图标与标题错行、`DataTable` / `Select` / `Form` / `Avatar` 细节，以及中英文档示例与 17 个 locale 文件。
- 安全重点面：依赖（`semantic-release` 26 / `commitizen` 6 / `minimatch`、`ws` 重锁）、`.github/workflows/release.yml` 与 `regression-weekly.yml`、`scripts/audit/*` 与 `scripts/governance/*`、`.env` 忽略规则、`RichTextEditor` 信任边界文档。

## 3. 覆盖矩阵

矩阵取值：视口 390 / 768 / 900 / 1440；主题 light / dark；语言 zh-CN 与 en-US。每个矩阵格采集整页截图与 `scrollWidth <= clientWidth + 1` 断言，并记录 console error / pageerror。

| 面 | 视口 | 主题 | 语言 | 证据 | 结果 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Button / Input / Select 焦点环 | 1440 | light / dark | zh-CN | 计算样式：Button `outline 2px solid` 亮 `rgb(37,99,235)` / 暗 `rgb(96,165,250)`；Select 字段 `box-shadow` 2px 主色 20% | 通过 |
| PageHeader | 390 / 768 / 1440 | light / dark | zh-CN / en-US | 整页截图；390 下 actions 换行、标题与描述不截断 | 通过 |
| NotificationPanel | 390 / 768 / 1440 | light / dark | zh-CN / en-US | 整页截图 + 390 暗色展开面板（320×292，完整在视口内） | 通过 |
| LanguageSwitcher | 390 / 768 / 1440 | light / dark | zh-CN / en-US | 整页截图 + 390 暗色展开菜单（两项语言项可读） | 通过 |
| Paginator | 390 / 768 / 1440 | light / dark | zh-CN / en-US | 区间文案 `1 到 10 共 100 条` / `1–10 of 100`，390 下不溢出 | 通过 |
| NoticeBar | 390 / 768 / 1440 | light / dark | zh-CN | 图标与标题单行对齐、无多余留白 | 通过 |
| Image 预览 | 390 / 768 / 1440 | light / dark | zh-CN | 390 暗色打开全屏预览，含关闭 / 缩小 / 还原 / 放大 / 左右旋转 6 个操作 | 通过 |
| Toolbar | 390 / 900 / 1440 | light / dark | zh-CN | 900 下按容器宽度换行为 2 行，`scrollWidth == clientWidth` | 通过 |

- 全部矩阵格 console error / pageerror 为 0，横向溢出为 0。
- 焦点环迁移静态核对：`src` 中 `focus-ring` token 消费 185 处，`outline` 简写 119 处，未发现残留字面色值 `outline`。

## 4. 安全专项

- `pnpm check:security-alerts`：`critical 0 / high 0 / medium 0 / low 0 / note 0`（open 0 / dismissed 0），exit 0。
- `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate`：`No known vulnerabilities found`；npmmirror 镜像缺 audit endpoint，已改用 npmjs registry。
- 工作流：`release.yml` 权限为 `id-token: write` / `contents: write` / `issues: write` / `pull-requests: write` / `actions: read`，`checkout` 使用 `persist-credentials: false`；`regression-weekly.yml` 为 `contents: read` / `security-events: read`。全部 `uses` 均钉在主版本标签（如 `@v7`），无分支引用。
- 密钥：仓库未跟踪任何 `.env*` 文件；本轮新增 `.env` / `.env.*` 忽略并保留 `!.env.example`。
- 脚本：`scripts/audit/mobile-matrix.mjs` 的 `new Function` 仅注入脚本自身的 `isScreenReaderOnly.toString()`，输入不受外部控制，非注入面；列为建议项。

## 5. Findings

本轮未产生新的 releaseBlocking 或 warning 级 UI / 安全 finding；`audit-state.json` 既有 findings 状态不变。两条非阻断建议：

- **S-01（suggest）**：`.github/workflows/release.yml` 的 `npm install -g npm@11` 未钉具体小版本，安装时取 11.x 最新；建议后续钉到经验证的 11.x 版本以缩小供应链漂移面。
- **S-02（suggest）**：`scripts/audit/mobile-matrix.mjs:108` 以 `new Function` 把本地谓词源码注入页面上下文；输入为脚本自身函数源码，风险低，可改为在 `page.evaluate` 内直接内联谓词以消除动态求值。

## 6. 未覆盖边界

- 本轮为 `standard`，未覆盖 `deep` 的完整矩阵：320 / 360 / 1024 / 1920 视口、RTL、全部交互状态、全组件焦点环逐项截图、动画与 `prefers-reduced-motion` 双上下文。焦点环迁移只对 Button / Input / Select / Paginator 代表组件做了计算样式实测，其余组件以 token 消费静态核对为边界。
- 未重跑全量视觉基线（`toHaveScreenshot`）与全量 E2E；视觉回归只证明相对基线未漂移，不构成本轮 UI 审计证据。
- 未做真机核验（iOS `dvh`、触摸惯性、OTP 自动填充、读屏）。
- 未覆盖下游项目（`caomei-auth` / `momei` / `dependfix`）的集成回归。
- 未执行浏览器 axe 全量扫描；可访问性以焦点可见、可访问名与结构静态核对为主。

## 7. 证据

- 原始证据目录（gitignored）：`test-results/ui-audit/2026-12-11/`，含 `report.json`、各面 `*.png` 截图与 `*.mjs` 复跑脚本。
- 复跑命令：

```bash
pnpm governance:check
pnpm check:security-alerts
pnpm check:audit-gate
node test-results/ui-audit/2026-12-11/ui-evidence.mjs
node test-results/ui-audit/2026-12-11/ui-interactions.mjs
```

- 治理门禁：`governance:check` exit 0；`check:audit-gate` 在状态更新前为 pass（最近发版前 UI 审计 `2026-12-06`，发布阻断项 0）。
