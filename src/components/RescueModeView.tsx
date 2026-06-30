import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  Flame,
  CheckCircle,
  AlertOctagon,
  RefreshCw,
  Skull,
  ShieldCheck,
  PlusCircle,
  CalendarDays,
  Play
} from 'lucide-react';
import { Commitment, RescuePlan } from '../types';

interface RescueModeViewProps {
  commitments: Commitment[];
  initialTargetId?: string;
}

export default function RescueModeView({ commitments, initialTargetId }: RescueModeViewProps) {
  const [selectedId, setSelectedId] = useState<string>(initialTargetId || '');
  const [plan, setPlan] = useState<RescuePlan | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pendingCommitments = commitments.filter(c => c.status === 'pending');

  const handleRescue = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/rescue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commitments,
          targetCommitmentId: selectedId || undefined
        })
      });

      if (!response.ok) {
        throw new Error('Rescue formulation failed');
      }

      const data = await response.json();
      setPlan(data);
    } catch (err: any) {
      console.error(err);
      setError('Could not formulate the Rescue Plan. Please verify API stability.');
    } finally {
      setLoading(false);
    }
  };

  // Run on initial load if we had a passed target
  useEffect(() => {
    if (initialTargetId) {
      setSelectedId(initialTargetId);
      handleRescue();
    }
  }, [initialTargetId]);

  return (
    <div className="space-y-8 pb-12">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-red-500/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-red-400 uppercase tracking-widest font-semibold">
            <LifeBuoy className="w-3.5 h-3.5 animate-pulse" />
            <span>Emergency Crisis Triage</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
            SOS Rescue Mode
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Feeling overwhelmed? Let AI run a schedule triage, identifying what to delay, skip, or compress to save your day.
          </p>
        </div>
        <div className="px-3 py-1 bg-red-950/20 text-red-400 text-xs font-mono rounded border border-red-500/20 uppercase font-semibold">
          SYSTEM HEALTH: TRIAGE ACTIVE
        </div>
      </div>

      {/* Selector Control */}
      <div className="p-6 rounded-2xl border border-red-500/10 bg-slate-900/30 backdrop-blur-md space-y-4">
        <h3 className="text-sm font-semibold text-slate-200">Initialize Rescue Sequence</h3>
        <p className="text-xs text-slate-400">Select a specific obligation causing anxiety, or run a holistic rescue for all pending items.</p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <select
            id="rescue-target-select"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={loading}
            className="flex-1 px-3 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-slate-300 focus:outline-none focus:border-red-500/30"
          >
            <option value="">🚨 Rescue My Entire Day (All Pending Items)</option>
            {pendingCommitments.map((c) => (
              <option key={c.id} value={c.id}>
                🎯 {c.title} (Due: {c.dueDate} | Effort: {c.estimatedEffort}h)
              </option>
            ))}
          </select>

          <button
            id="trigger-rescue-btn"
            onClick={handleRescue}
            disabled={loading}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Formulating Action Plan...</span>
              </>
            ) : (
              <>
                <Flame className="w-4 h-4 text-white" />
                <span>Formulate Rescue Plan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Rescue Plan Results Display */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-4 border border-red-500/10 rounded-2xl bg-slate-900/10">
          <RefreshCw className="w-10 h-10 text-red-500 animate-spin" />
          <p className="text-xs font-mono text-slate-400">Compiling 80/20 compression ratios and auditing time-blocks...</p>
        </div>
      ) : error ? (
        <div className="p-6 border border-red-500/30 bg-red-950/20 text-center rounded-2xl text-slate-300 text-xs">
          {error}
        </div>
      ) : plan ? (
        <div id="rescue-plan-results" className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Main Plan Column (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Overview & Core Strategy */}
            <div className="p-6 rounded-2xl border border-red-500/15 bg-red-950/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
              <h2 className="text-lg font-bold text-red-400 font-mono tracking-wide uppercase flex items-center gap-2">
                <Skull className="w-5 h-5 shrink-0" />
                <span>{plan.title}</span>
              </h2>
              <p className="text-sm text-slate-200 mt-3 leading-relaxed">
                {plan.emergencyPlan}
              </p>
              
              <div className="p-4 rounded-xl border border-red-500/10 bg-slate-950/60 mt-4">
                <h4 className="text-xs font-bold text-red-400 font-mono uppercase tracking-wider">⚡ Speed Completion Shortcut (80/20)</h4>
                <p className="text-xs text-slate-300 leading-relaxed mt-1">{plan.fastestCompletionStrategy}</p>
              </div>
            </div>

            {/* Revised Timeline Table */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30">
              <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-slate-400" />
                <span>Revised Crisis Execution Timeline</span>
              </h3>
              
              <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3 w-1/4">Timeblock / Phase</th>
                      <th className="px-4 py-3">Task Directive</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                    {plan.revisedTimeline && plan.revisedTimeline.length > 0 ? (
                      plan.revisedTimeline.map((item, i) => (
                        <tr key={i} className="hover:bg-slate-900/30">
                          <td className="px-4 py-3 font-semibold text-red-400">{item.time}</td>
                          <td className="px-4 py-3 text-slate-200">{item.task}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="px-4 py-4 text-center text-slate-500">No timeline elements generated.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Action lists & Improvements Column (Right 1 col) */}
          <div className="space-y-6">
            
            {/* Triage Lists */}
            <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
              
              {/* Do First */}
              <div>
                <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-wider mb-2">🚀 Do This in Next 15 Minutes</h4>
                <div className="space-y-2">
                  {plan.whatToDoFirst && plan.whatToDoFirst.length > 0 ? (
                    plan.whatToDoFirst.map((item, i) => (
                      <div key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-emerald-500 font-bold">▶</span>
                        <p>{item}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">Immediate focus set.</p>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-800 my-4" />

              {/* Skip */}
              <div>
                <h4 className="text-xs font-bold text-red-400 font-mono uppercase tracking-wider mb-2">🚫 What you must Skip / Drop</h4>
                <div className="space-y-2">
                  {plan.whatToSkip && plan.whatToSkip.length > 0 ? (
                    plan.whatToSkip.map((item, i) => (
                      <div key={i} className="text-xs text-slate-400 flex gap-2">
                        <span className="text-red-500 font-bold">✕</span>
                        <p className="line-through">{item}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">No items to skip.</p>
                  )}
                </div>
              </div>

            </div>

            {/* Expected Improvement */}
            <div className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-950/5 flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-wider">Anticipated Relief</h4>
                <p className="text-xs text-slate-300 leading-relaxed mt-2">
                  {plan.expectedImprovement}
                </p>
              </div>
              <p className="text-[10px] text-slate-500 mt-4 italic font-mono">
                Executing this reduces overall backlog risk by over 40%.
              </p>
            </div>

          </div>

        </div>
      ) : (
        /* Empty State */
        <div className="py-20 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/10 flex flex-col items-center justify-center gap-3">
          <AlertOctagon className="w-12 h-12 text-slate-600" />
          <div>
            <p className="text-slate-300 font-bold text-sm">Crisis Triage Center Ready</p>
            <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
              Select an outstanding commitment above or click 'Rescue My Entire Day' to formulate a stress-reduction timeline.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
