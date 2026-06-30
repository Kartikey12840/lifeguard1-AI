import React from 'react';
import {
  TrendingUp,
  BarChart2,
  PieChart as PieIcon,
  Flame,
  ShieldCheck,
  Calendar,
  Layers,
  Hourglass
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid
} from 'recharts';
import { Commitment } from '../types';

interface InsightsViewProps {
  commitments: Commitment[];
}

export default function InsightsView({ commitments }: InsightsViewProps) {
  const pending = commitments.filter(c => c.status === 'pending');
  const completed = commitments.filter(c => c.status === 'completed');

  // 1. Priority Breakdown Data
  const priorities = ['low', 'medium', 'high', 'critical'];
  const priorityData = priorities.map(p => {
    return {
      name: p.toUpperCase(),
      pending: pending.filter(c => c.priority === p).length,
      completed: completed.filter(c => c.priority === p).length
    };
  });

  // 2. Type Breakdown Data
  const types = ['assignment', 'deadline', 'interview', 'meeting', 'bill', 'exam', 'goal', 'commitment'];
  const typeData = types.map(t => {
    return {
      name: t.charAt(0).toUpperCase() + t.slice(1),
      count: commitments.filter(c => c.type === t).length
    };
  }).filter(t => t.count > 0);

  // 3. Workload Analytics
  const pendingEffort = pending.reduce((sum, c) => sum + (c.estimatedEffort || 0), 0);
  const completedEffort = completed.reduce((sum, c) => sum + (c.estimatedEffort || 0), 0);
  
  const workloadData = [
    { name: 'Pending Effort', hours: pendingEffort, fill: '#3b82f6' },
    { name: 'Completed Effort', hours: completedEffort, fill: '#10b981' }
  ];

  // Colors
  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#6366f1', '#14b8a6'];
  const PRIORITY_COLORS = {
    LOW: '#64748b',
    MEDIUM: '#3b82f6',
    HIGH: '#f59e0b',
    CRITICAL: '#ef4444'
  };

  // Derive stability
  const staticScore = commitments.length === 0 
    ? 100 
    : Math.max(10, Math.min(100, 100 - (pending.length * 10)));

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Schedule Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
            Life Guard Insights
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            A comprehensive look at your work distribution, active effort backlog, and risk allocation metrics.
          </p>
        </div>
        <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/40 font-mono text-xs flex items-center gap-2">
          <span>Overall Health:</span>
          <span className={`font-bold ${staticScore > 75 ? 'text-emerald-400' : staticScore > 45 ? 'text-amber-400' : 'text-red-400'}`}>
            {staticScore}% Stability
          </span>
        </div>
      </div>

      {commitments.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Card 1: Workload Effort (Hours) */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Hourglass className="w-4.5 h-4.5 text-blue-400" />
                <span>Workload Audit (Effort Hours)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Visualizing required estimated preparation hours vs. completed work.</p>
            </div>

            <div className="h-64 my-4 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workloadData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                  />
                  <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
                    {workloadData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 flex justify-between text-xs font-mono text-slate-400">
              <div>
                <span>Effort Pending: </span>
                <span className="font-bold text-blue-400">{pendingEffort} hours</span>
              </div>
              <div>
                <span>Completed: </span>
                <span className="font-bold text-emerald-400">{completedEffort} hours</span>
              </div>
            </div>
          </div>

          {/* Card 2: Priority Grid Breakdown */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <BarChart2 className="w-4.5 h-4.5 text-purple-400" />
                <span>Obligations By Priority</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Breakdown of pending vs completed tasks across low to critical spectrums.</p>
            </div>

            <div className="h-64 my-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                  <Bar dataKey="pending" name="Pending" stackId="a" fill="#3b82f6" />
                  <Bar dataKey="completed" name="Completed" stackId="a" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Card 3: Commitment Type Distribution */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <PieIcon className="w-4.5 h-4.5 text-indigo-400" />
                <span>Type Category Distribution</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Understand what dominates your current schedule focus.</p>
            </div>

            {typeData.length > 0 ? (
              <div className="h-64 my-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="w-full sm:w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={typeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                      >
                        {typeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="w-full sm:w-1/2 flex flex-col gap-2.5 max-h-56 overflow-y-auto pr-2">
                  {typeData.map((entry, index) => (
                    <div key={index} className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-slate-300">{entry.name}</span>
                      </div>
                      <span className="text-slate-500 font-bold">{entry.count} items</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 text-xs">No categorised types loaded.</div>
            )}
          </div>

          {/* Card 4: Executive Schedule Health Assessment */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Layers className="w-4.5 h-4.5 text-emerald-400" />
                <span>Executive Schedule Assessment</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Autonomous safety assessment generated from your current scheduler density.</p>
            </div>

            <div className="space-y-4 py-4">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-950/40 border border-slate-800">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Defensive Buffer Assessment</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    {pending.length <= 2 
                      ? "Excellent. Your buffer ratio is extremely safe. You have ample capacity to take on new projects or focus on deep skill acquisition."
                      : pending.length <= 5
                        ? "Moderate schedule density. You are operating with a standard safety margin. Postponing high-effort items may trigger aWarning cascade."
                        : "Critical workload density. Your buffer ratio is exhausted. You are vulnerable to cascading failure if any single commitment is delayed."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-950/40 border border-slate-800">
                <Flame className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Overdue Risk Assessment</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    {commitments.filter(c => c.priority === 'critical' && c.status === 'pending').length > 0
                      ? "High vulnerability identified. Outstanding CRITICAL priority items are on your list. Make sure to run SOS Rescue Mode."
                      : "Zero critical backlog vectors detected. Excellent adherence to deadline margins."}
                  </p>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 font-mono text-center pt-2">
              Assessments updated dynamically relative to calendar state changes.
            </div>
          </div>

        </div>
      ) : (
        /* Empty State */
        <div className="py-24 text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/10 flex flex-col items-center justify-center gap-3">
          <Layers className="w-12 h-12 text-slate-600 animate-pulse" />
          <div>
            <p className="text-slate-300 font-bold text-sm">No Statistical Logs Found</p>
            <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
              Create and manage some commitments to unlock dynamic analytics dashboards and priority density breakdowns.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
