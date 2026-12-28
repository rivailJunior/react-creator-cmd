import fs from "fs";
import path from "path";
import { ProjectOptions } from "./generate-package-json";

export const generateReadme = (
  destPath: string,
  options: ProjectOptions
): void => {
  const unitTest = options.unit === "vitest" ? "Vitest" : "Jest";
  const e2eTest = options.endToEnd === "playwright" ? "Playwright" : "Cypress";
  const linter =
    options.linting === "biome" ? "Biome" : "ESLint + Prettier";
  const ui =
    options.uiLibrary === "shadcn"
      ? "shadcn/ui + Tailwind CSS v4"
      : "Tailwind CSS v4";
  const dockerLine =
    options.docker === 'docker'
      ? '\n- **Docker** — Dockerfile + docker-compose for containerized deployment'
      : '';
  const storybookLine =
    options.storybook === 'storybook'
      ? '\n- **Storybook** — Component explorer and documentation'
      : '';
  const storybookScript =
    options.storybook === 'storybook'
      ? '\n| `npm run storybook` | Start Storybook on :6006 |'
      : '';
  const storybookNodeNote =
    options.storybook === 'storybook'
      ? ' (Storybook needs 20.19+ or 22.12+)'
      : '';
  const authLine =
    options.auth === 'nextauth'
      ? '\n- **Auth.js (NextAuth v5)** — GitHub OAuth, session handling in `src/proxy.ts`, `/signin` page'
      : '';
  const ormLine =
    options.orm === 'prisma'
      ? '\n- **Prisma** — Type-safe ORM, schema in `prisma/schema.prisma`, client in `src/lib/prisma.ts`'
      : options.orm === 'drizzle'
        ? '\n- **Drizzle** — Lightweight SQL-like ORM, schema in `src/db/schema.ts`, client in `src/db/index.ts`'
        : '';
  const ormScript =
    options.orm !== 'none'
      ? '\n| `npm run db:generate` | Generate ORM client/migrations |\n| `npm run db:push` | Push schema to the database |\n| `npm run db:migrate` | Run migrations |\n| `npm run db:studio` | Open database studio |'
      : '';

  const content = `# ${options.projectName}

A [Next.js 16](https://nextjs.org/) project bootstrapped with [react-creator-cmd](https://github.com/rivailJunior/react-creator-cmd).

## Tech Stack

- **Next.js 16** — App Router, Server Components, Turbopack
- **React 19** — Latest React with Server Components
- **TypeScript 5.7+** — Strict type checking
- **${ui}** — Styling
- **${unitTest}** — Unit testing
- **${e2eTest}** — E2E testing
- **${linter}** — Code quality
- **Zod** — Schema validation
- **Conventional Commits** — Commit convention (commitlint + husky)${dockerLine}${storybookLine}${authLine}${ormLine}

## Getting Started

Requires Node.js 20.9 or newer${storybookNodeNote}.

\`\`\`bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server (with Turbopack)
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Scripts

| Command | Description |
|---|---|
| \`npm run dev\` | Start dev server with Turbopack |
| \`npm run build\` | Production build |
| \`npm start\` | Start production server |
| \`npm run lint\` | Run linter |
| \`npm run test:unit\` | Run unit tests |
| \`npm run test:e2e\` | Run E2E tests |${storybookScript}${ormScript}

## Project Structure

\`\`\`
src/
├── app/            # Next.js App Router (pages, layouts)
├── components/     # Reusable UI components
├── config/         # Environment config (Zod validated)
└── lib/            # Utility functions
\`\`\`

\`.reactcreatorrc\` at the project root records the stack above — it serves as defaults when re-running react-creator-cmd inside this project.

## AI Assistant Support

This project includes configuration files for AI coding assistants:

- \`.cursor/rules/\` — Cursor IDE rules
- \`.windsurf/rules/\` — Windsurf IDE rules
- \`.github/copilot-instructions.md\` — GitHub Copilot context
- \`AGENTS.md\` — Shared rules for coding agents
- \`CLAUDE.md\` — Claude Code context

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS v4](https://tailwindcss.com/docs)

## Deploy

The easiest way to deploy is with [Vercel](https://vercel.com/new).
`;

  fs.writeFileSync(path.join(destPath, "README.md"), content);
};
