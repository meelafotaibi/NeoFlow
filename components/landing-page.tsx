"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/glass-card";
import { useLanguage } from "@/lib/translations";
import { useNeoFlow } from "@/lib/store";
import {
  Zap,
  Brain,
  Target,
  Wallet,
  Globe,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Flame,
  Bot,
  Timer,
  CheckSquare,
  Settings,
  BarChart3,
} from "lucide-react";

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenAuth: () => void;
}

export function LandingPage({ onLaunchApp, onOpenAuth }: LandingPageProps) {
  const { lang, toggleLang, tx } = useLanguage();
  const { currency, toggleCurrency } = useNeoFlow();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: tx("What is NEXA AI inside NeoFlow?", "ما هو محرك الذكاء الاصطناعي NEXA في نيو فلو؟"),
      a: tx(
        "NEXA is your context-aware strategic intelligence partner built into the Dashboard. It reads your active plans, scheduled tasks, and savings balance to generate roadmaps, create tasks (manual or scheduled), and build financial goals with 1-click approval.",
        "محرك NEXA هو شريكك الاستراتيجي الذكي المدمج في لوحة التحكم. يقرأ خططك النشطة ومهامك المجدولة ورصيد مدخراتك ليقترح خرائط طريق ومهام وأهدافاً مالية بضغطة زر واحدة."
      ),
    },
    {
      q: tx(
        "How do Plans, Custom Tags, and Streaks work?",
        "كيف تعمل الخطط والوسوم المخصصة وسلاسل الالتزام؟"
      ),
      a: tx(
        "You can create plans with cover photos, live countdowns, a 7-day check-in grid, and a full monthly streak calendar. Choose from built-in tags (Study, Skill, Life, Religion, Habit, Exam, Work, Health) or add your own custom tags that stay saved permanently.",
        "يمكنك إنشاء خطط مع صور غلاف وعد تنازلي حي وجدول التزام أسبوعي وتقويم شهري كامل. اختر من الوسوم المدمجة (دراسة، مهارة، حياة، دين، عادة، اختبار، عمل، صحة) أو أضف وسومك الخاصة التي تُحفظ بشكل دائم."
      ),
    },
    {
      q: tx(
        "How does flexible Task Scheduling work?",
        "كيف تعمل جدولة المهام المرنة؟"
      ),
      a: tx(
        "Every task can be started manually anytime with one click, or assigned a Scheduled Start Date so it automatically moves from 'To Do' to 'In Progress' when its date arrives. You can also attach any task to the Circular Focus Studio timer.",
        "يمكنك بدء أي مهمة يدوياً في أي وقت بضغطة زر، أو تحديد تاريخ بدء مجدول لتنتقل تلقائياً من 'قيد الانتظار' إلى 'قيد التنفيذ' عند حلول موعدها، أو ربطها بمؤقت التركيز الدائري."
      ),
    },
    {
      q: tx(
        "Which languages and currencies are supported?",
        "ما هي اللغات والعملات المدعومة فعلياً في النظام؟"
      ),
      a: tx(
        "NeoFlow supports full English (LTR) and Arabic (RTL) localization across every page, plus real-time switching between Saudi Riyal (SAR ﷼) and US Dollar (USD $) in the Finance Page, Top Status Bar, and Account & Settings page.",
        "يدعم نيو فلو اللغتين الإنجليزية والعربية (RTL) بالكامل في جميع الصفحات، مع تبديل فوري بين الريال السعودي (SAR ﷼) والدولار الأمريكي (USD $) في صفحة المالية والشريط العلوي وصفحة الإعدادات."
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary selection:text-white">
      {/* Ambient Radial Background Lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-primary/15 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-secondary/15 rounded-full blur-[100px]" />
        <div className="absolute -bottom-40 right-1/4 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[120px]" />
      </div>

      {/* Sticky Header Bar */}
      <header className="sticky top-0 z-50 glass border-b border-border/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={onLaunchApp}>
            <img
              src="/icon.png"
              alt="NeoFlow Logo"
              className="w-10 h-10 rounded-xl object-cover border border-primary/30 shadow-md glow-blue"
            />
            <span className="text-xl font-bold gradient-text">
              {tx("NeoFlow", "نيو فلو")}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              {tx("Core Modules", "وحدات النظام")}
            </a>
            <a href="#nexa" className="hover:text-foreground transition-colors">
              {tx("NEXA AI", "الذكاء الاصطناعي NEXA")}
            </a>
            <a href="#preview" className="hover:text-foreground transition-colors">
              {tx("Live Capabilities", "الإمكانيات الحقيقية")}
            </a>
            <a href="#faq" className="hover:text-foreground transition-colors">
              {tx("FAQ", "الأسئلة الشائعة")}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Real Language Toggle */}
            <button
              onClick={toggleLang}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-primary/15 text-primary border border-primary/30 hover:bg-primary/25 transition-all"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === "en" ? "عربي" : "EN"}</span>
            </button>

            {/* Real SAR / USD Currency Toggle */}
            <button
              onClick={toggleCurrency}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-accent/15 text-accent border border-accent/30 hover:bg-accent/25 transition-all font-mono"
            >
              <span>{currency === "USD" ? "$ USD" : "﷼ SAR"}</span>
            </button>

            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenAuth}
              className="text-xs font-bold hover:bg-muted/60"
            >
              {tx("Sign In", "تسجيل الدخول")}
            </Button>
            <Button
              size="sm"
              onClick={onLaunchApp}
              className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold shadow-md glow-blue flex items-center gap-1.5"
            >
              <span>{tx("Open Dashboard", "فتح لوحة التحكم")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-20 px-4 max-w-6xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/40 text-xs text-primary font-bold shadow-lg">
          <Zap className="h-4 w-4 text-accent animate-pulse" />
          <span>
            {tx(
              "NeoFlow Life OS • Bilingual EN/AR • SAR & USD Financial Vault",
              "نظام تشغيل الحياة نيو فلو • عربي وإنجليزي • خزنة مالية بالريال والدولار"
            )}
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-foreground tracking-tight leading-[1.1]">
          {tx("Turn scattered goals into ", "حوّل أهدافك ومهامك إلى ")}{" "}
          <span className="gradient-text">
            {tx("daily visual progress.", "إنجاز يومي مرئي ومنظم.")}
          </span>
        </h1>

        <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {tx(
            "Track visual plans with custom tags (Study, Skill, Life, Religion & more), schedule tasks to auto-start on their date, run circular Pomodoro focus sessions, and simulate savings in SAR (﷼) or USD ($).",
            "تتبع خططك البصرية بوسوم مخصصة (دراسة، مهارة، حياة، دين وغيرها)، وجدول مهامك لتبدأ تلقائياً في موعدها، وشغّل جلسات التركيز الدائرية، وأدر مدخراتك بالريال السعودي (﷼) أو الدولار ($)."
          )}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button
            size="lg"
            onClick={onOpenAuth}
            className="w-full sm:w-auto px-8 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-sm shadow-xl glow-blue flex items-center justify-center gap-2"
          >
            <span>{tx("Sign In / Cloud Sync", "تسجيل الدخول والمزامنة السحابية")}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <Button
            size="lg"
            onClick={onLaunchApp}
            className="w-full sm:w-auto px-8 h-12 border border-primary/50 bg-muted/40 text-foreground hover:bg-primary hover:text-white hover:border-primary font-bold text-sm transition-all duration-300 shadow-md flex items-center justify-center gap-2"
          >
            <Bot className="h-4 w-4 text-accent" />
            <span>{tx("Launch Instant Workspace", "الدخول الفوري لمساحة العمل")}</span>
          </Button>
        </div>

        {/* Real System Highlights */}
        <div
          id="features"
          className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
        >
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-accent">NEXA AI</div>
            <div className="text-xs text-muted-foreground">
              {tx("Bilingual EN/AR Co-Pilot", "مساعد ذكي بالعربية والإنجليزية")}
            </div>
          </div>
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-primary">
              {tx("Custom Tags", "وسوم مخصصة")}
            </div>
            <div className="text-xs text-muted-foreground">
              {tx("Study, Life, Religion & More", "دراسة، حياة، دين والمزيد")}
            </div>
          </div>
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-secondary">
              {currency === "USD" ? "USD $ / SAR ﷼" : "SAR ﷼ / USD $"}
            </div>
            <div className="text-xs text-muted-foreground">
              {tx("Live Currency Toggle", "تبديل مباشر للعملة")}
            </div>
          </div>
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-emerald-400">
              {tx("Cloud + Local", "سحابي + محلي")}
            </div>
            <div className="text-xs text-muted-foreground">
              {tx("Instant Persistent Storage", "حفظ فوري ومستدام للبيانات")}
            </div>
          </div>
        </div>
      </section>

      {/* NEXA Intelligence Section */}
      <section id="nexa" className="relative z-10 px-4 max-w-6xl mx-auto pb-20">
        <GlassCard glow="purple" className="p-8 border border-secondary/30 rounded-2xl space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl text-start">
              <span className="text-xs font-bold text-secondary uppercase tracking-widest flex items-center gap-1.5">
                <Brain className="h-4 w-4" /> {tx("Powered by NEXA", "مدعوم بمحرك NEXA")}
              </span>
              <h2 className="text-3xl font-bold text-foreground">
                {tx(
                  "Context-Aware Strategic Intelligence",
                  "ذكاء استراتيجي يفهم خططك ومهامك"
                )}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {tx(
                  "Ask NEXA in English or Arabic to build a study roadmap, create a daily Quran or fitness habit plan, schedule tasks for specific dates, or calculate your savings timeline.",
                  "اطلب من NEXA بالعربية أو الإنجليزية بناء خطة دراسية، أو جدول التزام يومي للقرآن أو اللياقة، أو جدولة مهام لتواريخ محددة، أو حساب خطة ادخارك."
                )}
              </p>
            </div>
            <div className="glass p-6 rounded-xl border border-secondary/30 space-y-3 shrink-0 w-full md:w-80 font-mono text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{tx("Action Cards:", "بطاقات التنفيذ:")}</span>
                <span className="text-accent font-bold">
                  {tx("Plans, Tasks & Goals", "خطط ومهام وأهداف")}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{tx("Task Scheduling:", "جدولة المهام:")}</span>
                <span className="text-emerald-400 font-bold">
                  {tx("Auto or Manual Start", "بدء تلقائي أو يدوي")}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{tx("Languages:", "اللغات:")}</span>
                <span className="text-primary font-bold">English & العربية</span>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Real Modules Preview */}
      <section id="preview" className="relative z-10 px-4 max-w-6xl mx-auto pb-20">
        <GlassCard
          glow="blue"
          className="p-6 border border-primary/30 shadow-2xl rounded-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          <div className="flex items-center justify-between pb-4 border-b border-border/30">
            <div className="flex items-center gap-3">
              <img src="/icon.png" alt="Logo" className="w-7 h-7 rounded-lg" />
              <div className="text-start">
                <h3 className="text-sm font-bold text-foreground">
                  {tx("7 Integrated Workspace Modules", "7 وحدات متكاملة داخل النظام")}
                </h3>
                <p className="text-[11px] text-muted-foreground font-mono">
                  {tx(
                    "Dashboard • Plans • Tasks • Finance • Analytics • History • Account & Settings",
                    "لوحة التحكم • الخطط • المهام • المالية • التحليلات • السجل • الحساب والإعدادات"
                  )}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={onLaunchApp}
              className="text-xs bg-primary text-primary-foreground font-bold"
            >
              {tx("Open App", "فتح التطبيق")}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-start">
            <div className="glass p-4 rounded-xl space-y-2 border border-primary/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <Timer className="h-3.5 w-3.5" />{" "}
                  {tx("Plans & Custom Tags", "الخطط والوسوم المخصصة")}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono font-bold">
                  {tx("Religion • Life • Study", "دين • حياة • دراسة")}
                </span>
              </div>
              <p className="text-xs text-foreground font-semibold">
                {tx(
                  "Visual Cover Cards & Streak Calendar",
                  "بطاقات مصورة وتقويم التزام يومي وشهري"
                )}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {tx(
                  "Create custom tags, track 7-day check-ins, inspect missed days on the monthly calendar, and drag smooth progress sliders.",
                  "أنشئ وسوماً مخصصة، وسجّل التزامك اليومي، وتابع الأيام الفائتة في التقويم الشهري."
                )}
              </p>
            </div>

            <div className="glass p-4 rounded-xl space-y-2 border border-secondary/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-secondary flex items-center gap-1.5">
                  <CheckSquare className="h-3.5 w-3.5" />{" "}
                  {tx("Tasks & Circular Focus", "المهام وأستوديو التركيز الدائري")}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/20 text-secondary font-mono font-bold">
                  25m / 45m / 60m
                </span>
              </div>
              <p className="text-xs text-foreground font-semibold">
                {tx(
                  "Scheduled Auto-Start or Manual Execution",
                  "بدء تلقائي مجدول أو تشغيل يدوي مرن"
                )}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {tx(
                  "Schedule tasks to move from To Do → In Progress on their target date, or start them anytime with the circular Pomodoro ring.",
                  "جدول مهامك لتنتقل تلقائياً إلى قيد التنفيذ في تاريخها، أو ابدأها يدوياً مع حلقة التركيز التفاعلية."
                )}
              </p>
            </div>

            <div className="glass p-4 rounded-xl space-y-2 border border-accent/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-accent flex items-center gap-1.5">
                  <Settings className="h-3.5 w-3.5" />{" "}
                  {tx("Account, Settings & Finance", "الحساب والإعدادات والمالية")}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/20 text-accent font-mono font-bold">
                  SAR ﷼ / USD $
                </span>
              </div>
              <p className="text-xs text-foreground font-semibold">
                {tx(
                  "Full Profile, Currency & Backup Control",
                  "تحكم كامل بالملف الشخصي والعملة والنسخ الاحتياطي"
                )}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {tx(
                  "Switch between SAR and USD, manage custom tags, customize your display name, and export/restore JSON or 5-page PDF reports.",
                  "بدّل بين الريال السعودي والدولار الأمريكي، وأدر وسومك المخصصة، وصدّر تقارير PDF أو نسخ JSON الاحتياطية."
                )}
              </p>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="relative z-10 px-4 max-w-4xl mx-auto pb-24 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-foreground">
            {tx("Frequently Asked Questions", "الأسئلة الشائعة")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {tx(
              "Everything you need to know about NeoFlow & NEXA",
              "كل ما تحتاج معرفته حول نظام نيو فلو ومحرك NEXA"
            )}
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <GlassCard
              key={idx}
              className="p-5 cursor-pointer hover:border-primary/40 transition-colors"
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
            >
              <div className="flex items-center justify-between font-semibold text-sm">
                <span>{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="h-4 w-4 text-primary shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
              </div>
              {openFaq === idx && (
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed border-t border-border/30 pt-3">
                  {faq.a}
                </p>
              )}
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Bottom Footer */}
      <footer className="relative z-10 border-t border-border/40 py-8 px-4 text-center text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/icon.png" alt="Logo" className="w-5 h-5 rounded" />
            <span className="font-bold text-foreground">NeoFlow</span>
            <span>• {tx("Powered by NEXA AI", "مدعوم بالذكاء الاصطناعي NEXA")}</span>
          </div>
          <p>
            © {new Date().getFullYear()} NeoFlow Life Operating System.{" "}
            {tx("All rights reserved.", "جميع الحقوق محفوظة.")}
          </p>
        </div>
      </footer>
    </div>
  );
}
