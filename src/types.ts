export type CommitmentType =
  | 'assignment'
  | 'deadline'
  | 'interview'
  | 'meeting'
  | 'bill'
  | 'exam'
  | 'goal'
  | 'commitment';

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface Commitment {
  id: string;
  userId: string;
  title: string;
  description: string;
  type: CommitmentType;
  priority: PriorityLevel;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:MM
  estimatedEffort: number; // in hours
  status: 'pending' | 'completed';
  aiSummary?: string;
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  riskScore?: number; // 0 to 100
  preparationSteps?: string[];
  reminderSuggestions?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LifeStabilityInfo {
  score: number; // 0 - 100
  status: 'Stable' | 'Warning' | 'Critical';
  reason: string;
}

export interface DailyBriefing {
  overallSituation: string;
  stabilityIndex: number;
  stabilityStatus: 'Stable' | 'Warning' | 'Critical';
  stabilityReason: string;
  topPriority: string;
  highRiskItems: {
    commitmentId: string;
    title: string;
    riskReason: string;
  }[];
  recommendedNextAction: string;
  rescueAdvice: string;
  whyThisPlanWorks: string;
}

export interface RescuePlan {
  commitmentId?: string;
  title: string;
  emergencyPlan: string;
  fastestCompletionStrategy: string;
  whatToSkip: string[];
  whatToDoFirst: string[];
  revisedTimeline: {
    time: string;
    task: string;
  }[];
  expectedImprovement: string;
}

export interface SimulationResult {
  commitmentId: string;
  title: string;
  delayAmount: string; // e.g. "2 days", "1 week"
  stabilityBefore: number;
  stabilityAfter: number;
  riskIncrease: number; // percentage or points
  consequences: string[];
  recoveryPlan: string;
}
