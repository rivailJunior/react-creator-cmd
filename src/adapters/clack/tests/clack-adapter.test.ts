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

afterEach(() => {
  vi.clearAllMocks();
  vi.resetAllMocks();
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
