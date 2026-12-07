# `semantic-release` 26 升级调研（2026-12-07）

> 性质：**调研记录**，为 Phase 59 M5-1 的升级形态提供依据。不修改依赖。
> 触发：用户 2026-12-07 备注「`semantic-release` 26 已在其他项目中实践过，可以调研下」。
> 结论先行：**26.0.1 可升，但必须显式钉住 `@semantic-release/npm` 的稳定版**——26.0.1 的默认传递依赖是 `@semantic-release/npm@^14.0.0-beta.2`，直接升会连带把 beta 发布插件带进发布链。

## 1. 本地实践面（`/root/projects` 全量扫描）

命令：`node -e "…读取每个仓库 package.json 的 semantic-release 版本…"`（2026-12-07）

| 形态 | 仓库数 | 代表 | 版本 |
| :--- | --: | :--- | :--- |
| 已升 26.0.1 | 20+ | `push-all-in-one`、`rss-impact-server`、`momei`、`caomei-auth`、`rss-impact-web` | `^26.0.1` / `26.0.1` |
| 仍在 25.x | 5 | `caomei-ui`（本仓）、`afdian-linker`、`cmyr-sign`、`cmyr-skills-agents`、`hono-template`、`rss-impact-next` | `^25.0.x` |
| 更早 | 3 | `cors-proxy-worker`、`image-synth`、`rss-impact-web`（部分子包） | `21.0.1` |

共享配置 `semantic-release-cmyr-config`：本地已装 **1.1.1**（`push-all-in-one`），registry latest 也是 1.1.1，peer 为 `semantic-release >=24`；本仓锁的是 `^1.0.2`（实际解析 1.1.0）。

## 2. 关键差异：26.0.1 的默认插件集合是 beta

`npm view semantic-release@26.0.1 dependencies`（2026-12-07）：

```text
@semantic-release/npm                 ^14.0.0-beta.2
@semantic-release/core                ^1.0.0-beta.13
@semantic-release/commit-analyzer     ^14.0.0-beta.4
@semantic-release/release-notes-generator ^15.0.0-beta.3
@semantic-release/github              ^12.0.0
```

- `@semantic-release/npm@14.0.0-beta.3` 的 engines = `node >=26.13`，依赖 **`npm@^12.2.1`**（自带 npm CLI 12）。
- 稳定版 npm 插件是 **13.2.0**（`dist-tags.latest`）；`@semantic-release/npm@13.1.5` 是 SR 25 链上已在本仓验证过的版本。
- 因此「升 26」有两种形态：
  1. **默认形态**：跟随传递依赖 → 引入 npm 插件 14 beta（连带 npm CLI 12）；
  2. **钉住形态**：显式声明 `@semantic-release/npm: ^13.2.0`，只升引擎与核心插件。

## 3. 本地已验证的组合

| 仓库 | `semantic-release` | npm 插件（lockfile） | 发布目标 | 备注 |
| :--- | :--- | :--- | :--- | :--- |
| `push-all-in-one` | `^26.0.1` | **13.1.5**（`package.json` 显式 `^13.1.0`） | npm（`push-all-in-one`） | release 工作流有 `npm install -g npm@11` 步骤 |
| `caomei-auth` | `^26.0.1` | **14.0.0-beta.3** | 不发布 npm（应用） | 未钉稳定插件 |
| `rss-impact-server` | `^26.0.1` | 未钉（跟随） | npm | 自带 `release.config.mjs` 插件数组 |
| `caomei-ui`（现状） | `^25.0.9` | 13.1.5 | npm + **OIDC Trusted Publisher** | 自定义 plugins 数组 + 本地 4 个插件脚本 |

> **关键**：本地唯一「26 + 发布到 npm + 显式钉稳定插件」的样板是 `push-all-in-one`；它同时把 npm CLI 显式升到 11。**没有**本地样板覆盖「26 + OIDC Trusted Publisher」——本仓的发布凭据形态（OIDC、无 `NPM_TOKEN`）是独有约束。

## 4. 本仓特有约束

1. **自定义 `plugins` 数组**：`release.config.mjs` 用 `extends` + 本地 `plugins` 覆盖，插入了 `release-notes-plugin` / `changelog-notes-guard` / `changelog-notes-restore` / `@semantic-release/exec`（版本句与许可标题同步）。SR 26 的 `@semantic-release/core` 是 beta 引擎，插件生命周期钩子若变更，这 4 个本地脚本需要重新验证。
2. **OIDC 发布**：`.github/workflows/release.yml` 无 `NPM_TOKEN`，依赖 npm CLI 的 Trusted Publisher；npm CLI 版本由 runner 自带（当前未显式升级）。若改用 npm 插件 14 beta，它自带 npm 12，OIDC 行为与现状不同，属未验证路径。
3. **共享配置覆盖问题**：`semantic-release` 26 的 `extends` 被本地 `plugins` 覆盖是本仓**已知且已处理**的形态（`release.config.mjs` 文件头注释即为此），不构成新风险。
4. **发布前门禁**：`check:weekly-regression` / `check:security-alerts` / `check:audit-gate` / `check:coverage` 与 SR 版本无关，升级不影响门禁语义。

## 5. 建议升级形态（供 M5-1 执行）

```diff
- "semantic-release": "^25.0.9",
- "semantic-release-cmyr-config": "^1.0.2",
+ "semantic-release": "^26.0.1",
+ "semantic-release-cmyr-config": "^1.1.1",
+ "@semantic-release/npm": "^13.2.0",
```

- **显式钉 `@semantic-release/npm@^13.2.0`**：把 26 的 beta 发布插件挡在链外，保持与已验证的 25 链一致的发布行为（含 OIDC）。
- **release 工作流补 `npm install -g npm@11`**（对齐 `push-all-in-one` 的已验证步骤），确保 npm CLI ≥11 支持 Trusted Publisher。
- 验证顺序：`pnpm i` → `pnpm release:manual --dry-run`（不发布，验证插件加载与 notes 生成）→ 一次真实发布窗口内验证 OIDC 发布。
- 若钉住形态下 `@semantic-release/core@1.0.0-beta.x` 与本地插件钩子不兼容：回退 `semantic-release@^25.0.9`，在 Backlog 留痕并写明失败点，不冒险在发布窗口改。

## 6. 未决与边界

- 未在本仓实际安装 26 并跑 dry-run（本轮只做调研，不修改依赖）。
- 未验证 npm 插件 14 beta + OIDC 的组合；若将来需要 npm 12 的能力（如 provenance 新形态），再单独评估。
- 共享配置 1.1.1 相对 1.1.0 的差异未逐条比对（本地两个版本插件集合一致，仅版本号不同）。
