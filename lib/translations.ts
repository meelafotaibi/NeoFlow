"use client";

/**
 * NeoFlow Complete Bilingual Dictionary (English & Arabic)
 * قاموس الترجمة الشامل لمشروع نيو فلو (الإنجليزية والعربية)
 *
 * This file contains every word, phrase, and UI label across all modules in the project,
 * allowing effortless language switching, i18n localization, and Arabic support.
 */

import { useState, useEffect } from "react";

export type Language = "en" | "ar";

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    ar: string;
    description?: string;
  };
}

export const DICTIONARY: TranslationDictionary = {
  // ── 1. Navigation & App Shell ──
  app_name: { en: "NeoFlow", ar: "نيو فلو", description: "Application title" },
  app_tagline: { en: "Personal Command Center & Life OS", ar: "مركز القيادة الشخصي ونظام إدارة الحياة" },
  nav_dashboard: { en: "Dashboard", ar: "لوحة التحكم" },
  nav_plans: { en: "Plans", ar: "الخطط والأهداف" },
  nav_tasks: { en: "Tasks", ar: "المهام" },
  nav_finance: { en: "Finance", ar: "المالية والادخار" },
  nav_analytics: { en: "Analytics", ar: "التحليلات والإحصائيات" },
  nav_history: { en: "History", ar: "السجل والأنشطة" },
  nav_focus: { en: "Focus Studio", ar: "أستوديو التركيز" },
  nav_calendar: { en: "Calendar", ar: "التقويم" },
  nav_settings: { en: "Settings", ar: "الإعدادات" },
  nav_backup: { en: "Backup & Restore", ar: "النسخ الاحتياطي والاستعادة" },
  system_status: { en: "System Status", ar: "حالة النظام" },
  all_systems_online: { en: "All systems online", ar: "جميع الأنظمة تعمل بكفاءة" },

  // ── 2. Common Actions & Controls ──
  action_add: { en: "Add", ar: "إضافة" },
  action_create: { en: "Create", ar: "إنشاء" },
  action_edit: { en: "Edit", ar: "تعديل" },
  action_delete: { en: "Delete", ar: "حذف" },
  action_save: { en: "Save", ar: "حفظ" },
  action_cancel: { en: "Cancel", ar: "إلغاء" },
  action_update: { en: "Update", ar: "تحديث" },
  action_confirm: { en: "Confirm", ar: "تأكيد" },
  action_close: { en: "Close", ar: "إغلاق" },
  action_search: { en: "Search", ar: "بحث" },
  action_filter: { en: "Filter", ar: "تصفية" },
  action_all: { en: "All", ar: "الكل" },
  action_view_all: { en: "View All", ar: "عرض الكل" },
  action_sync: { en: "Sync", ar: "مزامنة" },
  action_export_pdf: { en: "Export PDF", ar: "تصدير PDF" },
  action_export_json: { en: "Export JSON", ar: "تصدير JSON" },
  action_import: { en: "Import", ar: "استيراد" },
  action_start: { en: "Start", ar: "بدء" },
  action_pause: { en: "Pause", ar: "إيقاف مؤقت" },
  action_reset: { en: "Reset", ar: "إعادة ضبط" },
  action_lock: { en: "Lock Vault", ar: "قفل الخزنة" },
  action_unlock: { en: "Unlock Vault", ar: "فتح الخزنة" },

  // ── 3. Plans Module ──
  plans_title: { en: "Plans", ar: "الخطط" },
  plans_subtitle: { en: "Track your goals with live countdowns & visual progress", ar: "تتبع أهدافك مع عدادات تنازلية حية ومؤشرات إنجاز بصرية" },
  plans_create_new: { en: "Create New Plan", ar: "إنشاء خطة جديدة" },
  plans_edit_plan: { en: "Edit Plan", ar: "تعديل الخطة" },
  plans_no_plans: { en: "No plans yet", ar: "لا توجد خطط حتى الآن" },
  plans_no_plans_desc: { en: "Create your first plan to start tracking your goals", ar: "أنشئ خطتك الأولى للبدء في تتبع أهدافك" },
  plans_form_title: { en: "Title", ar: "عنوان الخطة" },
  plans_form_title_placeholder: { en: "e.g., Finish Flutter Course", ar: "مثال: إنهاء دورة فلاتر" },
  plans_form_category: { en: "Category", ar: "التصنيف" },
  plans_form_deadline: { en: "Exact Target Plan Deadline", ar: "الموعد النهائي المستهدف بدقة" },
  plans_form_description: { en: "Description (optional)", ar: "الوصف (اختياري)" },
  plans_form_desc_placeholder: { en: "Brief description of your plan", ar: "وصف موجز لخطتك" },
  plans_form_image: { en: "Plan Cover Image / Visual Goal", ar: "صورة غلاف الخطة / الهدف البصري" },
  plans_form_progress: { en: "Progress", ar: "نسبة الإنجاز" },

  // Plans Categories
  category_study: { en: "Study", ar: "دراسة" },
  category_skill: { en: "Skill", ar: "مهارة" },
  category_life: { en: "Life", ar: "حياة" },
  category_exam: { en: "Exam", ar: "اختبار" },
  category_habit: { en: "Habit", ar: "عادة" },
  category_all: { en: "All Categories", ar: "جميع التصنيفات" },

  // Plans Streaks & Progress
  plans_daily_streak: { en: "Daily Streak & Progress", ar: "الحماس اليومي والإنجاز" },
  plans_active_days: { en: "active days", ar: "أيام نشطة" },
  plans_active_day_single: { en: "active day", ar: "يوم نشط" },
  plans_day_streak: { en: "day streak", ar: "أيام متتالية" },
  plans_pace: { en: "Pace", ar: "المعدل اليومي" },
  plans_per_day: { en: "/day", ar: "/يوم" },
  plans_holding_streak_msg: { en: "Holding streak advances progress each day!", ar: "الحفاظ على الحماس اليومي يرفع نسبة الإنجاز يومياً!" },
  plans_checkin_prompt: { en: "Check in today to keep your streak moving progress forward!", ar: "سجل إنجازك اليوم لمواصلة تقدم الخطة!" },
  plans_completion_progress: { en: "Completion Progress", ar: "نسبة التقدم الكلية" },
  plans_sync_streak: { en: "Sync with streak", ar: "مزامنة مع الحماس" },
  plans_due: { en: "Due", ar: "ينتهي في" },

  // ── 4. Tasks & Flexible Scheduling Module ──
  tasks_title: { en: "Tasks & Focus Board", ar: "لوحة المهام والتركيز" },
  tasks_subtitle: { en: "Flexible scheduled dates (auto To Do → In Progress) or manual start anytime", ar: "جدولة مرنة بالتاريخ (تحويل تلقائي إلى قيد التنفيذ) أو بدء يدوي في أي وقت" },
  tasks_add_task: { en: "Add Task", ar: "إضافة مهمة" },
  tasks_edit_task: { en: "Edit Task", ar: "تعديل المهمة" },
  tasks_no_tasks: { en: "No tasks found", ar: "لا توجد مهام" },
  tasks_task_title: { en: "Task Title", ar: "عنوان المهمة" },
  tasks_priority: { en: "Priority", ar: "الأولوية" },
  tasks_priority_low: { en: "Low", ar: "منخفضة" },
  tasks_priority_medium: { en: "Medium", ar: "متوسطة" },
  tasks_priority_high: { en: "High", ar: "عالية" },
  tasks_status: { en: "Status", ar: "الحالة" },
  tasks_status_todo: { en: "To Do", ar: "قيد الانتظار" },
  tasks_status_in_progress: { en: "In Progress", ar: "قيد التنفيذ" },
  tasks_status_done: { en: "Done", ar: "مكتملة" },
  tasks_subtasks: { en: "Subtasks", ar: "المهام الفرعية" },
  tasks_add_subtask: { en: "Add Subtask", ar: "إضافة مهمة فرعية" },
  tasks_estimated_minutes: { en: "Estimated Minutes", ar: "الوقت المقدر (بالدقائق)" },
  tasks_tags: { en: "Tags", ar: "الوسوم" },
  tasks_due_today: { en: "Due Today", ar: "تستحق اليوم" },
  tasks_overdue: { en: "Overdue", ar: "متأخرة" },
  tasks_completed: { en: "Completed", ar: "المكتملة" },
  tasks_scheduled_date: { en: "Scheduled Start Date (To Do → In Progress)", ar: "تاريخ البدء المجدول (من الانتظار إلى قيد التنفيذ)" },
  tasks_schedule_mode_manual: { en: "Manual Start (Flexible)", ar: "بدء يدوي مرن" },
  tasks_schedule_mode_scheduled: { en: "Schedule for Date", ar: "جدولة لتاريخ محدد" },
  tasks_start_now: { en: "Start Now", ar: "ابدأ الآن" },
  tasks_auto_move_label: { en: "Auto-move from To Do to In Progress on scheduled date", ar: "نقل تلقائي من قيد الانتظار إلى قيد التنفيذ عند حلول التاريخ" },

  // ── 5. Finance & Savings Module ──
  finance_title: { en: "Finance & Savings", ar: "المالية والمدخرات" },
  finance_subtitle: { en: "Track goals, simulate purchases, and manage savings", ar: "تتبع الأهداف المالية، حاكِ المشتريات، وأدر مدخراتك" },
  finance_saved_amount: { en: "Total Saved", ar: "إجمالي المدخرات" },
  finance_add_savings: { en: "Add to Savings", ar: "إيداع في المدخرات" },
  finance_withdraw: { en: "Withdraw", ar: "سحب من المدخرات" },
  finance_financial_goals: { en: "Wishlist & Financial Goals", ar: "الأهداف المالية وقائمة الرغبات" },
  finance_add_goal: { en: "Add Financial Goal", ar: "إضافة هدف مالي" },
  finance_goal_name: { en: "Item / Goal Name", ar: "اسم الهدف / المشتريات" },
  finance_price: { en: "Price", ar: "السعر" },
  finance_purchase: { en: "Purchase Goal", ar: "شراء الهدف" },
  finance_purchased: { en: "Purchased", ar: "تم الشراء" },
  finance_unpurchase: { en: "Undo Purchase", ar: "تراجع عن الشراء" },
  finance_simulator: { en: "Smart Savings Simulator", ar: "محاكي الادخار الذكي" },
  finance_ledger: { en: "Transaction Ledger", ar: "سجل المعاملات المالية" },
  finance_transaction_deposit: { en: "Deposit", ar: "إيداع" },
  finance_transaction_withdrawal: { en: "Withdrawal", ar: "سحب" },
  finance_transaction_purchase: { en: "Purchase", ar: "شراء" },
  finance_transaction_refund: { en: "Refund", ar: "استرداد" },

  // ── 6. Dashboard & Command Center ──
  dash_welcome: { en: "Life OS Command Center", ar: "مركز القيادة لنظام إدارة الحياة" },
  dash_good_morning: { en: "Good morning", ar: "صباح الخير" },
  dash_good_afternoon: { en: "Good afternoon", ar: "مساء الخير" },
  dash_good_evening: { en: "Good evening", ar: "مساء النور" },
  dash_good_night: { en: "Good night", ar: "تصبح على خير" },
  dash_active_plans: { en: "Active Plans", ar: "الخطط النشطة" },
  dash_avg_progress: { en: "avg progress", ar: "متوسط الإنجاز" },
  dash_tasks_stat: { en: "Tasks", ar: "المهام" },
  dash_completion_rate: { en: "completion rate", ar: "معدل الإنجاز" },
  dash_saved: { en: "Saved", ar: "المدخرات" },
  dash_goals_tracked: { en: "goals tracked", ar: "أهداف متتبعة" },
  dash_goal_progress: { en: "Goal Progress", ar: "تقدم الأهداف المالية" },
  dash_remaining: { en: "remaining", ar: "متبقي" },
  dash_nearest_deadline: { en: "Nearest Target Deadline", ar: "أقرب موعد نهائي مستهدف" },
  dash_time_remaining: { en: "Time Remaining", ar: "الوقت المتبقي" },
  dash_no_upcoming: { en: "No upcoming deadlines", ar: "لا توجد مواعيد نهائية قادمة" },
  dash_recent_plans: { en: "Active Plans & Visual Progress", ar: "الخطط النشطة والتقدم البصري" },
  dash_recent_tasks: { en: "Priority & Scheduled Tasks", ar: "المهام ذات الأولوية والمجدولة" },

  // ── 7. Focus Studio (Circular Progress Ring & Audio) ──
  focus_title: { en: "Focus Studio", ar: "أستوديو التركيز" },
  focus_pomodoro: { en: "Circular Deep Work Timer", ar: "الحلقة الدائرية للتركيز العميق" },
  focus_work_time: { en: "Focus", ar: "تركيز" },
  focus_short_break: { en: "Break", ar: "استراحة" },
  focus_long_break: { en: "Rest", ar: "استجمام" },
  focus_ambient_sound: { en: "Ambient Focus Wave", ar: "موجات صوتية للتركيز" },
  focus_sound_rain: { en: "Rainfall", ar: "صوت المطر" },
  focus_sound_forest: { en: "Forest Birds", ar: "طيور الغابة" },
  focus_sound_cyberpunk: { en: "Deep Focus Drone", ar: "تردد التركيز العميق" },
  focus_sound_whitenoise: { en: "White Noise", ar: "الضوضاء البيضاء" },
  focus_volume: { en: "Volume", ar: "مستوى الصوت" },

  // ── 8. AI Intelligence & Smart Focus Engine ──
  ai_copilot: { en: "NEXA AI", ar: "ذكاء نيكسا (NEXA AI)" },
  ai_productivity_score: { en: "Flow State Index", ar: "مؤشر التدفق والإنتاجية" },
  ai_focus_efficiency: { en: "Focus Efficiency", ar: "كفاءة التركيز" },
  ai_smart_recommendation: { en: "Smart Action Recommendation", ar: "التوصية الذكية المقترحة" },
  ai_ask_copilot: { en: "Execute NEXA", ar: "تشغيل نيكسا" },
  ai_analyzing: { en: "Analyzing your workspace...", ar: "جاري تحليل مساحة عملك..." },

  // ── 9. Crypto Vault & Cloud Authentication ──
  vault_title: { en: "Security & Crypto Vault", ar: "الأمان والخزنة المشفرة" },
  vault_encrypted: { en: "AES-GCM 256-bit Encrypted", ar: "مشفر بالكامل بمعيار AES-GCM 256-bit" },
  vault_status_locked: { en: "Vault Locked", ar: "الخزنة مقفلة" },
  vault_status_unlocked: { en: "Vault Unlocked", ar: "الخزنة مفتوحة" },
  vault_enter_pin: { en: "Enter Vault Passkey", ar: "أدخل مفتاح الأمان للخزنة" },
  auth_sign_in: { en: "Sign In", ar: "تسجيل الدخول" },
  auth_register: { en: "Create Account", ar: "إنشاء حساب" },
  auth_sign_out: { en: "Sign Out", ar: "تسجيل الخروج" },
  auth_guest_mode: { en: "Continue as Guest", ar: "المتابعة كضيف" },
  auth_cloud_sync: { en: "Real-time Cloud Sync", ar: "مزامنة سحابية فورية" },

  // ── 10. Time & Countdown Units ──
  unit_days: { en: "days", ar: "أيام" },
  unit_day: { en: "day", ar: "يوم" },
  unit_hours: { en: "hours", ar: "ساعات" },
  unit_hour: { en: "hour", ar: "ساعة" },
  unit_minutes: { en: "minutes", ar: "دقائق" },
  unit_minute: { en: "minute", ar: "دقيقة" },
  unit_seconds: { en: "seconds", ar: "ثوانٍ" },
  unit_second: { en: "second", ar: "ثانية" },
  unit_expired: { en: "Expired", ar: "منتهي" },
  unit_today: { en: "Today", ar: "اليوم" },
  unit_yesterday: { en: "Yesterday", ar: "أمس" },
  unit_tomorrow: { en: "Tomorrow", ar: "غداً" },

  // ── 11. Days of the Week ──
  day_mon: { en: "Monday", ar: "الإثنين" },
  day_tue: { en: "Tuesday", ar: "الثلاثاء" },
  day_wed: { en: "Wednesday", ar: "الأربعاء" },
  day_thu: { en: "Thursday", ar: "الخميس" },
  day_fri: { en: "Friday", ar: "الجمعة" },
  day_sat: { en: "Saturday", ar: "السبت" },
  day_sun: { en: "Sunday", ar: "الأحد" },
  day_mon_short: { en: "M", ar: "ن" },
  day_tue_short: { en: "T", ar: "ث" },
  day_wed_short: { en: "W", ar: "ر" },
  day_thu_short: { en: "T", ar: "خ" },
  day_fri_short: { en: "F", ar: "ج" },
  day_sat_short: { en: "S", ar: "س" },
  day_sun_short: { en: "S", ar: "ح" },
};

/**
 * Direct English to Arabic translation lookup function.
 */
export function t(key: string, lang: Language = "en"): string {
  if (DICTIONARY[key]) {
    return DICTIONARY[key][lang] || DICTIONARY[key].en;
  }
  return String(key);
}

/**
 * Translates any English string to Arabic by searching dictionary values.
 */
export function translateEnToAr(englishText: string): string {
  const match = Object.values(DICTIONARY).find(
    (item) => item.en.toLowerCase() === englishText.trim().toLowerCase()
  );
  return match ? match.ar : englishText;
}

/**
 * Complete JSON export of English and Arabic for localization files
 */
export const LOCALES = {
  en: Object.entries(DICTIONARY).reduce<Record<string, string>>((acc, [key, val]) => {
    acc[key] = val.en;
    return acc;
  }, {}),
  ar: Object.entries(DICTIONARY).reduce<Record<string, string>>((acc, [key, val]) => {
    acc[key] = val.ar;
    return acc;
  }, {}),
};

// ── Lightweight Global Language State (No Context/JSX needed in .ts) ──
let currentLang: Language = "en";
const langListeners = new Set<(l: Language) => void>();

export function setGlobalLanguage(next: Language): void {
  currentLang = next;
  if (typeof document !== "undefined") {
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  }
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("neoflow-lang", next);
    } catch {}
  }
  langListeners.forEach((fn) => fn(next));
}

export function useLanguage() {
  const [lang, setLangState] = useState<Language>(currentLang);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("neoflow-lang") as Language | null;
        if ((saved === "ar" || saved === "en") && saved !== currentLang) {
          setGlobalLanguage(saved);
        } else {
          document.documentElement.lang = currentLang;
          document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
        }
      } catch {}
    }

    const listener = (next: Language) => setLangState(next);
    langListeners.add(listener);
    return () => {
      langListeners.delete(listener);
    };
  }, []);

  const setLang = (next: Language) => setGlobalLanguage(next);
  const toggleLang = () => setGlobalLanguage(currentLang === "en" ? "ar" : "en");
  const tr = (key: string, fallback?: string): string => {
    if (DICTIONARY[key]) {
      return DICTIONARY[key][lang] || DICTIONARY[key].en;
    }
    return fallback || key;
  };
  const tx = (enText: string, arText: string): string => (lang === "ar" ? arText : enText);

  return {
    lang,
    isRtl: lang === "ar",
    setLang,
    toggleLang,
    tr,
    tx,
  };
}

export function getCategoryLabel(category: string, lang: Language = "en"): string {
  const key = (category || "study").toLowerCase().trim();
  const map: Record<string, { en: string; ar: string }> = {
    study: { en: "Study", ar: "دراسة" },
    skill: { en: "Skill", ar: "مهارة" },
    life: { en: "Life", ar: "حياة" },
    religion: { en: "Religion", ar: "دين" },
    exam: { en: "Exam", ar: "اختبار" },
    habit: { en: "Habit", ar: "عادة" },
    work: { en: "Work", ar: "عمل" },
    health: { en: "Health", ar: "صحة" },
    finance: { en: "Finance", ar: "مالية" },
    quran: { en: "Quran", ar: "قرآن" },
    fitness: { en: "Fitness", ar: "لياقة" },
  };
  if (map[key]) {
    return map[key][lang];
  }
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function getStatusLabel(status: string, lang: Language = "en"): string {
  const map: Record<string, { en: string; ar: string }> = {
    todo: { en: "To Do", ar: "قيد الانتظار" },
    "in-progress": { en: "In Progress", ar: "قيد التنفيذ" },
    done: { en: "Done", ar: "مكتمل" },
  };
  return map[status]?.[lang] || status;
}

export function getPriorityLabel(priority: string, lang: Language = "en"): string {
  const map: Record<string, { en: string; ar: string }> = {
    low: { en: "Low", ar: "منخفضة" },
    medium: { en: "Medium", ar: "متوسطة" },
    high: { en: "High", ar: "عالية" },
  };
  return map[priority]?.[lang] || priority;
}

export default DICTIONARY;
