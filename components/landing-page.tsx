"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/glass-card";
import {
  Sparkles,
  Zap,
  Brain,
  Target,
  Wallet,
  Globe,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Flame,
  Bot,
  Terminal,
  Activity,
  Award,
  Layers,
  Lock,
} from "lucide-react";

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenAuth: () => void;
}

export function LandingPage({ onLaunchApp, onOpenAuth }: LandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is NEXA AI?",
      a: "NEXA is the strategic intelligence engine built exclusively for NeoFlow. Rather than acting like a generic chatbot, NEXA helps you break down complex goals into milestones, calculates realistic savings budgets, and suggests actionable dashboard items."
    },
    {
      q: "Does NEXA modify my data automatically?",
      a: "Never. NEXA strictly adheres to an explicit permission workflow. It presents structured action cards (Goals, Plans, Tasks) and waits for your confirmation before anything is created."
    },
    {
      q: "Is NeoFlow free to start?",
      a: "Yes! NeoFlow offers full instant demo access so you can experience NEXA, task priority tracking, and financial goals with zero setup."
    },
    {
      q: "What currencies and languages are supported?",
      a: "NeoFlow supports USD ($), SAR (ر.س), and EUR (€) with native bilingual English and Arabic (RTL) localization."
    }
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
            <div className="relative">
              <img
                src="/icon.png"
                alt="NeoFlow Logo"
                className="w-10 h-10 rounded-xl object-cover border border-primary/30 shadow-md glow-blue"
              />
            </div>
            <div>
              <span className="text-xl font-bold gradient-text">NeoFlow</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#nexa" className="hover:text-foreground transition-colors">NEXA AI</a>
            <a href="#preview" className="hover:text-foreground transition-colors">Interactive Demo</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenAuth}
              className="text-xs font-bold hover:bg-muted/60"
            >
              Sign In / Sign Up
            </Button>
            <Button
              size="sm"
              onClick={onLaunchApp}
              className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold shadow-md glow-blue flex items-center gap-1.5"
            >
              <span>Instant Demo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-24 px-4 max-w-6xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/40 text-xs text-primary font-bold shadow-lg">
          <Zap className="h-4 w-4 text-accent animate-pulse" />
          <span>NeoFlow OS • NEXA AI Strategic Intelligence</span>
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-foreground tracking-tight leading-[1.1]">
          Turn scattered ideas into{" "}
          <span className="gradient-text">organized execution.</span>
        </h1>

        <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          The complete personal operating system for high performers. Organize goals, build daily streaks, manage finances, and execute work with NEXA AI.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button
            size="lg"
            onClick={onOpenAuth}
            className="w-full sm:w-auto px-8 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-sm shadow-xl glow-blue flex items-center justify-center gap-2"
          >
            <span>Get Started Free</span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <Button
            size="lg"
            onClick={onLaunchApp}
            className="w-full sm:w-auto px-8 h-12 border border-primary/50 bg-muted/40 text-foreground hover:bg-primary hover:text-white hover:border-primary font-bold text-sm transition-all duration-300 shadow-md flex items-center justify-center gap-2"
          >
            <Bot className="h-4 w-4 text-accent" />
            <span>Try Demo with NEXA</span>
          </Button>
        </div>

        {/* Feature Highlights */}
        <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-accent">NEXA AI</div>
            <div className="text-xs text-muted-foreground">Strategic Co-Pilot</div>
          </div>
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-primary">Zero-Lag</div>
            <div className="text-xs text-muted-foreground">OKLCH Dark Engine</div>
          </div>
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-secondary">SAR / USD</div>
            <div className="text-xs text-muted-foreground">Financial Vault</div>
          </div>
          <div className="glass p-4 rounded-xl text-center space-y-1 border border-border/40">
            <div className="text-2xl font-bold text-green-400">100% Sync</div>
            <div className="text-xs text-muted-foreground">Cloud Firestore</div>
          </div>
        </div>
      </section>

      {/* NEXA Intelligence Section */}
      <section id="nexa" className="relative z-10 px-4 max-w-6xl mx-auto pb-24">
        <GlassCard glow="purple" className="p-8 border border-secondary/30 rounded-2xl space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl text-left">
              <span className="text-xs font-bold text-secondary uppercase tracking-widest flex items-center gap-1.5">
                <Brain className="h-4 w-4" /> Powered by NEXA
              </span>
              <h2 className="text-3xl font-bold text-foreground">
                Your Strategic Operations Partner
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                NEXA doesn&apos;t just answer questions—it analyzes your goal dependencies, computes financial timelines, decomposes complex dreams into phased milestones, and proposes direct dashboard actions.
              </p>
            </div>
            <div className="glass p-6 rounded-xl border border-secondary/30 space-y-3 shrink-0 w-full md:w-80 font-mono text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Reasoning Engine:</span>
                <span className="text-accent font-bold">Action-First</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Permission Model:</span>
                <span className="text-green-400 font-bold">Explicit Approval</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Intelligence Modes:</span>
                <span className="text-primary font-bold">5 Specialized Modes</span>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Interactive Mockup Preview */}
      <section id="preview" className="relative z-10 px-4 max-w-6xl mx-auto pb-24">
        <GlassCard glow="blue" className="p-6 border border-primary/30 shadow-2xl rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          <div className="flex items-center justify-between pb-4 border-b border-border/30">
            <div className="flex items-center gap-3">
              <img src="/icon.png" alt="Logo" className="w-7 h-7 rounded-lg" />
              <div>
                <h3 className="text-sm font-bold text-foreground">NeoFlow Command Center</h3>
                <p className="text-[11px] text-muted-foreground font-mono">Live Interactive Preview</p>
              </div>
            </div>
            <Button size="sm" onClick={onLaunchApp} className="text-xs bg-primary text-primary-foreground font-bold">
              Launch App
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="glass p-4 rounded-xl space-y-2 border border-primary/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary flex items-center gap-1">
                  <Bot className="h-3.5 w-3.5" /> NEXA AI Prompt
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-mono font-bold">Active</span>
              </div>
              <p className="text-xs text-foreground font-semibold">&ldquo;Learn Flutter in 30 days&rdquo;</p>
              <p className="text-[11px] text-muted-foreground">
                NEXA generated 4-week milestones with daily practice tasks.
              </p>
            </div>

            <div className="glass p-4 rounded-xl space-y-2 border border-secondary/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-secondary flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5" /> Flow State Score
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/20 text-secondary font-mono font-bold">92/100</span>
              </div>
              <p className="text-xs text-foreground font-semibold">Peak Momentum Mode</p>
              <p className="text-[11px] text-muted-foreground">
                Real-time task completion rate computation.
              </p>
            </div>

            <div className="glass p-4 rounded-xl space-y-2 border border-accent/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-accent flex items-center gap-1">
                  <Wallet className="h-3.5 w-3.5" /> Financial Vault
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/20 text-accent font-mono font-bold">SAR / USD / EUR</span>
              </div>
              <p className="text-xs text-foreground font-semibold">Goal Purchase Simulator</p>
              <p className="text-[11px] text-muted-foreground">
                Waterfall budget allocation across all active goals.
              </p>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="relative z-10 px-4 max-w-4xl mx-auto pb-24 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-foreground">Frequently Asked Questions</h2>
          <p className="text-sm text-muted-foreground">Everything you need to know about NeoFlow & NEXA</p>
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
            <span>• Powered by NEXA AI</span>
          </div>
          <p>© {new Date().getFullYear()} NeoFlow Life Operating System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
