import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Briefcase,
  Flame,
  CheckCircle,
  X,
  Search,
  Filter,
  ArrowRight,
  RefreshCw,
  ListTodo
} from 'lucide-react';
import { Commitment, CommitmentType, PriorityLevel } from '../types';

interface CommitmentsViewProps {
  commitments: Commitment[];
  onAddCommitment: (commitment: Omit<Commitment, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onToggleComplete: (id: string) => Promise<void>;
  onDeleteCommitment: (id: string) => Promise<void>;
}

export default function CommitmentsView({
  commitments,
  onAddCommitment,
  onToggleComplete,
  onDeleteCommitment
}: CommitmentsViewProps) {
  // Navigation & States
  const [smartInput, setSmartInput] = useState<string>('');
  const [parsing, setParsing] = useState<boolean>(false);
  const [smartFeedback, setSmartFeedback] = useState<string | null>(null);

  const [showManualForm, setShowManualForm] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Manual Form States
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [type, setType] = useState<CommitmentType>('commitment');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [dueDate, setDueDate] = useState<string>('');
  const [dueTime, setDueTime] = useState<string>('');
  const [estimatedEffort, setEstimatedEffort] = useState<number>(1);

  // Handle Manual Submission
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    // Derived risk metrics for manual
    let riskLevel: PriorityLevel = 'medium';
    let riskScore = 40;
    if (priority === 'critical') {
      riskLevel = 'critical';
      riskScore = 90;
    } else if (priority === 'high') {
      riskLevel = 'high';
      riskScore = 75;
    } else if (estimatedEffort > 5) {
      riskLevel = 'high';
      riskScore = 65;
    }

    try {
      await onAddCommitment({
        title,
        description,
        type,
        priority,
        dueDate: dueDate || new Date().toISOString().split('T')[0],
        dueTime: dueTime || '12:00',
        estimatedEffort: Number(estimatedEffort),
        status: 'pending',
        riskLevel,
        riskScore,
        preparationSteps: [`Review details for ${title}`, "Formulate a concrete execution structure."],
        reminderSuggestions: [`Complete this task ${estimatedEffort > 3 ? 'early' : 'on-time'} to lower stress.`]
      });

      // Clear Form
      setTitle('');
      setDescription('');
      setType('commitment');
      setPriority('medium');
      setDueDate('');
      setDueTime('');
      setEstimatedEffort(1);
      setShowManualForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle AI Smart Capture
  const handleSmartCapture = async () => {
    if (!smartInput.trim()) return;
    setParsing(true);
    setSmartFeedback(null);

    try {
      const response = await fetch('/api/ai/smart-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: smartInput })
      });

      if (!response.ok) {
        throw new Error('Failed to parse text');
      }

      const parsed = await response.json();
      
      // Auto-save the commitment
      await onAddCommitment({
        title: parsed.title || "Untitled AI Capture",
        description: parsed.description || `Extracted via NLP from: "${smartInput}"`,
        type: (parsed.type as CommitmentType) || 'commitment',
        priority: (parsed.priority as PriorityLevel) || 'medium',
        dueDate: parsed.dueDate || new Date().toISOString().split('T')[0],
        dueTime: parsed.dueTime || '12:00',
        estimatedEffort: parsed.estimatedEffort || 1,
        status: 'pending',
        aiSummary: parsed.description,
        riskLevel: parsed.riskLevel || 'medium',
        riskScore: parsed.riskScore || 50,
        preparationSteps: parsed.preparationSteps || [],
        reminderSuggestions: parsed.reminderSuggestions || []
      });

      setSmartFeedback(`Successfully saved "${parsed.title}" as a ${parsed.priority} priority ${parsed.type}!`);
      setSmartInput('');
    } catch (err: any) {
      console.error(err);
      setSmartFeedback("Parsing failed. Please check your text or write manually.");
    } finally {
      setParsing(false);
    }
  };

  // Filter commitments
  const filteredCommitments = commitments.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || c.type === filterType;
    const matchesPriority = filterPriority === 'all' || c.priority === filterPriority;
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesType && matchesPriority && matchesStatus;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Top Section */}
      <div className="flex justify-between items-center border-b border-slate-800/60 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">Commitments Vault</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Capture schedules, assign estimations, check predicted risks, and track completion progress.
          </p>
        </div>
        <button
          id="toggle-manual-form-btn"
          onClick={() => setShowManualForm(!showManualForm)}
          className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl flex items-center gap-2 transition shadow-lg shadow-blue-500/10"
        >
          {showManualForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showManualForm ? 'Close Editor' : 'Manual Entry'}</span>
        </button>
      </div>

      {/* AI Smart Capture Panel */}
      <div id="smart-capture-panel" className="p-6 rounded-2xl border border-blue-500/10 bg-slate-900/30 backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4.5 h-4.5 text-blue-400 animate-pulse" />
          <h3 className="text-sm font-semibold text-slate-200">AI Instant Smart Capture</h3>
          <span className="text-[10px] bg-blue-950 text-blue-400 font-mono px-2 py-0.5 rounded border border-blue-500/20">Natural Language</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="smart-capture-input"
            type="text"
            value={smartInput}
            onChange={(e) => setSmartInput(e.target.value)}
            disabled={parsing}
            placeholder='e.g., "Submit DBMS assignment by Friday", "TCS Interview tomorrow morning at 10 AM", "Electricity bill due on 30 June"'
            className="flex-1 px-4 py-3 text-sm rounded-xl border border-slate-800 bg-slate-950/60 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition"
          />
          <button
            id="smart-capture-btn"
            onClick={handleSmartCapture}
            disabled={parsing || !smartInput.trim()}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-xs tracking-wide transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {parsing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>AI Parsing...</span>
              </>
            ) : (
              <>
                <span>Auto-Parse & Vault</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {smartFeedback && (
          <p className="text-xs text-blue-400 font-mono mt-3 animate-fade-in">
            ✓ {smartFeedback}
          </p>
        )}
      </div>

      {/* Manual Entry Form */}
      {showManualForm && (
        <form id="manual-add-form" onSubmit={handleManualSubmit} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-xl space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 border-b border-slate-800/60 pb-2">Manual Commitment Form</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label className="text-xs font-mono text-slate-400">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. DBMS Assignment Submission"
                className="px-3 py-2 text-sm rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none focus:border-blue-500/40"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-slate-400">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CommitmentType)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none focus:border-blue-500/40"
              >
                <option value="commitment">General Commitment</option>
                <option value="assignment">Assignment</option>
                <option value="deadline">Deadline</option>
                <option value="interview">Interview</option>
                <option value="meeting">Meeting</option>
                <option value="bill">Bill Payment</option>
                <option value="exam">Exam</option>
                <option value="goal">Goal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-slate-400">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none focus:border-blue-500/40"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-slate-400">Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-slate-400">Due Time</label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-slate-400">Effort (Hours)</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                required
                value={estimatedEffort}
                onChange={(e) => setEstimatedEffort(Number(e.target.value))}
                className="px-3 py-2 text-sm rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono text-slate-400">Description / Details</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Weightage 15%. Need to prepare SQL queries and ER-diagram."
              className="px-3 py-2 text-sm rounded-lg border border-slate-800 bg-slate-950 text-slate-200 focus:outline-none focus:border-blue-500/40"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowManualForm(false)}
              className="px-4 py-2 border border-slate-800 hover:bg-slate-800 text-slate-400 rounded-lg text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-xs"
            >
              Add to Vault
            </button>
          </div>
        </form>
      )}

      {/* Filter / Search Controls */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/10 flex flex-col sm:flex-row gap-4 justify-between items-center">
        {/* Search */}
        <div className="w-full sm:w-72 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            id="search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search obligations..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950/60 text-slate-300 placeholder-slate-500 focus:outline-none focus:border-blue-500/20"
          />
        </div>

        {/* Filters */}
        <div className="w-full sm:w-auto flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-[10px] font-mono uppercase text-slate-500">Filters:</span>
          </div>

          <select
            id="filter-status-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1 text-xs rounded-lg border border-slate-800 bg-slate-950 text-slate-400"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>

          <select
            id="filter-type-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-2.5 py-1 text-xs rounded-lg border border-slate-800 bg-slate-950 text-slate-400"
          >
            <option value="all">All Types</option>
            <option value="assignment">Assignment</option>
            <option value="deadline">Deadline</option>
            <option value="interview">Interview</option>
            <option value="meeting">Meeting</option>
            <option value="bill">Bill</option>
            <option value="exam">Exam</option>
            <option value="goal">Goal</option>
          </select>

          <select
            id="filter-priority-select"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-2.5 py-1 text-xs rounded-lg border border-slate-800 bg-slate-950 text-slate-400"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      {/* Commitments Table/List */}
      <div id="commitments-list" className="space-y-4">
        {filteredCommitments.length > 0 ? (
          filteredCommitments.map((commitment) => {
            const isCompleted = commitment.status === 'completed';
            const overdue = new Date(`${commitment.dueDate}T${commitment.dueTime || '23:59'}`).getTime() < Date.now() && !isCompleted;
            
            return (
              <div
                key={commitment.id}
                className={`p-5 rounded-2xl border transition duration-200 relative group flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                  isCompleted 
                    ? 'border-slate-800/40 bg-slate-900/10 opacity-75' 
                    : overdue 
                      ? 'border-red-500/20 bg-red-950/5' 
                      : 'border-slate-800 bg-slate-900/30'
                }`}
              >
                {/* Left side: title, metadata */}
                <div className="flex gap-4 items-start flex-1">
                  <button
                    onClick={() => onToggleComplete(commitment.id)}
                    className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                      isCompleted 
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' 
                        : 'border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {isCompleted && <CheckCircle className="w-4.5 h-4.5" />}
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Priority Badges */}
                      <span className={`px-2 py-0.5 text-[9px] font-mono font-semibold uppercase rounded ${
                        commitment.priority === 'critical' ? 'bg-red-950/40 text-red-400 border border-red-500/20' :
                        commitment.priority === 'high' ? 'bg-amber-950/30 text-amber-400 border border-amber-500/20' :
                        commitment.priority === 'medium' ? 'bg-blue-950/20 text-blue-400 border border-blue-500/10' :
                        'bg-slate-950/40 text-slate-400 border border-slate-800'
                      }`}>
                        {commitment.priority}
                      </span>

                      {/* Type Badge */}
                      <span className="px-2 py-0.5 text-[9px] font-mono bg-slate-950/50 text-slate-400 border border-slate-800/80 rounded capitalize">
                        {commitment.type}
                      </span>

                      {/* Risk Badge */}
                      {commitment.riskLevel && (
                        <span className={`px-2 py-0.5 text-[9px] font-mono rounded-full border flex items-center gap-1 ${
                          commitment.riskLevel === 'critical' || commitment.riskLevel === 'high'
                            ? 'bg-red-950/20 text-red-400 border-red-500/15'
                            : 'bg-emerald-950/20 text-emerald-400 border-emerald-500/15'
                        }`}>
                          <Flame className="w-2.5 h-2.5 shrink-0" />
                          <span>Risk: {commitment.riskScore || 50}%</span>
                        </span>
                      )}

                      {/* Effort badge */}
                      <span className="text-[10px] text-slate-500 font-mono">
                        Estim: {commitment.estimatedEffort}h
                      </span>
                    </div>

                    <h3 className={`text-sm sm:text-base font-bold text-slate-200 ${isCompleted ? 'line-through text-slate-500' : ''}`}>
                      {commitment.title}
                    </h3>

                    {commitment.description && (
                      <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                        {commitment.description}
                      </p>
                    )}

                    {/* Context suggestions / Steps */}
                    {!isCompleted && commitment.reminderSuggestions && commitment.reminderSuggestions.length > 0 && (
                      <div className="mt-2 text-[11px] text-blue-400/80 font-mono italic">
                        💡 Remind: "{commitment.reminderSuggestions[0]}"
                      </div>
                    )}
                  </div>
                </div>

                {/* Right side: due dates and deletions */}
                <div className="flex md:flex-col items-end gap-3 justify-between w-full md:w-auto shrink-0 border-t border-slate-800/40 pt-3 md:pt-0 md:border-0">
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{commitment.dueDate}</span>
                    {commitment.dueTime && (
                      <>
                        <Clock className="w-3 h-3 ml-1" />
                        <span>{commitment.dueTime}</span>
                      </>
                    )}
                  </div>

                  {overdue && (
                    <span className="text-[10px] font-mono text-red-400 font-bold tracking-wider uppercase animate-pulse">
                      ▲ OVERDUE RISK
                    </span>
                  )}

                  <button
                    onClick={() => onDeleteCommitment(commitment.id)}
                    className="p-1.5 rounded-lg border border-slate-800 hover:border-red-500/20 hover:bg-red-950/20 text-slate-500 hover:text-red-400 transition md:opacity-0 group-hover:opacity-100"
                    title="Delete Commitment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-16 text-center border-2 border-dashed border-slate-800/80 rounded-2xl bg-slate-900/10 flex flex-col items-center justify-center gap-3">
            <ListTodo className="w-12 h-12 text-slate-600" />
            <div>
              <p className="text-slate-300 font-bold text-sm">No Obligations Listed</p>
              <p className="text-xs text-slate-500 max-w-md mt-1 leading-relaxed">
                Add manual records, or try AI Smart Capture at the top to describe a task, such as "submit homework next Tuesday".
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
