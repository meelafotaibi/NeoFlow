"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Mail,
  Key,
  Sparkles,
  Brain,
  Zap,
  Target,
  TrendingUp,
  ChevronRight,
  LogOut,
  User as UserIcon,
  ArrowRight,
  AlertCircle,
  Globe,
  Settings,
} from "lucide-react";
import { auth, signInWithGoogle, logoutUser } from "@/lib/firebase";
import { useNeoFlow } from "@/lib/store";
import { useLanguage } from "@/lib/translations";
import { cn } from "@/lib/utils";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  type User,
} from "firebase/auth";

interface AuthGateProps {
  children: React.ReactNode;
  onOpenSettings?: () => void;
}

export function AuthGate({ children, onOpenSettings }: AuthGateProps) {
  const { currency, toggleCurrency, customDisplayName } = useNeoFlow();
  const { lang, isRtl, toggleLang, tx } = useLanguage();
  const [user, setUser] = useState<User | null | "loading">("loading");
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const features = [
    {
      icon: Brain,
      label: tx("Genius AI Co-Pilot", "مساعد ذكاء اصطناعي عبقري"),
      desc: tx(
        "Answers any question, creates plans and tasks instantly",
        "يجيب عن أي سؤال وينشئ الخطط والمهام فوراً"
      ),
    },
    {
      icon: Target,
      label: tx("Smart Goal Tracking", "تتبع ذكي للأهداف"),
      desc: tx(
        "Financial goals, habit streaks and deadline countdowns",
        "الأهداف المالية، سلاسل الالتزام، والعد التنازلي للمواعيد"
      ),
    },
    {
      icon: Zap,
      label: tx("Flow State Engine", "محرك حالة التدفق والتركيز"),
      desc: tx(
        "Real-time productivity scoring and circular Pomodoro sprints",
        "تقييم إنتاجية فوري ومؤقت تركيز دائري تفاعلي"
      ),
    },
    {
      icon: TrendingUp,
      label: tx("Cloud-Synced Data", "مزامنة سحابية آمنة"),
      desc: tx(
        "Your data saved securely across all your devices",
        "بياناتك محفوظة بأمان عبر جميع أجهزتك"
      ),
    },
  ];

  // Check guest state or Firebase user on mount
  useEffect(() => {
    const savedGuest = localStorage.getItem("neoflow-guest-session");
    if (savedGuest === "true") {
      setIsGuest(true);
    }

    if (!auth) {
      setUser(null);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setIsGuest(false);
        localStorage.removeItem("neoflow-guest-session");
      }
    });
    return () => unsubscribe();
  }, []);

  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const parseAuthError = (err: any) => {
    const code = err?.code || "";
    const msg = err?.message || "";
    if (code === "auth/unauthorized-domain" || msg.includes("unauthorized-domain")) {
      return tx(
        "Domain unauthorized in Firebase. Enable this domain in Firebase Console -> Auth -> Settings -> Authorized Domains, or click 'Continue as Guest' below.",
        "النطاق غير مصرح به في Firebase. يرجى تفعيله في إعدادات Firebase أو الضغط على 'المتابعة كضيف' بالأسفل."
      );
    }
    if (code === "auth/operation-not-allowed" || msg.includes("operation-not-allowed")) {
      return tx(
        "This Sign-In provider is disabled in your Firebase Console. Go to Firebase Console -> Authentication -> Sign-in method to enable it.",
        "طريقة تسجيل الدخول هذه غير مفعلة في Firebase Console."
      );
    }
    if (code === "auth/weak-password")
      return tx("Password must be at least 6 characters.", "كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
    if (code === "auth/popup-closed-by-user")
      return tx("Sign-in popup closed before completing.", "تم إغلاق نافذة تسجيل الدخول قبل الاكتمال.");
    if (msg.includes("popup"))
      return tx(
        "Popup blocked — please allow popups for this site in your browser.",
        "تم حظر النافذة المنبثقة — يرجى السماح بالنوافذ المنبثقة لهذا الموقع."
      );
    return msg || tx("Authentication process completed.", "اكتملت عملية المصادقة.");
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setIsLoading(true);
    try {
      await signInWithGoogle();
      setInfoMsg(tx("🎉 Welcome back! Google sign-in successful.", "🎉 أهلاً بعودتك! تم تسجيل الدخول بنجاح."));
    } catch (err: any) {
      setErrorMsg(parseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email || !password) {
      setErrorMsg(tx("Please enter both email and password.", "يرجى إدخال البريد الإلكتروني وكلمة المرور."));
      return;
    }
    setIsLoading(true);

    try {
      if (isRegistering) {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
          setInfoMsg(tx("🎉 Welcome! Your new account has been created.", "🎉 مرحباً بك! تم إنشاء حسابك بنجاح."));
        } catch (regErr: any) {
          const code = regErr?.code || "";
          if (code === "auth/email-already-in-use") {
            await signInWithEmailAndPassword(auth, email, password);
            setInfoMsg(
              tx("✨ Welcome back! Logged into your existing account.", "✨ أهلاً بعودتك! تم تسجيل الدخول إلى حسابك.")
            );
          } else {
            throw regErr;
          }
        }
      } else {
        try {
          await signInWithEmailAndPassword(auth, email, password);
          setInfoMsg(tx("✨ Welcome back to Neo Flow!", "✨ أهلاً بعودتك إلى نيو فلو!"));
        } catch (loginErr: any) {
          const code = loginErr?.code || "";
          if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
            try {
              await createUserWithEmailAndPassword(auth, email, password);
              setInfoMsg(
                tx(
                  "🚀 Hey there! We created your new account automatically.",
                  "🚀 مرحباً! قمنا بإنشاء حسابك الجديد تلقائياً."
                )
              );
            } catch {
              throw loginErr;
            }
          } else {
            throw loginErr;
          }
        }
      }
      setEmail("");
      setPassword("");
      setDisplayName("");
    } catch (err: any) {
      setErrorMsg(parseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    localStorage.setItem("neoflow-guest-session", "true");
    setIsGuest(true);
  };

  const handleGuestSignOut = () => {
    localStorage.removeItem("neoflow-guest-session");
    setIsGuest(false);
    logoutUser();
  };

  // Loading state
  if (user === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm font-medium">
            {tx("Loading Neo Flow...", "جارٍ تحميل نيو فلو...")}
          </p>
        </div>
      </div>
    );
  }

  // Authenticated (Firebase User OR Guest Mode) — show app + top pill with global EN/AR, SAR/USD & Settings
  if (user || isGuest) {
    const activeDisplayName =
      customDisplayName ||
      user?.displayName ||
      user?.email?.split("@")[0] ||
      (isGuest ? tx("Guest User", "مستخدم ضيف") : tx("User", "مستخدم"));
    return (
      <>
        {/* Top User, Language & Currency Status Bar (Single Unified Global Control) */}
        <div
          className={cn(
            "fixed top-4 z-50 flex items-center gap-2 glass px-3 py-1.5 rounded-full border border-border/50 shadow-lg",
            isRtl ? "left-4" : "right-4"
          )}
        >
          {/* Single Language Toggle */}
          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-all"
            title={tx("Switch to Arabic (العربية)", "التبديل إلى الإنجليزية (English)")}
          >
            <Globe className="h-3 w-3" />
            <span>{lang === "en" ? "عربي" : "EN"}</span>
          </button>

          {/* Currency Toggle (SAR / USD) */}
          <button
            onClick={toggleCurrency}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30 transition-all font-mono"
            title={tx(
              "Switch Currency between SAR (﷼) and USD ($)",
              "تبديل العملة بين الريال السعودي (SAR) والدولار الأمريكي (USD)"
            )}
          >
            <span>{currency === "USD" ? "$ USD" : "﷼ SAR"}</span>
          </button>

          {/* Clickable User Profile & Settings Button */}
          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full hover:bg-muted/60 transition-all"
            title={tx("Open Account & Settings", "فتح الحساب والإعدادات")}
          >
            {user?.photoURL ? (
              <img src={user.photoURL} alt="avatar" className="w-6 h-6 rounded-full" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-primary/30 flex items-center justify-center">
                <UserIcon className="h-3.5 w-3.5 text-primary" />
              </div>
            )}
            <span className="text-xs font-medium text-foreground max-w-[120px] truncate">
              {activeDisplayName}
            </span>
            <Settings className="h-3.5 w-3.5 text-muted-foreground hover:text-primary transition-colors" />
          </button>

          {isGuest && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-mono">
              {tx("Guest", "ضيف")}
            </span>
          )}
          <button
            onClick={handleGuestSignOut}
            className="text-muted-foreground hover:text-destructive transition-colors ml-0.5"
            title={tx("Sign Out", "تسجيل الخروج")}
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
        {children}
      </>
    );
  }

  // Not authenticated — show full-screen auth gate
  return (
    <div className="min-h-screen bg-background flex overflow-hidden">
      {/* Left — Marketing panel */}
      <div className="hidden lg:flex flex-col justify-between w-[55%] relative bg-gradient-to-br from-background via-primary/5 to-accent/10 p-12 overflow-hidden">
        <div className="absolute -top-40 -left-20 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Logo + Language Switch */}
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl font-bold gradient-text">{tx("Neo Flow", "نيو فلو")}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLang}
            className="border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 text-xs font-bold"
          >
            <Globe className="h-3.5 w-3.5 mr-1.5" />
            {lang === "en" ? "العربية (AR)" : "English (EN)"}
          </Button>
        </div>

        {/* Hero */}
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-primary/30 text-xs text-primary font-semibold">
            <Zap className="h-3.5 w-3.5 animate-pulse" />
            {tx("Your Personal AI Productivity OS", "نظام التشغيل الشخصي الذكي للإنتاجية")}
          </div>
          <h1 className="text-5xl font-black leading-tight text-foreground">
            {tx("Live at your ", "عش وأنجز بأعلى ")}{" "}
            <span className="gradient-text">
              {tx("highest level.", "مستويات التركيز.")}
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
            {tx(
              "Neo Flow is an AI-powered life operating system that helps you track goals, build habits, master finances, and execute daily with unbreakable focus.",
              "نيو فلو هو نظام تشغيل شخصي مدعوم بالذكاء الاصطناعي يساعدك على تتبع أهدافك، وبناء عاداتك، وإدارة مدخراتك، وإنجاز مهامك اليومية بتركيز فائق."
            )}
          </p>

          {/* Feature list */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.label}
                  className="flex items-start gap-3 glass p-3 rounded-xl border border-border/40"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">{feat.label}</p>
                    <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Social proof */}
        <div className="relative flex items-center gap-3">
          <div className="flex -space-x-2">
            {["A", "M", "S", "J"].map((initial, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/60 to-accent/60 border-2 border-background flex items-center justify-center text-[11px] font-bold text-white"
              >
                {initial}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="text-foreground font-semibold">
              {tx("Join thousands", "انضم إلى الآلاف")}
            </span>{" "}
            {tx("building their best life", "الذين يصنعون أفضل نسخة من حياتهم")}
          </p>
        </div>
      </div>

      {/* Right — Auth Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <span className="text-lg font-bold gradient-text">{tx("Neo Flow", "نيو فلو")}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLang}
            className="border-primary/30 bg-primary/10 text-primary text-xs"
          >
            {lang === "en" ? "عربي" : "EN"}
          </Button>
        </div>

        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-foreground">
              {isRegistering
                ? tx("Create your account", "إنشاء حساب جديد")
                : tx("Welcome back", "أهلاً بعودتك")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isRegistering
                ? tx("Start your productivity journey today", "ابدأ رحلة الإنتاجية اليوم")
                : tx("Sign in to access your dashboard", "سجل الدخول للوصول إلى لوحة التحكم")}
            </p>
          </div>

          {/* Social auth buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full h-11 bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 font-semibold flex items-center justify-center gap-3 shadow-sm"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {tx("Continue with Google", "المتابعة باستخدام Google")}
            </Button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">
              {tx("or with email", "أو عبر البريد الإلكتروني")}
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Email/Password form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {isRegistering && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground">
                  {tx("Display Name", "الاسم المعروض")}
                </Label>
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={tx("Your name", "اسمك")}
                  className="h-11 bg-muted/40 border-border/60"
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">
                {tx("Email", "البريد الإلكتروني")}
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 pl-10 bg-muted/40 border-border/60"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">
                {tx("Password", "كلمة المرور")}
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 pl-10 bg-muted/40 border-border/60"
                  required
                />
              </div>
            </div>

            {infoMsg && (
              <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/40 text-xs text-green-300 font-medium space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Sparkles className="h-4 w-4 shrink-0 text-green-400" />
                  <span>{tx("Account Notification", "إشعار الحساب")}</span>
                </div>
                <p className="leading-relaxed text-[11px] opacity-90">{infoMsg}</p>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-xs text-destructive font-medium space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{tx("Authentication Note", "ملاحظة المصادقة")}</span>
                </div>
                <p className="leading-relaxed text-[11px] opacity-90">{errorMsg}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isRegistering
                    ? tx("Create Account", "إنشاء حساب")
                    : tx("Sign In", "تسجيل الدخول")}
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* Toggle register/login */}
          <div className="space-y-3 pt-2 text-center">
            <p className="text-sm text-muted-foreground">
              {isRegistering
                ? tx("Already have an account?", "لديك حساب بالفعل؟")
                : tx("Don't have an account?", "ليس لديك حساب؟")}{" "}
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setErrorMsg(null);
                }}
                className="text-primary font-semibold hover:underline"
              >
                {isRegistering
                  ? tx("Sign In", "تسجيل الدخول")
                  : tx("Sign Up Free", "إنشاء حساب مجاناً")}
              </button>
            </p>

            <div className="pt-2 border-t border-border/40">
              <Button
                variant="outline"
                type="button"
                onClick={handleContinueAsGuest}
                className="w-full text-xs font-semibold text-muted-foreground hover:text-foreground border-border/60"
              >
                {tx("Continue as Guest (Instant Access)", "المتابعة كضيف (دخول فوري)")}
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
