# Phase 62 M1：1.7.0 发布执行记录（2026-12-12）

## 1. 结论

- `1.7.0` 已于 **2026-12-12** 通过 `Release` workflow `48937282181` 发布成功；`v1.7.0` tag、GitHub Release 与 npm `latest` 均可用。
- 发布前置：HEAD 周回归 `48933199915` **success**（E2E 2 workers，43m01s）；安全告警 0；`check:audit-gate` 通过；Release job 内 `pnpm verify` / 覆盖率 / 发布链均通过。
- 发布后校验：`pnpm release:manual verify --version=1.7.0 --tag=latest` 通过（dist-tag `latest = 1.7.0`、shasum `2de3be66…`、exports 20 键）；npmjs `dist-tags.latest = 1.7.0`。
- 下游只读复验：`caomei-auth` / `dependfix` success；`momei` 的 `typecheck` / `build` / 关键流 success，**视觉回归 4 张基线差异**（`admin-posts-list` / `admin-theme-settings` 明暗），属下游 1.7.0 视觉基线待重采，不是上游发布阻断。

## 2. 发布事实

| 项 | 读数 | 证据 |
| :--- | :--- | :--- |
| Release run | `48937282181`（2026-12-12 05:38:26 → 05:48:55，约 10m29s） | Actions |
| Release job | 05:38:29 → 05:45:58（7m29s） | job `150513559394` |
| Dispatch downstream | 05:46:00 → 05:48:55（2m55s） | 同 run |
| 版本 / tag | `1.7.0` / `v1.7.0` @ `3dd97792` | `git ls-remote --tags` |
| GitHub Release | 2026-12-12 05:45:28，非 draft / 非 prerelease | `gh release view v1.7.0` |
| npm publish | 2026-12-12 05:45:27，`latest`，shasum `2de3be665aa2a82c031b3aecc18223ce34b7cc6a` | Release job log |
| 版本句 / CHANGELOG | `package.json` / README 中英 / roadmap 均为 `1.7.0`；CHANGELOG 以 1.7.0 自定义段开头 | `git show 3dd97792` |

- 发布提交 `3dd97792` 已由 semantic-release 回推 `master`；本地已 `pull --ff-only` 同步。
- 发布说明由 `docs/release-notes/1.7.0.md` 注入 GitHub Release；升级指南为 `docs/release-notes/1.7.0-upgrade.md`。

## 3. 发布前置与后置校验

- 周回归：`48933199915`（HEAD `a43e9c40`）success；Core 9m21s、Security 33s、E2E 43m01s。
  - E2E `Run E2E tests` 步骤：**36m54s**（2 workers）；串行基线 59m52s（2026-12-11 success），**节省 22m58s / -38.4%**。
- 安全：`pnpm check:security-alerts` 0 告警；`pnpm audit` 未见已知漏洞。
- 审计：`pnpm check:audit-gate` 通过（最近发版前 UI 审计 2026-12-12）。
- 后置：`release:manual verify` 通过；npmjs `dist-tags.latest = 1.7.0`；GitHub Release 存在。

## 4. 下游只读复验（run `48938208262`）

| 下游 | 结果 | 说明 |
| :--- | :--- | :--- |
| `caomei-auth` | success | 1.7.0 安装 / `typecheck` / `build` / 关键流均通过 |
| `dependfix` | success | 1.7.0 安装 / `typecheck` / `build` 通过 |
| `momei` | **failure（仅视觉）** | `typecheck` / `build` / 关键流 success；视觉回归 4 张差异：`admin-posts-list-light` / `admin-posts-list-dark` / `admin-theme-settings-light` / `admin-theme-settings-dark` |

- `momei` 的失败为 **1.7.0 视觉基线待重采**：1.7.0 含焦点环 token、`Select` `class` / `style` 落点、`Button` / `Input` 表面与列表/菜单高亮等视觉变化；其基线仍来自 1.6.0。按用户 D3 只读边界，本仓不修改下游，已在 Backlog §1.8 记录下游重采动作。
- `momei` 的 `Select` 文档仍写「上游 A 方案待实施」，但上游 `bd9da8ca` 已落地；下游升级后需更新过渡写法（字段外层 token / 包装元素）。

## 5. 发布窗口内的 CI 优化

- `327bf056`：周回归 E2E job timeout 70 → 90（首次 HEAD run 在 70m19s 被取消）。
- `a43e9c40`：主 E2E 配置支持 `PLAYWRIGHT_WORKERS`，周回归 2 workers；PR 门禁仍 1。
- `2c36d75a`：PR 三个 `Interactive E2E` job + `Component geometry gate` 使用 2 workers；视觉 / gallery / cross-browser 保持串行。
- `1374599d`：周回归 E2E 按 project 分片（mobile / tablet / desktop 三个 matrix job，各 2 workers）+ `E2E Visual & Gallery` 独立并行 job；分片覆盖 1635 例（568 / 522 / 545）。验证 run `48938895590` **success**：整条周回归 **19m16s**（mobile 13m18s / tablet 11m13s / desktop 18m45s；visual 5m14s），较 2 workers 单 job 43m01s 再省 **23m45s（-55.2%）**。
- 发布 run 本身 10m29s；其中 Release job 7m29s、dispatch 2m55s。

## 6. 未覆盖边界与风险

- 周回归 run `48933199915` 的 HEAD 为 `a43e9c40`；发布 HEAD `3dd97792` 的差异为 `2c36d75a`（仅 `test.yml` CI 配置）+ release 提交（版本 / CHANGELOG / README / roadmap），**不改变发布包代码**。按发布指南「运行不早于待发布代码」口径，已在此显式登记该 CI-only 差异。发布后 sharding 验证 run `48938895590`（`1374599d`）success，作为后续周回归基线。
- 下游 `momei` 视觉基线重采由下游执行；本仓不修改下游工作区。
- 全量 E2E 的个体失败仍为 `continue-on-error` 非阻断；周回归报告中的时序 flaky（`navigation-motion` / `picker`）未在本轮治理。
- 未做真机验收与 RTL。

## 7. 证据与复跑命令

```bash
pnpm release:manual verify --version=1.7.0 --tag=latest
npm view caomei-ui dist-tags --registry=https://registry.npmjs.org
gh release view v1.7.0
gh run view 48937282181
gh run view 48938208262
gh run view 48938895590
```

- 关联记录：[Phase 62 登记批次](./2026-12-12-phase62-registration.md)、[发版前 UI 审计](./2026-12-12-release-ui-audit.md)、[发版前安全审计](./2026-12-12-release-security-audit.md)、[周回归 E2E 分片优化](./2026-12-12-weekly-e2e-sharding.md)。
