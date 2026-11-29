# Phase 47 M4-1：下游兼容时窗适配（既有实现复核）

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M4-1**。
> 性质：**复核记录**。本条目在登记时已被 `1.5.0` 发布收口期间的历史提交实现；本记录只做取证复核，不改工作流。

## 1. 结论

下游 `.npmrc` 的 `minimumReleaseAge` **可以由本仓 workflow 的环境变量覆盖，且已接入并经真实 run 取证**，不需要修改任何下游仓库。

## 2. 既有实现

| 面 | 位置 | 形态 |
| :--- | :--- | :--- |
| 单条 `pnpm add` | `.github/workflows/downstream-compat.yml` 的 `Override caomei-ui to target version` | `pnpm add "caomei-ui@$VERSION" --config.minimumReleaseAge=0` |
| 后续隐式 install | 同步骤末尾写 `$GITHUB_ENV` | `pnpm_config_minimum_release_age=0`（pnpm 11 不读 `npm_config_*`） |
| 配置生效断言 | `Assert minimumReleaseAge override` | `test "$(pnpm config get minimumReleaseAge)" = "0"` |
| 版本生效断言 | `Assert installed caomei-ui version` | 读取下游 `node_modules/caomei-ui/package.json` 与目标版本严格相等 |

- 历史提交：`7db7e24f`（修复 build chain 的发布年龄门槛）。
- 初次 `pnpm i --frozen-lockfile` 仍走下游默认门槛，防护未削弱；覆盖只作用于「安装刚发布版本」的步骤与后续同一 CI 工作区。

## 3. Run 取证

- **run #7（`42251067161`，2026-11-06，显式入参 `1.1.0`）**：`dependfix @ ad592c92…` 的 `Override` / `Assert minimumReleaseAge override` / `Typecheck` / `Build` 均 success，直接验证 run #5 的修复。
- **run #9（`46225224941`，2026-11-29，`1.5.0` 发布触发）**：三仓 job 的 `Override caomei-ui to target version` 与 `Assert minimumReleaseAge override` **全部 success**；`Typecheck` / `Build` 三仓 success。`caomei-auth` 的失败发生在其 `test:visual` 内部重新安装（下游脚本自身再次触发门槛），不属于 override 接线失效，已按未覆盖登记（见 [M4-2 记录](./2026-11-30-phase47-m4-2-downstream-reverification.md)）。
- 取证命令：`gh run view 46225224941 --json jobs`（2026-11-30 读取）。

## 4. 边界

- 未修改下游 `.npmrc`；覆盖只在本仓 workflow 的工作区内生效。
- 下游脚本内部再次执行 `pnpm install` 且不继承 `pnpm_config_minimum_release_age` 的场景（如 `caomei-auth` 的 `test:visual`）仍是未覆盖风险；解决该风险需要下游脚本配合，不在本条目范围。
