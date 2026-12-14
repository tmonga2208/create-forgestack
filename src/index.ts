import { Command } from "commander";
import { createRequire } from "module";
import { createProject } from "./createProject.js";
import { introText } from "./utils.js";

// Read the version from package.json so `--version` always matches what npm installed.
const require = createRequire(import.meta.url);
const { version } = require("../package.json") as { version: string };

const program = new Command();

program
  .name("create-forgestack")
  .version(version)
  .description("CLI to generate a Next.js + Firebase project")
  .argument("<project-name>", "Name of the new project")
  .option("--skip-firebase", "Skip the Firebase prompts (writes an empty .env.local to fill in later)")
  .action(async (projectName: string, options: { skipFirebase?: boolean }) => {
    introText();
    await createProject(projectName, { skipFirebase: Boolean(options.skipFirebase) });
  });

export default program;
