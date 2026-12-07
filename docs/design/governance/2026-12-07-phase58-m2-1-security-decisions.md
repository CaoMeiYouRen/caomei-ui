# Phase 58 M2-1 安全项决策留痕（2026-12-07）

> 性质：**决策留痕，不改代码**。处置对象为 [安全基线审计](./2026-12-06-security-audit-baseline.md) §3 的 SEC-B02 ~ B05（全部 low）。
> 上游：[Phase 58 登记批次](./2026-12-07-phase58-registration.md) §2 M2-1。
> 口径：只写「修复 / 豁免 + 理由 + 复核条件」；`high` 豁免须由维护者确认且 AI 不得自行豁免（[安全规范 §2.1](../../standards/security.md)），本批**无 high 项**，故按 low 项的常规跟踪口径留痕，不改变发布门禁结论。

## 1. 逐项处置

### SEC-B02 富文本预览的信任边界

| 项 | 值 |
| :--- | :--- |
| 级别 | low |
| 位置 | `src/components/rich-text-editor/`（内核 `md-editor-v3@7.1.2`） |
| 原判定 | markdown-it 显式 `html: false`（原始 HTML 转义），残余面为 mermaid / katex / echarts 预览与 iframe 白名单 |
| 处置 | **修复（文档面）** |
| 落点 | [组件页「安全与信任边界」](../../components/rich-text-editor.md#安全与信任边界) 与 [英文页 Security and trust boundary](../../i18n/en-US/components/rich-text-editor.md#security-and-trust-boundary)：写明输入假定、**内核默认的 scheme 校验**（markdown-it 拦截 `vbscript:` / `javascript:` / `file:` / `data:`，仅放行 `data:image/*`）、默认开启的渲染面（mermaid / katex / echarts）、下游三条消毒路径（含经属性透传使用内核 `sanitize` / `no-mermaid` 等逃生舱）与 iframe 口径 |
| 复核条件 | 内核升级改默认值（例如默认开启原生 HTML）、或本组件开放 `sanitize` / `noMermaid` 等入口时重评；下游出现「回显未消毒用户 Markdown」的实证即升级为候选修复 |

### SEC-B03 `href` / `src` / `style` 直通 props

| 项 | 值 |
| :--- | :--- |
| 级别 | low |
| 位置 | `color-picker-panel.vue:243`、`qrcode.vue:157`、`data-table.vue:1048`、`menu-item.vue:41` |
| 原判定 | style / src / href 直通 props，无 `javascript:` 协议校验（消费方数据边界） |
| 处置 | **豁免（设计契约）** |
| 理由 | 上述 props 不经过 markdown-it 的链接校验（该校验只作用于 Markdown 语法生成的链接与图片）；但 [安全规范 §3](../../standards/security.md) 已明确「组件把 `href` / `src` 等原生属性原样透传，不做 URL scheme 过滤；不可信来源的链接须由消费方在应用层消毒」。加白名单会与既有契约冲突，并让 `style` 直通（`color-picker-panel`）无法给出有意义的 scheme 判定 |
| 复核条件 | 规范改口径、或出现下游把用户输入 URL 直接灌入上述 props 的实证；届时先出「白名单 prop + 默认关闭」的方案再改 |

### SEC-B04 GitHub Actions 钉 major tag 而非 SHA

| 项 | 值 |
| :--- | :--- |
| 级别 | low |
| 位置 | `.github/workflows/*.yml`（含第三方 `codecov/codecov-action`） |
| 原判定 | 钉 `@v7` / `@v6` 等 major tag，符合项目规范，可再收紧为 SHA |
| 处置 | **豁免（项目规范优先）** |
| 理由 | 项目 `AGENTS.md` 与全局规范要求「Actions 版本钉定到 releases 页核验的版本号，不使用分支引用」；改为 SHA 会阻断 Dependabot 的常规升级节奏，并把每次升级变成手改 40 位哈希。当前风险面由「不引用分支」这一条已覆盖 |
| 复核条件 | 规范改判、或上游出现被劫持的 major tag 事件；届时按 workflow 分批改 SHA 并同步 Dependabot 策略 |

### SEC-B05 文档站 URL `preset` 未校验即写 `dataset`

| 项 | 值 |
| :--- | :--- |
| 级别 | low |
| 位置 | `docs/.vitepress/theme/components/demo-preview-page.vue:71-75` / `:94` |
| 原判定 | URL query 的 `preset` 未校验即写 `dataset`（仅样式名，赋值本身安全） |
| 处置 | **豁免（收益低于成本）** |
| 理由 | 取值只写入 `data-*` 属性、仅影响演示站样式切换，无脚本执行面；文档站参数亦非外部输入面。加白名单会让新增预设需要同步两处枚举，属维护成本高于风险 |
| 复核条件 | `preset` 改为写入 `class` / `style` / 任意属性，或该参数改为可被外部链接构造并影响非样式行为时，立刻加白名单校验 |

## 2. 结论

- 本批 3 项 low 全部**豁免并有复评触发**，1 项（SEC-B02）以文档补强收口。
- 不改变 [安全规范 §2.1](../../standards/security.md) 的发布门禁：本批无 critical / high，发布仍以 `pnpm check:security-alerts` 的 open / dismissed 计数为准。
- 下一轮安全审计（周级）复核时，把本节 4 个「复核条件」逐条对照，命中即重开条目。

## 3. M2-2 `ws` / `.env` 复核（同批，见登记批次 §4）

> 本记录同时承载 M2-2；[登记批次](./2026-12-07-phase58-registration.md) §4 明确「M2-2 可与 M2-1 同批」。

| 项 | 实测（2026-12-07） | 命令 |
| :--- | :--- | :--- |
| `ws` 解析版本 | `8.23.1`（`pnpm-lock.yaml` 中 `ws` 仅此一个版本，已离开受影响区间 `>=8.0.0 <8.23.0`，即 GHSA-37g9-w4hg-h9qr）；覆盖声明在 `pnpm-workspace.yaml` 的 `overrides`（`ws@^8: ^8.23.0`，该文件第 61 行），不在 `package.json` 的 `pnpm.overrides` | `pnpm why ws`（解析版本）、`grep -n "ws@\^8" pnpm-workspace.yaml`、`pnpm audit --registry=https://registry.npmjs.org --audit-level=moderate` → `No known vulnerabilities found` |
| `.env` 忽略 | `.gitignore` 含 `.env` / `.env.*` / `!.env.example`；`git check-ignore -v .env` 命中 `.gitignore:16`，`.env.local` 命中 `:17`，`.env.example` 被 `:18` 取反（不忽略、可入库） | `git check-ignore -v .env .env.local .env.example` |
| 告警面板 | critical 0 / high 0 / medium 0 / low 0 / note 0（open 0 / dismissed 0） | `pnpm check:security-alerts` |
| CI 一致性 | `security-alerts.yml` 用 `SECURITY_ALERTS_TOKEN` 跑 `pnpm check:security-alerts`；`release.yml` 的 preflight 先跑同一脚本再跑 `check:audit-gate`，同 secret；`regression-weekly.yml` 另跑 `pnpm audit --audit-level moderate` | `grep -n SECURITY_ALERTS_TOKEN .github/workflows/*.yml` |

- 结论：本地与 CI 口径一致，无同源告警重开；本轮**无需改动依赖或忽略配置**。
- 计数与基线的口径差异（勿误读为矛盾）：[安全基线](./2026-12-06-security-audit-baseline.md) §1 的「medium 1 / low 4」是**审计自身 findings 的级别分布**（SEC-B01 medium + SEC-B02 ~ B05 low），§4 的「medium 1 / low 1」是当时**面板待依赖图刷新**的 `glob` / `minimatch` 两项；`pnpm check:security-alerts` 读的是 GitHub Dependabot / Code Scanning 面板，两者来源不同。当前面板为 0 / 0 / 0 / 0 / 0（open 0 / dismissed 0）——即 §4 记的两项已随依赖图刷新关闭，审计 findings 经本批处置后亦无未决项。
- 若 Dependabot 重开后端同源告警：先按本仓既有经验「安全告警修复后 Security Alerts 不会随 push 立即转绿」（Dependabot 依赖图异步刷新；见 `.session/wisdom.md` 2026-12-02 条）的处置路径复现——确认 `gh api .../dependabot/alerts?state=open` 无 high 后再 `gh run rerun <security-run>`，再记录到本节的「重开记录」小表。
