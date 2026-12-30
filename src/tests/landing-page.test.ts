import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CHOICES,
  VALID_FLAG_VALUES,
  hasAllFlags,
  parseCliArgs,
} from '../domain/usecases/parse-cli-args';

const html = fs.readFileSync(
  path.resolve(__dirname, '../../docs/index.html'),
  'utf-8',
);

const FLAGS = Object.keys(
  VALID_FLAG_VALUES,
) as (keyof typeof VALID_FLAG_VALUES)[];

describe('Landing page', () => {
  it.each(FLAGS)('should offer the values the CLI accepts for --%s', (flag) => {
    const radios = Array.from(
      html.matchAll(
        new RegExp(
          `type="radio" name="${flag}" value="([^"]+)"( checked)?`,
          'g',
        ),
      ),
    );
    expect(radios.map((radio) => radio[1])).toEqual([
      ...VALID_FLAG_VALUES[flag],
    ]);
    expect(radios.filter((radio) => radio[2]).map((radio) => radio[1])).toEqual(
      [DEFAULT_CHOICES[flag]],
    );
  });

  it('should show a default command that runs without prompts', () => {
    const command = html.match(/id="stack-command">([^<]+)</)?.[1] ?? '';
    const flags = parseCliArgs(['node', ...command.split(' ').slice(1)]);
    expect(hasAllFlags(flags)).toBe(true);
  });

  it('should have valid JSON-LD', () => {
    const jsonLd = html.match(/ld\+json">([\s\S]+?)<\/script>/)?.[1] ?? '';
    expect(JSON.parse(jsonLd).name).toBe('react-creator-cmd');
  });
});
