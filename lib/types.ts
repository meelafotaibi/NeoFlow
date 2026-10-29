export type BuiltInCategory =
  | "study"
  | "skill"
  | "life"
  | "religion"
  | "exam"
  | "habit"
  | "work"
  | "health";

export type CategoryType = BuiltInCategory | string;

export type CurrencyCode = "SAR" | "USD";

export interface Plan {
  id: string;
  title: string;
  category: CategoryType;
  deadline: string;
  description: string;
  progress: number;
  imageUrl?: string;
  createdAt: string;
  // Daily check-in tracking (date strings as keys, true = completed, false = skipped)
  dailyCheckins?: Record<string, boolean>;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  deadline: string;
  scheduledDate?: string;
  autoStartOnSchedule?: boolean;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  imageUrl?: string;
  createdAt: string;
  subtasks?: SubTask[];
  estimatedMinutes?: number;
  tags?: string[];
}

export interface FinancialGoal {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  createdAt: string;
  isPurchased?: boolean;
  purchasedAt?: string;
}

export interface TransactionRecord {
  id: string;
  type: "deposit" | "withdrawal" | "purchase" | "refund";
  amount: number;
  description: string;
  createdAt: string;
}

export interface NeoFlowStore {
  plans: Plan[];
  tasks: Task[];
  financialGoals: FinancialGoal[];
  savedAmount: number;
  transactions?: TransactionRecord[];
  customCategories?: string[];
  currency?: CurrencyCode;
  customDisplayName?: string;
  updatedAt?: number;
}

export type TaskStatus = Task["status"];
export type Priority = Task["priority"];

export const CATEGORY_COLORS: Record<string, string> = {
  study: "bg-neon-blue",
  skill: "bg-neon-purple",
  life: "bg-neon-cyan",
  religion: "bg-emerald-500",
  exam: "bg-destructive",
  habit: "bg-chart-4",
  work: "bg-amber-500",
  health: "bg-rose-500",
};

export const CATEGORY_LABELS: Record<BuiltInCategory, string> = {
  study: "Study",
  skill: "Skill",
  life: "Life",
  religion: "Religion",
  exam: "Exam",
  habit: "Habit",
  work: "Work",
  health: "Health",
};

export function getCategoryBadgeClass(category: string): string {
  const map: Record<string, string> = {
    study: "bg-primary/20 text-primary border-primary/30",
    skill: "bg-secondary/20 text-secondary border-secondary/30",
    life: "bg-accent/20 text-accent border-accent/30",
    religion: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    exam: "bg-destructive/20 text-destructive border-destructive/30",
    habit: "bg-chart-4/20 text-chart-4 border-chart-4/30",
    work: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    health: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  };
  return map[category.toLowerCase()] || "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
}

export function getCategoryRingColor(category: string): "blue" | "purple" | "cyan" | "green" {
  const map: Record<string, "blue" | "purple" | "cyan" | "green"> = {
    study: "blue",
    skill: "purple",
    life: "cyan",
    religion: "green",
    exam: "blue",
    habit: "green",
    work: "purple",
    health: "cyan",
  };
  return map[category.toLowerCase()] || "purple";
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "text-muted-foreground",
  medium: "text-neon-cyan",
  high: "text-destructive",
};

export const STATUS_COLORS: Record<TaskStatus, string> = {
  todo: "bg-muted",
  "in-progress": "bg-neon-blue",
  done: "bg-chart-4",
};
