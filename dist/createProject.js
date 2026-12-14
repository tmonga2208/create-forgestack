import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import chalk from "chalk";
import { promptFirebaseConfig } from "./prompts.js";
// The template ships inside this npm package (src/template), so nothing is downloaded:
// the project is copied straight from the installed CLI. dist/createProject.js -> ../src/template
const TEMPLATE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "template");
// Never copy local build output, installs or secrets from the template folder.
const SKIP = new Set(["node_modules", ".next", ".env", ".env.local", ".DS_Store", "tsconfig.tsbuildinfo"]);
// npm drops .gitignore files when publishing, so recreate it if it went missing.
const DEFAULT_GITIGNORE = `node_modules
.next
out
.env
.env*.local
*.tsbuildinfo
.DS_Store
`;
export async function createProject(projectName, options = {}) {
    const projectPath = path.resolve(process.cwd(), projectName);
    const appName = path.basename(projectPath);
    if (fs.existsSync(projectPath) && fs.readdirSync(projectPath).length > 0) {
        console.error(chalk.red(`❌ The folder "${projectName}" already exists and is not empty.`));
        process.exit(1);
    }
    if (!fs.existsSync(TEMPLATE_DIR)) {
        console.error(chalk.red(`❌ Template not found at ${TEMPLATE_DIR}. Try reinstalling create-forgestack.`));
        process.exit(1);
    }
    console.log(chalk.green(`\n🚀 Creating project: ${appName}...\n`));
    try {
        await fs.copy(TEMPLATE_DIR, projectPath, {
            filter: (src) => !SKIP.has(path.basename(src)),
        });
        const gitignore = path.join(projectPath, ".gitignore");
        if (!fs.existsSync(gitignore))
            await fs.writeFile(gitignore, DEFAULT_GITIGNORE);
        // Name the new app after the project folder.
        const pkgPath = path.join(projectPath, "package.json");
        const pkg = await fs.readJson(pkgPath);
        pkg.name = appName.toLowerCase().replace(/[^a-z0-9-_.]/g, "-");
        await fs.writeJson(pkgPath, pkg, { spaces: 2 });
    }
    catch (error) {
        console.error(chalk.red("❌ Failed to copy the template!"), error);
        process.exit(1);
    }
    const envFile = await promptFirebaseConfig(projectPath, options.skipFirebase);
    console.log(chalk.blue(`\n🔑 Firebase config saved to ${path.relative(process.cwd(), envFile)}`));
    console.log(chalk.green("\n✅ Project setup complete! Run the following:\n"));
    console.log(chalk.yellow(`   cd ${projectName}`));
    console.log(chalk.yellow(`   npm install`));
    console.log(chalk.yellow(`   npm run dev`));
}
