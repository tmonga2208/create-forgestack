import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { spawn } from "child_process";
import fs from "fs-extra";
import path from "path";
import { z } from "zod";
import { FIREBASE_FIELDS, FirebaseConfig, firebaseConfigFromEnv } from "./prompts.js";
import { PROJECT_NAME_PATTERN, ScaffoldError, TEMPLATE_DIR, scaffoldProject } from "./scaffold.js";

const firebaseShape = Object.fromEntries(
  FIREBASE_FIELDS.map((f) => [f.name, z.string().optional().describe(`${f.message.replace(/:$/, "")} (${f.env})`)])
) as Record<(typeof FIREBASE_FIELDS)[number]["name"], z.ZodOptional<z.ZodString>>;

function text(t: string, isError = false) {
  return { content: [{ type: "text" as const, text: t }], isError };
}

function runNpmInstall(cwd: string): Promise<{ ok: boolean; output: string }> {
  return new Promise((resolve) => {
    const npm = process.platform === "win32" ? "npm.cmd" : "npm";
    const child = spawn(npm, ["install", "--no-audit", "--no-fund"], { cwd, shell: process.platform === "win32" });
    let output = "";
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    child.on("error", (e) => resolve({ ok: false, output: String(e) }));
    child.on("close", (code) => resolve({ ok: code === 0, output: output.slice(-2000) }));
  });
}

async function templateInfo() {
  const pkg = await fs.readJson(path.join(TEMPLATE_DIR, "package.json"));
  const hooksDir = path.join(TEMPLATE_DIR, "src", "hooks");
  const hooks = (await fs.readdir(hooksDir)).filter((f) => f.endsWith(".ts"));
  const deps = ["next", "react", "firebase", "tailwindcss", "next-themes"]
    .map((d) => `${d} ${pkg.dependencies?.[d] ?? pkg.devDependencies?.[d] ?? "-"}`)
    .join(", ");
  const agentsMd = path.join(TEMPLATE_DIR, "AGENTS.md");
  const guide = (await fs.pathExists(agentsMd)) ? await fs.readFile(agentsMd, "utf8") : "";

  return `ForgeStack template (Next.js App Router + Firebase + Tailwind CSS + shadcn/ui)

Main packages: ${deps}
Scripts: ${Object.entries(pkg.scripts ?? {}).map(([k, v]) => `npm run ${k} (${v})`).join("; ")}
Firebase hooks in src/hooks: ${hooks.join(", ")}
Environment variables written to .env.local: ${FIREBASE_FIELDS.map((f) => f.env).join(", ")}
Also in .env.local: NEXT_PUBLIC_SITE_URL, and for optional ImageKit uploads NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT and IMAGEKIT_PRIVATE_KEY (server-only)

${guide}`.trim();
}

export async function startMcpServer(version: string) {
  const server = new McpServer({ name: "create-forgestack", version });

  server.registerTool(
    "create_forgestack_project",
    {
      title: "Create a ForgeStack project",
      description:
        "Scaffold a new Next.js + Firebase project from the ForgeStack template into a new folder. " +
        "Writes .env.local with any Firebase config given (missing values are left blank, " +
        "and NEXT_PUBLIC_FIREBASE_* variables set where the server runs are used as defaults). " +
        "Optionally runs npm install. Fails if the folder already exists and is not empty.",
      inputSchema: {
        name: z
          .string()
          .regex(PROJECT_NAME_PATTERN, "Use letters, numbers, dot, dash or underscore only")
          .describe("Project folder name, e.g. my-app"),
        parentDirectory: z
          .string()
          .optional()
          .describe("Absolute path of the folder to create the project in. Defaults to the server's working directory."),
        firebase: z.object(firebaseShape).optional().describe("Firebase web app config from the Firebase console"),
        install: z.boolean().optional().describe("Run npm install after creating the project (default false)"),
      },
    },
    async ({ name, parentDirectory, firebase, install }) => {
      const parent = path.resolve(parentDirectory ?? process.cwd());
      const projectPath = path.join(parent, name);
      const config: FirebaseConfig = { ...firebaseConfigFromEnv(), ...(firebase ?? {}) };

      try {
        await scaffoldProject(projectPath, config);
      } catch (error) {
        const message = error instanceof ScaffoldError ? error.message : String(error);
        return text(`Could not create the project: ${message}`, true);
      }

      const missing = FIREBASE_FIELDS.filter((f) => !config[f.name]).map((f) => f.env);
      const lines = [
        `Created ForgeStack project at ${projectPath}`,
        `Firebase config: ${path.join(projectPath, ".env.local")}` +
          (missing.length ? ` (still blank: ${missing.join(", ")})` : " (all values set)"),
      ];

      if (install) {
        const result = await runNpmInstall(projectPath);
        lines.push(result.ok ? "npm install finished." : `npm install failed:\n${result.output}`);
        if (!result.ok) return text(lines.join("\n"), true);
      }

      lines.push(
        "Next steps:",
        `  cd ${projectPath}`,
        ...(install ? [] : ["  npm install"]),
        "  npm run dev   (http://localhost:3000)",
        "Sign-in and data need the Firebase values in .env.local; without them the app builds with a warning and shows a setup notice.",
        "Run `npm run check` (lint, typecheck, tests) after changes.",
        "See AGENTS.md in the project for how the code is organised."
      );
      return text(lines.join("\n"));
    }
  );

  server.registerTool(
    "get_forgestack_template_info",
    {
      title: "Describe the ForgeStack template",
      description:
        "Explain what a ForgeStack project contains: package versions, scripts, Firebase hooks, " +
        "environment variables and how the code is organised. Read-only.",
      inputSchema: {},
    },
    async () => text(await templateInfo())
  );

  await server.connect(new StdioServerTransport());
  console.error(`create-forgestack MCP server ${version} running on stdio`);
}
