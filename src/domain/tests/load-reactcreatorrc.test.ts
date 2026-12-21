import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  loadReactcreatorrc,
  mergeWithDefaults,
} from '../usecases/load-reactcreatorrc';

describe('loadReactcreatorrc', () => {
  let cwdDir: string;
  let homeDir: string;

  beforeEach(() => {
    cwdDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rc-cwd-'));
    homeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rc-home-'));
  });

  afterEach(() => {
    fs.rmSync(cwdDir, { recursive: true, force: true });
    fs.rmSync(homeDir, { recursive: true, force: true });
  });

  const writeRc = (dir: string, content: object | string) => {
    fs.writeFileSync(
      path.join(dir, '.reactcreatorrc'),
      typeof content === 'string' ? content : JSON.stringify(content),
    );
  };

  it('should return empty flags when no rc file exists', () => {
    expect(loadReactcreatorrc(cwdDir, homeDir)).toEqual({});
  });

  it('should load stack values from a local rc file', () => {
    writeRc(cwdDir, {
      unit: 'vitest',
      e2e: 'playwright',
      lint: 'biome',
      ui: 'shadcn',
      docker: 'docker',
      storybook: 'storybook',
      auth: 'nextauth',
      orm: 'drizzle',
    });
    expect(loadReactcreatorrc(cwdDir, homeDir)).toEqual({
      unit: 'vitest',
      e2e: 'playwright',
      lint: 'biome',
      ui: 'shadcn',
      docker: 'docker',
      storybook: 'storybook',
      auth: 'nextauth',
      orm: 'drizzle',
    });
  });

  it('should load the optional name key', () => {
    writeRc(cwdDir, { name: 'team-app', unit: 'jest' });
    expect(loadReactcreatorrc(cwdDir, homeDir)).toEqual({
      name: 'team-app',
      unit: 'jest',
    });
  });

  it('should fall back to the global rc file when no local one exists', () => {
    writeRc(homeDir, { unit: 'vitest', lint: 'biome' });
    expect(loadReactcreatorrc(cwdDir, homeDir)).toEqual({
      unit: 'vitest',
      lint: 'biome',
    });
  });

  it('should prefer the local rc file over the global one', () => {
    writeRc(cwdDir, { unit: 'jest' });
    writeRc(homeDir, { unit: 'vitest', lint: 'biome' });
    expect(loadReactcreatorrc(cwdDir, homeDir)).toEqual({ unit: 'jest' });
  });

  it('should ignore unknown keys for forward compatibility', () => {
    writeRc(cwdDir, {
      unit: 'vitest',
      futureOption: 'whatever',
      templateVersion: '2.4.0',
    });
    expect(loadReactcreatorrc(cwdDir, homeDir)).toEqual({ unit: 'vitest' });
  });

  it('should throw a descriptive error on invalid JSON', () => {
    writeRc(cwdDir, '{ not json');
    expect(() => loadReactcreatorrc(cwdDir, homeDir)).toThrow(
      /Could not parse .*\.reactcreatorrc — expected valid JSON\./,
    );
  });

  it('should throw on an invalid flag value', () => {
    writeRc(cwdDir, { unit: 'mocha' });
    expect(() => loadReactcreatorrc(cwdDir, homeDir)).toThrow(
      'Invalid "unit" value "mocha"',
    );
  });

  it('should throw on a non-string flag value', () => {
    writeRc(cwdDir, { orm: 42 });
    expect(() => loadReactcreatorrc(cwdDir, homeDir)).toThrow(
      'Invalid "orm" value "42"',
    );
  });
});

describe('mergeWithDefaults', () => {
  it('should let CLI flags override rc defaults', () => {
    const merged = mergeWithDefaults(
      { unit: 'jest' },
      { unit: 'vitest', lint: 'biome' },
    );
    expect(merged).toEqual({ unit: 'jest', lint: 'biome' });
  });

  it('should keep rc values when CLI flags are undefined', () => {
    const merged = mergeWithDefaults(
      { unit: undefined, orm: 'prisma' },
      { unit: 'vitest', orm: 'drizzle' },
    );
    expect(merged).toEqual({ unit: 'vitest', orm: 'prisma' });
  });

  it('should return rc flags untouched when CLI flags are empty', () => {
    const merged = mergeWithDefaults({}, { unit: 'vitest' });
    expect(merged).toEqual({ unit: 'vitest' });
  });
});
