# Development guide

For developers joining the repository: environment, commands, layout and the commit flow. This page keeps only what onboarding needs; rules and machine-facing conventions live in the [development standard](/standards/development).

## Environment and setup

- Node.js >= 22.22.2 (22.23.5+ for `pnpm commit`) and pnpm (version pinned by `packageManager` in the root `package.json`).
- Setup: `pnpm install`.

## Common commands

| Task | Command |
|------|---------|
| Local development / demo | `pnpm dev` |
| Build the library | `pnpm build` |
| Lint | `pnpm lint` (ESLint), `pnpm lint:css` (Stylelint), `pnpm lint:md` (Markdown) |
| Type check | `pnpm typecheck` |
| Unit tests | `pnpm test` / `pnpm test:coverage` |
| E2E and visual regression | `pnpm test:e2e` / `pnpm test:visual` (`test:visual:update` rewrites baselines) |
| Docs site | `pnpm docs:dev` / `pnpm docs:build` |
| Release and verification | `pnpm release`, `pnpm verify` |

## Repository layout

```
src/
├─ components/   # components (kebab-case folder + kebab-case.vue)
├─ composables/  # composition APIs
├─ locale/       # built-in copy
├─ styles/       # tokens and base styles
├─ icons/        # icon wrapper
├─ resolver/     # unplugin resolver
├─ nuxt/         # Nuxt module
├─ types.ts      # shared types
└─ index.ts      # public exports
playground/      # local demo and Nuxt smoke fixture (not published)
docs/            # VitePress site
test/            # unit, E2E, visual and contract tests
```

## Adding a component

1. Confirm the component belongs to the set in [component design](/design/components); otherwise go through the [Backlog](/plan/backlog) first.
2. Create `src/components/<name>/`: `<name>.vue` + `types.ts` + `index.ts`.
3. Export the component and its types from `src/index.ts`.
4. Add unit tests and a docs page.
5. Pass the quality gates and `@code-reviewer` Review Gate before committing.

## Quality and commits

- Before committing run `pnpm lint:check`, `pnpm typecheck` and the tests for the affected scope; full E2E / visual runs belong to CI.
- Use Conventional Commits (Chinese description): `pnpm commit` locally (the repo's commitizen; `git cz` when commitizen is installed globally), or `conventional-committer` in AI sessions; never push automatically.
- commitizen 6 requires Node `^22.23.5 || ^24.22.3 || >=26.13.1`; `pnpm commit` fails below that range while a plain `git commit` still works (CI never calls it).
- Gates, verification matrix and review rules are in the [development standard](/standards/development) and [testing standard](/standards/testing).

## Local environment gotchas

- After editing a `types.ts` referenced by `defineProps<ImportedType>()`, HMR may serve a half-stale result: restart the dev server before debugging.
- `docs:preview` serves an old build; use the dev server or restart preview on its port.
- Other engineering pitfalls (Vite config bundling, Nuxt fixture symlinks, Playwright flags) are in the [development standard](/standards/development).
