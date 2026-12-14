import inquirer from "inquirer";
import fs from "fs-extra";
import path from "path";

const FIREBASE_FIELDS = [
  { name: "apiKey", env: "NEXT_PUBLIC_FIREBASE_API_KEY", message: "Firebase API Key:" },
  { name: "authDomain", env: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", message: "Firebase Auth Domain:" },
  { name: "databaseURL", env: "NEXT_PUBLIC_FIREBASE_DATABASE_URL", message: "Firebase Realtime Database URL:" },
  { name: "projectId", env: "NEXT_PUBLIC_FIREBASE_PROJECT_ID", message: "Firebase Project ID:" },
  { name: "storageBucket", env: "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", message: "Firebase Storage Bucket:" },
  { name: "messagingSenderId", env: "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", message: "Firebase Messaging Sender ID:" },
  { name: "appId", env: "NEXT_PUBLIC_FIREBASE_APP_ID", message: "Firebase App ID:" },
] as const;

/**
 * Ask for the Firebase config and write it to `.env.local` inside the new project.
 * Any answer can be left blank and filled in later. When `skip` is true, or when
 * there is no interactive terminal (CI, piped input), the prompts are skipped and
 * an `.env.local` with empty values is written instead.
 */
export async function promptFirebaseConfig(projectPath: string, skip = false) {
  let answers: Record<string, string> = {};

  if (!skip && process.stdin.isTTY) {
    console.log("\nEnter your Firebase config (press Enter to skip any field and fill it in later):\n");
    answers = await inquirer.prompt(
      FIREBASE_FIELDS.map((f) => ({ type: "input", name: f.name, message: f.message }))
    );
  }

  const envConfig =
    FIREBASE_FIELDS.map((f) => `${f.env}=${(answers[f.name] ?? "").trim()}`).join("\n") + "\n";

  const envFilePath = path.join(projectPath, ".env.local");
  await fs.writeFile(envFilePath, envConfig);
  return envFilePath;
}
