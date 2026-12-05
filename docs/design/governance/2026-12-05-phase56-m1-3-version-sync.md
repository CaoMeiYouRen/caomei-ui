# Phase 56 M1-3：版本句 / CHANGELOG / 文档站同步

> 时间：2026-12-05
> 触发：`1.6.0` 经 CI 发布成功后（[M1-2](./2026-12-05-phase56-m1-2-1.6.0-release.md)）。

## 1. 版本句与 CHANGELOG

| 项 | 结果 |
| :--- | :--- |
| `package.json` | `1.6.0` |
| README（中英） | 当前版本句同步为 `1.6.0`（semantic-release `prepareCmd` 写入） |
| `docs/plan/roadmap.md` §1 | 当前版本 `1.6.0` |
| `docs/guide/version-policy.md` | 无系列版本字面量（派生自 `package.json`） |
| `docs:check:version` | **通过**：5 个展示面派生自 `package.json`（`1.6.0`），README 中英与 roadmap 当前版本句一致 |
| CHANGELOG | `CHANGELOG.md` 由 semantic-release 生成并随 `72fc872b` 回推（+137 行） |
| 发布提交文件 | `CHANGELOG.md` / `README.en-US.md` / `README.md` / `THIRD-PARTY-LICENSES` / `docs/plan/roadmap.md` / `package.json` |

## 2. 文档站部署

- semantic-release 用 `GITHUB_TOKEN` 回推的提交不触发 `push` workflow（与 tag 同理），因此发布提交 `72fc872b` **未自动触发** `Deploy VitePress site to Pages`。
- 已手动 `gh workflow run docs.yml --ref master`：run [`47510776498`](https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/47510776498) **success**（Check links → VitePress build → upload → deploy）。
- 站点版本展示派生自 `package.json`，部署后展示 `1.6.0`。

## 3. 发布说明修正

- 发布后发现 momei 的移动端编辑器 E2E 失败，根因为可选 peer 内核注入的浏览器迁移要求未显式声明。
- 已修正 `docs/release-notes/1.6.0.md` 与 GitHub Release `v1.6.0` 正文：新增「可选 peer 内核注入（迁移要求）」段，明确「浏览器打包场景必须传 `kernel`」；`docs/release-notes/index.md` 已含 1.6.0 条目。
- `lint-md` 与 `docs:check` 通过。

## 4. 结论

版本句 / CHANGELOG / 文档站部署均已与 `1.6.0` 对齐；文档站因 token 回推不触发 push workflow，已手动补部署并留痕。
