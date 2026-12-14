import fs from "fs-extra";
import path from "path";
import chalk from "chalk";
import { promptFirebaseConfig } from "./prompts.js";
import { scaffoldProject, ScaffoldError } from "./scaffold.js";
export async function createProject(projectName, options = {}) {
    const projectPath = path.resolve(process.cwd(), projectName);
    const appName = path.basename(projectPath);
    if (fs.existsSync(projectPath) && fs.readdirSync(projectPath).length > 0) {
        console.error(chalk.red(`❌ The folder "${projectName}" already exists and is not empty.`));
        process.exit(1);
    }
    console.log(chalk.green(`\n🚀 Creating project: ${appName}...\n`));
    try {
        // Ask first, then copy, so a cancelled prompt leaves nothing behind.
        const firebase = await promptFirebaseConfig(options.skipFirebase);
        const { envFile } = await scaffoldProject(projectPath, firebase);
        console.log(chalk.blue(`\n🔑 Firebase config saved to ${path.relative(process.cwd(), envFile)}`));
    }
    catch (error) {
        if (error instanceof ScaffoldError)
            console.error(chalk.red(`❌ ${error.message}`));
        else
            console.error(chalk.red("❌ Failed to create the project!"), error);
        process.exit(1);
    }
    console.log(chalk.green("\n✅ Project setup complete! Run the following:\n"));
    console.log(chalk.yellow(`   cd ${projectName}`));
    console.log(chalk.yellow(`   npm install`));
    console.log(chalk.yellow(`   npm run dev`));
}
