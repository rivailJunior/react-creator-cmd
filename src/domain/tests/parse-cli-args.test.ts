import { describe, it, expect } from 'vitest';
import {
  parseCliArgs,
  hasAllFlags,
  getMissingFlags,
  withDefaultChoices,
  CliFlags,
} from '../usecases/parse-cli-args';

describe('parseCliArgs — upgrade detection', () => {
  it('should detect the upgrade positional', () => {
    const flags = parseCliArgs(['node', 'cli', 'upgrade']);
    expect(flags.upgrade).toBe(true);
  });

  it('should detect the --upgrade flag', () => {
    const flags = parseCliArgs(['node', 'cli', '--upgrade']);
    expect(flags.upgrade).toBe(true);
  });

  it('should be false for normal project args', () => {
    const flags = parseCliArgs([
      'node',
      'cli',
      '--name',
      'app',
      '--unit',
      'vitest',
    ]);
    expect(flags.upgrade).toBe(false);
  });
});

describe('parseCliArgs', () => {
  const buildArgv = (flags: string[]) => ['node', 'react-creator', ...flags];

  it('should return empty flags when no arguments are passed', () => {
    const result = parseCliArgs(buildArgv([]));
    expect(result).toEqual({
      upgrade: false,
      name: undefined,
      unit: undefined,
      e2e: undefined,
      lint: undefined,
      ui: undefined,
    });
  });

  it('should parse all flags correctly', () => {
    const result = parseCliArgs(
      buildArgv([
        '--name',
        'my-app',
        '--unit',
        'vitest',
        '--e2e',
        'playwright',
        '--lint',
        'biome',
        '--ui',
        'shadcn',
        '--docker',
        'docker',
        '--storybook',
        'storybook',
        '--auth',
        'nextauth',
        '--orm',
        'prisma',
      ]),
    );
    expect(result).toEqual({
      upgrade: false,
      name: 'my-app',
      unit: 'vitest',
      e2e: 'playwright',
      lint: 'biome',
      ui: 'shadcn',
      docker: 'docker',
      storybook: 'storybook',
      auth: 'nextauth',
      orm: 'prisma',
    });
  });

  it('should parse partial flags', () => {
    const result = parseCliArgs(
      buildArgv([
        '--name',
        'my-app',
        '--unit',
        'jest',
        '--storybook',
        'storybook',
      ]),
    );
    expect(result.name).toBe('my-app');
    expect(result.unit).toBe('jest');
    expect(result.e2e).toBeUndefined();
    expect(result.lint).toBeUndefined();
    expect(result.ui).toBeUndefined();
  });

  it('should ignore --name when it is passed without a value', () => {
    const result = parseCliArgs(buildArgv(['--name']));
    expect(result.name).toBeUndefined();
  });

  it('should throw on invalid --unit value', () => {
    expect(() =>
      parseCliArgs(buildArgv(['--unit', 'mocha'])),
    ).toThrow('Invalid --unit value "mocha". Valid options: vitest, jest');
  });

  it('should throw on invalid --e2e value', () => {
    expect(() =>
      parseCliArgs(buildArgv(['--e2e', 'selenium'])),
    ).toThrow('Invalid --e2e value "selenium". Valid options: playwright, cypress');
  });

  it('should throw on invalid --lint value', () => {
    expect(() =>
      parseCliArgs(buildArgv(['--lint', 'tslint'])),
    ).toThrow('Invalid --lint value "tslint". Valid options: biome, eslint');
  });

  it('should throw on invalid --ui value', () => {
    expect(() =>
      parseCliArgs(buildArgv(['--ui', 'material'])),
    ).toThrow('Invalid --ui value "material". Valid options: shadcn, none');
  });

  it('should throw on invalid --docker value', () => {
    expect(() => parseCliArgs(buildArgv(['--docker', 'podman']))).toThrow(
      'Invalid --docker value "podman". Valid options: docker, none',
    );
  });

  it('should throw on invalid --storybook value', () => {
    expect(() => parseCliArgs(buildArgv(['--storybook', 'ladle']))).toThrow(
      'Invalid --storybook value "ladle". Valid options: storybook, none',
    );
  });

  it('should throw on invalid --auth value', () => {
    expect(() => parseCliArgs(buildArgv(['--auth', 'clerk']))).toThrow(
      'Invalid --auth value "clerk". Valid options: nextauth, none',
    );
  });

  it('should throw on invalid --orm value', () => {
    expect(() => parseCliArgs(buildArgv(['--orm', 'typeorm']))).toThrow(
      'Invalid --orm value "typeorm". Valid options: prisma, drizzle, none',
    );
  });
});

describe('parseCliArgs — agent-friendly flags', () => {
  const parse = (...args: string[]) =>
    parseCliArgs(['node', 'react-creator', ...args]);

  it.each([
    ['--yes', 'yes'],
    ['-y', 'yes'],
    ['--help', 'help'],
    ['-h', 'help'],
    ['--version', 'version'],
    ['-v', 'version'],
  ] as const)('should parse %s', (arg, key) => {
    expect(parse(arg)[key]).toBe(true);
  });

  it('should reject unknown flags', () => {
    expect(() => parse('--framework', 'next')).toThrow(
      'Unknown flag "--framework"',
    );
  });

  it('should reject unexpected positional arguments', () => {
    expect(() => parse('my-app')).toThrow('Unexpected argument "my-app"');
  });

  it('should not consume the next flag as the project name', () => {
    expect(() => parse('--name', '--yes')).toThrow('--name needs a value');
  });

  it('should only accept --next16 together with upgrade', () => {
    expect(parse('upgrade', '--next16').next16).toBe(true);
    expect(() => parse('--next16')).toThrow('--next16 only works with upgrade');
  });
});

describe('getMissingFlags', () => {
  it('should list the flags that still need a value', () => {
    expect(getMissingFlags({ name: 'a', unit: 'jest', e2e: 'cypress' })).toEqual(
      ['lint', 'ui', 'docker', 'storybook', 'auth', 'orm'],
    );
  });
});

describe('withDefaultChoices', () => {
  it('should fill the gaps without overriding explicit choices', () => {
    expect(withDefaultChoices({ name: 'a', lint: 'eslint' })).toEqual({
      name: 'a',
      unit: 'vitest',
      e2e: 'playwright',
      lint: 'eslint',
      ui: 'shadcn',
      docker: 'none',
      storybook: 'none',
      auth: 'none',
      orm: 'none',
    });
  });
});

describe('hasAllFlags', () => {
  it('should return true when all flags are present', () => {
    const flags: CliFlags = {
      name: 'my-app',
      unit: 'vitest',
      e2e: 'playwright',
      lint: 'biome',
      ui: 'shadcn',
      docker: 'docker',
      storybook: 'storybook',
      auth: 'nextauth',
      orm: 'prisma',
    };
    expect(hasAllFlags(flags)).toBe(true);
  });

  it('should return false when some flags are missing', () => {
    const flags: CliFlags = { name: 'my-app', unit: 'vitest' };
    expect(hasAllFlags(flags)).toBe(false);
  });

  it('should return false when no flags are present', () => {
    expect(hasAllFlags({})).toBe(false);
  });
});
