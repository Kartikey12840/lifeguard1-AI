import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google Gen AI
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Helper function to call Gemini and return JSON
async function generateJSON(prompt: string, fallbackJson: any) {
  if (!ai) {
    console.warn("GEMINI_API_KEY is missing. Using smart fallback.");
    return fallbackJson;
  }
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });
    const text = response.text || '';
    return JSON.parse(text);
  } catch (err) {
    console.error("Gemini API call failed:", err);
    return fallbackJson;
  }
}

// 1. AI Daily Briefing Endpoint
app.post('/api/ai/briefing', async (req, res) => {
  const { commitments } = req.body;
  
  const pending = (commitments || []).filter((c: any) => c.status === 'pending');
  const totalPending = pending.length;
  
  const fallback = {
    overallSituation: "Your schedule is currently standard. Keep an eye on upcoming tasks.",
    stabilityIndex: Math.max(20, 100 - (totalPending * 12)),
    stabilityStatus: totalPending > 5 ? "Critical" : totalPending > 3 ? "Warning" : "Stable",
    stabilityReason: `You have ${totalPending} pending commitments. Let's get these completed to raise your index.`,
    topPriority: pending[0]?.title || "None",
    highRiskItems: pending.slice(0, 2).map((c: any) => ({
      commitmentId: c.id,
      title: c.title,
      riskReason: `Due on ${c.dueDate}. Prioritize this immediately.`
    })),
    recommendedNextAction: pending[0] ? `Start working on "${pending[0].title}"` : "Add your first commitment or enjoy your free time!",
    rescueAdvice: "Break large commitments into 20-minute micro-tasks to defeat procrastination.",
    whyThisPlanWorks: "By tackling the highest impact item first, you create positive momentum and lower cognitive load."
  };

  if (!commitments || commitments.length === 0) {
    return res.json({
      overallSituation: "You have no active commitments! Your life is a blank slate. Use AI Smart Capture to get started.",
      stabilityIndex: 100,
      stabilityStatus: "Stable",
      stabilityReason: "No outstanding commitments mean absolute freedom and zero overdue risks.",
      topPriority: "Add your commitments",
      highRiskItems: [],
      recommendedNextAction: "Add your deadlines, exams, or bills to begin tracking.",
      rescueAdvice: "Stay proactive by listing goals early.",
      whyThisPlanWorks: "Planning ahead is the ultimate shield against last-minute chaos."
    });
  }

  const prompt = `
  You are LifeGuard AI, an autonomous, highly proactive, empathetic but realistic life management companion.
  Analyze the following list of active/completed commitments for a student or professional:
  ${JSON.stringify(commitments)}
  
  Calculate a "Life Stability Index" (0-100) based on:
  - Overdue items (relative to current date 2026-06-29)
  - Critical priority items due soon
  - Overall workload (estimated effort of pending items)
  - Closeness of deadlines
  
  Provide a comprehensive and highly custom briefing in JSON format. Do not return any other text, only parseable JSON matching this schema:
  {
    "overallSituation": "Summary of user's overall schedule stability and active risks (explain who is in trouble or doing great)",
    "stabilityIndex": 85, // Integer between 0 and 100
    "stabilityStatus": "Stable", // must be exactly "Stable", "Warning", or "Critical"
    "stabilityReason": "Clear, objective explanation of how this index was computed",
    "topPriority": "The absolute most urgent/critical commitment title that needs immediate action",
    "highRiskItems": [
      { "commitmentId": "id-of-commitment", "title": "commitment-title", "riskReason": "concise reason why this is an active risk" }
    ],
    "recommendedNextAction": "A specific, immediate, actionable next step for the user to execute",
    "rescueAdvice": "A tactical micro-advice or psychology hack to handle overwhelm or recover",
    "whyThisPlanWorks": "Practical reasoning explaining why this advice and next action is optimal"
  }
  
  Current Date context: 2026-06-29.
  `;

  const result = await generateJSON(prompt, fallback);
  res.json(result);
});

// 2. AI Smart Capture Endpoint
app.post('/api/ai/smart-capture', async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "No text provided" });
  }

  const fallback = {
    title: text.substring(0, 50),
    type: "commitment",
    priority: "medium",
    dueDate: "2026-06-30",
    dueTime: "12:00",
    estimatedEffort: 2,
    description: `Extracted from: "${text}"`,
    riskLevel: "medium",
    riskScore: 50,
    preparationSteps: ["Get started on this item", "Review details"],
    reminderSuggestions: ["Complete this today to stay on track."]
  };

  const prompt = `
  You are LifeGuard AI, an expert agentic parser. Extract details from this natural language input representing a commitment, deadline, meeting, bill, or event:
  "${text}"
  
  Current reference date: Monday, June 29, 2026.
  Use this to correctly resolve relative terms like:
  - "tomorrow" -> 2026-06-30
  - "this Friday" -> 2026-07-03
  - "in 2 days" -> 2026-07-01
  - "tonight" or "today" -> 2026-06-29
  
  Map types to: 'assignment' | 'deadline' | 'interview' | 'meeting' | 'bill' | 'exam' | 'goal' | 'commitment'
  Map priorities to: 'low' | 'medium' | 'high' | 'critical'
  
  Respond ONLY with a JSON object matching this schema (do not include markdown wrapping other than raw json):
  {
    "title": "Clean concise title",
    "type": "assignment/deadline/interview/meeting/bill/exam/goal/commitment",
    "priority": "low/medium/high/critical",
    "dueDate": "YYYY-MM-DD",
    "dueTime": "HH:MM", // 24hr format, default to "17:00" if afternoon/evening is implied or "09:00" if morning, or "" if not specified
    "estimatedEffort": 3, // Estimated hours to complete as a number, be realistic based on the type
    "description": "Short description of what needs to be done",
    "riskLevel": "low/medium/high/critical",
    "riskScore": 65, // 0 to 100 risk score
    "preparationSteps": ["Step 1", "Step 2", "Step 3"], // Practical step-by-step checklist to prepare
    "reminderSuggestions": ["A customized, smart proactive reminder advice for the user"]
  }
  `;

  const result = await generateJSON(prompt, fallback);
  res.json(result);
});

// 3. AI Rescue Mode Endpoint
app.post('/api/ai/rescue', async (req, res) => {
  const { commitments, targetCommitmentId } = req.body;
  
  const target = targetCommitmentId 
    ? (commitments || []).find((c: any) => c.id === targetCommitmentId)
    : null;
    
  const fallback = {
    title: target ? `Emergency Rescue Plan: ${target.title}` : "System-Wide Day Rescue Plan",
    emergencyPlan: target 
      ? `This is your specialized recovery strategy to rescue the commitment "${target.title}".`
      : "You have requested a systemic rescue of your current schedule. We will compress your tasks and focus strictly on high-impact wins.",
    fastestCompletionStrategy: "Use the 80/20 rule: Identify the core 20% of the work that yields 80% of the results and do that first. Avoid over-polishing.",
    whatToSkip: [
      "Secondary research and non-essential styling",
      "Minor email organization",
      "Social media and unscheduled check-ins"
    ],
    whatToDoFirst: [
      "Open the core workspace file and write down the bare minimum outline.",
      "Set a timer for 25 minutes (Pomodoro technique) to build momentum.",
      "Ask a peer or manager for clarification immediately if blocked."
    ],
    revisedTimeline: [
      { time: "Next 1 Hour", task: "Intense, distraction-free work on the most complex segment." },
      { time: "Hour 2", task: "Review and fix critical bugs or errors. Assemble MVP draft." },
      { time: "Hour 3", task: "Final polish, test, and ship/submit." }
    ],
    expectedImprovement: "Reduces anxiety by 70% and raises your Life Stability Index by 15-20 points upon immediate execution."
  };

  const prompt = `
  You are LifeGuard AI, executing emergency RESCUE MODE.
  ${target 
    ? `The user is in a crisis/behind on this specific commitment: ${JSON.stringify(target)}` 
    : `The user clicked "Rescue My Day" to get an emergency timeline. Here are their pending commitments: ${JSON.stringify((commitments || []).filter((c: any) => c.status === 'pending'))}`}
  
  Provide a realistic, strict, step-by-step emergency rescue strategy.
  Respond ONLY with a JSON object matching this schema:
  {
    "title": "Title of the rescue plan",
    "emergencyPlan": "A brief empathetic but highly commanding overview of the emergency rescue plan",
    "fastestCompletionStrategy": "Specific action hack, workaround, or shortcut to complete this quickly",
    "whatToSkip": ["low-priority items, styling, overthinking, or tasks that can be safely ignored/delayed"],
    "whatToDoFirst": ["the absolute first 2-3 concrete steps to do in the next 15 minutes to break paralysis"],
    "revisedTimeline": [
      { "time": "Time or Interval (e.g., 'First 30 Mins')", "task": "A highly precise, single-minded task to complete" }
    ],
    "expectedImprovement": "Explain exactly how executing this will restore peace of mind and improve their Life Stability Index"
  }
  `;

  const result = await generateJSON(prompt, fallback);
  res.json(result);
});

// 4. AI Simulate Delay Endpoint
app.post('/api/ai/simulate', async (req, res) => {
  const { commitment, delayAmount, currentStability } = req.body;
  if (!commitment) {
    return res.status(400).json({ error: "No commitment provided" });
  }

  const fallback = {
    commitmentId: commitment.id,
    title: commitment.title,
    delayAmount: delayAmount || "1 day",
    stabilityBefore: currentStability || 80,
    stabilityAfter: Math.max(10, (currentStability || 80) - 15),
    riskIncrease: 15,
    consequences: [
      `Missed timeline for "${commitment.title}", piling workload onto future days.`,
      "Increased baseline anxiety and reduced buffer time for subsequent deadlines.",
      "Potential penalty, late fee, or loss of trust from stakeholders."
    ],
    recoveryPlan: "Set a hard, unmovable deadline for the delayed date. Create a 30-minute block tonight to complete at least 15% of the preparation so you don't start from scratch."
  };

  const prompt = `
  You are LifeGuard AI. The user is larping or contemplating delaying a commitment.
  They want to know: "What happens if I skip or delay this commitment?"
  
  Commitment details:
  ${JSON.stringify(commitment)}
  
  Delay Amount: ${delayAmount}
  Current Life Stability Index: ${currentStability || 80}
  
  Run a cognitive simulation of this delay. Be honest, direct, and expose the ripple effect of procrastination.
  Respond ONLY with a JSON object matching this schema:
  {
    "commitmentId": "${commitment.id}",
    "title": "${commitment.title}",
    "delayAmount": "${delayAmount}",
    "stabilityBefore": ${currentStability || 80},
    "stabilityAfter": 65, // MUST be a calculated lower number representing the drop in stability
    "riskIncrease": 15, // The delta score (positive integer, e.g. 15 or 20)
    "consequences": [
      "First direct negative impact or chain reaction (be highly specific to the item type)",
      "Second consequence, e.g. stress accumulation, compound deadline crashes",
      "Third consequence, e.g. reputational risk, late fee, or grades penalty"
    ],
    "recoveryPlan": "A highly tactical, strict recovery plan outlining exactly how to complete it if they choose to accept this delay"
  }
  `;

  const result = await generateJSON(prompt, fallback);
  res.json(result);
});

// 5. AI Chat / Advisory Endpoint
app.post('/api/ai/chat', async (req, res) => {
  const { message, history, commitments } = req.body;
  if (!message) {
    return res.status(400).json({ error: "No message provided" });
  }

  const pendingList = (commitments || []).filter((c: any) => c.status === 'pending');

  const fallback = {
    reply: `I received your message: "${message}". Looking at your ${pendingList.length} pending commitments, my recommendation is to stay focused on upcoming deadlines. If you are feeling stuck, open 'Rescue Mode' at the top to break down your highest priority item.`
  };

  if (!ai) {
    return res.json(fallback);
  }

  try {
    const prompt = `
    You are LifeGuard AI, an autonomous, highly tactical, empathetic but extremely realistic scheduler safety guardian.
    You are having an interactive conversational advisory session with the user.
    
    The user is asking: "${message}"
    
    Their current active obligations in their scheduler:
    ${JSON.stringify(pendingList)}
    
    Provide a highly specific, customized, and direct scheduling response. 
    Analyze their priorities, warn them of scheduling risks, offer Pomodoro/time-boxing ideas, or design a quick plan if requested.
    Keep the reply direct, helpful, and concise (under 180 words) while preserving extreme practical depth. 
    Respond with a raw JSON object matching this schema (no markdown wrapping other than raw json):
    {
      "reply": "The conversational markdown-formatted advice or response text"
    }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text || '';
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (err) {
    console.error("AI Chat failed:", err);
    res.json(fallback);
  }
});


// Serve static frontend or use Vite middleware
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Running in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log("Running in production mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LifeGuard AI Server running on http://localhost:${PORT}`);
  });
}

setupServer();
