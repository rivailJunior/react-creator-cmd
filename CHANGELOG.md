# Changelog

All notable changes to `react-creator-cmd` are documented here. This project adheres to [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions.

## [2.4.0]

### Added

- **ORM overlay** — optional [Prisma](https://www.prisma.io/) (`prisma/schema.prisma` + `src/lib/prisma.ts` client singleton) or [Drizzle](https://orm.drizzle.team/) (`drizzle.config.ts` + `src/db/` schema & client); both add `db:generate`/`db:push`/`db:migrate`/`db:studio` scripts and a `DATABASE_URL` env var
- **`.reactcreatorrc` team defaults** — a JSON config file (project-local or `~/.reactcreatorrc`) pre-selects stack choices so prompts are skipped; generated projects ship their own manifest file
- **`upgrade` command** — `npx react-creator-cmd upgrade` refreshes template-managed files (CI, AI assistant configs, package.json deps/scripts) inside an existing generated project using its `.reactcreatorrc` manifest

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
