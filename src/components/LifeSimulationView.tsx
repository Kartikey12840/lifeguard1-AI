import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  RefreshCw,
  TrendingDown,
  AlertOctagon,
  ShieldCheck,
  Zap,
  Play,
  Flame
} from 'lucide-react';
import { Commitment, SimulationResult } from '../types';

interface LifeSimulationViewProps {
  commitments: Commitment[];
  initialTargetId?: string;
}

export default function LifeSimulationView({ commitments, initialTargetId }: LifeSimulationViewProps) {
  const [selectedId, setSelectedId] = useState<string>(initialTargetId || '');
  const [delayAmount, setDelayAmount] = useState<string>('3 days');
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pendingCommitments = commitments.filter(c => c.status === 'pending');

  const handleSimulate = async () => {
    if (!selectedId) return;
    setLoading(true);
    setError(null);
    try {
      const commitment = commitments.find(c => c.id === selectedId);
      
      // Calculate current mock stability
      const currentStability = commitments.length === 0 
        ? 100 
        : Math.max(10, Math.min(100, 100 - (pendingCommitments.length * 10)));

      const response = await fetch('/api/ai/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commitment,
          delayAmount,
          currentStability
        })
      });

      if (!response.ok) {
        throw new Error('Simulation failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError('Could not compile simulation outcome. Verify server status.');
    } finally {
      setLoading(false);
    }
  };

  // Run on initial load if we had a passed target
  useEffect(() => {
    if (initialTargetId) {
      setSelectedId(initialTargetId);
      // Wait slightly to let state catch up
      const t = setTimeout(() => {
        handleSimulate();
      }, 200);
      return () => clearTimeout(t);
    }
  }, [initialTargetId]);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-500/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 uppercase tracking-widest font-semibold">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Schedule Postponement Lab</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
            Life Simulation Lab
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Proactively simulate the "ripple effect" of postponing your commitments. Analyze stability drops and map out defensive recovery.
          </p>
        </div>
        <div className="px-3 py-1 bg-indigo-950/20 text-indigo-400 text-xs font-mono rounded border border-indigo-500/20 uppercase font-semibold">
          SIMULATION STATUS: ONLINE
        </div>
      </div>

      {/* Simulator Inputs Card */}
      <div className="p-6 rounded-2xl border border-indigo-500/10 bg-slate-900/30 backdrop-blur-md space-y-4">
        <h3 className="text-sm font-semibold text-slate-200">Set Up Hypothetical Postponement</h3>
        <p className="text-xs text-slate-400">Select an active obligation and determine the delay amount. Our AI will project the fallout.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono text-slate-500">Active Obligation *</label>
            <select
              id="simulate-target-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={loading}
              className="px-3 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-slate-300 focus:outline-none focus:border-indigo-500/30"
            >
              <option value="">Select an obligation to delay...</option>
              {pendingCommitments.map((c) => (
                <option key={c.id} value={c.id}>
                  🎯 {c.title} (Due: {c.dueDate} | Effort: {c.estimatedEffort}h)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono text-slate-500">Delay Amount</label>
            <select
              id="simulate-delay-select"
              value={delayAmount}
              onChange={(e) => setDelayAmount(e.target.value)}
              disabled={loading}
              className="px-3 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-950 text-slate-300 focus:outline-none focus:border-indigo-500/30"
            >
              <option value="1 day">1 Day</option>
              <option value="3 days">3 Days</option>
              <option value="1 week">1 Week</option>
              <option value="2 weeks">2 Weeks</option>
              <option value="Indefinitely">Indefinitely</option>
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <button
              id="trigger-simulation-btn"
              onClick={handleSimulate}
              disabled={loading || !selectedId}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Projecting Outcomes...</span>
                </>
              ) : (
                <>
                  <FlaskConical className="w-4 h-4 text-white" />
                  <span>Simulate Delay Outcomes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Simulation Results Display */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-4 border border-indigo-500/10 rounded-2xl bg-slate-900/10">
          <RefreshCw className="w-10 h-10 text-indigo-400 animate-spin" />
          <p className="text-xs font-mono text-slate-400">Compiling risk propagation charts and generating fallout analysis...</p>
        </div>
      ) : error ? (
        <div className="p-6 border border-indigo-500/30 bg-indigo-950/20 text-center rounded-2xl text-slate-300 text-xs">
          {error}
        </div>
      ) : result ? (
        <div id="simulation-results-display" className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Main simulation metrics (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* stability delta visualizer */}
            <div className="p-6 rounded-2xl border border-indigo-500/15 bg-slate-950/40 space-y-6">
              <h3 className="text-sm font-bold text-slate-200">Stability Projection Comparison</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                {/* Before */}
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 flex flex-col justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">Current Stability</span>
                  <span className="text-3xl font-extrabold text-emerald-400 font-mono mt-2">{result.stabilityBefore}%</span>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3">
                    <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: `${result.stabilityBefore}%` }}></div>
                  </div>
                </div>

                {/* After */}
                <div className="p-4 rounded-xl border border-red-500/20 bg-red-950/5 flex flex-col justify-between relative">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>Projected Stability</span>
                  </span>
                  <span className="text-3xl font-extrabold text-red-500 font-mono mt-2">{result.stabilityAfter}%</span>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3">
                    <div className="bg-red-500 h-1.5 rounded-full animate-pulse" style={{ width: `${result.stabilityAfter}%` }}></div>
                  </div>
                  <span className="absolute top-2 right-2 text-[10px] font-mono bg-red-950 text-red-400 px-1.5 py-0.5 rounded border border-red-500/20 font-bold uppercase">
                    -{result.riskIncrease} points
                  </span>
                </div>
              </div>
            </div>

            {/* Delay fallout card */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30">
              <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-1.5">
                <AlertOctagon className="w-4.5 h-4.5 text-red-400" />
                <span>Predicted Chain Reaction Fallouts</span>
              </h3>
              
              <div className="space-y-3">
                {result.consequences && result.consequences.length > 0 ? (
                  result.consequences.map((item, i) => (
                    <div key={i} className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 text-xs text-slate-300 flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-md bg-red-950 text-red-400 flex items-center justify-center font-bold text-[10px] shrink-0 font-mono">
                        {i + 1}
                      </span>
                      <p className="leading-relaxed">{item}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic">No fallback scenarios found.</p>
                )}
              </div>
            </div>

          </div>

          {/* Recovery path (Right 1 col) */}
          <div className="space-y-6">
            
            {/* Mitigation / Recovery Path */}
            <div className="p-6 rounded-2xl border border-indigo-500/15 bg-indigo-950/5 flex flex-col justify-between min-h-[300px]">
              <div>
                <div className="w-9 h-9 rounded-xl bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider">AI Mitigation Action Blueprint</h4>
                <p className="text-xs text-slate-200 leading-relaxed mt-3">
                  {result.recoveryPlan}
                </p>
              </div>

              <div className="mt-6 p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 text-[10px] text-slate-400 font-mono leading-relaxed">
                📢 Warning: Delaying critical items can trigger compound deadline crashes on subsequent commitments. Use with caution.
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* Empty State */
        <div className="py-20 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/10 flex flex-col items-center justify-center gap-3">
          <FlaskConical className="w-12 h-12 text-slate-600" />
          <div>
            <p className="text-slate-300 font-bold text-sm">Simulation Laboratory Ready</p>
            <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
              Select an outstanding commitment above and set a hypothetical delay to calculate the compounding risk profile.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
