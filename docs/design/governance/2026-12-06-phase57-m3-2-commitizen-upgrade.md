# Phase 57 M3-2：commitizen 升级与 glob 7 链路移除（2026-12-06）

## 1. 结论

- `commitizen` 由 `^4.3.2` 升级到 **`6.0.0`**（精确钉版本），移除 `commitizen 4 → cz-conventional-changelog 3.3.0 → glob 7.2.3` 链路；锁文件中 `glob@7.2.3` 归零，`glob@7>minimatch` 覆盖随之删除。
- 库的 `engines.node` **维持 `>=22`**（运行时约束不变）；commitizen 6 自身的 Node 区间写入开发文档，不随包收窄下游安装面。
- `.czrc` 仍指向 `cz-conventional-changelog-cmyr`，commitizen 6 的 `configLoader.load()` 返回该路径、`getPrompter()` 返回函数（适配器契约成立）。
- `glob@7.2.3` 已不在依赖树/锁文件；其 Dependabot #85 告警需 push 后按 `gh api repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open` 复核关闭（脚本只读 GitHub API，不会因本地重锁自动消失）。

## 2. 版本选择说明（与登记口径的偏差）

登记批次写「`commitizen` 升至 `^5.0.2`」。`commitizen@5.1.0` 仍依赖 `cz-conventional-changelog@3.3.0`（其依赖 `commitizen@^4.0.3`，会带入 `glob@7.2.3`）；若再用覆盖把 cz 拉到 4.x，需新增跨 major override 才能收敛，链路更脏。改用 `commitizen@6.0.0`（上游不再依赖 `cz-conventional-changelog`，`engines` 与 5.x 相同），一次移除 glob 7 链路且不新增 override。版本偏差的载体同步在 F 阶段完成（登记 / todo / roadmap 同批标注）。

## 3. 复算与取证

```bash
# 升级与重锁（按 npmjs registry 取新版）
pnpm install --lockfile-only --registry=https://registry.npmjs.org
pnpm install --registry=https://registry.npmjs.org

# glob 7 链路归零
rg -c "glob@7\\.2\\.3" pnpm-lock.yaml        # 0
pnpm why glob@7.2.3                          # No dependencies matching

# 适配器仍可用（commitizen 6 的 configLoader + getPrompter 契约）
node -e "const { configLoader, adapter } = require('commitizen'); const cfg = configLoader.load(); console.log(cfg.path, typeof adapter.getPrompter(cfg.path, cfg))"

# 安全门禁
pnpm check:security-alerts
```

## 4. 边界

- `minimumReleaseAgeExclude` 增加 `commitizen@6.0.0`（新发布冷却期内主动升级，留痕于此；移除条件 = 该版本超过冷却期）。
- 本次重锁同时消除两处与 commitizen 无关的既有 dedupe（`es-toolkit` / `string_decoder` 仅换引用版本，目标版本在 HEAD 锁中已存在），无新增版本。
- 未改动 `.czrc`（仍使用项目适配器）；`pnpm commit` 交互流程未在非交互环境实测。
- 若后续回退到 commitizen 5 及以下，需重新评估 `glob 7` 链路与对应覆盖。
