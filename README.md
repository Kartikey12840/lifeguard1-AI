# LifeGuard AI

Schedule and deadline triage app built with React, TypeScript, Express, Firebase, and the Google Gemini API. Instead of only listing overdue tasks, it estimates workload congestion, lets you test what happens if you push a deadline back, and builds a step-by-step recovery plan when tasks overlap.

*Ready to host on Render, Railway, or Google Cloud Run (`npm run build && npm start`, port `3000`).*

## Screenshots

| Command Center (`Guardian Briefing`) | SOS Rescue Mode |
| :---: | :---: |
| ![Guardian Briefing Dashboard](docs/screenshots/dashboard_command_center.png) | ![SOS Rescue Mode](docs/screenshots/sos_rescue_mode.png) |

## Features

- **Dashboard & Stability Score:** Computes a `0–100` schedule stability score based on pending workload, priorities, and upcoming due dates.
- **Smart Capture:** Parses plain-text task descriptions (for example, `"DBMS assignment due tomorrow morning"`) into structured commitments with effort estimates and checklist steps.
- **SOS Rescue Mode:** Builds a prioritized, hour-by-hour recovery timeline and separates must-do steps from low-priority items to skip.
- **Delay Simulation:** Shows how postponing a specific commitment affects your stability score and downstream schedule.
- **Workload Insights:** Recharts breakdown of completed vs pending hours across categories.
- **Custom Directives:** Lets you save personal scheduling notes (such as preferred study hours) that are passed into AI prompts.

## System Architecture

The app runs a single Node.js/Express backend (`server.ts`) alongside the React frontend (`src/`):

- **Server-Side AI Proxy (`server.ts`):** Keeps `GEMINI_API_KEY` strictly on the server and exposes `/api/ai/briefing`, `/api/ai/smart-capture`, `/api/ai/rescue`, `/api/ai/simulate`, and `/api/ai/chat` via `@google/genai`.
- **Structured JSON & Fallbacks:** `generateJSON()` requests strict JSON (`responseMimeType: 'application/json'`) from `gemini-2.5-flash`. If `GEMINI_API_KEY` is missing or a request fails, each route returns a deterministic fallback response so the UI stays usable.
- **Auth & Storage (`src/firebase.ts`):** Uses Firebase Auth (Google Sign-In with a local guest mode option) and Cloud Firestore to sync commitments and preferences.
- **Dev & Production Serving:** Mounts Vite middleware in development (`npm run dev`) and serves the compiled `dist/` bundle in production (`npm run build && npm start`).

## Demo Walkthrough

1. Open **Settings** in the sidebar and click **Load Demo Commitments** to populate five sample deadlines.
2. Go to **Dashboard** and click **Sync Intelligence** to see the stability score, top risks, and daily briefing.
3. Open **Life Simulation**, pick a task (such as *DBMS Coursework Assignment*), and test delaying it by 1 week.
4. Open **Rescue Mode** and click **Formulate Rescue Plan** (for one item or all pending tasks) to view the compressed timeline.

## Local Setup

Create `.env` in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Install packages and start the dev server:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. To build and run the production server:

```bash
npm run build
npm start
```
