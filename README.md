<div align="center">

# ⚛️ React Creator CMD

**CLI to bootstrap production-ready Next.js 16 projects — React 19, Tailwind v4, testing, Docker, Storybook, Auth, ORM, and AI assistant configs — in one command.**

[![Version](https://img.shields.io/badge/version-2.5.2-blue.svg)](CHANGELOG.md)
[![npm](https://img.shields.io/badge/npm-react--creator--cmd-red.svg)](https://www.npmjs.com/package/react-creator-cmd)
[![License](https://img.shields.io/badge/License-ISC-green.svg)](https://choosealicense.com/licenses/isc/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/rivailJunior/react-creator-cmd/pulls)

[Features](#-features) ·
[Quick Start](#-quick-start) ·
[Commands](#%EF%B8%8F-commands) ·
[Stack Options](#-stack-options) ·
[Feature Guides](#-feature-guides) ·
[Config](#%EF%B8%8F-reactcreatorrc) ·
[Development](#-development) ·
[Changelog](CHANGELOG.md)

</div>

---

## ✨ Features

<table>
  <tr>
    <td>🚀 <b>Next.js 16 + React 19</b><br/><sub>App Router, Server Components, Turbopack</sub></td>
    <td>🎨 <b>Tailwind CSS v4</b><br/><sub>CSS-first config, optional shadcn/ui</sub></td>
    <td>🤖 <b>AI Assistant Configs</b><br/><sub>Cursor, Windsurf, Copilot & Claude rules</sub></td>
  </tr>
  <tr>
    <td>🧩 <b>Composable Overlays</b><br/><sub>Docker, Storybook, Auth.js, Prisma/Drizzle</sub></td>
    <td>📦 <b>Post-install Automation</b><br/><sub>npm install + git init + first commit</sub></td>
    <td>⬆️ <b>Upgrade Command</b><br/><sub>Refresh template-managed files in place</sub></td>
  </tr>
</table>

**Always included:** [Zod](https://zod.dev/) env validation · [Conventional Commits](https://www.conventionalcommits.org/) · [GitHub Actions](https://docs.github.com/en/actions) CI/CD · [Husky](https://typicode.github.io/husky/) git hooks

---

## 🚀 Quick Start

```bash
npx react-creator-cmd
```

Then:

```bash
cd <your-project>
cp .env.example .env
npm run dev
```

<details>
<summary>💡 Overlay-specific post-setup</summary>

- **Auth (NextAuth):** fill `AUTH_SECRET` + `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` — run `npx auth secret` to generate one
- **ORM (Prisma/Drizzle):** set `DATABASE_URL`, then `npm run db:push` to create your tables

</details>

---

## 🛠️ Commands

### 📁 `create-project`

Scaffolds a complete Next.js project. Interactive prompts collect your stack, a **preview summary** asks for confirmation, then the CLI generates files, runs `npm install`, `git init`, and creates the first conventional commit.

```bash
npx react-creator-cmd
# → select "Create Project"
# → answer prompts: name → unit → e2e → lint → ui → docker → storybook → auth → orm
# → review stack preview → confirm
```

<details>
<summary>🖥️ Non-interactive mode (CI / scripting)</summary>

Pass every flag to skip all prompts:

```bash
npx react-creator-cmd \
  --name my-app \
  --unit vitest \
  --e2e playwright \
  --lint biome \
  --ui shadcn \
  --docker docker \
  --storybook storybook \
  --auth nextauth \
  --orm prisma
```

| Flag          | Values                            |
| ------------- | --------------------------------- |
| `--name`      | any project name                  |
| `--unit`      | `vitest` \| `jest`                |
| `--e2e`       | `playwright` \| `cypress`         |
| `--lint`      | `biome` \| `eslint`               |
| `--ui`        | `shadcn` \| `none`                |
| `--docker`    | `docker` \| `none`                |
| `--storybook` | `storybook` \| `none`             |
| `--auth`      | `nextauth` \| `none`              |
| `--orm`       | `prisma` \| `drizzle` \| `none`   |

In a terminal, partial flags are allowed — you're only prompted for what's missing.

Without a terminal (CI, coding agents), pass every flag or add `--yes` to use defaults for the rest:

```bash
npx react-creator-cmd --yes --name my-app --orm prisma
```

| Flag              | Effect                                                |
| ----------------- | ----------------------------------------------------- |
| `-y`, `--yes`     | use defaults for anything not supplied, never prompt  |
| `-h`, `--help`    | list every flag with its values and default           |
| `-v`, `--version` | print the version                                     |

Errors exit with a non-zero code, and unknown flags are rejected.

</details>

### 📍 `create-router`

Generates a new App Router route folder with `components/`, `tests/`, and `page.tsx`. Must run inside a generated Next.js project; the folder is created relative to your current directory, so run it from `src/app` (or give a path).

```bash
cd my-app/src/app
npx react-creator-cmd
# → select "Create Router"
# → enter route name: dashboard
```

```text
src/app/dashboard/
├── components/
├── tests/
└── page.tsx
```

### 📦 `create-http-module`

Generates a ready-to-use HTTP module — fetch adapter, typed HTTP client, and tests. Must run from a generated project's root; creates `modules/http-module/`:

```bash
cd my-app
npx react-creator-cmd
# → select "Create Http Module"
# → confirm
```

```text
modules/http-module/
├── fetch-adapter.ts
├── http-client.ts
└── tests/
    └── fetch-adapter.test.ts
```

### ⬆️ `upgrade`

Refreshes **template-managed files** in an existing generated project to the CLI's current template version. Run inside the project root:

```bash
cd my-app
npx react-creator-cmd upgrade
```

| Action | Scope |
| ------ | ----- |
| ✅ Overwrites | `.github/workflows/`, AI configs (`.cursor/rules/`, `.windsurf/rules/`, `copilot-instructions.md`, `CLAUDE.md`), `.reactcreatorrc` |
| 🔀 Merges | `package.json` — template deps/scripts updated, your additions preserved |
| 📝 Refreshes a block | `AGENTS.md` — created if missing; only the `react-creator-cmd` block is updated |
| 🚫 Never touches | your source code (`src/`, `prisma/`, `drizzle.config.ts`, …) |

Projects on Next.js 15 stay on 15 by default. To move one to Next.js 16:

```bash
npx react-creator-cmd upgrade --next16
```

This updates the versions and scripts in `package.json`, then lists the source changes left for you to make.

Exits early if already up to date; errors if the project was generated by a newer CLI.

---

## ⚙️ `.reactcreatorrc`

Share stack defaults with your team — prompts for configured keys are skipped. Create it in the working directory or globally at `~/.reactcreatorrc`:

```json
{
  "unit": "vitest",
  "e2e": "playwright",
  "lint": "biome",
  "ui": "shadcn",
  "docker": "none",
  "storybook": "none",
  "auth": "none",
  "orm": "drizzle"
}
```

- Keys match the CLI flag names (`name` is optional)
- **Precedence:** CLI flags > local `.reactcreatorrc` > `~/.reactcreatorrc` > interactive prompt
- All keys set → zero prompts, same as passing every flag
- Generated projects ship their own `.reactcreatorrc` manifest (chosen stack + `templateVersion`), which powers `upgrade`

---

## 🧰 Stack Options

| Category             | Options                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| **Unit Testing**     | [Vitest](https://vitest.dev/) · [Jest](https://jestjs.io/)                                        |
| **E2E Testing**      | [Playwright](https://playwright.dev/) · [Cypress](https://www.cypress.io/)                        |
| **Linting**          | [Biome](https://biomejs.dev/) · [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/)  |
| **UI Library**       | [shadcn/ui](https://ui.shadcn.com/) · plain Tailwind CSS                                          |
| **Containerization** | [Docker](https://www.docker.com/) — `Dockerfile` + `docker-compose.yml` + `.dockerignore`         |
| **Component Docs**   | [Storybook](https://storybook.js.org/) — `.storybook/` config + example story                     |
| **Authentication**   | [Auth.js](https://authjs.dev/) / NextAuth v5 — GitHub provider, proxy, sign-in page          |
| **ORM**              | [Prisma](https://www.prisma.io/) · [Drizzle](https://orm.drizzle.team/) (PostgreSQL)              |

---

## � Feature Guides

Want just one feature? Pick it in the interactive prompt or pass its flag — the rest can stay `none`. Passing a flag only skips that prompt; combine with other flags or a `.reactcreatorrc` to go fully non-interactive.

<details>
<summary>🗄️ <b>ORM — Prisma</b></summary>

```bash
npx react-creator-cmd --orm prisma
# or answer "Prisma" at the ORM prompt
```

**Generates:** `prisma/schema.prisma` · `src/lib/prisma.ts` (client singleton) · `DATABASE_URL` in `.env.example`

```bash
npm run db:generate   # generate Prisma client
npm run db:push       # sync schema to database
npm run db:migrate    # create/apply migrations
npm run db:studio     # open Prisma Studio
```

</details>

<details>
<summary>🌧️ <b>ORM — Drizzle</b></summary>

```bash
npx react-creator-cmd --orm drizzle
# or answer "Drizzle" at the ORM prompt
```

**Generates:** `drizzle.config.ts` · `src/db/schema.ts` · `src/db/index.ts` (client) · `DATABASE_URL` in `.env.example`

```bash
npm run db:generate   # generate migrations from schema
npm run db:push       # push schema to database
npm run db:migrate    # apply migrations
npm run db:studio     # open Drizzle Studio
```

</details>

<details>
<summary>🔐 <b>Auth — Auth.js / NextAuth v5</b></summary>

```bash
npx react-creator-cmd --auth nextauth
# or answer "Yes" at the auth prompt
```

**Generates:** `src/auth.ts` · `src/auth.config.ts` · `src/proxy.ts` · `src/app/api/auth/[...nextauth]/route.ts` · `src/app/signin/page.tsx` · `src/components/user-menu.tsx` (GitHub provider)

```bash
npx auth secret        # generates AUTH_SECRET
# set AUTH_SECRET + AUTH_GITHUB_ID + AUTH_GITHUB_SECRET in .env
```

</details>

<details>
<summary>🐳 <b>Docker</b></summary>

```bash
npx react-creator-cmd --docker docker
# or answer "Yes" at the Docker prompt
```

**Generates:** `Dockerfile` (multi-stage, standalone output) · `docker-compose.yml` · `.dockerignore` · standalone `next.config.ts`

```bash
docker compose up --build   # build and run the app
```

</details>

<details>
<summary>📚 <b>Storybook</b></summary>

```bash
npx react-creator-cmd --storybook storybook
# or answer "Yes" at the Storybook prompt
```

**Generates:** `.storybook/main.ts` + `.storybook/preview.ts` (Next.js framework preset) · `src/components/heading.stories.tsx` (example)

```bash
npm run storybook          # dev server on :6006
npm run build-storybook    # static build
```

</details>

<details>
<summary>✨ <b>UI — shadcn/ui</b></summary>

```bash
npx react-creator-cmd --ui shadcn
# or answer "shadcn/ui" at the UI prompt
```

**Generates:** `components.json` · `src/lib/utils.ts` (`cn` helper) · deps: `clsx`, `tailwind-merge`, `lucide-react`, `class-variance-authority`

```bash
npx shadcn@latest add button   # add components as usual
```

</details>

<details>
<summary>🧪 <b>Testing — Vitest / Jest · Playwright / Cypress</b></summary>

```bash
npx react-creator-cmd --unit vitest --e2e playwright
npx react-creator-cmd --unit jest --e2e cypress
```

| Choice | Generates | Scripts |
| ------ | --------- | ------- |
| `vitest` | `vitest.config.ts`, `src/tests/unit/` | `npm run test:unit` |
| `jest` | `jest.config.ts`, `jest.setup.ts`, `src/tests/unit/` | `npm run test:unit`, `test:coverage` |
| `playwright` | `playwright.config.ts`, `src/tests/e2e/` | `npm run test:e2e` |
| `cypress` | `cypress.config.ts`, `cypress/` | `npm run test:e2e`, `cypress:open` |

</details>

<details>
<summary>🧹 <b>Linting — Biome / ESLint + Prettier</b></summary>

```bash
npx react-creator-cmd --lint biome
npx react-creator-cmd --lint eslint
```

| Choice | Generates | Scripts |
| ------ | --------- | ------- |
| `biome` | `biome.json` | `npm run lint`, `lint:fix`, `format` |
| `eslint` | `eslint.config.mjs` | `npm run lint`, `format` |

</details>

---

## �� AI Assistant Configs

Every generated project includes stack-aware context for AI coding assistants:

- `.cursor/rules/` — project-specific rules for Cursor
- `.windsurf/rules/` — project-specific rules for Windsurf
- `.github/copilot-instructions.md` — context for GitHub Copilot
- `AGENTS.md` — shared rules for coding agents
- `CLAUDE.md` — context for Claude Code

Rules are **dynamically generated** from your chosen stack, so assistants always follow your project's conventions.

---

## 🌳 Generated Project Structure

```text
my-project/
├── .cursor/rules/          # Cursor AI rules
├── .windsurf/rules/        # Windsurf AI rules
├── .github/
│   ├── workflows/          # CI/CD pipeline
│   └── copilot-instructions.md
├── src/
│   ├── app/                # Next.js App Router
│   ├── components/         # Reusable components
│   ├── config/             # Env validation (Zod)
│   └── lib/                # Utilities
├── AGENTS.md               # Shared coding agent rules
├── CLAUDE.md               # Claude Code context
├── .reactcreatorrc         # stack manifest (used by `upgrade`)
├── next.config.ts
└── package.json
```

---

## 🧑‍💻 Development

```bash
npm install
npm test                    # unit + snapshot tests (fast)
npm run coverage            # tests with coverage report
npm run test:integration    # E2E: generates a real project, installs, builds, tests it (slow, needs network)
npm run build               # compile CLI to dist/
```

- Set `KEEP_INTEGRATION_OUTPUT=1` to keep the generated project after an integration run
- Update template snapshots with `npx vitest run -u`

---

<div align="center">

**[📋 Changelog](CHANGELOG.md)** · **[rivailpinto.com.br](https://rivailpinto.com.br)** · **Support:** rivail.rj@gmail.com

Made with ❤️ by Rivail Pinto

</div>
