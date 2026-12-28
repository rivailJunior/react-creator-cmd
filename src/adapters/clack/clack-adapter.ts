import { PromptTexts, ClackOperations } from "../../constants";
import { createRouter } from "./usecases/create-router";
import { createProject } from "./usecases/create-project";
import { createModule } from "./usecases/create-module";
import { checkCancelation, introduction } from "./usecases/helpers";
import * as clack from "@clack/prompts";
import { IAdapterExecutor } from "../../interfaces/adapter-executor";
import {
  CliFlags,
  parseCliArgs,
  getMissingFlags,
  hasAllFlags,
  withDefaultChoices,
} from '../../domain/usecases/parse-cli-args';
import {
  loadReactcreatorrc,
  mergeWithDefaults,
} from '../../domain/usecases/load-reactcreatorrc';

export default class ClackAdapter implements IAdapterExecutor {
  private flags: CliFlags;

  constructor() {
    // .reactcreatorrc provides team defaults; explicit CLI flags win.
    this.flags = mergeWithDefaults(parseCliArgs(), loadReactcreatorrc());
    introduction();
  }

  private async initializer(operation: any) {
    switch (operation) {
      case ClackOperations.CREATE_PROJECT:
        return await createProject(this.flags);
      case ClackOperations.CREATE_ROUTER:
        return await createRouter();
      case ClackOperations.CREATE_HTTP_MODULE:
        return await createModule('http');
    }
  }

  async init() {
    // `react-creator-cmd upgrade` runs non-interactively inside a
    // generated project — check before the create-project fast path.
    if (this.flags.upgrade) {
      return {
        operation: ClackOperations.UPGRADE,
        next16: this.flags.next16 === true,
      };
    }

    if (this.flags.yes) this.flags = withDefaultChoices(this.flags);

    if (!hasAllFlags(this.flags) && !process.stdin.isTTY) {
      const missing = getMissingFlags(this.flags)
        .map((flag) => `--${flag}`)
        .join(', ');
      throw new Error(
        `Cannot prompt without an interactive terminal. Missing: ${missing}. Pass them, or use --yes to accept the defaults.`,
      );
    }

    try {
      if (hasAllFlags(this.flags)) {
        return await createProject(this.flags);
      }

      const initialQuestion = await clack.select({
        message: PromptTexts.firstQuestion.name,
        options: PromptTexts.firstQuestion.options,
      });

      checkCancelation(initialQuestion);
      return await this.initializer(initialQuestion);
    } catch (err) {
      if (err !== ClackOperations.CANCEL_OPERATION) throw err;
      clack.cancel(PromptTexts.operation.cancel);
      process.exit(0);
    }
  }
}
