"use client";

import { useState } from "react";
import { useNeoFlow } from "@/lib/store";
import { useLanguage, getCategoryLabel } from "@/lib/translations";
import { GlassCard } from "@/components/glass-card";
import { ProgressRing } from "@/components/progress-ring";
import { CountdownDisplay } from "@/components/countdown-display";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import {
  Plus,
  Pencil,
  Trash2,
  Timer,
  Calendar,
  Sparkles,
  Check,
  X,
  Flame,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  getCategoryBadgeClass,
  getCategoryRingColor,
  type CategoryType,
  type Plan,
} from "@/lib/types";
import { formatDate, getPlanStreakProgress, getWeekdayLabel } from "@/lib/countdown";
import { ImagePicker } from "@/components/image-picker";
import { PreciseDateTimePicker } from "@/components/precise-datetime-picker";

// Get last N days as date strings
function getLastNDays(n: number): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

// Get current streak count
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

export function PlansPage() {
  const {
    plans,
    customCategories,
    addPlan,
    updatePlan,
    deletePlan,
    toggleDailyCheckin,
  } = useNeoFlow();
  const { lang, tr, tx } = useLanguage();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [filterCategory, setFilterCategory] = useState<CategoryType | "all">("all");

  const allCategoryKeys = Array.from(
    new Set([
      ...Object.keys(CATEGORY_LABELS),
      ...(customCategories || []),
      ...plans.map((p) => p.category).filter(Boolean),
    ])
  );

  const filteredPlans =
    filterCategory === "all"
      ? plans
      : plans.filter((p) => p.category.toLowerCase() === filterCategory.toLowerCase());

  const sortedPlans = [...filteredPlans].sort(
    (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">
            {tr("plans_title", "Plans")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {tr("plans_subtitle", "Track your goals with live countdowns")}
          </p>
        </div>
        <div className="flex gap-2">
          <Select
            value={filterCategory}
            onValueChange={(v) => setFilterCategory(v as CategoryType | "all")}
          >
            <SelectTrigger className="w-[165px] bg-muted/50 border-border/50">
              <SelectValue placeholder={tx("Filter", "تصفية")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {tr("plans_filter_all", "All Categories")}
              </SelectItem>
              {allCategoryKeys.map((key) => (
                <SelectItem key={key} value={key}>
                  {getCategoryLabel(key, lang)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30">
                <Plus className="h-4 w-4 mr-2" />
                {tx("Add Plan", "إضافة خطة")}
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card border-border/50 sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="gradient-text">
                  {tr("plans_create_new", "Create New Plan")}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {tx(
                    "Add a new plan with a deadline and track your progress.",
                    "أضف خطة جديدة مع موعد نهائي وتتبع تقدمك اليومي."
                  )}
                </DialogDescription>
              </DialogHeader>
              <PlanForm
                onSubmit={(plan) => {
                  addPlan(plan);
                  setIsAddOpen(false);
                }}
                onCancel={() => setIsAddOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Plans Grid */}
      {sortedPlans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedPlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              allCategories={allCategoryKeys}
              onEdit={() => setEditingPlan(plan)}
              onDelete={() => deletePlan(plan.id)}
              onToggleCheckin={(date) => toggleDailyCheckin(plan.id, date)}
              onUpdateProgress={(progress) => updatePlan(plan.id, { progress })}
              onUpdateCategory={(category) => updatePlan(plan.id, { category })}
            />
          ))}
        </div>
      ) : (
        <GlassCard className="text-center py-16">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 flex items-center justify-center mb-4">
            <Timer className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">
            {tx("No plans yet", "لا توجد خطط حتى الآن")}
          </h3>
          <p className="text-muted-foreground mb-4">
            {tx(
              "Create your first plan to start tracking your goals",
              "أنشئ خطتك الأولى لبدء تتبع أهدافك"
            )}
          </p>
          <Button
            onClick={() => setIsAddOpen(true)}
            className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
          >
            <Plus className="h-4 w-4 mr-2" />
            {tr("plans_create_new", "Create Plan")}
          </Button>
        </GlassCard>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingPlan} onOpenChange={(open) => !open && setEditingPlan(null)}>
        <DialogContent className="glass-card border-border/50 sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="gradient-text">
              {tr("plans_edit", "Edit Plan")}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {tx(
                "Update your plan details and progress.",
                "تحديث تفاصيل الخطة ونسبة الإنجاز."
              )}
            </DialogDescription>
          </DialogHeader>
          {editingPlan && (
            <PlanForm
              initialData={editingPlan}
              onSubmit={(updates) => {
                updatePlan(editingPlan.id, updates);
                setEditingPlan(null);
              }}
              onCancel={() => setEditingPlan(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface PlanCardProps {
  plan: Plan;
  allCategories: string[];
  onEdit: () => void;
  onDelete: () => void;
  onToggleCheckin: (date: string) => void;
  onUpdateProgress: (progress: number) => void;
  onUpdateCategory: (category: CategoryType) => void;
}

function PlanCard({
  plan,
  allCategories,
  onEdit,
  onDelete,
  onToggleCheckin,
  onUpdateProgress,
  onUpdateCategory,
}: PlanCardProps) {
  const { lang, tr, tx } = useLanguage();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const last7Days = getLastNDays(7);
  const streak = getStreak(plan.dailyCheckins);
  const { activeDays, totalDays, calculatedProgress, dailyStep } =
    getPlanStreakProgress(plan);

  return (
    <>
      <GlassCard className="relative group" glow="blue" hover>
        {/* Actions */}
        <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-primary/20"
            onClick={onEdit}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-destructive/20 text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {/* AI Image / Visual Goal */}
        {plan.imageUrl ? (
          <div className="w-full h-64 rounded-lg overflow-hidden mb-4 bg-muted/10 flex items-center justify-center border border-border/20">
            <img
              src={plan.imageUrl}
              alt={plan.title}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        ) : (
          <div className="w-full h-64 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-4 border border-border/30">
            <Sparkles className="h-10 w-10 text-primary/50" />
          </div>
        )}

        {/* Category Badge (Instant Switcher) & Active Streak Indicator */}
        <div className="flex items-center justify-between gap-2">
          <Select value={plan.category} onValueChange={(val) => onUpdateCategory(val)}>
            <SelectTrigger
              className={`h-7 w-auto min-w-[90px] px-2.5 py-0.5 rounded-full text-xs font-semibold border shadow-none ${getCategoryBadgeClass(
                plan.category
              )}`}
            >
              <SelectValue>{getCategoryLabel(plan.category, lang)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {allCategories.map((catKey) => (
                <SelectItem key={catKey} value={catKey}>
                  {getCategoryLabel(catKey, lang)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {streak > 0 ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.2)] animate-pulse">
              <Flame className="h-3.5 w-3.5 fill-orange-400" />
              {streak}{" "}
              {lang === "ar"
                ? "يوم متتالي"
                : `day${streak > 1 ? "s" : ""} streak`}
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground font-mono">
              {activeDays}{" "}
              {lang === "ar"
                ? "أيام نشطة"
                : `active day${activeDays !== 1 ? "s" : ""}`}
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h3 className="text-lg font-semibold mt-3 text-foreground">{plan.title}</h3>
        {plan.description && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {plan.description}
          </p>
        )}

        {/* Daily Streak & Progress Tracker */}
        <div className="mt-4 glass rounded-lg p-3 space-y-2 border border-border/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-foreground font-medium">
                {tr("plans_streak_progress", "Daily Streak & Progress")}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/25 font-mono font-semibold">
                +{dailyStep}%/{tx("day", "يوم")}
              </span>
            </div>
            <button
              onClick={() => setIsCalendarOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-muted/40 hover:bg-muted/70 text-muted-foreground hover:text-foreground transition-all font-medium border border-border/30"
              title={tx(
                "Open Streak & Missed Days Calendar",
                "فتح تقويم الالتزام والأيام الفائتة"
              )}
            >
              <Calendar className="h-3 w-3 text-primary" />
              <span>{tr("nav_calendar", "Calendar")}</span>
            </button>
          </div>

          {/* 7-Day Check-in Grid with Clear Day Names & Date Numbers */}
          <div className="grid grid-cols-7 gap-1 pt-1">
            {last7Days.map((date) => {
              const status = plan.dailyCheckins?.[date];
              const dayLabel = getWeekdayLabel(date, lang);
              const dayNum = parseInt(date.split("-")[2], 10);
              const isToday = date === new Date().toISOString().split("T")[0];

              return (
                <button
                  key={date}
                  onClick={() => onToggleCheckin(date)}
                  className={`
                    flex flex-col items-center justify-between gap-1 py-1.5 px-1 rounded-lg transition-all
                    ${isToday ? "ring-2 ring-primary/60 ring-offset-1 ring-offset-background font-bold shadow-sm" : ""}
                    ${
                      status === true
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                        : status === false
                        ? "bg-destructive/20 text-destructive border border-destructive/30"
                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50 border border-transparent"
                    }
                  `}
                  title={`${dayLabel} (${date})${isToday ? ` - ${tx("Today", "اليوم")}` : ""} (+${dailyStep}%)`}
                >
                  <span className="text-[9px] font-semibold leading-tight truncate w-full text-center">
                    {dayLabel}
                  </span>
                  <span className="text-[9px] font-mono opacity-75 leading-none">
                    {dayNum}
                  </span>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center mt-0.5">
                    {status === true ? (
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    ) : status === false ? (
                      <X className="h-3.5 w-3.5" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-current opacity-40" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
            <span>
              {activeDays} {tx("active", "نشط")} / {totalDays}{" "}
              {tx("total days", "إجمالي الأيام")}
            </span>
            <span className="font-mono">
              {calculatedProgress}% {tx("streak pace", "وتيرة الالتزام")}
            </span>
          </div>
        </div>

        {/* Deadline & Countdown */}
        <div className="mt-4 glass rounded-lg p-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <Calendar className="h-3 w-3" />
            <span>
              {tr("plans_due", "Due")}: {formatDate(plan.deadline, lang)}
            </span>
          </div>
          <CountdownDisplay deadline={plan.deadline} size="md" />
        </div>

        {/* Clean, Unified Completion Progress (Consistent with Dashboard, No Cluttered Jump Buttons) */}
        <div className="mt-4 glass rounded-lg p-3 border border-border/30 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-foreground">
                {tr("plans_completion_progress", "Completion Progress")}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {tx(
                  `Drag slider or check in daily (+${dailyStep}%/day)`,
                  `اسحب المؤشر أو سجل حضورك اليومي (+${dailyStep}%/يوم)`
                )}
              </p>
            </div>
            <ProgressRing
              progress={plan.progress}
              size={44}
              strokeWidth={4}
              color={getCategoryRingColor(plan.category)}
              showLabel={true}
            />
          </div>

          {/* Smooth, single draggable progress bar — no cluttered jump buttons */}
          <div className="pt-1">
            <Slider
              value={[plan.progress]}
              min={0}
              max={100}
              step={1}
              onValueChange={(val) => onUpdateProgress(val[0])}
              className="cursor-pointer py-1"
            />
          </div>
        </div>
      </GlassCard>

      {/* Streak & Missed Days Calendar Modal */}
      <PlanStreakCalendarModal
        plan={plan}
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        onToggleCheckin={onToggleCheckin}
      />
    </>
  );
}

interface PlanStreakCalendarModalProps {
  plan: Plan;
  isOpen: boolean;
  onClose: () => void;
  onToggleCheckin: (date: string) => void;
}

function PlanStreakCalendarModal({
  plan,
  isOpen,
  onClose,
  onToggleCheckin,
}: PlanStreakCalendarModalProps) {
  const { lang, tx } = useLanguage();
  const [viewDate, setViewDate] = useState(() => new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthNamesEn = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const monthNamesAr = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ];

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const todayStr = new Date().toISOString().split("T")[0];
  const startDateStr = (plan.createdAt || new Date().toISOString()).split("T")[0];
  const deadlineStr = new Date(plan.deadline).toISOString().split("T")[0];

  const streak = getStreak(plan.dailyCheckins);
  const { activeDays, dailyStep } = getPlanStreakProgress(plan);

  let missedDays = 0;
  const todayDate = new Date();
  const planStartDate = new Date(plan.createdAt || Date.now());
  const diffFromStart = Math.max(
    0,
    Math.floor((todayDate.getTime() - planStartDate.getTime()) / (1000 * 60 * 60 * 24))
  );

  for (let i = 1; i <= diffFromStart; i++) {
    const d = new Date(todayDate);
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().split("T")[0];
    if (dStr >= startDateStr && dStr <= deadlineStr) {
      if (plan.dailyCheckins?.[dStr] !== true) {
        missedDays++;
      }
    }
  }

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const mondayFirstIndex = (firstDayOfWeek + 6) % 7;
  const days = [];

  for (let i = 0; i < mondayFirstIndex; i++) {
    days.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    days.push(`${yyyy}-${mm}-${dd}`);
  }

  const weekHeaders =
    lang === "ar"
      ? ["الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"]
      : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="glass-card border-border/50 sm:max-w-[520px] p-5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg gradient-text">
            <Calendar className="h-5 w-5 text-primary" />
            <span>
              {tx("Streak & Missed Days Calendar", "تقويم الالتزام والأيام الفائتة")}
            </span>
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-xs">
            {plan.title} •{" "}
            {tx(
              "Track active consistency and missed days along your journey",
              "تتبع أيام التزامك والأيام الفائتة خلال رحلتك"
            )}
          </DialogDescription>
        </DialogHeader>

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-2 pt-2">
          <div className="glass rounded-lg p-2 text-center border border-orange-500/20">
            <p className="text-[10px] text-muted-foreground">
              {tx("Current Streak", "السلسلة الحالية")}
            </p>
            <p className="text-sm font-bold text-orange-400 flex items-center justify-center gap-1 mt-0.5">
              <Flame className="h-3.5 w-3.5 fill-orange-400" />
              {streak} {tx("days", "يوم")}
            </p>
          </div>
          <div className="glass rounded-lg p-2 text-center border border-emerald-500/20">
            <p className="text-[10px] text-muted-foreground">
              {tx("Completed", "مكتمل")}
            </p>
            <p className="text-sm font-bold text-emerald-400 mt-0.5">
              {activeDays} {tx("days", "يوم")}
            </p>
          </div>
          <div className="glass rounded-lg p-2 text-center border border-destructive/20">
            <p className="text-[10px] text-muted-foreground">
              {tx("Missed", "فائت")}
            </p>
            <p className="text-sm font-bold text-destructive mt-0.5">
              {missedDays} {tx("days", "يوم")}
            </p>
          </div>
          <div className="glass rounded-lg p-2 text-center border border-primary/20">
            <p className="text-[10px] text-muted-foreground">
              {tx("Daily Pace", "المعدل اليومي")}
            </p>
            <p className="text-sm font-bold text-primary mt-0.5">+{dailyStep}%</p>
          </div>
        </div>

        {/* Month Switcher */}
        <div className="flex items-center justify-between pt-3 pb-1">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg glass hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-all"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-bold font-mono text-foreground">
            {lang === "ar" ? monthNamesAr[month] : monthNamesEn[month]} {year}
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg glass hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-all"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Day of week headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted-foreground">
          {weekHeaders.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((dateStr, idx) => {
            if (!dateStr) {
              return <div key={`empty-${idx}`} className="h-10 rounded-lg bg-transparent" />;
            }

            const dayNum = parseInt(dateStr.split("-")[2], 10);
            const isToday = dateStr === todayStr;
            const isCompleted = plan.dailyCheckins?.[dateStr] === true;
            const isExplicitMissed = plan.dailyCheckins?.[dateStr] === false;
            const isPast = dateStr < todayStr;
            const isFuture = dateStr > todayStr;
            const isPastSinceStart = isPast && dateStr >= startDateStr;
            const isMissed = isExplicitMissed || (isPastSinceStart && !isCompleted);

            return (
              <button
                key={dateStr}
                onClick={() => onToggleCheckin(dateStr)}
                className={`
                  h-11 rounded-lg p-1 flex flex-col items-center justify-between text-xs transition-all relative
                  ${isToday ? "ring-2 ring-primary ring-offset-1 ring-offset-background font-bold" : ""}
                  ${
                    isCompleted
                      ? "bg-emerald-500/25 text-emerald-400 border border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                      : isMissed
                      ? "bg-destructive/20 text-destructive/90 border border-destructive/30"
                      : isFuture
                      ? "bg-muted/20 text-muted-foreground/60 border border-border/10 hover:bg-muted/40 hover:text-foreground"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50 border border-border/20"
                  }
                `}
              >
                <span className="text-[10px] leading-none">{dayNum}</span>
                <div className="flex items-center justify-center">
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5 stroke-[3] text-emerald-400" />
                  ) : isMissed ? (
                    <X className="h-3 w-3 text-destructive/80" />
                  ) : (
                    <div className="w-1.5 h-1.5 rounded-full bg-current opacity-20" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground pt-2 border-t border-border/30">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded bg-emerald-500/40 border border-emerald-500/60" />
            <span>{tx("Streak On", "التزام مكتمل")}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded bg-destructive/40 border border-destructive/60" />
            <span>{tx("Missed Day", "يوم فائت")}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded ring-1 ring-primary" />
            <span>{tx("Today", "اليوم")}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface PlanFormProps {
  initialData?: Plan;
  onSubmit: (plan: Omit<Plan, "id" | "createdAt">) => void;
  onCancel: () => void;
}

function PlanForm({ initialData, onSubmit, onCancel }: PlanFormProps) {
  const { customCategories, addCustomCategory } = useNeoFlow();
  const { lang, tr, tx } = useLanguage();
  const [title, setTitle] = useState(initialData?.title || "");
  const [category, setCategory] = useState<CategoryType>(initialData?.category || "study");
  const [customTagInput, setCustomTagInput] = useState("");
  const [deadline, setDeadline] = useState(
    initialData?.deadline
      ? new Date(initialData.deadline).toISOString().slice(0, 16)
      : ""
  );
  const [description, setDescription] = useState(initialData?.description || "");
  const [progress, setProgress] = useState(initialData?.progress || 0);
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");

  const availableCategories = Array.from(
    new Set([
      ...Object.keys(CATEGORY_LABELS),
      ...(customCategories || []),
      ...(category ? [category] : []),
    ])
  );

  const handleAddNewCategory = () => {
    const trimmed = customTagInput.trim().toLowerCase();
    if (!trimmed) return;
    addCustomCategory(trimmed);
    setCategory(trimmed);
    setCustomTagInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !deadline) return;

    const payload: Omit<Plan, "id" | "createdAt"> = {
      title,
      category: category || "study",
      deadline: new Date(deadline).toISOString(),
      description,
      progress,
    };
    if (imageUrl && imageUrl.trim().length > 0) {
      payload.imageUrl = imageUrl.trim();
    }
    if (initialData?.dailyCheckins) {
      payload.dailyCheckins = initialData.dailyCheckins;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">{tx("Plan Title", "عنوان الخطة")}</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tx("e.g., Finish Flutter Course", "مثال: إتمام دورة Flutter")}
          className="bg-muted/50 border-border/50"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">{tx("Category / Tag", "الفئة / الوسم")}</Label>
        <Select value={category} onValueChange={(v) => setCategory(v as CategoryType)}>
          <SelectTrigger className="bg-muted/50 border-border/50">
            <SelectValue>{getCategoryLabel(category, lang)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {availableCategories.map((key) => (
              <SelectItem key={key} value={key}>
                {getCategoryLabel(key, lang)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Inline Custom Category / Tag Creator */}
        <div className="flex items-center gap-2 pt-1">
          <Input
            value={customTagInput}
            onChange={(e) => setCustomTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddNewCategory();
              }
            }}
            placeholder={tx(
              "Or type a new tag (e.g. religion, quran, fitness)...",
              "أو اكتب وسماً جديداً (مثل: دين، قرآن، لياقة)..."
            )}
            className="h-8 text-xs bg-muted/30 border-border/40"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddNewCategory}
            className="h-8 text-xs border-primary/30 text-primary hover:bg-primary/20 shrink-0"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            {tx("Add Tag", "إضافة وسم")}
          </Button>
        </div>
      </div>

      <PreciseDateTimePicker
        value={deadline}
        onChange={setDeadline}
        label={tx(
          "Exact Target Plan Deadline (Hour & Minute)",
          "الموعد النهائي للخطة (اليوم والساعة)"
        )}
      />

      <div className="space-y-2">
        <Label htmlFor="description">
          {tx("Description (optional)", "الوصف (اختياري)")}
        </Label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={tx("Brief description of your plan", "وصف مختصر لخطتك")}
          className="bg-muted/50 border-border/50"
        />
      </div>

      <ImagePicker
        value={imageUrl}
        onChange={setImageUrl}
        titleQuery={title}
        label={tx(
          "Plan Cover Image / Visual Goal (Optional)",
          "صورة غلاف الخطة / الهدف البصري (اختياري)"
        )}
      />

      <div className="space-y-2">
        <Label>
          {tx("Progress", "نسبة الإنجاز")}: {progress}%
        </Label>
        <Slider
          value={[progress]}
          onValueChange={(v) => setProgress(v[0])}
          max={100}
          step={1}
          className="py-2"
        />
      </div>

      <div className="flex gap-2 justify-end pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          {tr("action_cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
        >
          {initialData
            ? tx("Update Plan", "تحديث الخطة")
            : tx("Create Plan", "إنشاء الخطة")}
        </Button>
      </div>
    </form>
  );
}
