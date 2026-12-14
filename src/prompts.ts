import inquirer from "inquirer";
import fs from "fs-extra";
import path from "path";

export const FIREBASE_FIELDS = [
  { name: "apiKey", env: "NEXT_PUBLIC_FIREBASE_API_KEY", message: "Firebase API Key:" },
  { name: "authDomain", env: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", message: "Firebase Auth Domain:" },
  { name: "databaseURL", env: "NEXT_PUBLIC_FIREBASE_DATABASE_URL", message: "Firebase Realtime Database URL:" },
  { name: "projectId", env: "NEXT_PUBLIC_FIREBASE_PROJECT_ID", message: "Firebase Project ID:" },
  { name: "storageBucket", env: "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", message: "Firebase Storage Bucket:" },
  { name: "messagingSenderId", env: "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", message: "Firebase Messaging Sender ID:" },
  { name: "appId", env: "NEXT_PUBLIC_FIREBASE_APP_ID", message: "Firebase App ID:" },
] as const;

export type FirebaseKey = (typeof FIREBASE_FIELDS)[number]["name"];
export type FirebaseConfig = Partial<Record<FirebaseKey, string>>;

/** Firebase values already set as NEXT_PUBLIC_FIREBASE_* environment variables, if any. */
export function firebaseConfigFromEnv(env: NodeJS.ProcessEnv = process.env): FirebaseConfig {
  const config: FirebaseConfig = {};
  for (const f of FIREBASE_FIELDS) {
    const value = env[f.env];
    if (value) config[f.name] = value;
  }
  return config;
}

/**
 * Ask for the Firebase config in the terminal. Values already set as
 * NEXT_PUBLIC_FIREBASE_* environment variables are offered as defaults.
 * With `skip`, or when there is no interactive terminal (CI, AI agents, piped
 * input), no questions are asked and only those environment variables are used.
 */
export async function promptFirebaseConfig(skip = false): Promise<FirebaseConfig> {
  const fromEnv = firebaseConfigFromEnv();
  if (skip || !process.stdin.isTTY) return fromEnv;

  console.log("\nEnter your Firebase config (press Enter to skip any field and fill it in later):\n");
  return inquirer.prompt(
    FIREBASE_FIELDS.map((f) => ({ type: "input", name: f.name, message: f.message, default: fromEnv[f.name] }))
  );
}

/** Write the Firebase config to `.env.local` in the project. Missing values are left blank. */
export async function writeEnvFile(projectPath: string, config: FirebaseConfig) {
  const envConfig =
    FIREBASE_FIELDS.map((f) => `${f.env}=${(config[f.name] ?? "").trim()}`).join("\n") + "\n";
  const envFilePath = path.join(projectPath, ".env.local");
  await fs.writeFile(envFilePath, envConfig);
  return envFilePath;
}
