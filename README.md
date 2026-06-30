# LifeGuard AI — The Last-Minute Life Saver 🛡️🚀

**LifeGuard AI** is an autonomous schedule safety companion and crisis triage planner built to solve **Problem Statement 1: The Last-Minute Life Saver** for the **Vibe2Ship Hackathon**.

Most to-do list applications are static buckets of tasks that rely entirely on the user's manual discipline. If the user falls behind, the app simply displays overdue warnings, intensifying anxiety without providing a way out.

**LifeGuard AI is different.** It thinks ahead, models schedule congestion, predicts failure vectors, and generates step-by-step hour-by-hour emergency recovery plans when obligations collide. It is your proactive scheduling safety net.

---

## Key Features

1. **AI Command Center & Life Stability Index**:
   A real-time percentage score (0-100) calculated by AI evaluating outstanding backlog weights, due dates proximity, and deadline congestion to assess overall schedule safety.
2. **AI Instant Smart Capture**:
   Type conversational sentences (e.g. *"I have TCS interview tomorrow morning at 10 AM"*). LifeGuard AI instantly extracts the title, due date, time, estimated effort, risk score, and maps out a step-by-step preparation list.
3. **SOS Rescue Mode**:
   Feeling overwhelmed? Choose a crisis deadline or click "Rescue My Entire Day". Our AI executes a schedule triage to formulate a compression plan detailing what tasks to delay, what to skip entirely, and an hour-by-hour recovery timeline.
4. **Life Simulation Laboratory**:
   Play out procrastination scenarios before they occur. Select any pending obligation and a hypothetical postponement timeframe (e.g. *"Delay by 1 Week"*). AI models the downstream ripple effects, calculates the exact stability index drop, and designs a mitigation plan.
5. **Insights & Distribution Matrix**:
   Visual analytics powered by interactive **Recharts** charts. Audit total pending effort (hours) vs. completed effort, and view category distributions.
6. **Custom AI Agent Directives**:
   Incorporate custom guidelines into the AI's neural context (e.g., *"I work best in the evening"*, *"I am a college senior prepping for placement interviews"*).

---

## Tech Stack & Google Technologies

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide icons, Motion
- **Visual Analytics**: Recharts
- **Database**: Google Firebase Firestore (NoSQL collection synchronization)
- **Authentication**: Google Firebase Auth (Google Sign-In integration)
- **AI Engine**: Google Gemini API via official `@google/genai` TypeScript SDK (`gemini-2.5-flash` model)
- **Backend**: Express (Node.js Proxy routing for API protection and server-side static asset rendering)
- **Deployment**: Google Cloud Run containers

---

## 🚀 Hackathon Judges' Walkthrough Script

Evaluate the full MVP with these simple steps:

1. **Access Settings**:
   Navigate to the **Settings** page in the sidebar.
2. **Load Sandbox Data**:
   Click the **"Load Demo Commitments"** button. This instantly populates five highly congested obligations:
   - *DBMS Assignment* (Due tomorrow, 5 hours effort)
   - *TCS Placement Interview* (Due in 2 days, Critical priority)
   - *Electricity Bill* (Due tonight, Urgent high priority)
   - *Team Sync Meeting* (Due tonight, Medium priority)
   - *Hackathon MVP Submission* (Due in 3 days, 12 hours effort)
3. **Inspect Command Center**:
   Go to the **Dashboard** and click **"Sync Intelligence"**. Observe your calculated **Life Stability Index** dial and the customized **AI Daily Briefing** outline summarizing your immediate priorities.
4. **Run Simulation**:
   Go to **Life Simulation**. Select your *DBMS Assignment* and simulate delaying it by *1 week*. Observe the drop in your stability score and the listed list of downstream consequences.
5. **Execute Rescue Mode**:
   Go to **Rescue Mode**. Select the *TCS Final Placement Interview* or run a systemic *Rescue My Entire Day* triage. Inspect the revised hour-by-hour timeline and the lists of what to prioritize and what to safely skip.

---

## Local Development Setup

To run this full-stack application on your local workspace:

### 1. Configure Environment Variables
Create a `.env` file in the root directory:
```env
GEMINI_API_KEY="YOUR_GOOGLE_GEMINI_API_KEY"
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
The application will boot on `http://localhost:3000` with hot-reloading Vite middleware mounted inside the Node/Express server.

### 4. Build for Production
```bash
npm run build
npm start
```
This compiles the client-side bundle under `dist/` and compiles the backend typescript file into a optimized CommonJS file `dist/server.cjs` via `esbuild`.
