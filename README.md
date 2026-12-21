[![ISC License](https://img.shields.io/badge/License-ISC-green.svg)](https://choosealicense.com/licenses/isc/)

## React Creator CMD v2.4.0

A CLI tool to bootstrap **production-ready Next.js 15** projects with modern tooling, testing, and **AI assistant configurations** — all pre-configured and ready to go.

### What's New in v2.4.0

- **ORM overlay** — optional [Prisma](https://www.prisma.io/) (`prisma/schema.prisma` + `src/lib/prisma.ts` client singleton) or [Drizzle](https://orm.drizzle.team/) (`drizzle.config.ts` + `src/db/` schema & client); both add `db:generate`/`db:push`/`db:migrate`/`db:studio` scripts and a `DATABASE_URL` env var
- **`.reactcreatorrc` team defaults** — a JSON config file (project-local or `~/.reactcreatorrc`) pre-selects stack choices so prompts are skipped; generated projects ship their own manifest file
- **`upgrade` command** — `npx react-creator-cmd upgrade` refreshes template-managed files (CI, AI assistant configs, package.json deps/scripts) inside an existing generated project using its `.reactcreatorrc` manifest

### v2.3.0

- **Tailwind build fix** — `tailwindcss`/`@tailwindcss/postcss` pinned to `~4.2.x`; Tailwind 4.3+ pulls ESM-only `magic-string@1.x` which breaks `next build` on Node <22.12 (and all Node 20)
- **Template snapshot tests** — every valid stack combination (32 combos) snapshots the generated file tree, `package.json`, and file contents, catching template/overlay regressions before publish
- **Integration tests** — `npm run test:integration` generates a real project and runs `npm install` → `next build` → `vitest run` end-to-end
- **CI pipeline** — modernized GitHub Actions: Node 20/22 matrix, typecheck, coverage reporting, build verification, and the integration test gating every release
- **Auth overlay** — optional [Auth.js](https://authjs.dev/) (NextAuth v5) with GitHub provider: `src/auth.ts`, edge-safe `src/auth.config.ts`, `middleware.ts`, `/api/auth/[...nextauth]` route handler, `/signin` page, and a session-aware `UserMenu` component

### v2.2.0

- **CLI flags for non-interactive mode** — pass `--name`, `--unit`, `--e2e`, `--lint`, `--ui`, `--docker`, and `--storybook` to skip all prompts; ideal for CI and scripting
- **Stack preview summary** — review your full stack selection and confirm before the project is generated
- **Post-install auto-run** — automatically runs `npm install`, `git init`, and creates the first conventional commit with spinner feedback
- **Docker overlay** — optional `Dockerfile` (multi-stage, Next.js standalone output), `docker-compose.yml`, and `.dockerignore`
- **Storybook overlay** — optional `.storybook/` config (Next.js framework preset) and an example story for the generated `Heading` component

### v2.1

- **Dotfile fix for npm publish** — template dotfiles (`.gitignore`, `.env.example`) are stored without the leading dot and renamed at generation time, preventing npm from stripping them during `npm publish`
- **Tailwind CSS v4 PostCSS plugin** — `@tailwindcss/postcss` in base dev dependencies and a `postcss.config.mjs` in the base template for proper Tailwind v4 support
- **Env schema default value** — `WELCOME_MESSAGE` has a default value so projects work out of the box without requiring a `.env` file

- **Next.js 15** with App Router, Server Components, and **Turbopack**
- **React 19** — latest React with Server Components support
- **Tailwind CSS v4** — new CSS-first configuration
- **AI Assistant Support** — auto-generated rules for Cursor, Windsurf, GitHub Copilot, and Claude
- **Biome** option — fast all-in-one linter/formatter alternative to ESLint
- **shadcn/ui** option — pre-configured component library
- **Composable templates** — mix and match your preferred tools

### Stack Options

| Category             | Options                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| **Unit Testing**     | [Vitest](https://vitest.dev/) or [Jest](https://jestjs.io/)                                       |
| **E2E Testing**      | [Playwright](https://playwright.dev/) or [Cypress](https://www.cypress.io/)                       |
| **Linting**          | [Biome](https://biomejs.dev/) or [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/) |
| **UI Library**       | [shadcn/ui](https://ui.shadcn.com/) or plain Tailwind CSS                                         |
| **Containerization** | [Docker](https://www.docker.com/) (`Dockerfile`, `docker-compose.yml`, `.dockerignore`) or none   |
| **Component Docs**   | [Storybook](https://storybook.js.org/) (`.storybook/` config + example story) or none             |
| **Authentication**   | [Auth.js](https://authjs.dev/) / NextAuth v5 (GitHub provider, middleware, sign-in page) or none  |
| **ORM**              | [Prisma](https://www.prisma.io/) or [Drizzle](https://orm.drizzle.team/) (PostgreSQL) or none    |

**Always included:** [Zod](https://zod.dev/), [Conventional Commits](https://www.conventionalcommits.org/), [GitHub Actions CI/CD](https://docs.github.com/en/actions), [Husky](https://typicode.github.io/husky/)

### AI Assistant Configs

Every generated project includes configuration files for popular AI coding assistants:

- `.cursor/rules/` — project-specific rules for Cursor IDE
- `.windsurf/rules/` — project-specific rules for Windsurf IDE
- `.github/copilot-instructions.md` — context for GitHub Copilot
- `CLAUDE.md` — context for Claude Code

These files are **dynamically generated** based on your chosen stack, so the AI assistants always know your project's conventions.

### Installation

```bash
npx react-creator-cmd
```

### Usage

```bash
npx react-creator-cmd

# Follow the interactive prompts to configure your project
# Review the stack preview and confirm
# Dependencies are installed and the first commit is created automatically
# cd <your-project>
# cp .env.example .env
# (auth overlay: fill AUTH_SECRET + AUTH_GITHUB_ID/AUTH_GITHUB_SECRET — run `npx auth secret`)
# (orm overlay: set DATABASE_URL, then `npm run db:push` to create your tables)
# npm run dev
```

#### Non-interactive mode (CI / scripting)

Provide all flags to skip the prompts entirely:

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

| Flag          | Values                        |
| ------------- | ----------------------------- |
| `--unit`      | `vitest` \| `jest`            |
| `--e2e`       | `playwright` \| `cypress`     |
| `--lint`      | `biome` \| `eslint`           |
| `--ui`        | `shadcn` \| `none`            |
| `--docker`    | `docker` \| `none`            |
| `--storybook` | `storybook` \| `none`         |
| `--auth`      | `nextauth` \| `none`          |
| `--orm`       | `prisma` \| `drizzle` \| `none` |

#### Team defaults — `.reactcreatorrc`

Pre-select stack choices so your team shares the same defaults without repeating prompts. Create `.reactcreatorrc` in the working directory (or globally at `~/.reactcreatorrc`):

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

- Keys match the CLI flag names (`unit`, `e2e`, `lint`, `ui`, `docker`, `storybook`, `auth`, `orm`; `name` is optional)
- **Precedence:** explicit CLI flags > local `.reactcreatorrc` > `~/.reactcreatorrc` > interactive prompt
- With every key set, the prompts are skipped entirely (same as passing all flags)
- Generated projects include their own `.reactcreatorrc` manifest recording the chosen stack plus a `templateVersion` marker (used by the `upgrade` command)

#### Upgrading a generated project

Run inside a generated project's root to refresh template-managed files to the CLI's template version:

```bash
cd my-app
npx react-creator-cmd upgrade
```

- Reads the stack + `templateVersion` from `.reactcreatorrc` and regenerates from the current template
- Overwrites only template-managed files: `.github/workflows/main.yml`, AI assistant configs (`.cursor/rules/`, `.windsurf/rules/`, `.github/copilot-instructions.md`, `CLAUDE.md`), and the manifest itself
- **Merges** `package.json` — template deps/scripts are updated, your additions are preserved
- Never touches your source code (`src/`, `prisma/`, `drizzle.config.ts`, etc.)
- Exits early if already up to date, or errors if the project needs a newer CLI

### Features

- **Create New Project** — Interactive CLI guides you through choosing your stack (unit tests, E2E tests, linter, UI library, Docker, Storybook), shows a stack preview for confirmation, then generates a fully configured project with dependencies installed and an initial commit.

- **Generate Route** — Creates a new App Router route with `components/`, `tests/`, and `page.tsx`.

- **Generate Http-Module** — Creates an HTTP module with fetch adapter, interface, and tests inside `modules/`.

- **Upgrade Project** — `npx react-creator-cmd upgrade` refreshes template-managed files in an existing generated project.

### Project Structure (Generated)

```
my-project/
├── .cursor/rules/        # Cursor AI rules
├── .windsurf/rules/      # Windsurf AI rules
├── .github/
│   ├── workflows/        # CI/CD pipeline
│   └── copilot-instructions.md
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/       # Reusable components
│   ├── config/           # Env validation (Zod)
│   └── lib/              # Utilities
├── CLAUDE.md             # Claude Code context
├── next.config.ts        # Next.js 15 config
└── package.json
```

### Development

```bash
npm install
npm test                  # unit + snapshot tests (fast)
npm run coverage          # tests with coverage report
npm run test:integration  # E2E: generates a real project, installs, builds, and tests it (slow, needs network)
npm run build             # compile CLI to dist/
```

Set `KEEP_INTEGRATION_OUTPUT=1` to keep the generated project for debugging after an integration run. Template snapshots update with `npx vitest run -u`.

### Author

[rivailpinto.com.br](https://rivailpinto.com.br)

### Support

For support, email rivail.rj@gmail.com.
