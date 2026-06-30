import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  AlertOctagon,
  CheckCircle2,
  Hourglass,
  ArrowRight,
  RefreshCw,
  Flame,
  Zap,
  ShieldCheck,
  CalendarDays,
  Activity,
  LifeBuoy
} from 'lucide-react';
import { Commitment, DailyBriefing } from '../types';

interface DashboardViewProps {
  commitments: Commitment[];
  onNavigate: (tabId: string) => void;
  onSetRescueTarget: (id: string) => void;
  onSetSimulateTarget: (id: string) => void;
}

export default function DashboardView({
  commitments,
  onNavigate,
  onSetRescueTarget,
  onSetSimulateTarget
}: DashboardViewProps) {
  const [briefing, setBriefing] = useState<DailyBriefing | null>(null);
  const [loadingBriefing, setLoadingBriefing] = useState<boolean>(false);
  const [errorBriefing, setErrorBriefing] = useState<string | null>(null);

  // Statistics
  const pendingCommitments = commitments.filter(c => c.status === 'pending');
  const completedCommitments = commitments.filter(c => c.status === 'completed');
  
  // High risk list
  const highRiskCommitments = pendingCommitments.filter(
    c => c.riskLevel === 'high' || c.riskLevel === 'critical' || (c.riskScore && c.riskScore >= 70)
  );

  // Find absolute highest risk commitment
  const highestRiskItem = [...pendingCommitments].sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0))[0];

  // Fetch AI Briefing
  const fetchBriefing = async (force = false) => {
    setLoadingBriefing(true);
    setErrorBriefing(null);
    try {
      const response = await fetch('/api/ai/briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commitments })
      });
      if (!response.ok) {
        throw new Error('Failed to fetch briefing');
      }
      const data = await response.json();
      setBriefing(data);
    } catch (err: any) {
      console.error(err);
      setErrorBriefing('Could not generate AI Daily Briefing. Please verify API configuration.');
    } finally {
      setLoadingBriefing(false);
    }
  };

  useEffect(() => {
    fetchBriefing();
  }, [commitments]);

  // Derive static stability info if briefing is not loaded yet
  const staticScore = commitments.length === 0 
    ? 100 
    : Math.max(10, Math.min(100, 100 - (pendingCommitments.length * 10) - (highRiskCommitments.length * 8)));
  
  const staticStatus = staticScore > 75 
    ? 'Stable' 
    : staticScore > 45 
      ? 'Warning' 
      : 'Critical';

  const stabilityScore = briefing ? briefing.stabilityIndex : staticScore;
  const stabilityStatus = briefing ? briefing.stabilityStatus : staticStatus;

  // Custom styling for status badge
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Stable':
        return { text: 'text-emerald-400', bg: 'bg-emerald-950/20 border-emerald-500/20', desc: 'Secure, low chance of missed targets' };
      case 'Warning':
        return { text: 'text-amber-400', bg: 'bg-amber-950/20 border-amber-500/20', desc: 'Slight congestion. Procrastination risks active' };
      case 'Critical':
        return { text: 'text-red-400', bg: 'bg-red-950/20 border-red-500/20', desc: 'High risk of commitment failures immediately' };
      default:
        return { text: 'text-blue-400', bg: 'bg-blue-950/20 border-blue-500/20', desc: 'Determining status...' };
    }
  };

  const statusStyle = getStatusStyle(stabilityStatus);

  // Sorting pending commitments by urgency (due date + priority)
  const sortedTimeline = [...pendingCommitments].sort((a, b) => {
    const dateA = new Date(`${a.dueDate}T${a.dueTime || '23:59'}`);
    const dateB = new Date(`${b.dueDate}T${b.dueTime || '23:59'}`);
    return dateA.getTime() - dateB.getTime();
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Top Welcome / Greeting */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-blue-400 uppercase tracking-widest font-semibold">
            <Activity className="w-3.5 h-3.5" />
            <span>AI Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
            Guardian Briefing
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time proactive prediction, risk modeling, and scheduling rescue plans.
          </p>
        </div>
        <button
          id="refresh-briefing-btn"
          onClick={() => fetchBriefing(true)}
          disabled={loadingBriefing}
          className="px-4 py-2 text-xs font-medium bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 rounded-xl flex items-center gap-2 text-slate-300 hover:text-white transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingBriefing ? 'animate-spin' : ''}`} />
          <span>Sync Intelligence</span>
        </button>
      </div>

      {/* Grid: Command Center Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Widget 1: Life Stability Index */}
        <div id="stability-index-card" className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between relative group hover:border-slate-700/60 transition duration-300">
          <div className="flex justify-between items-start">
            <h3 className="text-sm font-semibold text-slate-400">Life Stability Index</h3>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold border ${statusStyle.bg} ${statusStyle.text}`}>
              {stabilityStatus}
            </span>
          </div>

          <div className="flex items-center gap-6 my-5">
            {/* Circle Progress Bar */}
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  className="stroke-slate-800 fill-none"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  className={`fill-none stroke-current transition-all duration-1000 ${
                    stabilityStatus === 'Stable' 
                      ? 'text-emerald-500' 
                      : stabilityStatus === 'Warning' 
                        ? 'text-amber-500' 
                        : 'text-red-500'
                  }`}
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - stabilityScore / 100)}`}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-bold text-slate-100 font-mono">{stabilityScore}%</span>
                <span className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">Stability</span>
              </div>
            </div>

            <div className="flex-1 space-y-1">
              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                {statusStyle.desc}
              </p>
              <p className="text-[11px] text-slate-500 italic mt-1 line-clamp-2">
                {briefing?.stabilityReason || `Evaluated against ${pendingCommitments.length} pending obligations.`}
              </p>
            </div>
          </div>
          <div className="border-t border-slate-800/50 pt-3 flex justify-between text-[11px] font-mono text-slate-500">
            <span>Pending: {pendingCommitments.length} items</span>
            <span>Completed: {completedCommitments.length}</span>
          </div>
        </div>

        {/* Widget 2: Today's Mission & Action */}
        <div id="today-mission-card" className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between hover:border-slate-700/60 transition duration-300">
          <div>
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-semibold text-slate-400">Recommended Next Action</h3>
              <Zap className="w-4.5 h-4.5 text-blue-400" />
            </div>
            
            <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 my-3">
              <p className="text-xs text-blue-400 font-mono uppercase tracking-wider font-semibold">Immediate Priority</p>
              <p className="text-sm font-bold text-slate-200 mt-1 line-clamp-2 leading-snug">
                {briefing?.recommendedNextAction || (pendingCommitments[0] ? `Begin work on: ${pendingCommitments[0].title}` : "All commitments complete!")}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-slate-400 leading-relaxed italic">
              {briefing?.whyThisPlanWorks || "Planning ahead helps eliminate late stress peaks."}
            </p>
            <button
              onClick={() => onNavigate('commitments')}
              className="w-full py-2 px-4 bg-gradient-to-r from-blue-600/80 to-purple-600/80 hover:from-blue-600 hover:to-purple-600 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10"
            >
              <span>Manage Commitments</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Widget 3: Highest Active Risk */}
        <div id="highest-risk-card" className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between hover:border-slate-700/60 transition duration-300">
          <div>
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-semibold text-slate-400">Highest Predicted Risk</h3>
              <AlertOctagon className="w-4.5 h-4.5 text-red-400 animate-pulse" />
            </div>

            {highestRiskItem ? (
              <div className="my-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-mono">Item Name</span>
                  <span className="px-2 py-0.5 text-[9px] font-mono bg-red-950/30 text-red-400 rounded-full border border-red-500/20 font-semibold uppercase">
                    Risk Score: {highestRiskItem.riskScore || 85}%
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-200 truncate">{highestRiskItem.title}</p>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  Due in {Math.ceil((new Date(highestRiskItem.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days on {highestRiskItem.dueDate}. Priority is {highestRiskItem.priority}.
                </p>
              </div>
            ) : (
              <div className="my-8 flex flex-col items-center text-center">
                <ShieldCheck className="w-10 h-10 text-emerald-400" />
                <p className="text-xs text-slate-300 font-medium mt-2">No active risks detected</p>
                <p className="text-[10px] text-slate-500">All tasks are currently aligned on track.</p>
              </div>
            )}
          </div>

          <div>
            {highestRiskItem ? (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onSetRescueTarget(highestRiskItem.id);
                    onNavigate('rescue');
                  }}
                  className="flex-1 py-2 px-3 border border-red-500/20 hover:border-red-500/40 bg-red-950/10 hover:bg-red-950/20 text-red-400 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Rescue Now</span>
                </button>
                <button
                  onClick={() => {
                    onSetSimulateTarget(highestRiskItem.id);
                    onNavigate('simulate');
                  }}
                  className="flex-1 py-2 px-3 border border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950 text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition flex items-center justify-center"
                >
                  <span>Simulate Delay</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('commitments')}
                className="w-full py-2 px-4 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
              >
                Create New Commitment
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Main Content Layout: Two Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: AI Daily Briefing & Timeline */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* AI Daily Briefing Box */}
          <div id="briefing-section" className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-xl relative overflow-hidden">
            {/* Visual glow element */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-600/10 to-purple-600/10 blur-[80px] pointer-events-none" />

            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-blue-400 animate-pulse" />
                <h2 className="text-base font-bold text-slate-200">LifeGuard AI Daily Analysis</h2>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Autonomous Briefing v1.2</span>
            </div>

            {loadingBriefing ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                <p className="text-xs text-slate-400 font-mono">Evaluating priorities and calculating cognitive risk vectors...</p>
              </div>
            ) : errorBriefing ? (
              <div className="py-6 text-center text-slate-400 border border-slate-800/80 rounded-xl bg-slate-950/20 text-xs space-y-2">
                <p>{errorBriefing}</p>
                <button onClick={() => fetchBriefing()} className="text-blue-400 underline font-semibold">Retry Analysis</button>
              </div>
            ) : briefing ? (
              <div className="space-y-5 relative z-10">
                {/* Overall Situation paragraph */}
                <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {briefing.overallSituation}
                  </p>
                </div>

                {/* Grid items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Recommended advice */}
                  <div className="p-4 rounded-xl border border-slate-800/60 bg-slate-900/10">
                    <h4 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Rescue Advice</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {briefing.rescueAdvice}
                    </p>
                  </div>
                  {/* High risk items mapped */}
                  <div className="p-4 rounded-xl border border-slate-800/60 bg-slate-900/10">
                    <h4 className="text-xs font-bold text-red-400 font-mono uppercase tracking-wider flex items-center gap-1">
                      <Flame className="w-3 h-3" />
                      <span>Critical Risky Elements</span>
                    </h4>
                    <div className="mt-1.5 space-y-1.5">
                      {briefing.highRiskItems && briefing.highRiskItems.length > 0 ? (
                        briefing.highRiskItems.map((item, i) => (
                          <div key={i} className="text-xs text-slate-300 flex flex-col">
                            <span className="font-semibold text-slate-200">▪ {item.title}</span>
                            <span className="text-[10px] text-slate-500 pl-3 italic">{item.riskReason}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic">No significant risks identified.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <button
                  onClick={() => fetchBriefing()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl"
                >
                  Generate Daily Briefing
                </button>
              </div>
            )}
          </div>

          {/* Today's Timeline */}
          <div id="timeline-section" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4.5 h-4.5 text-slate-400" />
                <h2 className="text-base font-bold text-slate-200">Scheduled Priorities Timeline</h2>
              </div>
              <button
                onClick={() => onNavigate('commitments')}
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {sortedTimeline.length > 0 ? (
                sortedTimeline.slice(0, 4).map((commitment) => {
                  const daysLeft = Math.ceil((new Date(commitment.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return (
                    <div
                      key={commitment.id}
                      className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:border-slate-800/80 transition"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-[10px] font-mono rounded font-medium ${
                            commitment.priority === 'critical' ? 'bg-red-950/40 text-red-400 border border-red-500/20' :
                            commitment.priority === 'high' ? 'bg-amber-950/30 text-amber-400 border border-amber-500/20' :
                            commitment.priority === 'medium' ? 'bg-blue-950/30 text-blue-400 border border-blue-500/10' :
                            'bg-slate-950/40 text-slate-400 border border-slate-800'
                          }`}>
                            {commitment.priority}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 capitalize">{commitment.type}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-200 mt-1">{commitment.title}</h4>
                      </div>

                      <div className="flex items-center gap-4 text-right">
                        <div>
                          <p className="text-xs text-slate-400 font-mono">{commitment.dueDate} {commitment.dueTime || ''}</p>
                          <p className={`text-[10px] font-semibold font-mono ${
                            daysLeft <= 1 ? 'text-red-400 animate-pulse' : daysLeft <= 3 ? 'text-amber-400' : 'text-slate-500'
                          }`}>
                            {daysLeft <= 0 ? 'Due today/overdue' : `Due in ${daysLeft}d`}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            onSetRescueTarget(commitment.id);
                            onNavigate('rescue');
                          }}
                          className="p-2 rounded-lg border border-slate-800 hover:border-red-500/20 hover:bg-red-950/20 text-slate-400 hover:text-red-400 transition"
                          title="Generate Rescue Plan"
                        >
                          <LifeBuoy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/10 text-slate-500 text-xs">
                  No pending commitments. Use AI Smart Capture to import your obligations!
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right 1 Column: Mini Features, Rescue, & Simulation Quick Access */}
        <div className="space-y-6">
          
          {/* Quick Access: SOS Rescue Mode */}
          <div className="p-6 rounded-2xl border border-red-500/20 bg-[#160b0f]/50 backdrop-blur-md relative overflow-hidden flex flex-col justify-between h-[210px] group">
            <div className="absolute top-[-30%] right-[-10%] w-40 h-40 bg-red-600/10 rounded-full blur-2xl pointer-events-none group-hover:bg-red-600/15 transition-all" />
            
            <div>
              <div className="w-10 h-10 rounded-xl bg-red-950/50 border border-red-500/30 flex items-center justify-center text-red-400 mb-4">
                <LifeBuoy className="w-5 h-5 animate-spin-slow" />
              </div>
              <h3 className="text-base font-bold text-slate-200">SOS Rescue Mode</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Triage your workload now. Let AI formulate an hour-by-hour action strategy detailing what to drop and what to complete first.
              </p>
            </div>

            <button
              onClick={() => {
                onSetRescueTarget(""); // Clean global day rescue
                onNavigate('rescue');
              }}
              className="mt-4 w-full py-2.5 bg-red-900/80 hover:bg-red-800 text-white font-semibold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-lg shadow-red-950/20"
            >
              <span>Activate Rescue Triage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Access: Life Delay Simulator */}
          <div className="p-6 rounded-2xl border border-indigo-500/20 bg-[#0d0c1b]/50 backdrop-blur-md relative overflow-hidden flex flex-col justify-between h-[210px] group">
            <div className="absolute top-[-30%] right-[-10%] w-40 h-40 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none group-hover:bg-indigo-600/15 transition-all" />

            <div>
              <div className="w-10 h-10 rounded-xl bg-indigo-950/50 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-200">Life Simulator</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                What are the ripple effects of delaying that critical exam or interview? Simulate future outcomes before postponing.
              </p>
            </div>

            <button
              onClick={() => onNavigate('simulate')}
              className="mt-4 w-full py-2.5 bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/30 text-indigo-300 font-semibold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-950/20"
            >
              <span>Launch Simulator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Core App stats brief */}
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/10">
            <h4 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider mb-2">Platform Metrics</h4>
            <div className="space-y-1.5 text-xs text-slate-400 font-mono">
              <div className="flex justify-between">
                <span>Active Commitments:</span>
                <span className="text-slate-200">{pendingCommitments.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Completed Tasks:</span>
                <span className="text-emerald-400">{completedCommitments.length}</span>
              </div>
              <div className="flex justify-between">
                <span>High-Risk Vectors:</span>
                <span className="text-red-400">{highRiskCommitments.length}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
