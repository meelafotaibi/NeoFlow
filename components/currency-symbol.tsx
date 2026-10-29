"use client";

import { cn } from "@/lib/utils";
import { useNeoFlow } from "@/lib/store";

interface CurrencySymbolProps {
  className?: string;
}

export function CurrencySymbol({ className }: CurrencySymbolProps) {
  const { currency } = useNeoFlow();

  if (currency === "USD") {
    return (
      <span
        className={cn(
          "inline-block font-bold align-middle mr-0.5 select-none",
          className
        )}
      >
        $
      </span>
    );
  }

  return (
    <img
      src="/currency-symbol.png"
      alt="SAR"
      className={cn(
        "inline-block h-[0.85em] w-auto align-middle mr-1 select-none dark:invert",
        className
      )}
      style={{ verticalAlign: "middle", marginTop: "-0.1em" }}
    />
  );
}
