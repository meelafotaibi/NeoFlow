"use client";

import { useEffect, useState } from "react";
import { useNeoFlow } from "@/lib/store";
import {
  useLanguage,
  getCategoryLabel,
  getStatusLabel,
  getPriorityLabel,
} from "@/lib/translations";
import { GlassCard } from "@/components/glass-card";
import { ProgressRing } from "@/components/progress-ring";
import { CountdownDisplay } from "@/components/countdown-display";
import { formatCurrency, formatDate, getPlanStreakProgress } from "@/lib/countdown";
import { CurrencySymbol } from "@/components/currency-symbol";
import { getCategoryBadgeClass, getCategoryRingColor } from "@/lib/types";
import { SmartFocusEngine } from "@/components/smart-focus-engine";
import { PomodoroTimer } from "@/components/pomodoro-timer";
import { PdfPrintExport } from "@/components/pdf-print-export";
import { auth } from "@/lib/firebase";
import {
  Plus,
  Timer,
  CheckSquare,
  Wallet,
  TrendingUp,
  Target,
  Zap,
  Sparkles,
  Flame,
  Calendar,
  Play,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { onAuthStateChanged, type User } from "firebase/auth";
import { cn } from "@/lib/utils";

interface DashboardProps {
  onNavigate: (page: string) => void;
}

function getStreak(checkins: Record<string, boolean> | undefined): number {
  if (!checkins) return 0;
  const today = new Date();
  let streak = 0;
  for (let i = 0; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    if (checkins[dateStr] === true) {
      streak++;
    } else if (checkins[dateStr] === false || i > 0) {
      break;
    }
  }
  return streak;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const {
    plans,
    tasks,
    financialGoals,
    savedAmount,
    customDisplayName,
    updateTask,
  } = useNeoFlow();
  const { lang, tr, tx } = useLanguage();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setFirebaseUser(u));
    return () => unsub();
  }, []);

  const displayName =
    customDisplayName ||
    firebaseUser?.displayName?.split(" ")[0] ||
    firebaseUser?.email?.split("@")[0] ||
    tx("Dev", "مطور");

  const now = new Date();
  const hour = now.getHours();
  const dateString = now.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  let greetingPrefix = tr("dash_good_morning", "Good morning");
  if (hour >= 12 && hour < 17) greetingPrefix = tr("dash_good_afternoon", "Good afternoon");
  else if (hour >= 17 && hour < 21) greetingPrefix = tr("dash_good_evening", "Good evening");
  else if (hour >= 21 || hour < 5) greetingPrefix = tr("dash_good_night", "Good night");

  const greeting = `${greetingPrefix}، ${displayName}`.replace("،", lang === "ar" ? "،" : ",");

  // Get nearest deadline from plans and tasks
  const allDeadlines = [
    ...plans.map((p) => ({ type: "plan" as const, item: p, deadline: new Date(p.deadline) })),
    ...tasks
      .filter((t) => t.status !== "done")
      .map((t) => ({ type: "task" as const, item: t, deadline: new Date(t.deadline) })),
  ].sort((a, b) => a.deadline.getTime() - b.deadline.getTime());

  const nearestDeadline = allDeadlines[0];

  // Calculate stats
  const completedTasks = tasks.filter((t) => t.status === "done").length;
  const totalTasks = tasks.length;
  const taskCompletionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const avgPlanProgress =
    plans.length > 0 ? plans.reduce((sum, p) => sum + p.progress, 0) / plans.length : 0;

  const totalGoalCost = financialGoals.reduce((sum, g) => sum + g.price, 0);
  const savingsProgress = totalGoalCost > 0 ? (savedAmount / totalGoalCost) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">{greeting}</h1>
          <p className="text-muted-foreground mt-1 text-xs font-mono flex items-center gap-2">
            <span>{dateString}</span>
            <span>|</span>
            <span>{tr("dash_welcome", "Life OS Command Center")}</span>
          </p>
        </div>
        <div className="flex gap-2 flex-wrap sm:flex-nowrap items-center">
          <Button
            onClick={() => onNavigate("plans")}
            className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
          >
            <Plus className="h-4 w-4 mr-2" />
            {tx("Add Plan", "إضافة خطة")}
          </Button>
          <Button
            onClick={() => onNavigate("tasks")}
            variant="outline"
            className="border-border/50 hover:bg-muted/50"
          >
            <Plus className="h-4 w-4 mr-2" />
            {tr("tasks_add_task", "Add Task")}
          </Button>
          <PdfPrintExport />
        </div>
      </div>

      {/* AI Smart Intelligence Engine */}
      <SmartFocusEngine />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard glow="blue" hover onClick={() => onNavigate("plans")}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tr("dash_active_plans", "Active Plans")}
              </p>
              <p className="text-2xl font-bold mt-1">{plans.length}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Timer className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3 text-accent" />
            <span>
              {Math.round(avgPlanProgress)}% {tr("dash_avg_progress", "avg progress")}
            </span>
          </div>
        </GlassCard>

        <GlassCard glow="purple" hover onClick={() => onNavigate("tasks")}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tr("dash_tasks_stat", "Tasks")}
              </p>
              <p className="text-2xl font-bold mt-1">
                {completedTasks}/{totalTasks}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
              <CheckSquare className="h-6 w-6 text-secondary" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Zap className="h-3 w-3 text-accent" />
            <span>
              {Math.round(taskCompletionRate)}% {tr("dash_completion_rate", "completion rate")}
            </span>
          </div>
        </GlassCard>

        <GlassCard glow="cyan" hover onClick={() => onNavigate("finance")}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tr("dash_saved", "Saved")}
              </p>
              <p className="text-2xl font-bold mt-1 flex items-center">
                <CurrencySymbol className="h-[0.85em] mr-1" />
                {formatCurrency(savedAmount)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <Wallet className="h-6 w-6 text-accent" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Target className="h-3 w-3 text-accent" />
            <span>
              {financialGoals.length} {tr("dash_goals_tracked", "goals tracked")}
            </span>
          </div>
        </GlassCard>

        <GlassCard hover onClick={() => onNavigate("analytics")}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tr("dash_goal_progress", "Goal Progress")}
              </p>
              <p className="text-2xl font-bold mt-1">{Math.round(savingsProgress)}%</p>
            </div>
            <ProgressRing
              progress={savingsProgress}
              size={48}
              strokeWidth={4}
              color="green"
              showLabel={true}
            />
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center">
              <CurrencySymbol className="h-[0.85em] mr-1" />
              {formatCurrency(Math.max(0, totalGoalCost - savedAmount))}&nbsp;
              {tr("dash_remaining", "remaining")}
            </span>
          </div>
        </GlassCard>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Focus Studio Pomodoro (Circular Ring) */}
        <div className="lg:col-span-1">
          <PomodoroTimer />
        </div>

        {/* Nearest Deadline + Visual Preview */}
        <GlassCard className="lg:col-span-2 flex flex-col justify-between" glow="blue">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Timer className="h-4 w-4 text-primary" />
                </div>
                <h2 className="text-lg font-semibold">
                  {tr("dash_nearest_deadline", "Nearest Target Deadline")}
                </h2>
              </div>
              {nearestDeadline && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate(nearestDeadline.type === "plan" ? "plans" : "tasks")}
                  className="text-xs text-primary hover:text-primary/80"
                >
                  {tr("action_view_all", "View All")}
                </Button>
              )}
            </div>

            {nearestDeadline ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass rounded-xl p-4 border border-border/40">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  {nearestDeadline.item.imageUrl ? (
                    <div className="w-20 h-20 rounded-xl overflow-hidden border border-primary/30 bg-muted/20 shrink-0 shadow-md">
                      <img
                        src={nearestDeadline.item.imageUrl}
                        alt={nearestDeadline.item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 flex items-center justify-center shrink-0">
                      <Sparkles className="h-7 w-7 text-primary" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-lg sm:text-xl font-bold text-foreground truncate">
                      {nearestDeadline.item.title}
                    </p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          nearestDeadline.type === "plan"
                            ? getCategoryBadgeClass((nearestDeadline.item as (typeof plans)[0]).category)
                            : "bg-secondary/20 text-secondary border-secondary/30"
                        }`}
                      >
                        {nearestDeadline.type === "plan"
                          ? getCategoryLabel(
                              (nearestDeadline.item as (typeof plans)[0]).category,
                              lang
                            )
                          : tx("Task", "مهمة")}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {tr("plans_due", "Due")}: {formatDate(nearestDeadline.deadline.toISOString(), lang)}
                      </span>
                    </div>
                    {nearestDeadline.type === "plan" && (
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="flex-1 bg-muted/40 h-2 rounded-full overflow-hidden max-w-[200px]">
                          <div
                            className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-500"
                            style={{ width: `${(nearestDeadline.item as (typeof plans)[0]).progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-primary">
                          {(nearestDeadline.item as (typeof plans)[0]).progress}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="glass rounded-xl p-3.5 text-center border border-border/40 shrink-0">
                  <CountdownDisplay
                    deadline={nearestDeadline.deadline.toISOString()}
                    size="lg"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1.5">
                    {tr("dash_time_remaining", "Time Remaining")}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  {tr("dash_no_upcoming", "No upcoming deadlines")}
                </p>
                <Button
                  onClick={() => onNavigate("plans")}
                  className="mt-4 bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {tr("plans_create_new", "Create a Plan")}
                </Button>
              </div>
            )}
          </div>

          {/* Visual Plan Mini-Gallery Strip inside the right column so user sees all plan images immediately */}
          {plans.length > 0 && (
            <div className="mt-5 pt-4 border-t border-border/30">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  {tx("Visual Plans Quick Strip", "معرض الخطط البصري السريع")}
                </span>
                <span className="text-[11px] text-muted-foreground font-mono">
                  {plans.length} {tx("plans", "خطط")}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {plans.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => onNavigate("plans")}
                    className="group relative rounded-xl overflow-hidden border border-border/40 hover:border-primary/60 transition-all text-left bg-muted/20 h-24"
                  >
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                        <Sparkles className="h-6 w-6 text-primary/50" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 flex flex-col justify-end">
                      <p className="text-[11px] font-bold text-white truncate leading-tight">
                        {p.title}
                      </p>
                      <div className="flex items-center justify-between gap-1 mt-1">
                        <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-accent">
                          {p.progress}%
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Recent Plans & Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Plans with Prominent Cover Images & Clear Progress */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">
                {tr("dash_recent_plans", "Active Plans & Visual Progress")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {tx(
                  "Visual cover cards & progress rings to easily differentiate plans",
                  "صور الخطط ونسبة الإنجاز واضحة للتمييز الفوري"
                )}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("plans")}
              className="text-primary hover:text-primary/80"
            >
              {tr("action_view_all", "View All")}
            </Button>
          </div>

          <div className="space-y-3">
            {plans.slice(0, 4).map((plan) => {
              const streak = getStreak(plan.dailyCheckins);
              const { activeDays, dailyStep } = getPlanStreakProgress(plan);

              return (
                <div
                  key={plan.id}
                  onClick={() => onNavigate("plans")}
                  className="glass rounded-xl p-3 flex items-center gap-3.5 border border-border/40 hover:border-primary/50 transition-all cursor-pointer group"
                >
                  {/* Prominent Plan Cover Image */}
                  {plan.imageUrl ? (
                    <div className="w-24 h-16 sm:w-28 sm:h-20 rounded-lg overflow-hidden bg-muted/20 border border-border/40 shrink-0 flex items-center justify-center shadow-sm">
                      <img
                        src={plan.imageUrl}
                        alt={plan.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="w-24 h-16 sm:w-28 sm:h-20 rounded-lg bg-gradient-to-br from-primary/15 to-secondary/15 border border-border/40 shrink-0 flex items-center justify-center">
                      <Sparkles className="h-7 w-7 text-primary/60" />
                    </div>
                  )}

                  {/* Plan Info & Horizontal Progress Bar */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                          getCategoryBadgeClass(plan.category)
                        )}
                      >
                        {getCategoryLabel(plan.category, lang)}
                      </span>
                      {streak > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/30">
                          <Flame className="h-3 w-3 fill-orange-400" />
                          {streak} {tx("d streak", "يوم متتالي")}
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {activeDays} {tx("days active", "أيام نشطة")} (+{dailyStep}%/{tx("day", "يوم")})
                        </span>
                      )}
                    </div>

                    <p className="font-bold text-sm sm:text-base text-foreground truncate group-hover:text-primary transition-colors">
                      {plan.title}
                    </p>

                    {/* Clear Progress Bar + Due Date */}
                    <div className="space-y-1">
                      <div className="w-full bg-muted/40 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-primary via-secondary to-accent h-full rounded-full transition-all duration-500"
                          style={{ width: `${plan.progress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>
                          {tr("plans_due", "Due")}: {formatDate(plan.deadline, lang)}
                        </span>
                        <span className="font-mono font-bold text-foreground">
                          {plan.progress}% {tx("Complete", "مكتمل")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Visible Progress Ring with Label */}
                  <div className="shrink-0">
                    <ProgressRing
                      progress={plan.progress}
                      size={48}
                      strokeWidth={4}
                      showLabel={true}
                      color={getCategoryRingColor(plan.category)}
                    />
                  </div>
                </div>
              );
            })}
            {plans.length === 0 && (
              <p className="text-center text-muted-foreground py-6">
                {tr("plans_no_plans", "No plans yet. Create your first plan!")}
              </p>
            )}
          </div>
        </GlassCard>

        {/* Recent & Scheduled Tasks */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">
                {tr("dash_recent_tasks", "Priority & Scheduled Tasks")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {tx(
                  "Start manually anytime or let scheduled tasks auto-start on their date",
                  "ابدأ المهام يدوياً في أي وقت أو دعها تبدأ تلقائياً في تاريخها المجدول"
                )}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("tasks")}
              className="text-primary hover:text-primary/80"
            >
              {tr("action_view_all", "View All")}
            </Button>
          </div>
          <div className="space-y-3">
            {tasks.slice(0, 4).map((task) => (
              <div
                key={task.id}
                className="glass rounded-xl p-3 flex items-center justify-between gap-3 border border-border/40 hover:border-secondary/40 transition-all"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {task.imageUrl && (
                    <img
                      src={task.imageUrl}
                      alt={task.title}
                      className="w-12 h-12 rounded-lg object-cover border border-border/40 shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "font-semibold text-sm truncate",
                        task.status === "done" && "line-through text-muted-foreground"
                      )}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize",
                          task.status === "done"
                            ? "bg-chart-4/20 text-chart-4"
                            : task.status === "in-progress"
                            ? "bg-primary/20 text-primary"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {getStatusLabel(task.status, lang)}
                      </span>
                      <span className="text-[11px] text-muted-foreground capitalize">
                        • {getPriorityLabel(task.priority, lang)} {tx("priority", "الأولوية")}
                      </span>
                      {task.scheduledDate && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-accent/15 text-accent border border-accent/30">
                          <Calendar className="h-2.5 w-2.5" />
                          {tx("Sched:", "مجدول:")} {formatDate(task.scheduledDate, lang)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {task.status === "todo" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateTask(task.id, { status: "in-progress" })}
                      className="h-7 px-2.5 text-[11px] bg-primary/15 text-primary border-primary/30 hover:bg-primary/25 font-semibold"
                      title={tx(
                        "Manually start this task now (move to In Progress)",
                        "ابدأ هذه المهمة يدوياً الآن (نقل إلى قيد التنفيذ)"
                      )}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      {tr("tasks_start_now", "Start")}
                    </Button>
                  )}
                  <CountdownDisplay deadline={task.deadline} size="sm" showSeconds={false} />
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className="text-center text-muted-foreground py-6">
                {tr("tasks_no_tasks", "No tasks yet. Add your first task!")}
              </p>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
