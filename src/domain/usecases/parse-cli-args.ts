import { parseArgs } from 'node:util';

export interface CliFlags {
  name?: string;
  unit?: string;
  e2e?: string;
  lint?: string;
  ui?: string;
  docker?: string;
  storybook?: string;
  auth?: string;
  orm?: string;
  upgrade?: boolean;
  next16?: boolean;
  yes?: boolean;
  help?: boolean;
  version?: boolean;
}

const VALID_UNITS = ['vitest', 'jest'] as const;
const VALID_E2E = ['playwright', 'cypress'] as const;
const VALID_LINT = ['biome', 'eslint'] as const;
const VALID_UI = ['shadcn', 'none'] as const;
const VALID_DOCKER = ['docker', 'none'] as const;
const VALID_STORYBOOK = ['storybook', 'none'] as const;
const VALID_AUTH = ['nextauth', 'none'] as const;
const VALID_ORM = ['prisma', 'drizzle', 'none'] as const;

/** Flag key -> allowed values. Shared by CLI parsing and .reactcreatorrc loading. */
export const VALID_FLAG_VALUES = {
  unit: VALID_UNITS,
  e2e: VALID_E2E,
  lint: VALID_LINT,
  ui: VALID_UI,
  docker: VALID_DOCKER,
  storybook: VALID_STORYBOOK,
  auth: VALID_AUTH,
  orm: VALID_ORM,
} as const;

/** Values used by --yes for anything the user did not choose. */
export const DEFAULT_CHOICES = {
  name: 'my-coolest-react-app',
  unit: 'vitest',
  e2e: 'playwright',
  lint: 'biome',
  ui: 'shadcn',
  docker: 'none',
  storybook: 'none',
  auth: 'none',
  orm: 'none',
} as const;

const CHOICE_KEYS = Object.keys(
  DEFAULT_CHOICES,
) as (keyof typeof DEFAULT_CHOICES)[];

const CLI_OPTIONS = {
  name: { type: 'string' },
  unit: { type: 'string' },
  e2e: { type: 'string' },
  lint: { type: 'string' },
  ui: { type: 'string' },
  docker: { type: 'string' },
  storybook: { type: 'string' },
  auth: { type: 'string' },
  orm: { type: 'string' },
  upgrade: { type: 'boolean' },
  next16: { type: 'boolean' },
  yes: { type: 'boolean', short: 'y' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
} as const;

const UPGRADE_COMMAND = 'upgrade';

export const validateOption = <T extends string>(
  value: string | undefined,
  validValues: readonly T[],
  flagName: string,
): T | undefined => {
  if (!value) return undefined;
  if (validValues.includes(value as T)) return value as T;
  throw new Error(
    `Invalid --${flagName} value "${value}". Valid options: ${validValues.join(', ')}`,
  );
};

export const parseCliArgs = (argv: string[] = process.argv): CliFlags => {
  const { values, positionals } = parseArgs({
    args: argv.slice(2),
    options: CLI_OPTIONS,
    allowPositionals: true,
    strict: false,
  });

  for (const [flag, value] of Object.entries(values)) {
    if (!(flag in CLI_OPTIONS)) {
      const prefix = flag.length === 1 ? '-' : '--';
      throw new Error(
        `Unknown flag "${prefix}${flag}". Run with --help to see the available flags.`,
      );
    }
    if (typeof value === 'string' && value.startsWith('-')) {
      throw new Error(`--${flag} needs a value, but got "${value}".`);
    }
  }

  const unexpected = positionals.find(
    (value, index) => index > 0 || value !== UPGRADE_COMMAND,
  );
  if (unexpected !== undefined) {
    throw new Error(
      `Unexpected argument "${unexpected}". Use --name to set the project name.`,
    );
  }

  const upgrade = positionals[0] === UPGRADE_COMMAND || values.upgrade === true;
  if (values.next16 && !upgrade) {
    throw new Error('--next16 only works with upgrade.');
  }

  return {
    // `react-creator-cmd upgrade` or `--upgrade`
    upgrade,
    next16: values.next16 === true || undefined,
    yes: values.yes === true || undefined,
    help: values.help === true || undefined,
    version: values.version === true || undefined,
    name: typeof values.name === 'string' ? values.name : undefined,
    unit: validateOption(
      values.unit as string | undefined,
      VALID_UNITS,
      'unit',
    ),
    e2e: validateOption(values.e2e as string | undefined, VALID_E2E, 'e2e'),
    lint: validateOption(values.lint as string | undefined, VALID_LINT, 'lint'),
    ui: validateOption(values.ui as string | undefined, VALID_UI, 'ui'),
    docker: validateOption(
      values.docker as string | undefined,
      VALID_DOCKER,
      'docker',
    ),
    storybook: validateOption(
      values.storybook as string | undefined,
      VALID_STORYBOOK,
      'storybook',
    ),
    auth: validateOption(values.auth as string | undefined, VALID_AUTH, 'auth'),
    orm: validateOption(values.orm as string | undefined, VALID_ORM, 'orm'),
  };
};

export const getMissingFlags = (flags: CliFlags): string[] =>
  CHOICE_KEYS.filter((key) => !flags[key]);

export const hasAllFlags = (flags: CliFlags): boolean =>
  getMissingFlags(flags).length === 0;

export const withDefaultChoices = (flags: CliFlags): CliFlags => {
  const result: CliFlags = { ...flags };
  for (const key of CHOICE_KEYS) {
    result[key] = flags[key] || DEFAULT_CHOICES[key];
  }
  return result;
};
