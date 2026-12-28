import fs from 'fs';
import os from 'os';
import path from 'path';
import { copyProject } from './create-dir-from-template';
import {
  AGENTS_END_MARKER,
  AGENTS_FILE,
  AGENTS_START_MARKER,
} from './generate-ai-files';
import { ProjectOptions, TEMPLATE_NEXT_MAJOR } from './generate-package-json';
import {
  generateReactcreatorrc,
  getTemplateVersion,
} from './generate-reactcreatorrc';

/**
 * Files fully managed by the template — safe to overwrite on upgrade
 * because users are not expected to customize them.
 */
const MANAGED_FILES = [
  '.github/workflows/main.yml',
  '.github/copilot-instructions.md',
  'CLAUDE.md',
];

const MANAGED_DIRS = ['.cursor/rules', '.windsurf/rules'];

const MERGED_PACKAGE_SECTIONS = [
  'scripts',
  'dependencies',
  'devDependencies',
] as const;

type PackageSection = (typeof MERGED_PACKAGE_SECTIONS)[number];

/** Kept as they are on projects that stay on an older Next.js major. */
const NEXT_BOUND_KEYS: Record<PackageSection, readonly string[]> = {
  scripts: ['dev', 'lint'],
  dependencies: ['next'],
  devDependencies: [
    'eslint',
    'eslint-config-next',
    'storybook',
    '@storybook/nextjs',
  ],
};

/** Merged into Storybook core; no release matches the new major. */
const REMOVED_STORYBOOK_PACKAGES = [
  '@storybook/addon-essentials',
  '@storybook/addon-interactions',
  '@storybook/test',
];

const NEXT_CODEMOD_COMMAND = 'npx @next/codemod@canary upgrade latest';

type UpgradeOptions = { next16?: boolean };

const compareSemver = (a: string, b: string): number => {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
};

type StackManifest = Partial<
  Record<
    'unit' | 'e2e' | 'lint' | 'ui' | 'docker' | 'storybook' | 'auth' | 'orm',
    string
  >
> & { templateVersion?: string };

const readJson = (filePath: string) =>
  JSON.parse(fs.readFileSync(filePath, 'utf-8'));

const manifestToOptions = (
  manifest: StackManifest,
  projectName: string,
): ProjectOptions => ({
  projectName,
  unit: manifest.unit ?? 'vitest',
  endToEnd: manifest.e2e ?? 'playwright',
  linting: manifest.lint ?? 'biome',
  uiLibrary: manifest.ui ?? 'none',
  docker: manifest.docker ?? 'none',
  storybook: manifest.storybook ?? 'none',
  auth: manifest.auth ?? 'none',
  orm: manifest.orm ?? 'none',
});

/**
 * Merges package.json sections: template-managed keys are updated to the
 * generated values while user-added keys are preserved. Template key
 * removals are intentionally not propagated (they may be in use).
 */
const mergePackageJson = (
  target: any,
  generated: any,
  keepNextVersion: boolean,
) => {
  const merged = { ...target };
  for (const section of MERGED_PACKAGE_SECTIONS) {
    const updates = { ...generated[section] };
    if (keepNextVersion) {
      for (const key of NEXT_BOUND_KEYS[section]) delete updates[key];
    }
    merged[section] = { ...target[section], ...updates };
  }
  return merged;
};

/** Aligns leftover Storybook packages, which would otherwise break npm install. */
const alignStorybookPackages = (pkg: any) => {
  const { devDependencies } = pkg;
  for (const name of REMOVED_STORYBOOK_PACKAGES) delete devDependencies[name];
  if (devDependencies['@storybook/react']) {
    devDependencies['@storybook/react'] = devDependencies.storybook;
  }
};

/** Falls back to the template's major for ranges without a number ("latest"). */
const getNextMajor = (pkg: any): number => {
  const match = /\d+/.exec(pkg.dependencies?.next ?? '');
  return match ? Number(match[0]) : TEMPLATE_NEXT_MAJOR;
};

/** Source changes Next.js 16 needs that upgrade leaves to the user. */
const getManualSteps = (cwd: string): string[] => {
  const read = (file: string): string => {
    const filePath = path.join(cwd, file);
    return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : '';
  };
  const steps: string[] = [];

  if (read('src/middleware.ts')) {
    steps.push(
      'Rename src/middleware.ts to src/proxy.ts (and a named "middleware" export to "proxy").',
    );
  }
  if (read('eslint.config.mjs').includes('FlatCompat')) {
    steps.push(
      'Update eslint.config.mjs: import eslint-config-next/core-web-vitals and eslint-config-next/typescript directly instead of using FlatCompat.',
    );
  }
  if (/addon-(essentials|interactions)/.test(read('.storybook/main.ts'))) {
    steps.push(
      'Remove addon-essentials and addon-interactions from .storybook/main.ts, and import from "storybook/test" instead of "@storybook/test".',
    );
  }
  steps.push(
    `Migrate your own code for Next.js 16 breaking changes. The official codemod can help: ${NEXT_CODEMOD_COMMAND}`,
  );
  return steps;
};

/**
 * Creates AGENTS.md when missing, otherwise refreshes only the marked
 * block. Files without the markers belong to the user and are left alone.
 */
const refreshAgentsFile = (freshDir: string, cwd: string): void => {
  const target = path.join(cwd, AGENTS_FILE);
  const fresh = fs.readFileSync(path.join(freshDir, AGENTS_FILE), 'utf-8');
  if (!fs.existsSync(target)) {
    fs.writeFileSync(target, fresh);
    return;
  }

  const existing = fs.readFileSync(target, 'utf-8');
  const start = existing.indexOf(AGENTS_START_MARKER);
  const end = existing.indexOf(AGENTS_END_MARKER, start);
  if (start === -1 || end === -1) return;
  fs.writeFileSync(
    target,
    existing.slice(0, start) +
      fresh.trimEnd() +
      existing.slice(end + AGENTS_END_MARKER.length),
  );
};

/**
 * Upgrades a generated project in place: regenerates the same stack from
 * the current template and reapplies template-managed files. User source
 * code (src/, overlay configs like prisma/schema.prisma) is never
 * touched. package.json sections are merged, not replaced. Projects on
 * an older Next.js major stay there unless `next16` is set.
 */
export const upgradeProject = (
  cwd: string = process.cwd(),
  cliVersion: string = getTemplateVersion(),
  { next16 = false }: UpgradeOptions = {},
): string => {
  const pkgPath = path.join(cwd, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    throw new Error(
      'upgrade must run from a project root — package.json not found.',
    );
  }

  const manifestPath = path.join(cwd, '.reactcreatorrc');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(
      'No .reactcreatorrc manifest found — upgrade requires a project generated with react-creator-cmd >= 2.4.0.',
    );
  }

  const manifest: StackManifest = readJson(manifestPath);
  const fromVersion = manifest.templateVersion ?? '0.0.0';
  const diff = compareSemver(fromVersion, cliVersion);

  const targetPkg = readJson(pkgPath);
  const currentNextMajor = getNextMajor(targetPkg);
  const isBehind = currentNextMajor < TEMPLATE_NEXT_MAJOR;
  const migratesNext = isBehind && next16;
  const keepNextVersion = isBehind && !next16;

  if (diff === 0 && !migratesNext) {
    return `Already at the latest template version (${cliVersion}) — nothing to do.`;
  }
  if (diff > 0) {
    throw new Error(
      `Project was generated with a newer template (v${fromVersion}) than this CLI (v${cliVersion}). Update react-creator-cmd first.`,
    );
  }

  const projectName = targetPkg.name ?? path.basename(cwd);
  const options: ProjectOptions = {
    ...manifestToOptions(manifest, projectName),
    nextMajor: keepNextVersion ? currentNextMajor : TEMPLATE_NEXT_MAJOR,
  };

  // Regenerate the same stack from the current template in a temp dir,
  // then copy only template-managed files into the real project.
  // (copyProject requires a non-existent target — hence the subdir.)
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'rcc-upgrade-'));
  const tmpDir = path.join(tmpBase, 'fresh');
  try {
    copyProject(tmpDir, options);

    for (const dir of MANAGED_DIRS) {
      const freshDir = path.join(tmpDir, dir);
      if (!fs.existsSync(freshDir)) continue;
      fs.mkdirSync(path.join(cwd, dir), { recursive: true });
      for (const entry of fs.readdirSync(freshDir)) {
        fs.copyFileSync(path.join(freshDir, entry), path.join(cwd, dir, entry));
      }
    }

    for (const file of MANAGED_FILES) {
      const freshFile = path.join(tmpDir, file);
      if (!fs.existsSync(freshFile)) continue;
      fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
      fs.copyFileSync(freshFile, path.join(cwd, file));
    }

    refreshAgentsFile(tmpDir, cwd);

    const generatedPkg = readJson(path.join(tmpDir, 'package.json'));
    const mergedPkg = mergePackageJson(targetPkg, generatedPkg, keepNextVersion);
    if (!keepNextVersion && options.storybook === 'storybook') {
      alignStorybookPackages(mergedPkg);
    }
    fs.writeFileSync(pkgPath, JSON.stringify(mergedPkg, null, 2) + '\n');

    // Re-stamp the manifest with the version used for this upgrade.
    fs.writeFileSync(manifestPath, generateReactcreatorrc(options, cliVersion));
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }

  const summary = `Upgraded template ${fromVersion} → ${cliVersion}. Run npm install to pick up dependency changes.`;
  if (keepNextVersion) {
    return `${summary}\nNext.js stays on ${currentNextMajor}. To move to ${TEMPLATE_NEXT_MAJOR}, run upgrade --next16.`;
  }
  if (migratesNext) {
    const steps = getManualSteps(cwd).map((step) => `  - ${step}`);
    return [summary, 'Finish the Next.js 16 migration by hand:', ...steps].join(
      '\n',
    );
  }
  return summary;
};
