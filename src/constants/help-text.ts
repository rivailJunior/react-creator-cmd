import {
  DEFAULT_CHOICES,
  VALID_FLAG_VALUES,
} from '../domain/usecases/parse-cli-args';

const FLAG_COLUMN_WIDTH = 14;

const choiceLines = (
  Object.keys(VALID_FLAG_VALUES) as (keyof typeof VALID_FLAG_VALUES)[]
)
  .map(
    (key) =>
      `  ${`--${key}`.padEnd(FLAG_COLUMN_WIDTH)}${VALID_FLAG_VALUES[key].join(' | ')} (default: ${DEFAULT_CHOICES[key]})`,
  )
  .join('\n');

export const HELP_TEXT = `Usage:
  npx react-creator-cmd [flags]             Create a project
  npx react-creator-cmd upgrade [--next16]  Upgrade a generated project

Stack flags:
  --name        project name (default: ${DEFAULT_CHOICES.name})
${choiceLines}

Other flags:
  -y, --yes     use defaults for anything not supplied, without prompting
  --next16      with upgrade: also move a Next.js 15 project to Next.js 16
  -h, --help    show this help
  -v, --version show the version

Defaults apply with --yes. Values in .reactcreatorrc take precedence over them.
Without a terminal, pass every stack flag or --yes.`;
