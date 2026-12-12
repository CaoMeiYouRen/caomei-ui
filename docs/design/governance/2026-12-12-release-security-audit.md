# 发版前安全审计（1.7.0 窗口）：2026-12-12

## 1. 结论

- 本轮为 **1.7.0 发版前安全专项**，结论 **Pass**。覆盖面内未发现 critical / high / medium / low 告警，未发现新的可确认缺陷。
- 覆盖构成：**2026-12-11 周安全审计**（`bd9da8ca`，覆盖 2026-12-06 以来的依赖、workflow、脚本、密钥与输入面）→ **本轮增量复核**（`bd9da8ca..4df3dc6d`，模态实例级 zIndex 2 个提交）。2026-12-06 的首次安全基线（`deep`）继续作为历史基线。

## 2. 范围

- 基线：`bd9da8ca` → `HEAD` `4df3dc6d`。
- 增量文件：`src/_shared/modal-z-index.ts`、Dialog / Drawer / ConfirmDialog 的 `.vue` / `types.ts` / 单测、`use-confirm.ts`、E2E 夹具与测试、文档。无依赖、workflow、脚本、密钥或构建配置改动。
- 安全敏感面判定：仅涉及浮层层级的内联 CSS 自定义属性（数值经 `Number.isInteger` 守卫），不接触身份、会话、权限、输入校验、数据写入、文件访问、外部请求或日志。

## 3. 检查结果

| 检查 | 结果 |
| :--- | :--- |
| Dependabot open alerts | 0（`gh api .../dependabot/alerts?state=open`） |
| Code Scanning open alerts | 0（`gh api .../code-scanning/alerts?state=open`） |
| `pnpm check:security-alerts` | `critical 0 / high 0 / medium 0 / low 0 / note 0`（open 0 / dismissed 0），exit 0 |
| `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` | `No known vulnerabilities found` |
| `pnpm check:licenses` | 通过（`embla-carousel-vue` 缺 LICENSE 文件为既有 warn，跳过全文核对） |
| 仓库密钥 | 未跟踪任何 `.env*` 文件；无 `.pem` / `.key` / `.p12` / `.pfx` 文件 |
| workflow / 依赖 diff | `bd9da8ca..HEAD` 为空；`package.json` / `pnpm-lock.yaml` 未变 |
| 动态求值 / 注入面 | 本轮新增的 zIndex 换算只做整数校验与字符串化，无 `eval` / `new Function` / HTML 注入 |

- 2026-12-11 周审计已复核的 `release.yml` / `regression-weekly.yml` 权限、`checkout persist-credentials: false`、`uses` 版本钉定与 `scripts/audit/mobile-matrix.mjs` 的 `new Function` 建议项维持原结论；本轮无相关改动。
- 既有建议 `S-01`（`npm install -g npm@11` 未钉小版本）与 `S-02`（`mobile-matrix.mjs` 动态谓词）仍为无阻断建议，不构成本轮发布阻断。

## 4. Findings

- 本轮无新增 blocker / warning。
- 不新增豁免；`SEC-B03 / B04 / B05` low 的既有豁免与复核条件不变（见 [Phase 58 安全决策留痕](./2026-12-07-phase58-m2-1-security-decisions.md)）。

## 5. 未覆盖边界

- 未重复执行 2026-12-11 已完成的 `deep` 全量源码审计；本轮只做增量复核与确定性门禁。
- `pnpm audit` 只覆盖 npm 公告库，不覆盖未公开漏洞或运行时配置风险；未做线上部署版本核对（本仓为库，无自有线上服务）。
- 未覆盖下游项目（`momei` / `caomei-auth` / `dependfix`）的集成安全面；发布后按只读复验计划执行。

## 6. 证据

- 机读状态：`lastSecurityAudit` 更新为 `2026-12-12` / `standard` / `pass` / `4df3dc6d`。
- 关联记录：[2026-12-11 周审计](./2026-12-11-weekly-audit.md) §4、[2026-12-06 安全基线](./2026-12-06-security-audit-baseline.md)、[Phase 58 安全决策留痕](./2026-12-07-phase58-m2-1-security-decisions.md)。
- 复跑命令：

```bash
pnpm check:security-alerts
pnpm audit --registry=https://registry.npmjs.org --audit-level moderate
pnpm check:licenses
```
