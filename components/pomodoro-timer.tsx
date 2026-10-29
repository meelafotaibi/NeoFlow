"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  RotateCcw,
  Zap,
  Volume2,
  VolumeX,
  Target,
  Flame,
  Sparkles,
} from "lucide-react";
import { useNeoFlow } from "@/lib/store";
import { useLanguage, getPriorityLabel } from "@/lib/translations";
import { cn } from "@/lib/utils";

type Mode = "work" | "shortBreak" | "longBreak";

const DEFAULT_MODE_TIMES: Record<Mode, number> = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export function PomodoroTimer() {
  const { tasks, updateTask } = useNeoFlow();
  const { tr, tx, lang } = useLanguage();
  const [mode, setMode] = useState<Mode>("work");
  const [customWorkMinutes, setCustomWorkMinutes] = useState<number>(25);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_MODE_TIMES.work);
  const [isActive, setIsActive] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [completedSessions, setCompletedSessions] = useState(0);

  const MODE_LABELS: Record<Mode, string> = {
    work: tx("Deep Work Session", "جلسة عمل عميق"),
    shortBreak: tx("Short Break", "استراحة قصيرة"),
    longBreak: tx("Recharge Rest", "استراحة طويلة وتجديد طاقة"),
  };

  const activeTask = tasks.find((t) => t.id === selectedTaskId);

  const totalSeconds =
    mode === "work" ? customWorkMinutes * 60 : DEFAULT_MODE_TIMES[mode];

  // Play audio chime using Web Audio API
  const playChime = () => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const audioCtx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.35); // A5
      gain.gain.setValueAtTime(0.16, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.55);
    } catch {
      // Audio fallback
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      playChime();
      if (mode === "work") {
        setCompletedSessions((prev) => prev + 1);
        if (selectedTaskId) {
          updateTask(selectedTaskId, { status: "done" });
        }
      }
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive, timeLeft, mode, selectedTaskId, updateTask, soundEnabled]);

  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    setTimeLeft(newMode === "work" ? customWorkMinutes * 60 : DEFAULT_MODE_TIMES[newMode]);
    setIsActive(false);
  };

  const handleWorkDurationChange = (mins: number) => {
    setCustomWorkMinutes(mins);
    setMode("work");
    setTimeLeft(mins * 60);
    setIsActive(false);
  };

  const toggleStartPause = () => {
    if (!isActive && selectedTaskId && activeTask?.status === "todo") {
      // Automatically move attached To Do task into In Progress when Focus starts!
      updateTask(selectedTaskId, { status: "in-progress" });
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(totalSeconds);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formatTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((totalSeconds - timeLeft) / Math.max(1, totalSeconds)) * 100)
  );

  // SVG Circular Ring Geometry
  const size = 210;
  const strokeWidth = 10;
  const center = size / 2;
  const radius = center - strokeWidth - 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Calculate glowing tip orb coordinates
  const angleRad = ((progressPercent / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = center + radius * Math.cos(angleRad);
  const tipY = center + radius * Math.sin(angleRad);

  return (
    <GlassCard
      glow={mode === "work" ? "blue" : "cyan"}
      className="relative overflow-hidden flex flex-col justify-between"
    >
      {/* Background Pulse Glow when Active */}
      {isActive && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 animate-pulse pointer-events-none rounded-xl" />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shadow-sm">
            <Zap className={cn("h-4 w-4 text-primary", isActive && "animate-bounce")} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              {tr("focus_title", "Focus Studio")}
              {completedSessions > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/20 text-accent font-mono border border-accent/30">
                  🔥 {completedSessions}
                </span>
              )}
            </h3>
            <p className="text-xs text-muted-foreground">{MODE_LABELS[mode]}</p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => setSoundEnabled(!soundEnabled)}
          title={
            soundEnabled
              ? tx("Mute audio notification", "كتم التنبيه الصوتي")
              : tx("Enable audio notification", "تفعيل التنبيه الصوتي")
          }
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </Button>
      </div>

      {/* Mode Selectors */}
      <div className="flex gap-1 p-1 glass rounded-lg mb-3">
        {(["work", "shortBreak", "longBreak"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => handleModeChange(m)}
            className={cn(
              "flex-1 py-1.5 px-2 text-xs font-semibold rounded-md transition-all",
              mode === m
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {m === "work"
              ? tr("focus_work_time", "Focus")
              : m === "shortBreak"
              ? tr("focus_short_break", "Break")
              : tr("focus_long_break", "Rest")}
          </button>
        ))}
      </div>

      {/* Active Task Selector */}
      <div className="mb-3">
        <label className="text-[11px] text-muted-foreground mb-1 block font-medium">
          {tx("Target Task to Attach:", "ربط بمهمة (تكتمل تلقائياً):")}
        </label>
        <select
          value={selectedTaskId}
          onChange={(e) => setSelectedTaskId(e.target.value)}
          className="w-full bg-muted/40 text-foreground border border-border/50 rounded-lg p-2 text-xs outline-none focus:border-primary"
        >
          <option value="">
            {tx(
              "-- Select a Task to Auto-Start & Complete --",
              "-- اختر مهمة للبدء والإكمال التلقائي --"
            )}
          </option>
          {tasks
            .filter((t) => t.status !== "done")
            .map((t) => (
              <option key={t.id} value={t.id}>
                [{getPriorityLabel(t.priority, lang).toUpperCase()}] {t.title}
              </option>
            ))}
        </select>
        {activeTask && (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-accent font-medium">
            <Target className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {tx("Locked on:", "التركيز على:")} {activeTask.title}
            </span>
          </div>
        )}
      </div>

      {/* EXCITING CIRCULAR PROGRESS RING */}
      <div className="flex flex-col items-center justify-center py-2 relative">
        <div className="relative flex items-center justify-center">
          {/* Ambient radial glow behind the ring */}
          <div
            className={cn(
              "absolute w-40 h-40 rounded-full blur-2xl transition-all duration-700 pointer-events-none",
              isActive
                ? mode === "work"
                  ? "bg-primary/30 scale-110"
                  : "bg-accent/30 scale-110"
                : "bg-primary/10 scale-95"
            )}
          />

          <svg width={size} height={size} className="overflow-visible">
            <defs>
              <linearGradient id="focusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
              <linearGradient id="breakRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
              <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* 36 Outer Precision Tick Marks */}
            {Array.from({ length: 36 }).map((_, i) => {
              const tickAngle = (i * 10 - 90) * (Math.PI / 180);
              const isLit = (i / 36) * 100 <= progressPercent;
              const r1 = radius + 10;
              const r2 = radius + (i % 3 === 0 ? 15 : 12.5);
              return (
                <line
                  key={i}
                  x1={center + r1 * Math.cos(tickAngle)}
                  y1={center + r1 * Math.sin(tickAngle)}
                  x2={center + r2 * Math.cos(tickAngle)}
                  y2={center + r2 * Math.sin(tickAngle)}
                  stroke={isLit ? "#22d3ee" : "rgba(148,163,184,0.2)"}
                  strokeWidth={i % 3 === 0 ? 2 : 1.2}
                  strokeLinecap="round"
                  className="transition-colors duration-300"
                />
              );
            })}

            {/* Background Track Circle */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.14)"
              strokeWidth={strokeWidth}
            />

            {/* Animated Foreground Progress Arc */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={mode === "work" ? "url(#focusRingGrad)" : "url(#breakRingGrad)"}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform={`rotate(-90 ${center} ${center})`}
              filter="url(#ringGlow)"
              className="transition-all duration-500 ease-out"
            />

            {/* Glowing Leading Orb on the Circle */}
            <circle
              cx={tipX}
              cy={tipY}
              r={isActive ? 6.5 : 5}
              fill="#22d3ee"
              className="transition-all duration-500 shadow-lg"
              filter="url(#ringGlow)"
            />
          </svg>

          {/* Center Readout Inside the Circle */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1 border",
                isActive
                  ? "bg-accent/20 text-accent border-accent/40 animate-pulse"
                  : "bg-muted/50 text-muted-foreground border-border/40"
              )}
            >
              {isActive ? (
                <>
                  <Flame className="h-3 w-3 fill-accent" />
                  {mode === "work"
                    ? tx("In Flow", "في حالة تدفق")
                    : tx("Recharging", "تجديد الطاقة")}
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 text-primary" />
                  {tx("Ready", "جاهز")}
                </>
              )}
            </span>

            <div className="text-4xl font-mono font-extrabold tracking-tight text-foreground drop-shadow-sm">
              {formatTime}
            </div>

            <div className="text-[11px] font-mono font-semibold text-primary mt-1">
              {Math.round(progressPercent)}% {tx("Complete", "مكتمل")}
            </div>
          </div>
        </div>

        {/* Quick Focus Sprint Duration Pills */}
        {mode === "work" && (
          <div className="flex items-center gap-1.5 mt-2">
            {[15, 25, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => handleWorkDurationChange(mins)}
                className={cn(
                  "px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border transition-all",
                  customWorkMinutes === mins
                    ? "bg-primary/20 text-primary border-primary/40"
                    : "bg-muted/30 text-muted-foreground border-border/30 hover:text-foreground"
                )}
              >
                {mins}{tx("m", "د")}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="flex gap-2 mt-3">
        <Button
          onClick={toggleStartPause}
          className={cn(
            "flex-1 font-semibold transition-all",
            isActive
              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30"
              : "bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 glow-blue"
          )}
        >
          {isActive ? (
            <>
              <Pause className="h-4 w-4 mr-2" /> {tr("action_pause", "Pause")}
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" /> {tr("action_start", "Start Focus")}
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={resetTimer}
          className="border-border/50"
          title={tr("action_reset", "Reset Timer")}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
    </GlassCard>
  );
}
