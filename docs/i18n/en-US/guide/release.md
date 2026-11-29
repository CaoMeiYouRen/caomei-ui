# Release Guide

## Release tool

**semantic-release** infers the version from Conventional Commits and publishes automatically.

> changesets is not used (this project is a single package, and semantic-release is the standard fit).

> **Current status (2026-11-06)**: `release.yml` calls `pnpm release` (semantic-release) directly, the same pattern as momei / caomei-auth. Trigger is `workflow_dispatch` only (master only, enforced by a first-step check that fails the run otherwise); there is no `dry_run` input and no `release` environment approval. npm uses **Trusted Publishing (OIDC, `id-token: write`) and no longer needs `NPM_TOKEN`**; GitHub uses `GITHUB_TOKEN` (semantic-release injects it into the push URL). The workflow keeps the security alert gate, `pnpm verify` and the coverage gate before release. Versions, `CHANGELOG`, version statements, milestone notes, npm publish, GitHub Release and tags are all driven by `release.config.js`. There is no `next` branch: CI publishes `latest` only, while pre-releases still use the local `pnpm release:manual --tag=next`. The local manual flow below remains available as a fallback.

> **Pre-release gate (2026-11-14)**: before triggering `Release`, the most recent `Weekly Regression` run of the release week (manual runs included) must be green. If that run predates the code, dependency or visual-baseline change being released, rerun it first. On red: fix and rerun until green before publishing; when the failure is confirmed as infrastructure or a registered flaky test, record the failing run link and the attribution in the release record and still require one fully green run. Security fixes are not exempt; gate-related fixes and reruns do not consume the weekly release quota.

> **1.0 release gate (from 2026-10-26)**: `1.0.0-rc.1` must pass **G0 / G1 (plus G1-F if G1 decides "fix") / G2**, plus the S1 / S2 / S3 pre-release batches, before publishing; the final `1.0.0` must pass **G0 ~ G4** (including G3 rc and downstream verification). **Every `publish` run (including rc) must also pass the security alert gate in [security standard §2.1](/standards/security#_2-1-发布前安全告警门禁) (Chinese).** Do not run the corresponding `publish` before it passes. Target review 2026-11-13, hard stop 2026-11-27; no automatic extension. See [Phase 26 execution-time addition and 1.0 release gate](/design/governance/2026-10-26-phase26-ui-gate-planning.md) §4.

## Version inference

| Commit type | Version change |
|----------|----------|
| `fix` | patch |
| `feat` | minor |
| `BREAKING CHANGE` / `!` | major |
| `docs` / `chore` / `test` / `ci` / `refactor` | no version (unless configured) |

## Release flow

> This is the CI flow for the auto-publish path. It was authorized on 2026-11-03 (Phase 27 M6) and simplified on 2026-11-06 to call semantic-release directly; `1.0.x` used the local manual flow below.

1. Commits follow Conventional Commits (via the `conventional-committer` skill).
2. A maintainer runs the `Release` workflow manually (`workflow_dispatch`) on `master`. There is no environment approval and no `dry_run` input.
3. The workflow runs the security alert gate, `pnpm verify` and the coverage gate, then `pnpm release`. semantic-release automatically:
   - infers the version number;
   - generates / updates `CHANGELOG.md`;
   - syncs the "current version" statements in both READMEs and `docs/plan/roadmap.md` (via `@semantic-release/exec` `prepareCmd`, before `@semantic-release/git` commits them);
   - appends the milestone section from `docs/release-notes/<version>.md` to the release notes;
   - publishes the npm package `caomei-ui` through Trusted Publishing (OIDC, no `NPM_TOKEN`);
   - creates the GitHub Release and tag;
   - explicitly dispatches `downstream-compat.yml` with the released version (`actions: write` + `GITHUB_TOKEN`; `workflow_dispatch` is exempt from the recursion rule) and records the run URL in the job summary; tags created with `GITHUB_TOKEN` do not trigger `v*` workflows.

> **Post-publish verification**: the workflow no longer runs `verify-publish.mjs`; that script remains for the local manual flow. The first real CI run will publish `1.1.0`. See the Chinese guide §5 for the full list.

## Manual release (local)

Releases are performed **locally and manually** for `1.0.x`; CI auto-publish is authorized for `1.1.0` and later (Phase 27 M6, not enabled until that work lands). For 1.0, an rc pre-release goes to the npm `next` dist-tag first; `latest` moves only when the final version is published. Use the single-entry orchestrator:

```bash
# rc pre-release -> npm next
pnpm release:manual run --version=1.0.0-rc.1 --tag=next [--date=YYYY-MM-DD] [--otp=<code>] [--yes]
# final release -> npm latest
pnpm release:manual run --version=1.0.0 --tag=latest [--date=YYYY-MM-DD] [--otp=<code>] [--yes]
```

It chains eight steps: `preflight → api-diff → bump → changelog → sync → publish → verify → announce`. **`api-diff` runs after `preflight`**: `preflight`'s `pnpm verify` builds `dist`, and the diff compares that current build against the **previous published version on the same channel** (`latest` → previous `latest`, `next` → previous `next`), with `--base=<version>` as an override. **`sync` runs before `publish`**: `npm publish` packs the working tree, README included — run it after `publish` and every tarball ships a one-version-stale README (the `1.0.0-rc.1` tarball still said `0.7.0`). Omitting `--tag` infers the channel from the version (a pre-release with a `-` suffix → `next`, a stable version → `latest`); a pre-release with an explicit `--tag=latest` stops during argument validation. **`run` / `preflight` enforce the security alert gate**: open Dependabot and Code Scanning alerts are checked per [security standard §2.1](/standards/security#_2-1-发布前安全告警门禁) and a missing `SECURITY_ALERTS_TOKEN` aborts the run; `publish` re-runs the gate right before the irreversible step (a `--dry-run` preview skips it), and the counts plus any exemptions still go into the release governance record. `preflight` then runs `pnpm verify`, then `pnpm test:coverage` + `pnpm check:coverage` for coverage evidence. `publish` passes the target dist-tag explicitly, and `verify` reads the registry `dist-tags` to assert `dist-tags.<tag>` equals the published version; `latest` must never point at a pre-release. For pre-release versions `announce` passes `--prerelease`, and for any non-`latest` channel it passes `--latest=false`, so an rc or a staged release does not become the GitHub Latest Release. Mutating steps (`bump` / `changelog` / `publish` / `sync` / `announce`) require an explicit `--yes`; use `--dry-run` to preview. If the release deprecates public API, add a `Deprecations` section to the CHANGELOG manually (the generator does not group it yet). A major release also needs a hand-written milestone section (milestones / upgrade notes / known limitations, authored in that release's governance record): the generator only groups commits, so a range like `v1.0.0-rc.1..v1.0.0` collapses to a couple of fixes. Insert it **after** the `changelog` step and **before** `announce` — `announce` extracts that very section as the GitHub Release note, and inserting earlier gets overwritten when the CHANGELOG is regenerated. Commit it separately as `docs(changelog): 补充 <v> 里程碑段` and confirm the extracted note with `announce --dry-run` (`note <N> 行`). **Run a major release stepwise** (`api-diff → bump → changelog → insert & commit separately → sync → publish → verify → announce`); do not re-run the `changelog` step or the whole `run` chain afterwards, or the milestone block is overwritten. The script never pushes — run `git push origin master --follow-tags` yourself. See the [release guide](/guide/release) (Chinese) §3 for the full runbook, the tag placement note and the release-metadata exemption boundary.

## Pre-release checks

- **Security alert gate**: `preflight` and `publish` enforce the open and dismissed Dependabot and Code Scanning alert check per the [security standard §2.1](/standards/security#_2-1-发布前安全告警门禁) (Chinese; `auto_dismissed` is excluded), and a missing `SECURITY_ALERTS_TOKEN` aborts (fail-closed); a `--dry-run` preview skips the gate. **Critical must be zero and cannot be exempted, even when dismissed**; **high must be fixed, or exempted with a recorded `category`** (see §2.1); medium / low may be deferred. CI runs the same check in the `Security Alerts` workflow with the `SECURITY_ALERTS_TOKEN` secret (Dependabot alerts require a user PAT); locally put the token in `.env.local` at the repo root (gitignored via `*.local`) or export it for a single run, then use `pnpm check:security-alerts`. Record the counts and any exemptions in the release governance record.
- **Registry (local manual flow only)**: set `NPM_CONFIG_REGISTRY=https://registry.npmjs.org` for the release session. A mirror registry (for example `registry.npmmirror.com`) returns `ENEEDAUTH` for `npm whoami` and cannot publish; an expired `//registry.npmjs.org/:_authToken` returns `401`. Confirm `npm whoami` and `npm owner ls caomei-ui` before publishing. CI uses Trusted Publishing (OIDC) and needs no token.
- All quality gates pass (lint / typecheck / test / build).
- Coverage evidence is generated and checked with `pnpm test:coverage` + `pnpm check:coverage` (also part of `preflight`).
- Build output smoke test: confirm ESM, type declarations, CSS and subpath exports work.
- API surface diff: the `api-diff` step compares the current `dist` against the previous published version on the same channel. Removed / renamed declaration files or exports, removed members of non-extending exported types without an index signature, and optional → required tightening block the release; additions do not. Other content changes are listed for manual type review. The step is skipped when the channel has no previous version or the target is already the channel's current version. Use `pnpm release:manual api-diff --version=<v> [--base=<version>]` to run it alone (run `preflight` first, or it uses the existing `dist` and prints a warning); `--dry-run` still performs the read-only diff and prints the conclusion, degrading to a note when the registry or baseline is unavailable. An approved major can pass `--allow-breaking=<governance-record-path>` (must be an existing `.md` file under `docs/design/governance/`; the resolved path is printed for the record).
- Public API changes are confirmed backward compatible or a major is planned.
- The docs site builds.

### Third-party license compliance

- Licenses of the runtime dependencies (`reka-ui` / `embla-carousel-vue` / `@tanstack/vue-table` / `@lucide/vue` / `@internationalized/date` / `@vavt/cm-extension`, the rich text extra locale pack; `qrcode`, a direct dependency since `1.5.0`; `embla-carousel-vue` brings the same-version `embla-carousel` / `embla-carousel-reactive-utils` transitive entries), the `vue` peer dependency and the optional peer (`md-editor-v3`, the rich text kernel) are declared in the repository-root `THIRD-PARTY-LICENSES` file and shipped with the npm package (added to `package.json`'s `files`).
- After adding or upgrading a runtime dependency, run `pnpm check:licenses` to verify the declaration covers it and matches the installed version; the check is part of `pnpm verify` (`governance:check`).
- The same entry point applies the **license policy tiers**: blocked identifiers (GPL / AGPL / SSPL / BUSL / Elastic / CC-BY-NC, `UNLICENSED` / `SEE LICENSE IN …` / `LicenseRef-*` / a missing `license` field / unknown identifiers) fail the check, warning-tier identifiers (MPL / LGPL / EPL / CC-BY / Artistic / Python) only emit warnings; SPDX expressions take the loosest branch for `OR` and the strictest for `AND`. When a blocked dependency is genuinely required, obtain owner approval first, then record the identifier and reason in `EXTRA_ALLOWED_LICENSES` in `scripts/governance/license-policy.mjs` (the allow list is matched before the tiers).
- Keep the declaration in sync: add a `## <name>@<version>` entry for a new dependency, and update both the entry heading and the full license text when upgrading (copy from `node_modules/<pkg>/LICENSE`).
- When the upstream package ships no LICENSE file (for example `embla-carousel*`), take the text from the upstream repository, pin it with a `Source:` header, and register the package in the `check-licenses` test's "no bundled LICENSE" exception table. Transitive entries pulled in by the same install are **not** covered by `licenses:sync`, so a major upgrade of the parent package needs a manual heading check (a `check-licenses` case fails when the versions drift).
- `prepublishOnly` runs the same check automatically before publishing, aborting the release if the declaration is missing or stale.

## Package format and the 0.2.0 breaking change

- Single ESM package: `exports` provides the `import` condition only (no `require`); consume it from ESM (Nuxt 4 / Vite).
- Subpath exports: `caomei-ui`, `caomei-ui/theme.css`, `caomei-ui/resolver`, `caomei-ui/nuxt`.
- **Breaking change since 0.2.0**: the `caomei-ui/styles.css` subpath export (old monolithic stylesheet) was removed in favour of `caomei-ui/theme.css` (base layer: tokens, dark mode, `.caomei-root`, brand presets). Component styles ship with their modules (`sideEffects: ["**/*.css"]`) and are tree-shaken by the bundler.
- **Downstream fix**: replace `import 'caomei-ui/styles.css'` with `import 'caomei-ui/theme.css'`. The resolver and the Nuxt module inject the base layer automatically — keep a single injection point to avoid duplicate injection.
- **Consumer requirement**: the shipped JS keeps per-module CSS imports, so plain Node ESM cannot import the package root (`ERR_UNKNOWN_FILE_EXTENSION: .css`). Use a bundler (Vite / rolldown tested) or an equivalent CSS stub loader (what our own `check:build` smoke uses).

## Downstream compatibility regression

> **History**: this mechanism used to be deferred (2026-09-19 decision); it **started** with [roadmap Phase 8](/plan/roadmap) on 2026-10-10, piloted on dependfix.

- **Mechanism**: caomei-ui's own workflow **checks out the downstream source** and runs its `typecheck` + `build` on the **upstream runner** (**upstream-triggered + upstream-executed**); any failure is a **compatibility blocker**.
- **Carrier**: `.github/workflows/downstream-compat.yml` — auto-triggered by a caomei-ui **release tag (`v*`)**, plus manual `workflow_dispatch` (with an optional target version). The downstream repository must be **public** (upstream checkout needs no extra credentials).
- **CI release event chain (M6-4)**: tags / releases created with `GITHUB_TOKEN` do **not** trigger `v*` workflows, but `workflow_dispatch` is exempt from the recursion rule. After a successful publish, `Release` runs `gh workflow run downstream-compat.yml -f caomei-ui-version=<v>` from a dedicated job (`actions: write` + `GITHUB_TOKEN`) and records the run URL in the job summary. **Before dispatching it polls npm propagation** (`npm view caomei-ui@<v> version --prefer-online`, a 600 s budget with a 20 s interval and ≤15 s per probe) and only dispatches once the version resolves; on timeout it fails closed and asks for a manual dispatch (the 1.1.0 release took about 3 minutes from a successful publish to a resolvable version).
- **Checked list (register on onboarding)**: registered in the workflow's `matrix` — **in scope** means it is registered in the `matrix`.
  - **In scope**: `dependfix` (`apps/platform`, pilot); `caomei-auth` (root package; setup `pnpm exec nuxt prepare`); `momei` (root package; setup builds `@momei-blog/api-client` and `momei-mcp-server` before `nuxt prepare`). Per-entry `timeout-minutes` and the full commands live in the workflow `matrix`; this section does not duplicate the numbers.
  - **Key-flow / visual regression coverage (by downstream capability)**: `momei` covers both (`test:e2e:critical` / `test:visual`); `caomei-auth` covers visual regression only (`test:visual`) and its **key flow is uncovered** (no e2e script); `dependfix` covers **neither** (the repository only has vitest; its `inert` gesture case is checked manually). Uncovered items must be recorded as risk per §10.1 and must **not** be read as covered.
  - **Consumed but not onboarded**: none.
  - **Roadmap target downstreams with zero consumption today**: `rss-impact-next` / `afdian-linker` — register on onboarding.
  - **Version assertion**: after `Setup downstream build chain`, the workflow reads `node_modules/caomei-ui/package.json` in the target package and fails closed when the installed version differs from the target; the result is written to the job summary. This prevents a successful override command from masking a version that was not actually installed for `typecheck` / `build`.
- **Trigger and capacity**: triggered **once per caomei-ui release tag (`v*`)** (manual runs allowed); scope is **at least** `typecheck` + `build`, plus **key-flow** and **visual regression** for downstreams that support them (declared as `critical-command` / `visual-command` in the `matrix`; an empty value skips that step); full unit tests / coverage remain out of scope. The three downstreams run in parallel; each job's time cap is its `timeout-minutes` in the `matrix`. **The downstream default branch is a moving target**: the workflow records the downstream revision (SHA) for attribution — a red run may be caused by the downstream's own changes, not a caomei-ui regression.

- **Ownership and status**: this mechanism is [roadmap Phase 8](/plan/roadmap); the workflow is **ready and verified by multiple real runs** — run #1 (2026-10-12, registry latest `0.6.0`, `dependfix @ 46c6fb61`, see `docs/design/governance/2026-10-12-phase22-m1-1-downstream-compat-first-run.md`), **run #2 (2026-10-13, explicit version input `0.5.0`, a **version difference** against the downstream's pinned version, `dependfix @ edbe5e04…`, see `docs/design/governance/2026-10-13-phase23-m2-1-downstream-compat-explicit-version-run.md`)** and **run #3 (2026-10-13 UTC / 2026-10-14 local, **negative control**: explicit input `0.2.0`, a known-incompatible version → `Typecheck downstream` **red**, `dependfix @ 1a6aca15…`, see `docs/design/governance/2026-10-14-phase24-m1-2-downstream-compat-negative-control.md`)**. **Run #6 (2026-11-06, auto-dispatched by the `1.1.0` release, `42250122497`)** failed in `Override caomei-ui to target version` with `ERR_PNPM_NO_MATCHING_VERSION`: the registry needed ~3 minutes after a successful publish before the version resolved, so the immediate dispatch was too early — a release-chain timing defect, not a compatibility regression; the dispatch job now polls npm first. **Run #7 (2026-11-06, manual re-run with `1.1.0`, `42251067161`)** passed with `dependfix @ ad592c92…` (`Override`, `Assert minimumReleaseAge override`, `typecheck` and `build` all green), which also verified the run #5 `minimumReleaseAge` fix. **2026-11-12 expansion**: added `caomei-auth` and `momei` with per-entry timeouts; local command feasibility is measured. **Run #8 (2026-11-12, `43211984429`, target `1.2.0`)** passed all three jobs (`dependfix` / `caomei-auth` / `momei`) in about 3 minutes (`11:46:17` → `11:49:23` UTC), evidencing both the expanded matrix and the installed-version assertion.
- **Discriminating-power wording (never read a green run as "compatibility verified")**: **pipeline integrity** (runtime sound, attributable) and **reinstall actually applied** (the override really switched versions) **hold**; **regression discriminating power** (telling "new version breaks downstream" from "does not") **now holds via the negative-control path** — run #3 installed the known-incompatible `0.2.0` and went red as expected, with all 6 TS diagnostics attributable to the `DataTable` multi-sort / row-grouping / row-expansion surface that only landed in `0.3.0`. **The positive direction now holds**: run #7 ran `typecheck` + `build` against `1.1.0`, newer than the downstream's pinned version (dependfix pins `1.0.0-rc.1`); the run #4 / #6 aborts are attributable to the release-age threshold and npm propagation latency, not to compatibility regressions. See the Phase 8 scope evaluation record (`docs/design/governance/2026-10-08-phase8-downstream-regression-scope-evaluation.md`) for the scope and form.

### Upgrade impact assessment (required for every release)

- **Classify changes**: before releasing, sort every change into `BREAKING` / consumer-visible but not `BREAKING` / internal only. Consumer-visible surfaces include public APIs, types, DOM structure, class names, default styles, default behavior, interaction timing and accessibility semantics.
- **Non-frozen is not the same as undocumented**: DOM structure, class names, computed styles and pixel details are non-frozen under the [Version & compatibility](/guide/version-policy) policy and are not SemVer breaks, but they are still consumer-visible changes and need upgrade notes as described above.
- **Upgrade notes**: from this rule onward, every consumer-visible change must be written to `docs/release-notes/<version>.md` under "upgrade notes", covering the symptom, the affected surface and the downstream fix; `BREAKING` changes also go into the CHANGELOG `BREAKING CHANGES` section and the release notes.
- **Downstream verification (impact list + regression)**: first produce the consumer-impact list — `pnpm check:consumer-impact --baseline=<source tree of the previous release tag> --current=.` (the baseline can be extracted with `git archive <tag> src tsconfig.json`; the script exports `extractSourceTreeFromGit`; the JSON lists added / removed / changed components, props (with defaults), events, slots, `--caomei-*` variables and `caomei-*` class names; `--fail-on-breaking` returns non-zero on removals or required-tightening). Then pick the regression surface from that list: `typecheck` + `build` proves build compatibility only — when DOM structure, default styles, default behavior or interaction timing change, run key-flow or visual regression in at least one downstream that supports it (capability matrix in §10 "Key-flow / visual regression coverage"), and record anything left uncovered as risk in the release record.
- **Feedback intake**: issues reported by downstreams during upgrades must be recorded in the [Backlog](/plan/backlog) or a governance record; keep the [todo](/plan/todo) "waiting for external feedback" pointer current instead of treating "no feedback yet" as evidence.

## Rollback and deprecation

> "Deprecation" here means the **npm version marker** (`npm deprecate`), not the API deprecation policy in [Version & compatibility](/guide/version-policy). The full ladder, time budget and commands live in the [release guide](/guide/release) (Chinese) §8 — that section is the single source of truth; this is a summary.

- **Severity**: **P0** = downstream cannot install (resolution failure / broken tarball / engines) → **mark and roll `latest` back within minutes**, then patch. **P1** = installable but downstream `typecheck` / `build` fails, or a core component breaks at runtime → `deprecate` within 24 hours, patch or roll back within 72 hours. **P2** = cosmetic → normal patch, no deprecation.
- **Ladder**: `deprecate` (warns only — it does **not** block installs) → patch on `latest` → `npm dist-tag add caomei-ui@<previous-stable> latest` as the fallback channel → restore once fixed. The fallback **only affects un-pinned new installs**; downstreams locked to `1.0.0` or ranged on `^1.0.0` still resolve the broken version and need the patch or an explicit pin.
- **Never**: `unpublish`, rewrite or move a pushed tag, or overwrite a published tarball. The GitHub Release body and its Latest flag may be edited (`gh release edit v<version> --latest=false`).
- **Signals must agree** after a rollback: npm `dist-tags`, the GitHub Release Latest flag, and the "current version" statements in the README files. Undo a wrong deprecation with `npm deprecate caomei-ui@<version> ""`.
- **2FA**: `npm deprecate` and `npm dist-tag` also need `--otp=<code>` when 2FA is enabled.

## Related docs

- [Git standards](/standards/git) (Chinese)
- [Architecture - Release pipeline](/design/architecture#_7-发布链路) (Chinese)
- [Roadmap](/plan/roadmap) (Chinese)
