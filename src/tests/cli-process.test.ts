import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '../..');
const PROCESS_TIMEOUT_MS = 30_000;

/** Runs the real entrypoint with no TTY, as an agent or CI job would. */
const runCli = (args: string[], cwd: string) =>
  spawnSync(
    process.execPath,
    [
      '-r',
      path.join(ROOT, 'node_modules/ts-node/register/transpile-only'),
      path.join(ROOT, 'src/index.ts'),
      ...args,
    ],
    {
      cwd,
      encoding: 'utf-8',
      input: '',
      // An isolated HOME keeps a developer's ~/.reactcreatorrc out of the test.
      env: {
        ...process.env,
        HOME: cwd,
        TS_NODE_PROJECT: path.join(ROOT, 'tsconfig.json'),
      },
    },
  );

describe('CLI process', () => {
  let cwd: string;

  beforeEach(() => {
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'rcc-process-'));
  });

  afterEach(() => {
    fs.rmSync(cwd, { recursive: true, force: true });
  });

  it(
    'should print help and exit 0',
    () => {
      const result = runCli(['--help'], cwd);
      expect(result.status).toBe(0);
      expect(result.stdout).toContain('--yes');
      expect(result.stdout).toContain('--next16');
      expect(result.stdout).toContain('prisma | drizzle | none');
    },
    PROCESS_TIMEOUT_MS,
  );

  it(
    'should print only the version and exit 0',
    () => {
      const { version } = JSON.parse(
        fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'),
      );
      const result = runCli(['--version'], cwd);
      expect(result.status).toBe(0);
      expect(result.stdout.trim()).toBe(version);
    },
    PROCESS_TIMEOUT_MS,
  );

  it(
    'should exit non-zero without a stack trace on an unknown flag',
    () => {
      const result = runCli(['--nope'], cwd);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('Unknown flag "--nope"');
      expect(result.stderr).not.toContain('    at ');
    },
    PROCESS_TIMEOUT_MS,
  );

  it(
    'should exit non-zero and list missing flags without a TTY',
    () => {
      const result = runCli(['--name', 'app'], cwd);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('--unit');
      expect(result.stderr).toContain('--yes');
    },
    PROCESS_TIMEOUT_MS,
  );

  it(
    'should exit non-zero when the target folder already exists',
    () => {
      fs.mkdirSync(path.join(cwd, 'app'));
      const result = runCli(['--yes', '--name', 'app'], cwd);
      expect(result.status).toBe(1);
      expect(result.stdout + result.stderr).toContain('already exists');
    },
    PROCESS_TIMEOUT_MS,
  );

  it(
    'should exit non-zero when upgrade runs outside a project',
    () => {
      expect(runCli(['upgrade'], cwd).status).toBe(1);
    },
    PROCESS_TIMEOUT_MS,
  );
});
