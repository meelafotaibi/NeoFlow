"use client";

import { useState, useMemo } from "react";
import { useNeoFlow } from "@/lib/store";
import {
  useLanguage,
  getCategoryLabel,
  getPriorityLabel,
} from "@/lib/translations";
import { GlassCard } from "@/components/glass-card";
import { formatCurrency } from "@/lib/countdown";
import { CurrencySymbol } from "@/components/currency-symbol";
import {
  History,
  CheckCircle2,
  Target,
  Trophy,
  Award,
  Timer,
  Wallet,
  Search,
  ChevronDown,
  ChevronUp,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingBag,
  RotateCcw,
  Check,
  Trash2,
  Minimize2,
  Maximize2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ArchiveTab = "all" | "tasks" | "plans" | "goals" | "ledger";

export function HistoryPage() {
  const {
    tasks = [],
    plans = [],
    financialGoals = [],
    transactions = [],
    deleteTransaction,
    clearAllTransactions,
  } = useNeoFlow();
  const { lang, tx } = useLanguage();
  const [activeTab, setActiveTab] = useState<ArchiveTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLedgerExpanded, setIsLedgerExpanded] = useState(false);
  const [isLedgerMinimized, setIsLedgerMinimized] = useState(false);

  const safeTransactions = useMemo(() => transactions || [], [transactions]);
  const safeTasks = useMemo(() => tasks || [], [tasks]);
  const safePlans = useMemo(() => plans || [], [plans]);
  const safeFinancialGoals = useMemo(() => financialGoals || [], [financialGoals]);

  // Completed items filters
  const completedTasks = useMemo(
    () => safeTasks.filter((t) => t.status === "done"),
    [safeTasks]
  );
  const completedPlans = useMemo(
    () => safePlans.filter((p) => p.progress >= 100),
    [safePlans]
  );
  const purchasedGoals = useMemo(
    () => safeFinancialGoals.filter((g) => g.isPurchased),
    [safeFinancialGoals]
  );

  // Statistics
  const totalTasksDone = completedTasks.length;
  const totalPlansMastered = completedPlans.length;
  const totalGoalsAchieved = purchasedGoals.length;
  const totalGoalValueAchieved = purchasedGoals.reduce((sum, g) => sum + g.price, 0);
  const totalDepositAmount = safeTransactions
    .filter((t) => t.type === "deposit")
    .reduce((sum, t) => sum + t.amount, 0);

  // Search Filter
  const filteredTasks = useMemo(() => {
    if (!searchQuery) return completedTasks;
    const q = searchQuery.toLowerCase();
    return completedTasks.filter((t) => t.title.toLowerCase().includes(q));
  }, [completedTasks, searchQuery]);

  const filteredPlans = useMemo(() => {
    if (!searchQuery) return completedPlans;
    const q = searchQuery.toLowerCase();
    return completedPlans.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    );
  }, [completedPlans, searchQuery]);

  const filteredGoals = useMemo(() => {
    if (!searchQuery) return purchasedGoals;
    const q = searchQuery.toLowerCase();
    return purchasedGoals.filter((g) => g.name.toLowerCase().includes(q));
  }, [purchasedGoals, searchQuery]);

  const filteredTransactions = useMemo(() => {
    if (!searchQuery) return safeTransactions;
    const q = searchQuery.toLowerCase();
    return safeTransactions.filter(
      (t) =>
        t.description.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q)
    );
  }, [safeTransactions, searchQuery]);

  const typeBadges = {
    deposit: {
      label: tx("Deposit", "إيداع"),
      icon: ArrowDownLeft,
      color: "text-green-400 bg-green-500/10 border-green-500/30",
    },
    withdrawal: {
      label: tx("Withdrawal", "سحب"),
      icon: ArrowUpRight,
      color: "text-destructive bg-destructive/10 border-destructive/30",
    },
    purchase: {
      label: tx("Purchase", "شراء"),
      icon: ShoppingBag,
      color: "text-accent bg-accent/10 border-accent/30",
    },
    refund: {
      label: tx("Refund", "استرداد"),
      icon: RotateCcw,
      color: "text-secondary bg-secondary/10 border-secondary/30",
    },
  };

  return (
    <div className="space-y-6">
      {/* Productivity Header */}
      <GlassCard glow="purple" className="relative overflow-hidden border border-primary/40 p-6">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-full bg-primary/20 text-primary border border-primary/30 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-accent animate-pulse" />
                {tx("Productivity Mastery Index", "مؤشر إتقان الإنتاجية")}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-green-500/20 text-green-400 border border-green-500/30 font-mono font-bold">
                {tx("Optimal", "مثالي")}
              </span>
            </div>
            <h1 className="text-3xl font-black gradient-text">
              {tx(
                "Archive & Lifetime Achievements",
                "الأرشيف وسجل الإنجازات الشامل"
              )}
            </h1>
            <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
              {tx(
                "Every completed task, mastered plan, and unlocked financial goal recorded in your lifetime productivity vault.",
                "كل مهمة مكتملة، وخطة متقنة، وهدف مالي تم تحقيقه مسجل في خزانة إنجازاتك الدائمة."
              )}
            </p>
          </div>

          <div className="flex items-center gap-4 glass px-5 py-3 rounded-2xl border border-border/50 shrink-0">
            <Award className="h-10 w-10 text-accent animate-pulse shrink-0" />
            <div>
              <div className="text-[11px] text-muted-foreground uppercase font-bold tracking-wider">
                {tx("Goals Achieved", "الأهداف المحققة")}
              </div>
              <div className="text-2xl font-black text-foreground font-mono">
                {totalGoalsAchieved} {tx("Unlocked", "محقق")}
              </div>
              <div className="text-xs text-accent font-semibold flex items-center">
                <CurrencySymbol className="h-[0.85em] mr-0.5" />
                {formatCurrency(totalGoalValueAchieved)} {tx("Value", "القيمة")}
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Lifetime Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard glow="blue">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tx("Tasks Completed", "المهام المكتملة")}
              </p>
              <p className="text-2xl font-bold mt-1 text-primary font-mono">
                {totalTasksDone}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-primary" />
            </div>
          </div>
        </GlassCard>

        <GlassCard glow="purple">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tx("Plans Mastered", "الخطط المتقنة")}
              </p>
              <p className="text-2xl font-bold mt-1 text-secondary font-mono">
                {totalPlansMastered}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Timer className="h-6 w-6 text-secondary" />
            </div>
          </div>
        </GlassCard>

        <GlassCard glow="cyan">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tx("Financial Goals Met", "الأهداف المالية المحققة")}
              </p>
              <p className="text-2xl font-bold mt-1 text-green-400 font-mono">
                {totalGoalsAchieved}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
              <Target className="h-6 w-6 text-green-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {tx("Total Deposited", "إجمالي الإيداعات")}
              </p>
              <p className="text-2xl font-bold mt-1 text-accent font-mono flex items-center">
                <CurrencySymbol className="h-[0.85em] mr-1" />
                {formatCurrency(totalDepositAmount)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <Wallet className="h-6 w-6 text-accent" />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Interactive Archive Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: "all", label: tx("All History", "كل السجل"), icon: History },
            {
              id: "tasks",
              label: `${tx("Tasks", "المهام")} (${completedTasks.length})`,
              icon: CheckCircle2,
            },
            {
              id: "plans",
              label: `${tx("Plans", "الخطط")} (${completedPlans.length})`,
              icon: Timer,
            },
            {
              id: "goals",
              label: `${tx("Goals", "الأهداف")} (${purchasedGoals.length})`,
              icon: Target,
            },
            {
              id: "ledger",
              label: `${tx("Ledger", "المعاملات")} (${safeTransactions.length})`,
              icon: Wallet,
            },
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ArchiveTab)}
                className={cn(
                  "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md glow-blue"
                    : "glass text-muted-foreground hover:text-foreground border border-border/40"
                )}
              >
                <TabIcon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search bar */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tx("Search archive history...", "البحث في سجل الأرشيف...")}
            className="pl-9 bg-muted/60 border-border/50 text-xs py-1.5"
          />
        </div>
      </div>

      {/* Tab 1: Achieved Financial Goals Section */}
      {(activeTab === "all" || activeTab === "goals") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Target className="h-5 w-5 text-green-400" />
              {tx(
                `Achieved & Fulfilled Financial Goals (${filteredGoals.length})`,
                `الأهداف المالية المحققة (${filteredGoals.length})`
              )}
            </h2>
          </div>

          {filteredGoals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredGoals.map((goal) => (
                <GlassCard key={goal.id} glow="cyan" className="border-green-500/40 relative">
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30">
                      <Check className="h-3.5 w-3.5" />
                      {tx("Goal Mastered & Claimed", "هدف محقق ومكتمل")}
                    </span>
                  </div>

                  {goal.imageUrl && (
                    <div className="w-full h-40 rounded-lg overflow-hidden my-3 border border-green-500/30">
                      <img
                        src={goal.imageUrl}
                        alt={goal.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <h3 className="text-base font-bold text-foreground">{goal.name}</h3>
                  <p className="text-xl font-bold text-green-400 mt-1 flex items-center font-mono">
                    <CurrencySymbol className="h-[0.85em] mr-1" />
                    {formatCurrency(goal.price)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-2 font-mono">
                    {tx("Claimed Date:", "تاريخ التحقيق:")}{" "}
                    {goal.purchasedAt
                      ? new Date(goal.purchasedAt).toLocaleDateString(
                          lang === "ar" ? "ar-SA" : "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )
                      : tx("Recently", "مؤخراً")}
                  </p>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="text-center py-8 text-xs text-muted-foreground">
              {tx(
                "No financial goals achieved yet. Save funds and claim your goals on the Finance page!",
                "لم يتم تحقيق أهداف مالية بعد. ادخر وحقق أهدافك في صفحة المالية!"
              )}
            </GlassCard>
          )}
        </div>
      )}

      {/* Tab 2: Mastered Plans Section */}
      {(activeTab === "all" || activeTab === "plans") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Timer className="h-5 w-5 text-secondary" />
              {tx(
                `Mastered Active Plans (100% Progress) (${filteredPlans.length})`,
                `الخطط المتقنة بنسبة 100% (${filteredPlans.length})`
              )}
            </h2>
          </div>

          {filteredPlans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPlans.map((plan) => (
                <GlassCard
                  key={plan.id}
                  glow="purple"
                  className="border-secondary/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-secondary uppercase tracking-wider">
                      {getCategoryLabel(plan.category || "skill", lang)}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-secondary/20 text-secondary font-mono font-bold border border-secondary/30">
                      100% {tx("Completed", "مكتمل")}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-foreground">{plan.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {plan.description}
                  </p>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="text-center py-8 text-xs text-muted-foreground">
              {tx(
                "No plans completed at 100% yet. Progress your active plans to unlock completion certificates!",
                "لا توجد خطط مكتملة بنسبة 100% حتى الآن. تقدم في خططك النشطة لتظهر هنا!"
              )}
            </GlassCard>
          )}
        </div>
      )}

      {/* Tab 3: Completed Tasks Section */}
      {(activeTab === "all" || activeTab === "tasks") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {tx(
                `Completed Tasks Archive (${filteredTasks.length})`,
                `أرشيف المهام المكتملة (${filteredTasks.length})`
              )}
            </h2>
          </div>

          {filteredTasks.length > 0 ? (
            <div className="space-y-2">
              {filteredTasks.map((task) => (
                <GlassCard
                  key={task.id}
                  className="p-3.5 border border-primary/30 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-green-500/20 border border-green-500/30 flex items-center justify-center shrink-0">
                      <Check className="h-4 w-4 text-green-400" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-foreground line-through opacity-80 truncate">
                        {task.title}
                      </h4>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        {tx("Priority:", "الأولوية:")}{" "}
                        {getPriorityLabel(task.priority, lang)} |{" "}
                        {tx("Subtasks:", "الخطوات الفرعية:")}{" "}
                        {task.subtasks?.length || 0}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/10 text-green-400 font-mono font-bold shrink-0 border border-green-500/20">
                    {tx("Done", "مكتمل")}
                  </span>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="text-center py-8 text-xs text-muted-foreground">
              {tx(
                "No completed tasks archived yet. Check off items in your task queue to build your record!",
                "لا توجد مهام مكتملة في الأرشيف بعد. أنجز مهامك لتظهر في سجلك!"
              )}
            </GlassCard>
          )}
        </div>
      )}

      {/* Tab 4: Financial Transaction Ledger Section */}
      {(activeTab === "all" || activeTab === "ledger") && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-accent" />
              <h2 className="text-lg font-bold text-foreground">
                {tx(
                  `Financial Transaction History (${filteredTransactions.length})`,
                  `سجل المعاملات المالية (${filteredTransactions.length})`
                )}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLedgerMinimized(!isLedgerMinimized)}
                className="text-xs border-border/50 text-muted-foreground hover:text-foreground font-semibold"
              >
                {isLedgerMinimized ? (
                  <>
                    <Maximize2 className="h-3.5 w-3.5 mr-1 text-accent" />{" "}
                    {tx("Expand Section", "توسيع القسم")}
                  </>
                ) : (
                  <>
                    <Minimize2 className="h-3.5 w-3.5 mr-1" />{" "}
                    {tx("Minimize Section", "تصغير القسم")}
                  </>
                )}
              </Button>

              {filteredTransactions.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => clearAllTransactions()}
                  className="text-xs text-destructive hover:bg-destructive/20 font-bold flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {tx("Clear History", "مسح السجل")}
                </Button>
              )}
            </div>
          </div>

          {!isLedgerMinimized &&
            (filteredTransactions.length > 0 ? (
              <GlassCard className="p-3 border border-border/40 space-y-2">
                <div
                  className={cn(
                    "space-y-1.5 transition-all duration-300",
                    isLedgerExpanded
                      ? "max-h-[500px] overflow-y-auto pr-1"
                      : "max-h-64 overflow-y-auto pr-1"
                  )}
                >
                  {(isLedgerExpanded
                    ? filteredTransactions
                    : filteredTransactions.slice(0, 5)
                  ).map((txItem) => {
                    const info = typeBadges[txItem.type] || typeBadges.deposit;
                    const Icon = info.icon;
                    const isPositive =
                      txItem.type === "deposit" || txItem.type === "refund";

                    return (
                      <div
                        key={txItem.id}
                        className="glass p-2.5 rounded-lg flex items-center justify-between border border-border/30 text-xs group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={cn("p-1.5 rounded-lg border shrink-0", info.color)}>
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {txItem.description}
                            </p>
                            <p className="text-[10px] text-muted-foreground font-mono">
                              {new Date(txItem.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          <div
                            className={cn(
                              "font-mono font-bold text-xs flex items-center",
                              isPositive ? "text-green-400" : "text-foreground"
                            )}
                          >
                            {isPositive ? "+" : "-"}
                            <CurrencySymbol className="h-[0.85em] mx-0.5" />
                            {formatCurrency(txItem.amount)}
                          </div>
                          <button
                            onClick={() => deleteTransaction(txItem.id)}
                            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1"
                            title={tx("Delete transaction", "حذف المعاملة")}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredTransactions.length > 5 && (
                  <div className="pt-2 border-t border-border/30 text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsLedgerExpanded(!isLedgerExpanded)}
                      className="text-xs text-accent font-bold hover:bg-accent/10"
                    >
                      {isLedgerExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5 mr-1" />{" "}
                          {tx("Show Less", "عرض أقل")}
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5 mr-1" />{" "}
                          {tx(
                            `Show All (${filteredTransactions.length})`,
                            `عرض الكل (${filteredTransactions.length})`
                          )}
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </GlassCard>
            ) : (
              <GlassCard className="text-center py-8 text-xs text-muted-foreground">
                {tx(
                  "No financial transactions recorded yet.",
                  "لا توجد معاملات مالية مسجلة حتى الآن."
                )}
              </GlassCard>
            ))}
        </div>
      )}
    </div>
  );
}
