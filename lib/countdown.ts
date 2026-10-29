export interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
  isExpired: boolean;
}

export const ARABIC_WEEKDAYS_SHORT = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

export const ENGLISH_WEEKDAYS_SHORT = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

export function getWeekdayLabel(
  dateInput: string | Date,
  lang: "en" | "ar" = "en"
): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const dayIdx = d.getDay();
  return lang === "ar"
    ? ARABIC_WEEKDAYS_SHORT[dayIdx] || ""
    : ENGLISH_WEEKDAYS_SHORT[dayIdx] || "";
}

export function calculateCountdown(deadline: string): CountdownTime {
  const now = new Date().getTime();
  const target = new Date(deadline).getTime();
  const total = target - now;

  if (total <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      total: 0,
      isExpired: true,
    };
  }

  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((total % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, total, isExpired: false };
}

export function formatCountdown(
  countdown: CountdownTime,
  lang: "en" | "ar" = "en"
): string {
  if (countdown.isExpired) return lang === "ar" ? "منتهي" : "Expired";

  const dUnit = lang === "ar" ? " يوم" : "d";
  const hUnit = lang === "ar" ? " ساعة" : "h";
  const mUnit = lang === "ar" ? " د" : "m";
  const sUnit = lang === "ar" ? " ث" : "s";

  const parts = [];
  if (countdown.days > 0) parts.push(`${countdown.days}${dUnit}`);
  if (countdown.hours > 0 || countdown.days > 0)
    parts.push(`${countdown.hours}${hUnit}`);
  if (countdown.minutes > 0 || countdown.hours > 0 || countdown.days > 0)
    parts.push(`${countdown.minutes}${mUnit}`);
  parts.push(`${countdown.seconds}${sUnit}`);

  return parts.join(" ");
}

export function getUrgencyLevel(
  countdown: CountdownTime
): "critical" | "warning" | "normal" {
  if (countdown.isExpired) return "critical";
  if (countdown.days === 0 && countdown.hours < 24) return "critical";
  if (countdown.days <= 3) return "warning";
  return "normal";
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string, lang: "en" | "ar" = "en"): string {
  try {
    const d = new Date(date);
    if (lang === "ar") {
      const weekday = ARABIC_WEEKDAYS_SHORT[d.getDay()];
      const rest = new Intl.DateTimeFormat("ar-EG", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(d);
      return `${weekday}، ${rest}`;
    }
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  } catch {
    return date;
  }
}

export function formatDateTime(date: string, lang: "en" | "ar" = "en"): string {
  try {
    const d = new Date(date);
    if (lang === "ar") {
      const weekday = ARABIC_WEEKDAYS_SHORT[d.getDay()];
      const rest = new Intl.DateTimeFormat("ar-EG", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(d);
      return `${weekday}، ${rest}`;
    }
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(d);
  } catch {
    return date;
  }
}

/**
 * Calculate total days in a plan duration (minimum 1 day)
 */
export function getPlanTotalDays(plan: {
  createdAt?: string;
  deadline: string;
}): number {
  const startDate = new Date(plan.createdAt || Date.now());
  const endDate = new Date(plan.deadline);
  const diffTime = endDate.getTime() - startDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

/**
 * Calculate the daily percentage step based on plan duration
 */
export function getPlanDailyStep(plan: {
  createdAt?: string;
  deadline: string;
}): number {
  const totalDays = getPlanTotalDays(plan);
  return Math.max(0.5, Math.round((100 / totalDays) * 10) / 10);
}

/**
 * Calculate progress and pace based on active streak check-ins
 */
export function getPlanStreakProgress(plan: {
  createdAt?: string;
  deadline: string;
  dailyCheckins?: Record<string, boolean>;
}): {
  activeDays: number;
  totalDays: number;
  calculatedProgress: number;
  dailyStep: number;
} {
  const totalDays = getPlanTotalDays(plan);
  const activeDays = Object.values(plan.dailyCheckins || {}).filter(
    (v) => v === true
  ).length;
  const calculatedProgress = Math.min(
    100,
    Math.max(0, Math.round((activeDays / totalDays) * 100))
  );
  const dailyStep = Math.max(0.5, Math.round((100 / totalDays) * 10) / 10);
  return { activeDays, totalDays, calculatedProgress, dailyStep };
}
