"use client";

import { useState } from "react";
import { GlassCard } from "@/components/glass-card";
import { useNeoFlow } from "@/lib/store";
import { useLanguage } from "@/lib/translations";
import { formatCurrency } from "@/lib/countdown";
import { CurrencySymbol } from "@/components/currency-symbol";
import {
  History,
  ArrowUpRight,
  ArrowDownLeft,
  ShoppingBag,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function TransactionLedger() {
  const { transactions = [], deleteTransaction, clearAllTransactions } = useNeoFlow();
  const { tx } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  if (transactions.length === 0) {
    return (
      <GlassCard className="text-center py-6 text-xs text-muted-foreground">
        <History className="h-5 w-5 mx-auto mb-1 text-muted-foreground/60" />
        {tx(
          "No transaction history recorded yet. Add savings or claim goals to log history!",
          "لا يوجد سجل معاملات مالية حتى الآن. أضف مدخرات أو حقق أهدافاً لتوثيق السجل!"
        )}
      </GlassCard>
    );
  }

  const typeBadges = {
    deposit: {
      label: tx("Deposit", "إيداع"),
      icon: ArrowDownLeft,
      color: "text-green-400 bg-green-500/10 border-green-500/30",
    },
    withdrawal: {
      label: tx("Withdrawal", "سحب"),
      icon: ArrowUpRight,
      color: "text-destructive bg-destructive/10 border-destructive/30",
    },
    purchase: {
      label: tx("Purchase", "شراء"),
      icon: ShoppingBag,
      color: "text-accent bg-accent/10 border-accent/30",
    },
    refund: {
      label: tx("Refund", "استرداد"),
      icon: RotateCcw,
      color: "text-secondary bg-secondary/10 border-secondary/30",
    },
  };

  const visibleTransactions = isExpanded ? transactions : transactions.slice(0, 5);

  return (
    <GlassCard className="space-y-3 border border-border/40">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="font-bold text-sm text-foreground flex items-center gap-1.5">
          <History className="h-4 w-4 text-primary" />
          {tx(
            "Financial Transaction Ledger & History",
            "دفتر وسجل المعاملات المالية"
          )}
        </h3>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllTransactions}
            className="h-7 text-xs text-destructive hover:bg-destructive/20 font-medium"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />{" "}
            {tx("Clear History", "مسح السجل")}
          </Button>

          {transactions.length > 5 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-7 text-xs font-bold text-accent hover:bg-accent/20"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5 mr-1" />{" "}
                  {tx("Minimize", "تصغير")}
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5 mr-1" />{" "}
                  {tx("Expand", "توسيع")} ({transactions.length})
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <div
        className={cn(
          "space-y-1.5 transition-all duration-300",
          isExpanded ? "max-h-96 overflow-y-auto pr-1" : "max-h-56 overflow-y-auto pr-1"
        )}
      >
        {visibleTransactions.map((txItem) => {
          const info = typeBadges[txItem.type] || typeBadges.deposit;
          const Icon = info.icon;
          const isPositive = txItem.type === "deposit" || txItem.type === "refund";

          return (
            <div
              key={txItem.id}
              className="glass p-2.5 rounded-lg flex items-center justify-between border border-border/30 text-xs group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={cn("p-1.5 rounded-lg border shrink-0", info.color)}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-foreground truncate">{txItem.description}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    {new Date(txItem.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-2">
                <div
                  className={cn(
                    "font-mono font-bold text-xs flex items-center",
                    isPositive ? "text-green-400" : "text-foreground"
                  )}
                >
                  {isPositive ? "+" : "-"}
                  <CurrencySymbol className="h-[0.85em] mx-0.5" />
                  {formatCurrency(txItem.amount)}
                </div>

                <button
                  onClick={() => deleteTransaction(txItem.id)}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1"
                  title={tx("Remove transaction", "حذف المعاملة")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!isExpanded && transactions.length > 5 && (
        <div className="pt-1 text-center">
          <button
            onClick={() => setIsExpanded(true)}
            className="text-[11px] text-accent font-semibold hover:underline inline-flex items-center gap-1"
          >
            {tx(
              `Show ${transactions.length - 5} more transactions`,
              `عرض ${transactions.length - 5} معاملات إضافية`
            )}{" "}
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>
      )}
    </GlassCard>
  );
}
