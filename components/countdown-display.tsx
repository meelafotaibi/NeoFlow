"use client";

import { useCountdown } from "@/hooks/use-countdown";
import { getUrgencyLevel } from "@/lib/countdown";
import { useLanguage } from "@/lib/translations";
import { cn } from "@/lib/utils";

interface CountdownDisplayProps {
  deadline: string;
  size?: "sm" | "md" | "lg";
  showSeconds?: boolean;
  className?: string;
}

export function CountdownDisplay({
  deadline,
  size = "md",
  showSeconds = true,
  className,
}: CountdownDisplayProps) {
  const countdown = useCountdown(deadline);
  const urgency = getUrgencyLevel(countdown);
  const { lang } = useLanguage();

  const sizeClasses = {
    sm: "text-xs gap-1.5",
    md: "text-sm gap-2",
    lg: "text-lg gap-3",
  };

  const unitSizes = {
    sm: "text-[10px]",
    md: "text-[11px]",
    lg: "text-xs",
  };

  const urgencyClasses = {
    critical: "text-destructive animate-pulse-glow",
    warning: "text-accent",
    normal: "text-foreground",
  };

  if (countdown.isExpired) {
    return (
      <span className={cn("text-destructive font-semibold", className)}>
        {lang === "ar" ? "منتهي الصلاحية" : "Expired"}
      </span>
    );
  }

  return (
    <div
      dir="ltr"
      className={cn(
        "inline-flex items-center font-mono",
        sizeClasses[size],
        urgencyClasses[urgency],
        className
      )}
    >
      <TimeUnit
        value={countdown.days}
        unit={lang === "ar" ? "يوم" : "d"}
        size={unitSizes[size]}
      />
      <TimeUnit
        value={countdown.hours}
        unit={lang === "ar" ? "ساعة" : "h"}
        size={unitSizes[size]}
      />
      <TimeUnit
        value={countdown.minutes}
        unit={lang === "ar" ? "د" : "m"}
        size={unitSizes[size]}
      />
      {showSeconds && (
        <TimeUnit
          value={countdown.seconds}
          unit={lang === "ar" ? "ث" : "s"}
          size={unitSizes[size]}
        />
      )}
    </div>
  );
}

function TimeUnit({
  value,
  unit,
  size,
}: {
  value: number;
  unit: string;
  size: string;
}) {
  return (
    <div className="inline-flex items-baseline gap-0.5">
      <span className="font-bold tabular-nums">
        {value.toString().padStart(2, "0")}
      </span>
      <span className={cn("text-muted-foreground font-sans font-medium", size)}>
        {unit}
      </span>
    </div>
  );
}
