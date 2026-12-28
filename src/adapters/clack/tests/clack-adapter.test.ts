import { describe, test, vi } from "vitest";
import ClackAdapter from "../clack-adapter";
import * as clack from "@clack/prompts";

vi.mock("@clack/prompts", () => {
  return {
    intro: vi.fn(),
    isCancel: vi.fn(),
    log: {
      warn: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
    },
    select: vi.fn(),
    text: vi.fn(),
    confirm: vi.fn(),
    outro: vi.fn(),
    cancel: vi.fn(),
  };
});

const originalArgv = process.argv;
const originalIsTTY = process.stdin.isTTY;

const ALL_FLAGS = [
  '--name=my-app',
  '--unit=jest',
  '--e2e=cypress',
  '--lint=eslint',
  '--ui=none',
  '--docker=none',
  '--storybook=none',
  '--auth=none',
  '--orm=none',
];

const setArgs = (args: string[]) => {
  process.argv = ['node', 'react-creator', ...args];
};

beforeEach(() => {
  setArgs([]);
  process.stdin.isTTY = true;
});

afterEach(() => {
  vi.clearAllMocks();
  vi.resetAllMocks();
  process.argv = originalArgv;
  process.stdin.isTTY = originalIsTTY;
});

const expectNoPrompts = () => {
  expect(clack.select).not.toHaveBeenCalled();
  expect(clack.text).not.toHaveBeenCalled();
  expect(clack.confirm).not.toHaveBeenCalled();
};

describe('clack-adapter — non-interactive', () => {
  test('should not prompt when every choice is supplied', async () => {
    process.stdin.isTTY = false;
    setArgs(ALL_FLAGS);
    const response = await new ClackAdapter().init();
    expectNoPrompts();
    expect(response).toMatchObject({
      operation: 'create-project',
      projectName: 'my-app',
      unit: 'jest',
      endToEnd: 'cypress',
      linting: 'eslint',
    });
  });

  test('should fill missing choices when --yes is passed', async () => {
    process.stdin.isTTY = false;
    setArgs(['--yes', '--orm', 'prisma']);
    const response = await new ClackAdapter().init();
    expectNoPrompts();
    expect(response).toStrictEqual({
      operation: 'create-project',
      projectName: 'my-coolest-react-app',
      typescript: true,
      unit: 'vitest',
      endToEnd: 'playwright',
      linting: 'biome',
      uiLibrary: 'shadcn',
      docker: 'none',
      storybook: 'none',
      auth: 'none',
      orm: 'prisma',
    });
  });

  test('should reject with the missing flags when there is no TTY', async () => {
    process.stdin.isTTY = false;
    setArgs(['--name', 'my-app', '--unit', 'vitest']);
    await expect(new ClackAdapter().init()).rejects.toThrow(
      /Missing: --e2e, --lint, --ui, --docker, --storybook, --auth, --orm/,
    );
    expectNoPrompts();
  });

  test('should pass --next16 through to the upgrade operation', async () => {
    process.stdin.isTTY = false;
    setArgs(['upgrade', '--next16']);
    const response = await new ClackAdapter().init();
    expect(response).toEqual({ operation: 'upgrade', next16: true });
  });

  test('should propagate unexpected errors instead of reporting a cancellation', async () => {
    vi.spyOn(clack, 'select').mockRejectedValue(new Error('boom'));
    await expect(new ClackAdapter().init()).rejects.toThrow('boom');
    expect(clack.cancel).not.toHaveBeenCalled();
  });
});

describe("clack-adapter", () => {
  test.each([
    [
      'vitest',
      'playwright',
      'biome',
      'none',
      'docker',
      'none',
      'none',
      'none',
      {
        operation: 'create-project',
        projectName: 'my-first-react-project',
        typescript: true,
        unit: 'vitest',
        endToEnd: 'playwright',
        linting: 'biome',
        uiLibrary: 'none',
        docker: 'docker',
        storybook: 'none',
        auth: 'none',
        orm: 'none',
      },
    ],
    [
      'jest',
      'playwright',
      'eslint',
      'shadcn',
      'none',
      'storybook',
      'nextauth',
      'drizzle',
      {
        operation: 'create-project',
        projectName: 'my-first-react-project',
        typescript: true,
        unit: 'jest',
        endToEnd: 'playwright',
        linting: 'eslint',
        uiLibrary: 'shadcn',
        docker: 'none',
        storybook: 'storybook',
        auth: 'nextauth',
        orm: 'drizzle',
      },
    ],
    [
      'vitest',
      'cypress',
      'biome',
      'shadcn',
      'docker',
      'storybook',
      'nextauth',
      'prisma',
      {
        operation: 'create-project',
        projectName: 'my-first-react-project',
        typescript: true,
        unit: 'vitest',
        endToEnd: 'cypress',
        linting: 'biome',
        uiLibrary: 'shadcn',
        docker: 'docker',
        storybook: 'storybook',
        auth: 'nextauth',
        orm: 'prisma',
      },
    ],
  ])(
    'should call create project with unit=%s e2e=%s linting=%s ui=%s docker=%s storybook=%s auth=%s orm=%s',
    async (
      testMethod,
      endToEndTestMethod,
      lintingMethod,
      uiLibraryMethod,
      dockerMethod,
      storybookMethod,
      authMethod,
      ormMethod,
      expectedObject,
    ) => {
      const selectMock = vi
        .spyOn(clack, 'select')
        .mockImplementationOnce(() => Promise.resolve('create-project'));

      vi.spyOn(clack, 'text').mockImplementation(() =>
        Promise.resolve('my-first-react-project'),
      );
      vi.spyOn(clack, 'confirm').mockImplementation(() =>
        Promise.resolve(true),
      );

      vi.spyOn(clack, 'isCancel').mockImplementation(() => false);

      selectMock
        .mockResolvedValueOnce(testMethod)
        .mockResolvedValueOnce(endToEndTestMethod)
        .mockResolvedValueOnce(lintingMethod)
        .mockResolvedValueOnce(uiLibraryMethod)
        .mockResolvedValueOnce(dockerMethod)
        .mockResolvedValueOnce(storybookMethod)
        .mockResolvedValueOnce(authMethod)
        .mockResolvedValueOnce(ormMethod);

      const clackAdapter = new ClackAdapter();
      const response = await clackAdapter.init();

      expect(clack.text).toHaveBeenCalled();
      expect(clack.select).toHaveBeenCalledTimes(9);
      expect(clack.isCancel).toHaveBeenCalled();

      expect(response).toStrictEqual(expectedObject);
    },
  );

  test("should call create route and return with object containing operation and routeName", async () => {
    vi.spyOn(clack, "select").mockImplementation(() =>
      Promise.resolve("create-router")
    );
    vi.spyOn(clack, "text").mockImplementation(() =>
      Promise.resolve("users-route")
    );
    vi.spyOn(clack, "isCancel").mockImplementation(() => false);
    const clackAdapter = new ClackAdapter();
    const response = await clackAdapter.init();
    expect(clack.select).toHaveBeenCalled();
    expect(clack.text).toHaveBeenCalled();
    expect(clack.isCancel).toHaveBeenCalled();
    expect(response).toStrictEqual({
      operation: "create-route",
      routeName: "users-route",
    });
  });

  test("should call create module and return with object containing httpModule", async () => {
    vi.spyOn(clack, "select").mockImplementation(() =>
      Promise.resolve("create-http-module")
    );
    vi.spyOn(clack, "confirm").mockImplementation(() => Promise.resolve(true));
    const clackAdapter = new ClackAdapter();
    const response = await clackAdapter.init();
    expect(clack.select).toHaveBeenCalled();
    expect(clack.confirm).toHaveBeenCalled();
    expect(clack.isCancel).toHaveBeenCalled();
    expect(response).toStrictEqual({
      moduleName: "http-module",
      moduleType: "http",
      operation: "create-module",
    });
  });

  test('should cancel instead of creating the module when the confirm prompt is cancelled', async () => {
    const exitSpy = vi
      .spyOn(process, 'exit')
      .mockImplementation(() => undefined as never);
    vi.spyOn(clack, 'select').mockImplementation(() =>
      Promise.resolve('create-http-module'),
    );
    vi.spyOn(clack, 'confirm').mockImplementation(() =>
      Promise.resolve(Symbol('clack:cancel')),
    );
    vi.spyOn(clack, 'isCancel')
      .mockImplementationOnce(() => false)
      .mockImplementationOnce(() => true);
    const clackAdapter = new ClackAdapter();
    const response = await clackAdapter.init();
    expect(response).toBeUndefined();
    expect(clack.cancel).toHaveBeenCalled();
    expect(exitSpy).toHaveBeenCalledWith(0);
    exitSpy.mockRestore();
  });

  // test("command line should be called", async () => {
  // const commandLine = new CommandLineMemory();
  // commandLine.createProjectFromTemplate = vi
  //   .fn()
  //   .mockResolvedValue("create-project");
  // expect(commandLine.createProjectFromTemplate).toHaveBeenCalledWith(
  //   "my-first-react-project"
  // );
  // })
});
