import fs from 'fs';
import path from 'path';
import { ROOT_DIR_LOCATION } from '../../constants';
import { ProjectOptions } from './generate-package-json';

/**
 * Reads the react-creator-cmd version from the installed package's
 * own package.json — this is the template version marker recorded in
 * generated projects for the future `upgrade` command.
 */
export const getTemplateVersion = (): string => {
  const pkgPath = path.join(ROOT_DIR_LOCATION, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  return pkg.version as string;
};

/**
 * Serializes the chosen stack to .reactcreatorrc using CLI flag names.
 * Generated projects ship this file as their stack manifest — it acts
 * as team defaults for future runs inside the project and records the
 * selection for a later `upgrade` command.
 *
 * `name` is intentionally omitted: the project name is not a stack
 * default (and is recoverable from package.json).
 */
export const generateReactcreatorrc = (
  options: ProjectOptions,
  templateVersion: string = getTemplateVersion(),
): string =>
  JSON.stringify(
    {
      templateVersion,
      unit: options.unit,
      e2e: options.endToEnd,
      lint: options.linting,
      ui: options.uiLibrary,
      docker: options.docker,
      storybook: options.storybook,
      auth: options.auth,
      orm: options.orm,
    },
    null,
    2,
  ) + '\n';
