#! /usr/bin/env node

import ClackAdapter from "./adapters/clack/clack-adapter";
import LogAdapter from "./adapters/loger/log-adapter";
import MainController from "./controller/main";
import CLI from "./domain/cli";
import {
  copyHttpModule,
  copyProject,
  copyRouter,
} from "./domain/usecases/create-dir-from-template";
import { getTemplateVersion } from "./domain/usecases/generate-reactcreatorrc";
import { parseCliArgs } from "./domain/usecases/parse-cli-args";
import { HELP_TEXT } from "./constants/help-text";

const main = async () => {
  const flags = parseCliArgs();
  if (flags.help) {
    console.log(HELP_TEXT);
    return;
  }
  if (flags.version) {
    console.log(getTemplateVersion());
    return;
  }

  const logger = new LogAdapter();
  const cli = new CLI(logger, copyHttpModule, copyProject, copyRouter);
  await new MainController(new ClackAdapter(), cli).execute();
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
