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
  .argument("[project-name]", "Name of the new project")
  .option("--skip-firebase", "Skip the Firebase prompts (uses NEXT_PUBLIC_FIREBASE_* env vars if set, otherwise leaves .env.local blank)")
  .option("--mcp", "Start an MCP server on stdio so AI agents can create ForgeStack projects")
  .action(async (projectName: string | undefined, options: { skipFirebase?: boolean; mcp?: boolean }) => {
    if (options.mcp) {
      const { startMcpServer } = await import("./mcp.js");
      await startMcpServer(version);
      return;
    }
    if (!projectName) return program.error("error: missing required argument 'project-name'");
    introText();
    await createProject(projectName, { skipFirebase: Boolean(options.skipFirebase) });
  });

export default program;
