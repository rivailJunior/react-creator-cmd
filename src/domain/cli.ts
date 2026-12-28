import ILogger from "../interfaces/logger";
import {
  ICommandLine,
  TCreateProjectData,
  TUpgradeOptions,
} from "../interfaces/command-line";
import { upgradeProject } from './usecases/upgrade-project';

export default class CLI implements ICommandLine {
  constructor(
    readonly logger: ILogger,
    readonly copyHttpModule: any,
    readonly copyProject: any,
    readonly copyRouter: any,
  ) {}

  private REQUIRED_ERROR = (param: string) => `${param} is required`;
  private FEEDBACK_MESSAGE_ERROR = (path: string) => {
    this.logger.error(`Error occurred while creating: ${path}`);
  };

  async createProjectFromTemplate(
    folderName: string,
    data: Omit<TCreateProjectData, 'operation'>,
  ) {
    try {
      if (!folderName) throw new Error(this.REQUIRED_ERROR('FOLDERNAME'));
      if (!data) throw new Error(this.REQUIRED_ERROR('DATA'));
      this.copyProject(folderName, {
        projectName: folderName,
        unit: data.unit,
        endToEnd: data.endToEnd,
        linting: data.linting,
        uiLibrary: data.uiLibrary,
        docker: data.docker,
        storybook: data.storybook,
        auth: data.auth,
        orm: data.orm,
      });
      return 'Project created';
    } catch (err) {
      this.FEEDBACK_MESSAGE_ERROR('TEMPLATE PROJECT');
      throw err;
    }
  }

  async createRouteFromTemplate(routeName: string) {
    try {
      if (!routeName) throw new Error(this.REQUIRED_ERROR('ROUTENAME'));
      await this.copyRouter(routeName);
      return 'Route created';
    } catch (err) {
      this.FEEDBACK_MESSAGE_ERROR('ROUTE');
      throw err;
    }
  }

  async createModuleFromTemplate() {
    try {
      await this.copyHttpModule();
      return 'Module created';
    } catch (err) {
      this.FEEDBACK_MESSAGE_ERROR('MODULE');
      throw err;
    }
  }

  async upgradeProjectFromTemplate(options: TUpgradeOptions = {}) {
    try {
      const result = upgradeProject(undefined, undefined, options);
      this.logger.success(result);
      return result;
    } catch (err) {
      this.FEEDBACK_MESSAGE_ERROR('UPGRADE');
      throw err;
    }
  }
}

/**
 * for tests purposes only
 */
export class CommandLineMemory implements ICommandLine {
  createProjectFromTemplate: (folderName: string, data: any) => Promise<any>;
  createRouteFromTemplate: (routeName: string) => Promise<any>;
  createModuleFromTemplate: () => Promise<any>;
  upgradeProjectFromTemplate: (options?: TUpgradeOptions) => Promise<any>;
}
