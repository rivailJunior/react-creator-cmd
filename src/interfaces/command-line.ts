export type TCreateProjectData = {
  operation: string;
  projectName: string;
  typescript: boolean;
  unit: string;
  endToEnd: string;
  linting: string;
  uiLibrary: string;
  docker: string;
  storybook: string;
  auth: string;
  orm: string;
};
export type TUpgradeOptions = { next16?: boolean };
export interface ICommandLine {
  createProjectFromTemplate: (
    folderName: string,
    data: TCreateProjectData,
  ) => Promise<any>;
  createRouteFromTemplate: (routeName: string) => Promise<any>;
  createModuleFromTemplate: () => Promise<any>;
  upgradeProjectFromTemplate: (options?: TUpgradeOptions) => Promise<any>;
}
