# Keywise — Password Strength Analyzer

A beginner-friendly password checker with a responsive frontend and a Node.js API. It checks length and character variety, detects common passwords and predictable patterns, estimates entropy, and suggests practical improvements.

## Run locally

Requirements: Node.js 18 or newer. No install step or external packages are required.

```bash
npm run dev
```

Open http://localhost:3000. The API is available at `POST /api/analyze` with JSON such as `{"password":"example"}`. Use `npm start` for the same server in production.

## Deploy to Vercel

Import this project into Vercel. Set the framework preset to **Other**, leave the build command and output directory blank, and deploy from the project root. `index.html` is served as the static frontend and `api/analyze.js` is deployed as a Node serverless function. The `vercel.json` config does not require a build step.

## Learning notes

- **Regex:** character classes detect lowercase, uppercase, digits, and symbols.
- **Entropy estimate:** length × `log2(character pool)` is a rough estimate in bits. Common passwords and obvious patterns reduce the estimate. This is a learning aid, not a cracking-time guarantee.
- **Common passwords:** the built-in list is intentionally compact and is not a complete breach database.
- **Hashing:** this app does not store passwords, so it has no reason to hash them. Analysis runs in memory and API responses use `Cache-Control: no-store`. Never reuse a real password in a public checker.
