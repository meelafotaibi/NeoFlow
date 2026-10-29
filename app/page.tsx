"use client";

import { useState, useEffect } from "react";
import { NeoFlowProvider } from "@/lib/store";
import { useLanguage } from "@/lib/translations";
import { Sidebar, type NavItem } from "@/components/sidebar";
import { Dashboard } from "@/components/dashboard";
import { PlansPage } from "@/components/plans-page";
import { TasksPage } from "@/components/tasks-page";
import { FinancePage } from "@/components/finance-page";
import { AnalyticsPage } from "@/components/analytics-page";
import { HistoryPage } from "@/components/history-page";
import { SettingsPage } from "@/components/settings-page";
import { LandingPage } from "@/components/landing-page";
import { AuthGate } from "@/components/auth-gate";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { cn } from "@/lib/utils";

function NeoFlowApp() {
  const [viewMode, setViewMode] = useState<"landing" | "app" | "auth">("app");
  const [activeNav, setActiveNav] = useState<NavItem>("dashboard");
  const { isRtl } = useLanguage();

  useEffect(() => {
    const savedGuest = localStorage.getItem("neoflow-guest-session");
    if (savedGuest === "true") {
      setViewMode("app");
      return;
    }

    if (auth) {
      const unsub = onAuthStateChanged(auth, (u) => {
        if (u) {
          setViewMode("app");
        } else if (savedGuest !== "true") {
          setViewMode("landing");
        }
      });
      return () => unsub();
    } else {
      setViewMode("landing");
    }
  }, []);

  const handleNavigate = (item: NavItem | string) => {
    if (
      [
        "dashboard",
        "plans",
        "tasks",
        "finance",
        "analytics",
        "history",
        "settings",
      ].includes(item)
    ) {
      setActiveNav(item as NavItem);
      setViewMode("app");
    }
  };

  const handleLaunchApp = () => {
    localStorage.setItem("neoflow-guest-session", "true");
    setViewMode("app");
  };

  const handleOpenAuth = () => {
    setViewMode("auth");
  };

  if (viewMode === "landing") {
    return (
      <LandingPage
        onLaunchApp={handleLaunchApp}
        onOpenAuth={handleOpenAuth}
      />
    );
  }

  return (
    <AuthGate onOpenSettings={() => handleNavigate("settings")}>
      <div className="min-h-screen bg-background">
        {/* Background gradient effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 right-1/3 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <Sidebar activeItem={activeNav} onNavigate={handleNavigate} />

        <main
          className={cn(
            "min-h-screen transition-all duration-300",
            isRtl ? "lg:pr-64" : "lg:pl-64"
          )}
        >
          <div className="p-4 pt-16 lg:pt-6 lg:p-6 max-w-7xl mx-auto">
            <div className="page-transition">
              {activeNav === "dashboard" && <Dashboard onNavigate={handleNavigate} />}
              {activeNav === "plans" && <PlansPage />}
              {activeNav === "tasks" && <TasksPage />}
              {activeNav === "finance" && <FinancePage />}
              {activeNav === "analytics" && <AnalyticsPage />}
              {activeNav === "history" && <HistoryPage />}
              {activeNav === "settings" && <SettingsPage />}
            </div>
          </div>
        </main>
      </div>
    </AuthGate>
  );
}

export default function Home() {
  return (
    <NeoFlowProvider>
      <NeoFlowApp />
    </NeoFlowProvider>
  );
}
