<p align="left">
  <img src="forgestack.png" alt="ForgeStack Logo" width="100" />
</p>

# ForgeStack

ForgeStack is a fullstack template powered by **Next.js**, **Firebase**, and **Tailwind CSS**. It helps you quickly scaffold scalable web apps with built-in theming and Firebase integration.

## Features

- Next.js (App Router)
- Firebase Auth, Realtime DB, and Storage
- Tailwind CSS with dark mode support
- Custom hooks for Firebase services
- Clean, scalable project structure

## Getting Started

Create a new project:

```bash
npx create-forgestack my-app
cd my-app
npm install
```

## 🛠 Setup Firebase

After creating the project, you’ll be prompted to enter your Firebase configuration. Ensure you have a Firebase project set up and retrieve your API keys from the Firebase Console. The values are saved to `.env.local` in your new project. Leave any field blank to fill it in later, or run with `--skip-firebase` to skip the prompts entirely.

## 🤖 Use with AI agents (MCP)

create-forgestack includes an [MCP](https://modelcontextprotocol.io) server, so AI agents such as Claude Code, Claude Desktop, Cursor or VS Code can create ForgeStack projects for you.

Add it to your agent's MCP config:

```json
{
  "mcpServers": {
    "forgestack": {
      "command": "npx",
      "args": ["-y", "create-forgestack", "--mcp"]
    }
  }
}
```

With Claude Code you can also run:

```bash
claude mcp add forgestack -- npx -y create-forgestack --mcp
```

The server has two tools:

- `create_forgestack_project`: creates a project (name, optional parent folder, optional Firebase config, optional `npm install`)
- `get_forgestack_template_info`: describes the template, its packages, hooks and environment variables

Agents can also run the CLI directly without prompts: `npx create-forgestack my-app --skip-firebase`. Any `NEXT_PUBLIC_FIREBASE_*` environment variables that are set are written to `.env.local`.

Every new project includes an `AGENTS.md` that tells coding agents how the project is organised.

## 🚀 Running the Project

To start the development server, run:

```sh
npm run dev
```

This will launch your app at `http://localhost:3000`.

## 📂 Project Structure

```
my-app/
│── .github/workflows/ci.yml  # Lint, format, typecheck, test and build on every push
│── public/                   # Static assets
│── src/
│   ├── app/                  # Routes, layout, error and 404 pages, robots.txt, sitemap.xml
│   │   └── api/              # Upload and image routes (server-side ImageKit)
│   ├── components/           # UI components (shadcn/ui in components/ui)
│   ├── context/              # User, theme and ImageKit providers
│   ├── hooks/                # Firebase and ImageKit helpers
│   └── lib/                  # Firebase setup, env checks; lib/server is server-only
│── firestore.rules           # Security rules (also storage.rules, database.rules.json)
│── .env.example              # Every environment variable, documented
│── .env.local                # Your values (written by the CLI, never committed)
│── AGENTS.md                 # Notes for AI coding agents
```

## ✅ Production-ready defaults

- The ImageKit private key stays on the server; uploads go through API routes that check the user's Firebase ID token.
- Sign-in helpers return clear error messages (`{ success: false, message }`) instead of failing silently.
- Missing Firebase values don't break the build: you get a warning and an on-page setup notice.
- Security headers, locked-down Firebase rules, SEO metadata, accessible auth forms.
- Vitest + Testing Library, ESLint, Prettier and a GitHub Actions workflow. Run `npm run check` before you push.

## 🎨 Theming

ForgeStack supports **light/dark mode** out of the box. You can customize the theme in `src/app/globals.css`.

## 📜 License

This project is open-source and available under the **MIT License**.

## Contributing

Contributions are welcome! Feel free to fork the repo, submit issues, or make a pull request.

---

Built with ❤️ by the tmonga2208.
