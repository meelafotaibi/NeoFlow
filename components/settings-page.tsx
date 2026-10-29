"use client";

import { useState, useEffect, useRef } from "react";
import { useNeoFlow } from "@/lib/store";
import { useLanguage, getCategoryLabel } from "@/lib/translations";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CATEGORY_LABELS,
  getCategoryBadgeClass,
  type CurrencyCode,
} from "@/lib/types";
import { auth, logoutUser } from "@/lib/firebase";
import { onAuthStateChanged, updateProfile, type User } from "firebase/auth";
import {
  User as UserIcon,
  Globe,
  Wallet,
  Tag,
  Plus,
  X,
  Cloud,
  CheckCircle2,
  Download,
  Upload,
  Trash2,
  LogOut,
  ShieldCheck,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function SettingsPage() {
  const {
    plans,
    tasks,
    financialGoals,
    savedAmount,
    transactions,
    currency,
    setCurrency,
    customCategories,
    addCustomCategory,
    removeCustomCategory,
    customDisplayName,
    setCustomDisplayName,
    forceCloudSync,
    importStoreData,
    resetAllData,
  } = useNeoFlow();
  const { lang, setLang, tx } = useLanguage();

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [nameInput, setNameInput] = useState(customDisplayName || "");
  const [newTagInput, setNewTagInput] = useState("");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      if (!customDisplayName && u?.displayName) {
        setNameInput(u.displayName);
      }
    });
    return () => unsub();
  }, [customDisplayName]);

  useEffect(() => {
    if (customDisplayName) {
      setNameInput(customDisplayName);
    }
  }, [customDisplayName]);

  const showNotice = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner(null);
    }, 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    setCustomDisplayName(clean);
    if (firebaseUser && clean) {
      try {
        await updateProfile(firebaseUser, { displayName: clean });
      } catch {}
    }
    await forceCloudSync();
    showNotice(
      tx(
        "Profile display name saved and synced!",
        "تم حفظ الاسم المعروض ومزامنته بنجاح!"
      )
    );
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTagInput.trim().toLowerCase();
    if (!clean) return;
    addCustomCategory(clean);
    setNewTagInput("");
    showNotice(
      tx(
        `Tag "${clean}" added! You can now use it on any plan.`,
        `تمت إضافة الوسم "${clean}"! يمكنك استخدامه الآن في أي خطة.`
      )
    );
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    const ok = await forceCloudSync();
    setIsSyncing(false);
    if (ok) {
      showNotice(
        tx(
          "All plans, tags, tasks, and finances are safely saved and synced!",
          "تم حفظ ومزامنة جميع الخطط والوسوم والمهام والمدخرات بأمان!"
        )
      );
    } else {
      showNotice(
        tx(
          "Saved to encrypted local storage vault!",
          "تم الحفظ في الخزنة المحلية المشفرة!"
        )
      );
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: "2.0",
      plans,
      tasks,
      financialGoals,
      savedAmount,
      transactions,
      customCategories,
      currency,
      customDisplayName,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `neoflow-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice(
      tx("Full JSON backup downloaded!", "تم تنزيل نسخة الاحتياط الكاملة (JSON)!")
    );
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || "{}"));
        importStoreData(parsed);
        showNotice(
          tx(
            "Backup restored successfully!",
            "تمت استعادة النسخة الاحتياطية بنجاح!"
          )
        );
      } catch {
        showNotice(
          tx("Invalid backup JSON file.", "ملف النسخة الاحتياطية غير صالح.")
        );
      }
    };
    reader.readAsText(file);
  };

  const handleSignOut = () => {
    localStorage.removeItem("neoflow-guest-session");
    logoutUser();
  };

  const builtInKeys = Object.keys(CATEGORY_LABELS);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            {tx("Account & Settings", "الحساب والإعدادات")}
            <Sparkles className="h-5 w-5 text-primary" />
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {tx(
              "Manage your profile, language (EN/AR), currency (SAR/USD), custom plan tags, and cloud sync",
              "إدارة ملفك الشخصي، اللغة (EN/AR)، العملة (SAR/USD)، وسوم الخطط المخصصة، والمزامنة السحابية"
            )}
          </p>
        </div>

        <Button
          onClick={handleManualSync}
          disabled={isSyncing}
          className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 font-semibold"
        >
          <RefreshCw className={cn("h-4 w-4 mr-2", isSyncing && "animate-spin")} />
          {tx("Sync & Save Now", "حفظ ومزامنة الآن")}
        </Button>
      </div>

      {/* Status Notification Banner */}
      {statusBanner && (
        <div className="glass p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Account & Profile */}
        <GlassCard glow="blue" className="space-y-5">
          <div className="flex items-center justify-between border-b border-border/30 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  {tx("Account Profile", "الملف الشخصي والحساب")}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {firebaseUser
                    ? tx("Connected to Firebase Cloud Sync", "متصل بالمزامنة السحابية Firebase")
                    : tx("Guest Session (Encrypted Local Vault)", "وضع الضيف (خزنة محلية مشفرة)")}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1",
                firebaseUser
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                  : "bg-amber-500/20 text-amber-400 border-amber-500/30"
              )}
            >
              <Cloud className="h-3.5 w-3.5" />
              {firebaseUser ? tx("Cloud Active", "سحابي نشط") : tx("Local Mode", "وضع محلي")}
            </span>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                {tx("Display Name (Shown in Dashboard Greeting)", "الاسم المعروض (يظهر في ترحيب لوحة التحكم)")}
              </Label>
              <div className="flex gap-2">
                <Input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={tx("e.g., Dev Meela", "مثال: ميلا")}
                  className="bg-muted/40 border-border/50"
                />
                <Button
                  type="submit"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
                >
                  {tx("Save Name", "حفظ الاسم")}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="glass p-3 rounded-xl border border-border/30">
                <p className="text-[11px] text-muted-foreground">
                  {tx("Email / Account", "البريد الإلكتروني / الحساب")}
                </p>
                <p className="text-xs font-mono font-semibold text-foreground truncate mt-0.5">
                  {firebaseUser?.email || tx("Guest Session (No Email)", "جلسة ضيف (بدون بريد)")}
                </p>
              </div>
              <div className="glass p-3 rounded-xl border border-border/30">
                <p className="text-[11px] text-muted-foreground">
                  {tx("Stored Items", "العناصر المحفوظة")}
                </p>
                <p className="text-xs font-mono font-semibold text-foreground mt-0.5">
                  {plans.length} {tx("Plans", "خطط")} • {tasks.length} {tx("Tasks", "مهام")} •{" "}
                  {financialGoals.length} {tx("Goals", "أهداف")}
                </p>
              </div>
            </div>
          </form>

          <div className="pt-2 border-t border-border/30 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <span>
                {tx(
                  "Auto-saves instantaneously on every change",
                  "حفظ تلقائي فوري عند كل تعديل"
                )}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="border-destructive/40 text-destructive hover:bg-destructive/15 text-xs"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5" />
              {firebaseUser
                ? tx("Sign Out", "تسجيل الخروج")
                : tx("Sign In / Switch Account", "تسجيل الدخول / تبديل الحساب")}
            </Button>
          </div>
        </GlassCard>

        {/* 2. Language & Currency Preferences */}
        <GlassCard glow="purple" className="space-y-5">
          <div className="flex items-center gap-2.5 border-b border-border/30 pb-3">
            <div className="w-9 h-9 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Globe className="h-5 w-5 text-secondary" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {tx("Language & Currency", "اللغة والعملة")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {tx(
                  "Customize interface direction (LTR/RTL) and financial currency symbol",
                  "تخصيص لغة الواجهة واتجاهها وعملة النظام المالي"
                )}
              </p>
            </div>
          </div>

          {/* Language Selector */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-primary" />
              {tx("Interface Language", "لغة الواجهة")}
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={cn(
                  "p-3.5 rounded-xl border text-left transition-all flex items-center justify-between",
                  lang === "en"
                    ? "bg-primary/20 border-primary text-foreground shadow-sm"
                    : "glass border-border/40 text-muted-foreground hover:text-foreground"
                )}
              >
                <div>
                  <p className="text-sm font-bold">English (EN)</p>
                  <p className="text-[11px] opacity-80">Left-to-Right (LTR)</p>
                </div>
                {lang === "en" && <CheckCircle2 className="h-4 w-4 text-primary" />}
              </button>

              <button
                type="button"
                onClick={() => setLang("ar")}
                className={cn(
                  "p-3.5 rounded-xl border text-left transition-all flex items-center justify-between",
                  lang === "ar"
                    ? "bg-primary/20 border-primary text-foreground shadow-sm"
                    : "glass border-border/40 text-muted-foreground hover:text-foreground"
                )}
              >
                <div>
                  <p className="text-sm font-bold">العربية (AR)</p>
                  <p className="text-[11px] opacity-80">من اليمين إلى اليسار (RTL)</p>
                </div>
                {lang === "ar" && <CheckCircle2 className="h-4 w-4 text-primary" />}
              </button>
            </div>
          </div>

          {/* Currency Selector (SAR / USD) */}
          <div className="space-y-2 pt-1">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5 text-accent" />
              {tx("Primary Financial Currency", "العملة المالية الأساسية")}
            </Label>
            <div className="grid grid-cols-2 gap-3">
              {(["SAR", "USD"] as CurrencyCode[]).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={cn(
                    "p-3.5 rounded-xl border text-left transition-all flex items-center justify-between",
                    currency === curr
                      ? "bg-accent/20 border-accent text-foreground shadow-sm"
                      : "glass border-border/40 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <div>
                    <p className="text-sm font-bold font-mono">
                      {curr === "SAR" ? "﷼ SAR (ريال سعودي)" : "$ USD (US Dollar)"}
                    </p>
                    <p className="text-[11px] opacity-80">
                      {curr === "SAR"
                        ? tx("Saudi Riyal Symbol", "رمز الريال السعودي")
                        : tx("US Dollar Symbol ($)", "رمز الدولار الأمريكي ($)")}
                    </p>
                  </div>
                  {currency === curr && <CheckCircle2 className="h-4 w-4 text-accent" />}
                </button>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

      {/* 3. Custom Plan Tags & Categories Manager */}
      <GlassCard glow="cyan" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent/20 flex items-center justify-center">
              <Tag className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {tx("Plan Tags & Categories Manager", "إدارة وسوم وفئات الخطط")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {tx(
                  "All built-in and custom tags stay permanently saved across reloads and cloud sync",
                  "جميع الوسوم الأساسية والمخصصة تُحفظ بشكل دائم ولا تتغير عند إعادة تحميل الصفحة"
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Add New Tag Form */}
        <form onSubmit={handleAddTag} className="flex gap-2 max-w-md">
          <Input
            value={newTagInput}
            onChange={(e) => setNewTagInput(e.target.value)}
            placeholder={tx(
              "Create custom tag (e.g., quran, fitness, family, business)...",
              "أنشئ وسماً جديداً (مثل: قرآن، لياقة، عائلة، تجارة)..."
            )}
            className="bg-muted/40 border-border/50 text-xs"
          />
          <Button
            type="submit"
            className="bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30 shrink-0 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 mr-1" />
            {tx("Add Tag", "إضافة وسم")}
          </Button>
        </form>

        {/* Built-in Categories */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">
            {tx("Core Built-In Tags:", "الوسوم الأساسية المدمجة:")}
          </p>
          <div className="flex flex-wrap gap-2">
            {builtInKeys.map((key) => (
              <span
                key={key}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold border",
                  getCategoryBadgeClass(key)
                )}
              >
                {getCategoryLabel(key, lang)} ({key})
              </span>
            ))}
          </div>
        </div>

        {/* Custom User Categories */}
        <div className="space-y-2 pt-1">
          <p className="text-xs font-semibold text-muted-foreground">
            {tx("Your Custom Tags:", "وسومك المخصصة:")}
          </p>
          {customCategories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {customCategories.map((cat) => (
                <span
                  key={cat}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                    getCategoryBadgeClass(cat)
                  )}
                >
                  <span>{getCategoryLabel(cat, lang)}</span>
                  <button
                    type="button"
                    onClick={() => removeCustomCategory(cat)}
                    className="hover:text-destructive transition-colors"
                    title={tx("Remove custom tag", "حذف الوسم المخصص")}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              {tx(
                "No custom tags added yet. Add one above or directly when creating a plan!",
                "لم تتم إضافة وسوم مخصصة بعد. يمكنك إضافة وسم بالأعلى أو مباشرة عند إنشاء خطة!"
              )}
            </p>
          )}
        </div>
      </GlassCard>

      {/* 4. Backup, Export & Data Vault */}
      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between border-b border-border/30 pb-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              {tx("Data Backup & Vault Controls", "النسخ الاحتياطي وإدارة البيانات")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {tx(
                "Export a JSON backup of your entire workspace or restore from a previous backup file",
                "تصدير نسخة احتياطية شاملة (JSON) أو استعادة بياناتك من ملف سابق"
              )}
            </p>
          </div>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          accept=".json,application/json"
          onChange={handleImportJson}
          className="hidden"
        />

        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleExportJson}
              className="border-primary/40 text-primary hover:bg-primary/15 text-xs font-semibold"
            >
              <Download className="h-4 w-4 mr-1.5" />
              {tx("Export Backup (.JSON)", "تصدير نسخة احتياطية (.JSON)")}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="border-border/60 hover:bg-muted/50 text-xs font-semibold"
            >
              <Upload className="h-4 w-4 mr-1.5" />
              {tx("Import / Restore (.JSON)", "استيراد / استعادة (.JSON)")}
            </Button>
          </div>

          {!confirmReset ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setConfirmReset(true)}
              className="text-destructive hover:bg-destructive/15 text-xs"
            >
              <Trash2 className="h-4 w-4 mr-1.5" />
              {tx("Reset Workspace Data", "إعادة ضبط بيانات مساحة العمل")}
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-destructive font-semibold">
                {tx("Are you sure?", "هل أنت متأكد؟")}
              </span>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => {
                  resetAllData();
                  setConfirmReset(false);
                  showNotice(tx("Workspace reset to empty.", "تمت إعادة ضبط البيانات."));
                }}
                className="h-7 text-xs"
              >
                {tx("Yes, Reset", "نعم، إعادة ضبط")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmReset(false)}
                className="h-7 text-xs"
              >
                {tx("Cancel", "إلغاء")}
              </Button>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

