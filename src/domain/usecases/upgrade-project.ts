import fs from 'fs';
import os from 'os';
import path from 'path';
import { copyProject } from './create-dir-from-template';
import { ProjectOptions } from './generate-package-json';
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
const mergePackageJson = (target: any, generated: any) => {
  const merged = { ...target };
  for (const section of MERGED_PACKAGE_SECTIONS) {
    merged[section] = { ...target[section], ...generated[section] };
  }
  return merged;
};

/**
 * Upgrades a generated project in place: regenerates the same stack from
 * the current template and reapplies template-managed files. User source
 * code (src/, overlay configs like prisma/schema.prisma) is never
 * touched. package.json sections are merged, not replaced.
 */
export const upgradeProject = (
  cwd: string = process.cwd(),
  cliVersion: string = getTemplateVersion(),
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

  if (diff === 0) {
    return `Already at the latest template version (${cliVersion}) — nothing to do.`;
  }
  if (diff > 0) {
    throw new Error(
      `Project was generated with a newer template (v${fromVersion}) than this CLI (v${cliVersion}). Update react-creator-cmd first.`,
    );
  }

  const projectName = readJson(pkgPath).name ?? path.basename(cwd);
  const options = manifestToOptions(manifest, projectName);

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

    const generatedPkg = readJson(path.join(tmpDir, 'package.json'));
    const mergedPkg = mergePackageJson(readJson(pkgPath), generatedPkg);
    fs.writeFileSync(pkgPath, JSON.stringify(mergedPkg, null, 2) + '\n');

    // Re-stamp the manifest with the version used for this upgrade.
    fs.writeFileSync(manifestPath, generateReactcreatorrc(options, cliVersion));
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }

  return `Upgraded template ${fromVersion} → ${cliVersion}. Run npm install to pick up dependency changes.`;
};
