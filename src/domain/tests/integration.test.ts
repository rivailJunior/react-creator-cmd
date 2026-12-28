import { exec } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { promisify } from 'util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { copyProject } from '../usecases/create-dir-from-template';
import { ProjectOptions } from '../usecases/generate-package-json';

/**
 * End-to-end integration test.
 *
 * Generates real projects in a temp dir, installs their dependencies,
 * then lints, builds and unit tests them — the same flow a user would follow.
 *
 * Gated behind RUN_INTEGRATION=1 because `npm install` + `next build`
 * takes several minutes and needs network access. Run explicitly with:
 *
 *   npm run test:integration
 */

const RUN_INTEGRATION = process.env.RUN_INTEGRATION === '1';
const NPM_TIMEOUT_MS = 10 * 60 * 1000; // 10 min for install
const BUILD_TIMEOUT_MS = 5 * 60 * 1000;
const TEST_TIMEOUT_MS = 10 * 60 * 1000;
const CLEANUP_TIMEOUT_MS = 2 * 60 * 1000;

const STACKS: ProjectOptions[] = [
  {
    projectName: 'integration-default',
    unit: 'vitest',
    endToEnd: 'playwright',
    linting: 'biome',
    uiLibrary: 'none',
    docker: 'none',
    storybook: 'none',
    auth: 'nextauth',
    orm: 'drizzle',
  },
  {
    projectName: 'integration-alternate',
    unit: 'jest',
    endToEnd: 'cypress',
    linting: 'eslint',
    uiLibrary: 'shadcn',
    docker: 'docker',
    storybook: 'storybook',
    auth: 'none',
    orm: 'prisma',
  },
];

let tmpRoot: string;

const execAsync = promisify(exec);
const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;

// Async on purpose: blocking the worker makes Vitest's own RPC time out.
const run = async (command: string, cwd: string, timeout: number) => {
  try {
    await execAsync(command, { cwd, timeout, maxBuffer: MAX_OUTPUT_BYTES });
  } catch (error) {
    const err = error as { stdout?: string; stderr?: string; message: string };
    throw new Error(
      `"${command}" failed in ${cwd}\n` +
        `stdout:\n${err.stdout ?? ''}\n` +
        `stderr:\n${err.stderr || err.message}`,
    );
  }
};

beforeAll(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'rcc-integration-'));
});

afterAll(() => {
  if (process.env.KEEP_INTEGRATION_OUTPUT === '1') {
    console.log(`Generated project kept at: ${tmpRoot}`);
    return;
  }
  if (tmpRoot && fs.existsSync(tmpRoot)) {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}, CLEANUP_TIMEOUT_MS);

describe.skipIf(!RUN_INTEGRATION)('Integration — generated project', () => {
  it.each(STACKS)(
    'should install, lint, build, and pass unit tests ($projectName)',
    async (options) => {
      const projectDir = path.join(tmpRoot, options.projectName);

      copyProject(projectDir, options);

      // Biome reads .gitignore through git, as in a real generated project.
      await run('git init -q', projectDir, BUILD_TIMEOUT_MS);
      await run('npm install --no-audit --no-fund', projectDir, NPM_TIMEOUT_MS);
      await run('npm run lint', projectDir, BUILD_TIMEOUT_MS);
      await run('npm run build', projectDir, BUILD_TIMEOUT_MS);
      expect(fs.existsSync(path.join(projectDir, '.next'))).toBe(true);
      await run('npm run test:unit', projectDir, TEST_TIMEOUT_MS);

      if (options.storybook === 'storybook') {
        await run('npm run build-storybook', projectDir, BUILD_TIMEOUT_MS);
        expect(fs.existsSync(path.join(projectDir, 'storybook-static'))).toBe(
          true,
        );
      }
    },
    NPM_TIMEOUT_MS + 3 * BUILD_TIMEOUT_MS + TEST_TIMEOUT_MS,
  );
});
