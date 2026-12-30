# Changelog

All notable changes to `react-creator-cmd` are documented here. This project adheres to [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions.

## [3.0.2]

### Added

- **Landing page** — `docs/index.html`, with a stack picker that builds the command

### Changed

- **README** — shorter, with a prompt to paste into a coding agent and a comparison with `create-next-app`

### Fixed

- Agent skill listed the wrong default project name

## [3.0.1]

### Added

- **npm metadata** — `keywords`, `homepage`, `bugs`, and `engines` (Node.js 20.9+) fields so the package is discoverable and correctly indexed on npm
- **Agent skill** — `skills/create-nextjs-app/SKILL.md` teaches coding agents how to map requests to CLI flags and when (not) to use the tool

### Changed

- **Package contents** — a `files` allowlist ships only `dist/` and `src/template/`; the CLI source and test files are no longer published

### Fixed

- README version badge and two corrupted emoji headings
- Missing 2.5.x entries in this changelog (added below)

## [3.0.0]

### Migrating a generated project from Next.js 15

1. Run `npx react-creator-cmd upgrade` inside the project — refreshes template-managed files and keeps Next.js 15
2. Run `npx react-creator-cmd upgrade --next16` — updates `package.json` versions and scripts for Next.js 16
3. Finish the source changes by hand (the command lists which apply):
   - Rename `src/middleware.ts` to `src/proxy.ts` (and a named `middleware` export to `proxy`)
   - Update `eslint.config.mjs` to import `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` directly instead of `FlatCompat`
   - Remove `addon-essentials` and `addon-interactions` from `.storybook/main.ts`; import from `storybook/test` instead of `@storybook/test`
   - Migrate your own code for Next.js 16 breaking changes — the official codemod helps: `npx @next/codemod@canary upgrade latest`

### Added

- **`--yes`, `--help`, `--version`** — `--yes` fills missing choices with defaults and never prompts
- **`AGENTS.md`** — generated in every project with shared rules for coding agents
- **`upgrade --next16`** — moves a Next.js 15 project's `package.json` to Next.js 16 and lists the remaining manual steps

### Changed

- **Next.js 16** — new projects use Next.js 16 and need Node.js 20.9 or newer
- **Storybook 10** — replaces Storybook 8; needs Node.js 20.19+ or 22.12+
- **ESLint** — `lint` runs `eslint .` with the native flat config, since `next lint` was removed
- **Auth overlay** — `src/middleware.ts` is now `src/proxy.ts`
- **`upgrade`** — keeps Next.js 15 projects on 15 unless `--next16` is passed
- **CLI arguments** — unknown flags and unexpected arguments are now errors
- **Non-interactive runs** — no confirmation prompt when every choice is supplied; without a terminal, missing choices are an error

### Fixed

- Failures now exit with a non-zero code instead of being reported as a cancellation
- Generated Biome projects pass `npm run lint` from the start
- Generated Jest + Cypress projects no longer fail type checking in `next build`
- Generated Jest projects resolve the `@/` import alias

## [2.5.3]

### Fixed

- **CLI never exiting after success** — the process hung after "Created successfully" because `@clack/prompts` 0.8.x leaked a TTY handle per prompt; upgraded to `@clack/prompts` ^0.11.0

## [2.5.2]

### Changed

- **README redesign** — new structure with features table, stack options, and per-feature guides

## [2.5.1]

### Fixed

- Small polishes — generated Jest config, the create-module confirmation flow, and an argument-parsing edge case

## [2.5.0]

### Added

- **`.reactcreatorrc` team defaults** — a JSON config file (project-local or `~/.reactcreatorrc`) pre-selects stack choices so prompts are skipped; generated projects ship their own manifest file
- **`upgrade` command** — `npx react-creator-cmd upgrade` refreshes template-managed files (CI, AI assistant configs, package.json deps/scripts) inside an existing generated project using its `.reactcreatorrc` manifest

## [2.4.0]

### Added

- **ORM overlay** — optional [Prisma](https://www.prisma.io/) (`prisma/schema.prisma` + `src/lib/prisma.ts` client singleton) or [Drizzle](https://orm.drizzle.team/) (`drizzle.config.ts` + `src/db/` schema & client); both add `db:generate`/`db:push`/`db:migrate`/`db:studio` scripts and a `DATABASE_URL` env var

## [2.3.0]

### Added

- **Template snapshot tests** — every valid stack combination (32 combos) snapshots the generated file tree, `package.json`, and file contents, catching template/overlay regressions before publish
- **Integration tests** — `npm run test:integration` generates a real project and runs `npm install` → `next build` → `vitest run` end-to-end
- **Auth overlay** — optional [Auth.js](https://authjs.dev/) (NextAuth v5) with GitHub provider: `src/auth.ts`, edge-safe `src/auth.config.ts`, `middleware.ts`, `/api/auth/[...nextauth]` route handler, `/signin` page, and a session-aware `UserMenu` component

### Fixed

- **Tailwind build fix** — `tailwindcss`/`@tailwindcss/postcss` pinned to `~4.2.x`; Tailwind 4.3+ pulls ESM-only `magic-string@1.x` which breaks `next build` on Node <22.12 (and all Node 20)

### Changed

- **CI pipeline** — modernized GitHub Actions: Node 20/22 matrix, typecheck, coverage reporting, build verification, and the integration test gating every release

## [2.2.0]

### Added

- **CLI flags for non-interactive mode** — pass `--name`, `--unit`, `--e2e`, `--lint`, `--ui`, `--docker`, and `--storybook` to skip all prompts; ideal for CI and scripting
- **Stack preview summary** — review your full stack selection and confirm before the project is generated
- **Post-install auto-run** — automatically runs `npm install`, `git init`, and creates the first conventional commit with spinner feedback
- **Docker overlay** — optional `Dockerfile` (multi-stage, Next.js standalone output), `docker-compose.yml`, and `.dockerignore`
- **Storybook overlay** — optional `.storybook/` config (Next.js framework preset) and an example story for the generated `Heading` component

## [2.1.0]

### Added

- **Tailwind CSS v4 PostCSS plugin** — `@tailwindcss/postcss` in base dev dependencies and a `postcss.config.mjs` in the base template for proper Tailwind v4 support
- **Env schema default value** — `WELCOME_MESSAGE` has a default value so projects work out of the box without requiring a `.env` file

### Fixed

- **Dotfile fix for npm publish** — template dotfiles (`.gitignore`, `.env.example`) are stored without the leading dot and renamed at generation time, preventing npm from stripping them during `npm publish`
