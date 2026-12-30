<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/rivailJunior/react-creator-cmd/main/docs/assets/banner-dark.svg">
  <img alt="react-creator-cmd: the Next.js starter your AI agent can run" src="https://raw.githubusercontent.com/rivailJunior/react-creator-cmd/main/docs/assets/banner-light.svg">
</picture>

# The Next.js starter your AI agent can run

One command, a tested stack, and project rules your agent already understands.

```bash
npx react-creator-cmd
```

[![npm](https://img.shields.io/npm/v/react-creator-cmd?color=156d12)](https://www.npmjs.com/package/react-creator-cmd)
[![License: ISC](https://img.shields.io/badge/license-ISC-156d12)](https://opensource.org/license/isc-license-txt)

Answer a few questions and you get a Next.js 16 app with its dependencies installed and its first commit made. Then start it:

```bash
cd my-app
cp .env.example .env
npm run dev
```

Requires Node.js 20.9 or newer. Storybook needs 20.19+ or 22.12+.

## Use it with your agent

Paste this into Claude, Codex, Cursor, Gemini, Windsurf, Devin or any agent that can run terminal commands. Replace the last line with your app.

```text
Create a new Next.js app with react-creator-cmd.
Run `npx react-creator-cmd --help` to see the flags, then choose the ones that fit my request.
Pass --yes so it runs without prompts. When it finishes, read AGENTS.md in the new project and follow it.

I want: a task tracker with GitHub sign-in and Postgres.
```

If your agent supports skills, you can install one that teaches it the flags:

```bash
npx skills add rivailJunior/react-creator-cmd
```

Every project also includes rules written for the stack you picked:

- `AGENTS.md`, shared by coding agents
- `CLAUDE.md` for Claude Code
- `.cursor/rules/` for Cursor
- `.windsurf/rules/` for Windsurf
- `.github/copilot-instructions.md` for GitHub Copilot

## What you get

Every project starts with:

- Next.js 16 with the App Router, React 19 and TypeScript
- Tailwind CSS v4
- Unit and browser tests, with examples
- Linting and formatting
- Environment variables checked with [Zod](https://zod.dev/)
- A GitHub Actions workflow
- [Husky](https://typicode.github.io/husky/) git hooks and [Conventional Commits](https://www.conventionalcommits.org/)

You choose the rest:

| Category      | Options                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------ |
| Unit tests    | [Vitest](https://vitest.dev/) or [Jest](https://jestjs.io/)                                      |
| Browser tests | [Playwright](https://playwright.dev/) or [Cypress](https://www.cypress.io/)                      |
| Linting       | [Biome](https://biomejs.dev/) or [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/) |
| Components    | [shadcn/ui](https://ui.shadcn.com/) or none                                                      |
| Auth          | [Auth.js](https://authjs.dev/) with GitHub sign-in, or none                                      |
| Database      | [Prisma](https://www.prisma.io/), [Drizzle](https://orm.drizzle.team/) (PostgreSQL) or none      |
| Docker        | `Dockerfile` and `docker-compose.yml`, or none                                                   |
| Storybook     | [Storybook](https://storybook.js.org/) with an example story, or none                            |

The [website](https://rivailjunior.github.io/react-creator-cmd/) has a picker that builds the command for you.

## How it compares with create-next-app

[`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app) is the official starting point, and it also supports Tailwind, Biome and `AGENTS.md`. The difference is how much is set up for you.

| Choose `create-next-app` if you want | Choose `react-creator-cmd` if you want                         |
| ------------------------------------ | -------------------------------------------------------------- |
| The smallest official setup          | Unit and browser tests from the first commit                   |
| pnpm, Yarn or Bun                    | CI, git hooks and checked environment variables                |
| JavaScript or the Pages Router       | Auth.js, Prisma, Drizzle, Docker or Storybook set up by a flag |
| An official example as your base     | A command that refreshes the project setup later               |

## Options

In a terminal, you're only asked about choices you didn't pass as flags. Without a terminal, such as in CI or an agent, pass every flag or add `--yes` to use the defaults:

```bash
npx react-creator-cmd --yes --name my-app --auth nextauth --orm prisma
```

| Flag              | Values                      | Default with `--yes`   |
| ----------------- | --------------------------- | ---------------------- |
| `--name`          | any project name            | `my-coolest-react-app` |
| `--unit`          | `vitest`, `jest`            | `vitest`               |
| `--e2e`           | `playwright`, `cypress`     | `playwright`           |
| `--lint`          | `biome`, `eslint`           | `biome`                |
| `--ui`            | `shadcn`, `none`            | `shadcn`               |
| `--docker`        | `docker`, `none`            | `none`                 |
| `--storybook`     | `storybook`, `none`         | `none`                 |
| `--auth`          | `nextauth`, `none`          | `none`                 |
| `--orm`           | `prisma`, `drizzle`, `none` | `none`                 |
| `-y`, `--yes`     | use defaults, never prompt  |                        |
| `-h`, `--help`    | list the flags              |                        |
| `-v`, `--version` | print the version           |                        |

Errors exit with a non-zero code, and unknown flags are rejected.

## Upgrade a project

Run this inside a project you generated earlier:

```bash
npx react-creator-cmd upgrade
```

Projects on Next.js 15 stay there. To move one to Next.js 16, add `--next16`. It updates `package.json`, then lists the source changes left for you to make.

<details>
<summary>What <code>upgrade</code> changes</summary>

| Action            | Files                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| Overwrites        | `.github/workflows/`, `.cursor/rules/`, `.windsurf/rules/`, `copilot-instructions.md`, `CLAUDE.md`, `.reactcreatorrc` |
| Merges            | `package.json`: template packages and scripts are updated, your additions stay                             |
| Refreshes a block | `AGENTS.md`: created if missing, otherwise only the `react-creator-cmd` block changes                      |
| Never touches     | Your source code, including `src/`, `prisma/` and `drizzle.config.ts`                                      |

It stops early if the project is already up to date, and fails if a newer version of the CLI generated it.

</details>

## Reference

<details>
<summary>Set up auth and a database</summary>

**Auth.js:** run `npx auth secret` to generate `AUTH_SECRET`, then set `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET` in `.env`.

Adds `src/auth.ts`, `src/auth.config.ts`, `src/proxy.ts`, the auth route handler, a sign-in page and a user menu.

**Prisma or Drizzle:** set `DATABASE_URL` in `.env`, then create your tables with `npm run db:push`.

| Script                | Prisma                     | Drizzle                         |
| --------------------- | -------------------------- | ------------------------------- |
| `npm run db:generate` | generate the client        | generate migrations from schema |
| `npm run db:push`     | sync schema to database    | sync schema to database         |
| `npm run db:migrate`  | create or apply migrations | apply migrations                |
| `npm run db:studio`   | open Prisma Studio         | open Drizzle Studio             |

Prisma adds `prisma/schema.prisma` and `src/lib/prisma.ts`. Drizzle adds `drizzle.config.ts` and `src/db/`.

</details>

<details>
<summary>Scripts for tests, linting, Docker and Storybook</summary>

| Choice     | Scripts                                              |
| ---------- | ---------------------------------------------------- |
| Vitest     | `npm run test:unit`                                  |
| Jest       | `npm run test:unit`, `npm run test:coverage`         |
| Playwright | `npm run test:e2e`                                   |
| Cypress    | `npm run test:e2e`, `npm run cypress:open`           |
| Biome      | `npm run lint`, `npm run lint:fix`, `npm run format` |
| ESLint     | `npm run lint`, `npm run format`                     |
| Docker     | `docker compose up --build`                          |
| Storybook  | `npm run storybook`, `npm run build-storybook`       |

With shadcn/ui, add components as usual: `npx shadcn@latest add button`.

</details>

<details>
<summary>Share defaults with your team: <code>.reactcreatorrc</code></summary>

Put this file in the directory where you run the CLI, or in your home directory. Questions it answers are skipped.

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

Flags come first, then the local file, then the one in your home directory. Generated projects include their own copy, which `upgrade` uses.

</details>

<details>
<summary>Add a route or HTTP module</summary>

Run `npx react-creator-cmd` inside a generated project and choose one:

- **Create Router** adds a route folder with `page.tsx`, `components/` and `tests/`. Run it from `src/app`.
- **Create Http Module** adds a typed HTTP client with tests in `modules/http-module/`. Run it from the project root.

</details>

<details>
<summary>Generated project structure</summary>

```text
my-app/
├── .cursor/rules/
├── .windsurf/rules/
├── .github/
│   ├── workflows/
│   └── copilot-instructions.md
├── src/
│   ├── app/                # routes
│   ├── components/
│   ├── config/             # environment variable checks
│   └── lib/
├── AGENTS.md
├── CLAUDE.md
├── .reactcreatorrc         # your stack, used by upgrade
├── next.config.ts
└── package.json
```

</details>

<details>
<summary>Work on the CLI</summary>

```bash
npm install
npm test                    # unit and snapshot tests
npm run build               # compile to dist/
npm run test:integration    # generate, install, build and test real projects (slow)
```

Set `KEEP_INTEGRATION_OUTPUT=1` to keep the projects the integration tests generate. Update template snapshots with `npx vitest run -u`.

</details>

---

[Changelog](https://github.com/rivailJunior/react-creator-cmd/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/rivailJunior/react-creator-cmd/issues) · Made by [Rivail Pinto](https://rivailpinto.com.br)
