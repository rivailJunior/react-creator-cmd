import { describe, test, expect } from "vitest";
import {
  generatePackageJson,
  ProjectOptions,
} from "../usecases/generate-package-json";

const BASE_OPTIONS: ProjectOptions = {
  projectName: 'test-project',
  unit: 'vitest',
  endToEnd: 'playwright',
  linting: 'biome',
  uiLibrary: 'none',
  docker: 'none',
  storybook: 'none',
  auth: 'none',
  orm: 'none',
};

describe("generatePackageJson", () => {
  test("should generate valid JSON with project name", () => {
    const result = generatePackageJson(BASE_OPTIONS);
    const pkg = JSON.parse(result);
    expect(pkg.name).toBe("test-project");
    expect(pkg.private).toBe(true);
    expect(pkg.version).toBe("1.0.0");
  });

  test("should include base dependencies", () => {
    const pkg = JSON.parse(generatePackageJson(BASE_OPTIONS));
    expect(pkg.dependencies.next).toMatch(/^\^16\./);
    expect(pkg.dependencies.react).toBeDefined();
    expect(pkg.dependencies["react-dom"]).toBeDefined();
    expect(pkg.dependencies.zod).toBeDefined();
  });

  test("should include vitest deps when unit=vitest", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, unit: "vitest" }));
    expect(pkg.devDependencies.vitest).toBeDefined();
    expect(pkg.devDependencies["@vitejs/plugin-react"]).toBeDefined();
    expect(pkg.scripts["test:unit"]).toBe("vitest run");
  });

  test("should include jest deps when unit=jest", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, unit: "jest" }));
    expect(pkg.devDependencies.jest).toBeDefined();
    expect(pkg.devDependencies["@types/jest"]).toBeDefined();
    expect(pkg.scripts["test:unit"]).toBe("jest");
  });

  test("should include playwright deps when endToEnd=playwright", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, endToEnd: "playwright" }));
    expect(pkg.devDependencies["@playwright/test"]).toBeDefined();
    expect(pkg.scripts["test:e2e"]).toBe("playwright test");
  });

  test("should include cypress deps when endToEnd=cypress", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, endToEnd: "cypress" }));
    expect(pkg.devDependencies.cypress).toBeDefined();
    expect(pkg.scripts["test:e2e"]).toContain("cy:run");
  });

  test("should include biome deps when linting=biome", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, linting: "biome" }));
    expect(pkg.devDependencies["@biomejs/biome"]).toBeDefined();
    expect(pkg.scripts.lint).toContain("biome");
  });

  test("should include eslint deps when linting=eslint", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, linting: "eslint" }));
    expect(pkg.devDependencies.eslint).toBeDefined();
    expect(pkg.devDependencies.prettier).toBeDefined();
    expect(pkg.scripts.lint).toBe("eslint .");
    expect(pkg.devDependencies["eslint-config-next"]).toMatch(/^\^16\./);
    expect(pkg.devDependencies.eslint).toMatch(/^\^9\./);
    expect(pkg.devDependencies["@eslint/eslintrc"]).toBeUndefined();
  });

  test("should include shadcn deps when uiLibrary=shadcn", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, uiLibrary: "shadcn" }));
    expect(pkg.dependencies.clsx).toBeDefined();
    expect(pkg.dependencies["tailwind-merge"]).toBeDefined();
    expect(pkg.dependencies["lucide-react"]).toBeDefined();
  });

  test("should NOT include shadcn deps when uiLibrary=none", () => {
    const pkg = JSON.parse(generatePackageJson({ ...BASE_OPTIONS, uiLibrary: "none" }));
    expect(pkg.dependencies.clsx).toBeUndefined();
    expect(pkg.dependencies["tailwind-merge"]).toBeUndefined();
  });

  test('should include storybook deps when storybook=storybook', () => {
    const pkg = JSON.parse(
      generatePackageJson({ ...BASE_OPTIONS, storybook: 'storybook' }),
    );
    expect(pkg.devDependencies.storybook).toBeDefined();
    expect(pkg.devDependencies.storybook).toMatch(/^\^10\./);
    expect(pkg.devDependencies['@storybook/nextjs']).toMatch(/^\^10\./);
    expect(pkg.devDependencies['@storybook/addon-essentials']).toBeUndefined();
    expect(
      pkg.devDependencies['@storybook/addon-interactions'],
    ).toBeUndefined();
    expect(pkg.devDependencies['@storybook/test']).toBeUndefined();
    expect(pkg.scripts.storybook).toContain('storybook dev');
    expect(pkg.scripts['build-storybook']).toBe('storybook build');
  });

  test('should NOT include storybook deps when storybook=none', () => {
    const pkg = JSON.parse(generatePackageJson(BASE_OPTIONS));
    expect(pkg.devDependencies.storybook).toBeUndefined();
    expect(pkg.scripts.storybook).toBeUndefined();
  });

  test('should include next-auth dep when auth=nextauth', () => {
    const pkg = JSON.parse(
      generatePackageJson({ ...BASE_OPTIONS, auth: 'nextauth' }),
    );
    expect(pkg.dependencies['next-auth']).toBe('^5.0.0-beta.32');
  });

  test('should NOT include next-auth dep when auth=none', () => {
    const pkg = JSON.parse(generatePackageJson(BASE_OPTIONS));
    expect(pkg.dependencies['next-auth']).toBeUndefined();
  });

  test('should include prisma deps and db scripts when orm=prisma', () => {
    const pkg = JSON.parse(
      generatePackageJson({ ...BASE_OPTIONS, orm: 'prisma' }),
    );
    expect(pkg.dependencies['@prisma/client']).toBeDefined();
    expect(pkg.devDependencies.prisma).toBeDefined();
    expect(pkg.scripts['db:generate']).toBe('prisma generate');
    expect(pkg.scripts['db:push']).toBe('prisma db push');
    expect(pkg.scripts['db:migrate']).toBe('prisma migrate dev');
    expect(pkg.scripts['db:studio']).toBe('prisma studio');
  });

  test('should include drizzle deps and db scripts when orm=drizzle', () => {
    const pkg = JSON.parse(
      generatePackageJson({ ...BASE_OPTIONS, orm: 'drizzle' }),
    );
    expect(pkg.dependencies['drizzle-orm']).toBeDefined();
    expect(pkg.dependencies.postgres).toBeDefined();
    expect(pkg.devDependencies['drizzle-kit']).toBeDefined();
    expect(pkg.scripts['db:generate']).toBe('drizzle-kit generate');
    expect(pkg.scripts['db:push']).toBe('drizzle-kit push');
    expect(pkg.scripts['db:migrate']).toBe('drizzle-kit migrate');
    expect(pkg.scripts['db:studio']).toBe('drizzle-kit studio');
  });

  test('should NOT include orm deps when orm=none', () => {
    const pkg = JSON.parse(generatePackageJson(BASE_OPTIONS));
    expect(pkg.dependencies['@prisma/client']).toBeUndefined();
    expect(pkg.dependencies['drizzle-orm']).toBeUndefined();
    expect(pkg.devDependencies.prisma).toBeUndefined();
    expect(pkg.devDependencies['drizzle-kit']).toBeUndefined();
    expect(pkg.scripts['db:generate']).toBeUndefined();
  });

  test('should include tailwindcss and postcss plugin in base devDependencies', () => {
    const pkg = JSON.parse(generatePackageJson(BASE_OPTIONS));
    expect(pkg.devDependencies.tailwindcss).toBeDefined();
    expect(pkg.devDependencies['@tailwindcss/postcss']).toBeDefined();
  });

  test("should rely on the default bundler in the dev script", () => {
    const pkg = JSON.parse(generatePackageJson(BASE_OPTIONS));
    expect(pkg.scripts.dev).toBe("next dev");
  });
});
