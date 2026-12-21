import { ProjectOptions } from './generate-package-json';

/**
 * Serializes the chosen stack to .reactcreatorrc using CLI flag names.
 * Generated projects ship this file as their stack manifest — it acts
 * as team defaults for future runs inside the project and records the
 * selection for a later `upgrade` command.
 *
 * `name` is intentionally omitted: the project name is not a stack
 * default (and is recoverable from package.json).
 */
export const generateReactcreatorrc = (options: ProjectOptions): string =>
  JSON.stringify(
    {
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
