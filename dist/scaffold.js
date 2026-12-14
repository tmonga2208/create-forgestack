import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { writeEnvFile } from "./prompts.js";
// The template ships inside this npm package (src/template), so nothing is downloaded:
// projects are copied straight from the installed CLI. dist/scaffold.js -> ../src/template
export const TEMPLATE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "template");
// Never copy local build output, installs or secrets from the template folder.
const SKIP = new Set(["node_modules", ".next", "coverage", ".env", ".env.local", ".DS_Store", "tsconfig.tsbuildinfo"]);
// npm drops .gitignore files when publishing, so recreate it if it went missing.
const DEFAULT_GITIGNORE = `# dependencies
node_modules

# next.js build output
.next
out
build
*.tsbuildinfo

# env files (keep .env.example)
.env
.env*.local

# tests
coverage

# firebase
.firebase
*-debug.log

# misc
.DS_Store
.vercel
`;
/** A project name must be a plain folder name: letters, numbers, dot, dash, underscore. */
export const PROJECT_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
export class ScaffoldError extends Error {
}
/**
 * Copy the template into `projectPath` and write its `.env.local`.
 * Throws ScaffoldError when the folder is not empty or the template is missing.
 * Prints nothing, so it is safe to call from the MCP server.
 */
export async function scaffoldProject(projectPath, firebase = {}) {
    if (fs.existsSync(projectPath) && fs.readdirSync(projectPath).length > 0) {
        throw new ScaffoldError(`The folder "${projectPath}" already exists and is not empty.`);
    }
    if (!fs.existsSync(TEMPLATE_DIR)) {
        throw new ScaffoldError(`Template not found at ${TEMPLATE_DIR}. Try reinstalling create-forgestack.`);
    }
    await fs.copy(TEMPLATE_DIR, projectPath, {
        filter: (src) => !SKIP.has(path.basename(src)),
    });
    const gitignore = path.join(projectPath, ".gitignore");
    if (!fs.existsSync(gitignore))
        await fs.writeFile(gitignore, DEFAULT_GITIGNORE);
    // Name the new app after the project folder.
    const pkgPath = path.join(projectPath, "package.json");
    const pkg = await fs.readJson(pkgPath);
    pkg.name = path.basename(projectPath).toLowerCase().replace(/[^a-z0-9-_.]/g, "-");
    await fs.writeJson(pkgPath, pkg, { spaces: 2 });
    const envFile = await writeEnvFile(projectPath, firebase);
    return { projectPath, envFile };
}
