# Phase 57 M3-1：glob / minimatch 告警研判与重锁（2026-12-06）

## 1. 结论

- `minimatch` 覆盖上抬到 `^11.0.10` 并重锁，锁定版本 11.0.9 → **11.0.10**（修复 Dependabot #86）。
- `glob` 告警 **#85 的实例是 `glob@7.2.3`**（`commitizen@4.3.2` 链，`GHSA-c6wh-w8c3-cv3g`，`<=14.0.5`，**无 7.x 修复版**），既有 `^14.0.6` 覆盖对它不生效；push 后不会关闭，保留为 **medium 暂缓**，由 M3-2（commitizen 5，glob 15 链）收口（2026-12-06 实际采用 commitizen 6.0.0 移除链路，见 [M3-2 记录](./2026-12-06-phase57-m3-2-commitizen-upgrade.md)）。
- `pnpm check:security-alerts` exit 0：critical 0 / high 0，无阻塞（medium 1 = glob@7.2.3，转 M3-2；low 1 = minimatch，已由重锁修复、待依赖图刷新）。

## 2. 告警研判

| 告警 | 包 | 严重级 | 漏洞区间 | 首个修复版 | 处置 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| #86 | `minimatch`（`GHSA-3924-r96c-gp9w`） | low | `>= 11.0.6 <= 11.0.9` | 11.0.10 | 覆盖选择器上抬到 `<11.0.10: ^11.0.10` 并重锁 |
| #85 | `glob@7.2.3`（`GHSA-c6wh-w8c3-cv3g`，commitizen 4.3.2 链） | medium | `<= 14.0.5` | 14.0.6 | **7.x 无修复版**，`^14.0.6` 覆盖不作用于此实例；转 M3-2（commitizen 5 → glob 15 链）收口（实际采用 6.0.0，见 M3-2 记录），本轮保留暂缓 |

`minimatch@^10` 防回流选择器同步上抬到 `^11.0.10`（当前无请求方，命中时同向收敛）。

## 3. 复算与取证

```bash
# 覆盖定义（两处 minimatch selector）
rg -n "minimatch@" pnpm-workspace.yaml

# 重锁（本机默认 registry 为镜像，安全处置按 npmjs 取新版）
pnpm install --lockfile-only --registry=https://registry.npmjs.org

# 锁定版本
rg -n "minimatch@11\\.0\\.10|glob@14\\.0\\.6" pnpm-lock.yaml

# 安全门禁
pnpm check:security-alerts
```

## 4. 边界

- `minimatch` 告警在 push 后由依赖图刷新关闭；`glob@7.2.3` 告警需 M3-2 移除该链路后才会关闭，push 后按 `gh api repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open` 复核。
- 本次不改 `package.json` 直接依赖，仅调整 overrides 与锁文件。
