import React, { useState } from 'react';
import {
  Settings,
  Sparkles,
  Database,
  Trash2,
  CheckCircle,
  HelpCircle,
  Cpu,
  User,
  ShieldAlert,
  RefreshCw
} from 'lucide-react';

interface SettingsViewProps {
  onLoadDemo: () => Promise<void>;
  onClearData: () => Promise<void>;
  customDirectives: string;
  onSaveDirectives: (directives: string) => Promise<void>;
}

export default function SettingsView({
  onLoadDemo,
  onClearData,
  customDirectives,
  onSaveDirectives
}: SettingsViewProps) {
  const [directives, setDirectives] = useState<string>(customDirectives);
  const [savingDirectives, setSavingDirectives] = useState<boolean>(false);
  const [directivesFeedback, setDirectivesFeedback] = useState<string | null>(null);
  const [loadingDemo, setLoadingDemo] = useState<boolean>(false);
  const [demoFeedback, setDemoFeedback] = useState<string | null>(null);

  const handleSaveDirectives = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDirectives(true);
    setDirectivesFeedback(null);
    try {
      await onSaveDirectives(directives);
      setDirectivesFeedback("AI Directives successfully synchronized.");
      setTimeout(() => setDirectivesFeedback(null), 3000);
    } catch (err) {
      console.error(err);
      setDirectivesFeedback("Failed to save directives.");
    } finally {
      setSavingDirectives(false);
    }
  };

  const handleLoadDemo = async () => {
    setLoadingDemo(true);
    setDemoFeedback(null);
    try {
      await onLoadDemo();
      setDemoFeedback("Demo Commitments populated successfully!");
      setTimeout(() => setDemoFeedback(null), 3000);
    } catch (err) {
      console.error(err);
      setDemoFeedback("Failed to load demo commitments.");
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800/60 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">Control Panel</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Configure autonomous agent instructions, populate sandbox demo records, and manage profile security databases.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: AI Custom Instructions & Database Toggles */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* AI Directives */}
          <form id="ai-directives-form" onSubmit={handleSaveDirectives} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Custom AI Agent Directives</h3>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono">Custom instructions injected into neural briefing context.</p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-slate-400">Directives & Context Guidelines</label>
              <textarea
                id="directives-textarea"
                rows={4}
                value={directives}
                onChange={(e) => setDirectives(e.target.value)}
                placeholder="e.g. 'I am a computer science student prepping for placements.', 'I am extremely busy on weekends.', 'Prefer evening timeblocks for high effort assignments.'"
                className="w-full p-4 text-xs sm:text-sm rounded-xl border border-slate-800 bg-slate-950 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500/40 leading-relaxed font-mono"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-slate-500 italic">Directives apply to daily briefings and adviser chat instantly.</span>
              <button
                id="save-directives-btn"
                type="submit"
                disabled={savingDirectives}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl transition"
              >
                {savingDirectives ? "Syncing..." : "Save Directives"}
              </button>
            </div>

            {directivesFeedback && (
              <p className="text-xs text-purple-400 font-mono mt-2">
                ✓ {directivesFeedback}
              </p>
            )}
          </form>

          {/* Sandbox & Database Controls */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Database className="w-5 h-5 text-blue-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Hackathon Sandbox Controls</h3>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono">Simulate real-life loads instantly for judging evaluations.</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              To speed up evaluation of **LifeGuard AI's** predictive risk modeling, Life Stability indices, Rescue Mode schedules, and delay simulators, load the standard problem scenario database.
            </p>

            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-300">Default MVP Demo Obligations</span>
                <p className="text-[10px] text-slate-500 font-mono">DBMS (Assignment), TCS (Interview), Electricity Bill, Hackathon Subm, Team Meeting.</p>
              </div>
              <button
                id="load-demo-btn"
                onClick={handleLoadDemo}
                disabled={loadingDemo}
                className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl transition shrink-0 shadow-lg shadow-blue-500/10 flex items-center gap-2"
              >
                {loadingDemo ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Cpu className="w-3.5 h-3.5" />
                )}
                <span>Load Demo Commitments</span>
              </button>
            </div>

            {demoFeedback && (
              <p className="text-xs text-emerald-400 font-mono">
                ✓ {demoFeedback}
              </p>
            )}

            <div className="pt-4 flex justify-between items-center border-t border-slate-800/60">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-red-400">Destructive Database Clear</span>
                <p className="text-[10px] text-slate-500">Permanently delete all active records to start fresh.</p>
              </div>
              <button
                id="clear-db-btn"
                onClick={onClearData}
                className="px-3 py-1.5 border border-red-500/20 hover:border-red-500/40 bg-red-950/10 hover:bg-red-950/20 text-red-400 text-xs font-semibold rounded-xl transition"
              >
                Clear Database
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Platform Metadata & Judges' Cheatsheet */}
        <div className="space-y-6">
          
          {/* Profile overview */}
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-blue-400" />
              <span>Identity Audit</span>
            </h4>
            <div className="space-y-1.5 text-xs text-slate-400 font-mono">
              <div className="flex justify-between">
                <span>Deployment Engine:</span>
                <span className="text-slate-300">Cloud Run</span>
              </div>
              <div className="flex justify-between">
                <span>Database Client:</span>
                <span className="text-slate-300">Firestore v9</span>
              </div>
              <div className="flex justify-between">
                <span>Intelligence Module:</span>
                <span className="text-purple-400">Gemini 2.5</span>
              </div>
            </div>
          </div>

          {/* Judges guide */}
          <div className="p-6 rounded-2xl border border-amber-500/15 bg-amber-950/5 space-y-4">
            <h4 className="text-xs font-bold text-amber-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Judges Guide MVP Scenario</span>
            </h4>
            
            <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
              To evaluate **Problem Statement 1: The Last-Minute Life Saver**, we suggest the following script:
            </p>

            <ol className="list-decimal pl-4 text-[11px] text-slate-400 space-y-2 font-mono leading-relaxed">
              <li>Click **Load Demo Commitments** on this page.</li>
              <li>Go to **Dashboard** and look at the **Life Stability Index** score card and the **AI Daily Briefing**.</li>
              <li>Go to **Rescue Mode** to see an immediate triage timetable generated for your crisis day.</li>
              <li>Go to **Life Simulation** to model the catastrophic outcomes if you procrastinate on your DBMS Assignment or TCS Interview.</li>
            </ol>
          </div>

        </div>

      </div>
    </div>
  );
}
