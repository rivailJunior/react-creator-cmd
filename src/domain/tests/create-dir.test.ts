import * as fs from "fs";
import * as path from 'path';
import {
  copyProject,
  copyHttpModule,
} from '../usecases/create-dir-from-template';
import { describe, vi } from 'vitest';
import { createDir } from '../usecases/create-dir';
import { checkIfIsNextJsProject } from '../usecases/check-next-project';
import { ProjectOptions } from '../usecases/generate-package-json';

vi.mock('../usecases/check-next-project.ts');

const rootDir = process.cwd();
const destinationPath = 'copy-dir';
const modulesDestinationPath = rootDir + '/modules';

const DEFAULT_OPTIONS: ProjectOptions = {
  projectName: 'copy-dir',
  unit: 'vitest',
  endToEnd: 'playwright',
  linting: 'biome',
  uiLibrary: 'none',
  docker: 'none',
  storybook: 'none',
  auth: 'none',
  orm: 'none',
};

const removeDir = (dirPath: string) => {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
};

afterEach(() => {
  removeDir(destinationPath);
  removeDir(modulesDestinationPath);
});

describe('Create Folder From Template', () => {
  it('should copy a folder from template with base + overlays', () => {
    copyProject(destinationPath, DEFAULT_OPTIONS);
    const existDir = fs.existsSync(destinationPath);
    expect(existDir).toBe(true);
    // Should have package.json generated
    expect(fs.existsSync(path.join(destinationPath, 'package.json'))).toBe(
      true,
    );
    // Should have AI files generated
    expect(fs.existsSync(path.join(destinationPath, 'CLAUDE.md'))).toBe(true);
    expect(fs.existsSync(path.join(destinationPath, 'README.md'))).toBe(true);
  });

  it('should throw an error when attempting to copy a folder that already exists', () => {
    copyProject(destinationPath, DEFAULT_OPTIONS);
    expect(() => copyProject(destinationPath, DEFAULT_OPTIONS)).toThrow(
      'copy-dir already exists',
    );
  });

  it('should include vitest overlay files', () => {
    copyProject(destinationPath, { ...DEFAULT_OPTIONS, unit: 'vitest' });
    expect(fs.existsSync(path.join(destinationPath, 'vitest.config.ts'))).toBe(
      true,
    );
  });

  it('should include biome overlay files', () => {
    copyProject(destinationPath, { ...DEFAULT_OPTIONS, linting: 'biome' });
    expect(fs.existsSync(path.join(destinationPath, 'biome.json'))).toBe(true);
  });

  it('should include shadcn overlay files', () => {
    copyProject(destinationPath, { ...DEFAULT_OPTIONS, uiLibrary: 'shadcn' });
    expect(fs.existsSync(path.join(destinationPath, 'components.json'))).toBe(
      true,
    );
    expect(
      fs.existsSync(path.join(destinationPath, 'src', 'lib', 'utils.ts')),
    ).toBe(true);
  });

  it('should include docker overlay files', () => {
    copyProject(destinationPath, { ...DEFAULT_OPTIONS, docker: 'docker' });
    expect(fs.existsSync(path.join(destinationPath, 'Dockerfile'))).toBe(true);
    expect(
      fs.existsSync(path.join(destinationPath, 'docker-compose.yml')),
    ).toBe(true);
    expect(fs.existsSync(path.join(destinationPath, '.dockerignore'))).toBe(
      true,
    );
    expect(
      fs.readFileSync(path.join(destinationPath, 'next.config.ts'), 'utf-8'),
    ).toContain('standalone');
  });

  it('should include storybook overlay files', () => {
    copyProject(destinationPath, {
      ...DEFAULT_OPTIONS,
      storybook: 'storybook',
    });
    expect(
      fs.existsSync(path.join(destinationPath, '.storybook', 'main.ts')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(destinationPath, '.storybook', 'preview.ts')),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(destinationPath, 'src', 'components', 'heading.stories.tsx'),
      ),
    ).toBe(true);
  });

  it('should include nextauth overlay files', () => {
    copyProject(destinationPath, { ...DEFAULT_OPTIONS, auth: 'nextauth' });
    expect(fs.existsSync(path.join(destinationPath, 'src', 'auth.ts'))).toBe(
      true,
    );
    expect(
      fs.existsSync(path.join(destinationPath, 'src', 'auth.config.ts')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(destinationPath, 'src', 'proxy.ts')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(destinationPath, 'src', 'middleware.ts')),
    ).toBe(false);
    expect(
      fs.existsSync(
        path.join(
          destinationPath,
          'src',
          'app',
          'api',
          'auth',
          '[...nextauth]',
          'route.ts',
        ),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(destinationPath, 'src', 'app', 'signin', 'page.tsx'),
      ),
    ).toBe(true);
    // Overlay env.example is renamed to .env.example
    expect(fs.existsSync(path.join(destinationPath, '.env.example'))).toBe(
      true,
    );
    expect(
      fs.readFileSync(path.join(destinationPath, '.env.example'), 'utf-8'),
    ).toContain('AUTH_SECRET');
  });

  it('should NOT include nextauth overlay files when auth=none', () => {
    copyProject(destinationPath, DEFAULT_OPTIONS);
    expect(fs.existsSync(path.join(destinationPath, 'src', 'auth.ts'))).toBe(
      false,
    );
    expect(
      fs.existsSync(
        path.join(destinationPath, 'src', 'app', 'signin', 'page.tsx'),
      ),
    ).toBe(false);
  });

  it('should include prisma overlay files when orm=prisma', () => {
    copyProject(destinationPath, { ...DEFAULT_OPTIONS, orm: 'prisma' });
    expect(
      fs.existsSync(path.join(destinationPath, 'prisma', 'schema.prisma')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(destinationPath, 'src', 'lib', 'prisma.ts')),
    ).toBe(true);
    // DATABASE_URL is appended to .env.example
    expect(
      fs.readFileSync(path.join(destinationPath, '.env.example'), 'utf-8'),
    ).toContain('DATABASE_URL');
  });

  it('should include drizzle overlay files when orm=drizzle', () => {
    copyProject(destinationPath, { ...DEFAULT_OPTIONS, orm: 'drizzle' });
    expect(fs.existsSync(path.join(destinationPath, 'drizzle.config.ts'))).toBe(
      true,
    );
    expect(
      fs.existsSync(path.join(destinationPath, 'src', 'db', 'schema.ts')),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(destinationPath, 'src', 'db', 'index.ts')),
    ).toBe(true);
    expect(
      fs.readFileSync(path.join(destinationPath, '.env.example'), 'utf-8'),
    ).toContain('DATABASE_URL');
  });

  it('should preserve auth env vars when orm and nextauth are combined', () => {
    copyProject(destinationPath, {
      ...DEFAULT_OPTIONS,
      auth: 'nextauth',
      orm: 'prisma',
    });
    const envExample = fs.readFileSync(
      path.join(destinationPath, '.env.example'),
      'utf-8',
    );
    expect(envExample).toContain('AUTH_SECRET');
    expect(envExample).toContain('DATABASE_URL');
  });

  it('should write a .reactcreatorrc manifest with the chosen stack', () => {
    copyProject(destinationPath, {
      ...DEFAULT_OPTIONS,
      orm: 'drizzle',
      auth: 'nextauth',
    });
    const rcPath = path.join(destinationPath, '.reactcreatorrc');
    expect(fs.existsSync(rcPath)).toBe(true);
    const rc = JSON.parse(fs.readFileSync(rcPath, 'utf-8'));
    expect(rc.templateVersion).toMatch(/^\d+\.\d+\.\d+$/);
    const { templateVersion, ...stack } = rc;
    expect(stack).toEqual({
      unit: 'vitest',
      e2e: 'playwright',
      lint: 'biome',
      ui: 'none',
      docker: 'none',
      storybook: 'none',
      auth: 'nextauth',
      orm: 'drizzle',
    });
  });

  it('should NOT include orm overlay files when orm=none', () => {
    copyProject(destinationPath, DEFAULT_OPTIONS);
    expect(
      fs.existsSync(path.join(destinationPath, 'prisma', 'schema.prisma')),
    ).toBe(false);
    expect(fs.existsSync(path.join(destinationPath, 'drizzle.config.ts'))).toBe(
      false,
    );
    expect(fs.existsSync(path.join(destinationPath, 'src', 'db'))).toBe(false);
    expect(
      fs.readFileSync(path.join(destinationPath, '.env.example'), 'utf-8'),
    ).not.toContain('DATABASE_URL');
  });
});

describe('Create Module From Template', () => {
  it('should copy a http module from template', () => {
    copyHttpModule();
    const existDir = fs.existsSync(modulesDestinationPath);
    expect(existDir).toBe(true);
  });
});

describe("Create Simple Folder", () => {
  it("should create a simple blank folder", () => {
    createDir(destinationPath);
    const existDir = fs.existsSync(destinationPath);
    expect(existDir).toBe(true);
  });

  it("should throw an error when attempting to create a folder that already exists", () => {
    createDir(destinationPath);
    expect(() => createDir(destinationPath)).toThrow(
      "The directory already exists"
    );
  });
});
