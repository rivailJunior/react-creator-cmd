import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { CliFlags, VALID_FLAG_VALUES } from './parse-cli-args';

export const RC_FILENAME = '.reactcreatorrc';

const FLAG_KEYS = Object.keys(VALID_FLAG_VALUES) as (keyof typeof VALID_FLAG_VALUES)[];

/**
 * Locates a .reactcreatorrc file: project-local (cwd) wins over global (~).
 * Injectable dirs keep this testable.
 */
const findRcFile = (cwd: string, homeDir: string): string | undefined => {
  for (const dir of [cwd, homeDir]) {
    const candidate = path.join(dir, RC_FILENAME);
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
};

const parseRcJson = (filePath: string): Record<string, unknown> => {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    throw new Error(`Could not parse ${filePath} — expected valid JSON.`);
  }
};

/**
 * Reads .reactcreatorrc (JSON using CLI flag names: unit, e2e, lint, ui,
 * docker, storybook, auth, orm — name is optional). Unknown keys are
 * ignored for forward compatibility; known keys are validated.
 */
export const loadReactcreatorrc = (
  cwd: string = process.cwd(),
  homeDir: string = os.homedir(),
): CliFlags => {
  const rcFile = findRcFile(cwd, homeDir);
  if (!rcFile) return {};

  const raw = parseRcJson(rcFile);
  const flags: CliFlags = {};

  if (typeof raw.name === 'string' && raw.name) {
    flags.name = raw.name;
  }

  for (const key of FLAG_KEYS) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    const validValues = VALID_FLAG_VALUES[key] as readonly string[];
    if (typeof value !== 'string' || !validValues.includes(value)) {
      throw new Error(
        `Invalid "${key}" value "${String(value)}" in ${rcFile}. Valid options: ${validValues.join(', ')}`,
      );
    }
    flags[key] = value;
  }

  return flags;
};

/**
 * Merges rc defaults with CLI flags. CLI flags win; rc values fill the
 * gaps left by unspecified (undefined) flags.
 */
export const mergeWithDefaults = (
  cliFlags: CliFlags,
  rcFlags: CliFlags,
): CliFlags => {
  const definedCliFlags = Object.fromEntries(
    Object.entries(cliFlags).filter(([, value]) => value !== undefined),
  );
  return { ...rcFlags, ...definedCliFlags };
};
