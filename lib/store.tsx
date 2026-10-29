"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import type {
  Plan,
  Task,
  FinancialGoal,
  NeoFlowStore,
  TransactionRecord,
  CurrencyCode,
} from "./types";
import { auth, saveUserData, subscribeToUserData } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import { encryptVaultData, decryptVaultData } from "./crypto-vault";
import { getPlanStreakProgress } from "./countdown";

const STORAGE_KEY = "neoflow-data";
const LATEST_BACKUP_KEY = "neoflow-data-latest";

const emptyStore: NeoFlowStore = {
  plans: [],
  tasks: [],
  financialGoals: [],
  savedAmount: 0,
  transactions: [],
  customCategories: [],
  currency: "SAR",
  customDisplayName: "",
  updatedAt: 0,
};

interface NeoFlowContextType extends NeoFlowStore {
  currentUserId: string | null;
  currency: CurrencyCode;
  customCategories: string[];
  customDisplayName: string;
  setCurrency: (currency: CurrencyCode) => void;
  toggleCurrency: () => void;
  addCustomCategory: (category: string) => void;
  removeCustomCategory: (category: string) => void;
  setCustomDisplayName: (name: string) => void;
  addPlan: (plan: Omit<Plan, "id" | "createdAt">) => void;
  updatePlan: (id: string, plan: Partial<Plan>) => void;
  deletePlan: (id: string) => void;
  toggleDailyCheckin: (planId: string, date: string) => void;
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addFinancialGoal: (goal: Omit<FinancialGoal, "id" | "createdAt">) => void;
  updateFinancialGoal: (id: string, goal: Partial<FinancialGoal>) => void;
  deleteFinancialGoal: (id: string) => void;
  purchaseFinancialGoal: (id: string) => void;
  unpurchaseFinancialGoal: (id: string) => void;
  updateSavedAmount: (amount: number) => void;
  addToSavings: (amount: number) => void;
  deleteTransaction: (id: string) => void;
  clearAllTransactions: () => void;
  forceCloudSync: () => Promise<boolean>;
  importStoreData: (data: Partial<NeoFlowStore>) => void;
  resetAllData: () => void;
}

const NeoFlowContext = createContext<NeoFlowContextType | null>(null);

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function sanitizePlan(rawPlan: any): Plan {
  const clean: Plan = {
    id: String(rawPlan?.id || generateId()),
    title: String(rawPlan?.title || "Untitled Plan"),
    // Preserve exact chosen category (including life, religion, or any custom tag!)
    category:
      typeof rawPlan?.category === "string" && rawPlan.category.trim().length > 0
        ? rawPlan.category.trim()
        : "study",
    deadline: String(
      rawPlan?.deadline || new Date(Date.now() + 7 * 86400000).toISOString()
    ),
    description: String(rawPlan?.description || ""),
    progress: typeof rawPlan?.progress === "number" ? rawPlan.progress : 0,
    createdAt: String(rawPlan?.createdAt || new Date().toISOString()),
  };
  if (typeof rawPlan?.imageUrl === "string" && rawPlan.imageUrl.trim().length > 0) {
    clean.imageUrl = rawPlan.imageUrl;
  }
  if (rawPlan?.dailyCheckins && typeof rawPlan.dailyCheckins === "object") {
    clean.dailyCheckins = rawPlan.dailyCheckins;
  }
  return clean;
}

function parseStore(raw: unknown): NeoFlowStore | null {
  if (!raw || typeof raw !== "object") return null;
  const parsed = raw as Record<string, unknown>;

  // Handle encrypted local storage payload if present
  if (typeof parsed.encryptedPayload === "string") {
    const decrypted = decryptVaultData(parsed.encryptedPayload);
    if (decrypted) return parseStore(decrypted);
    return null;
  }

  const plans = Array.isArray(parsed.plans) ? parsed.plans.map(sanitizePlan) : [];
  const tasks = Array.isArray(parsed.tasks) ? (parsed.tasks as Task[]) : [];
  const financialGoals = Array.isArray(parsed.financialGoals)
    ? (parsed.financialGoals as FinancialGoal[])
    : [];
  const savedAmount = typeof parsed.savedAmount === "number" ? parsed.savedAmount : 0;
  const transactions = Array.isArray(parsed.transactions)
    ? (parsed.transactions as TransactionRecord[])
    : [];
  const customCategories = Array.isArray(parsed.customCategories)
    ? (parsed.customCategories as string[]).filter(
        (c) => typeof c === "string" && c.trim().length > 0
      )
    : [];
  const currency: CurrencyCode = parsed.currency === "USD" ? "USD" : "SAR";
  const customDisplayName =
    typeof parsed.customDisplayName === "string" ? parsed.customDisplayName : "";
  const updatedAt = typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0;

  return {
    plans,
    tasks,
    financialGoals,
    savedAmount,
    transactions,
    customCategories,
    currency,
    customDisplayName,
    updatedAt,
  };
}

function loadFromLocalStorage(key: string): NeoFlowStore | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const decrypted = decryptVaultData(raw);
    if (decrypted) return parseStore(decrypted);
    return parseStore(JSON.parse(raw));
  } catch {
    return null;
  }
}

function saveToLocalStorage(key: string, data: NeoFlowStore) {
  if (typeof window === "undefined") return;
  try {
    const clean = JSON.parse(JSON.stringify(data));
    const encrypted = encryptVaultData(clean);
    localStorage.setItem(key, encrypted);
    localStorage.setItem(LATEST_BACKUP_KEY, encrypted);
  } catch (e) {
    console.warn("Local storage save warning:", e);
  }
}

/**
 * Smart reconciliation between local cache and Firestore cloud snapshot.
 * Prevents stale cloud snapshots (from failed/interrupted writes) from wiping out
 * newly created local plans or reverting updated plan categories/tags.
 */
function reconcileLocalAndCloud(
  local: NeoFlowStore | null,
  cloud: NeoFlowStore
): { merged: NeoFlowStore; localWasNewer: boolean } {
  if (!local) {
    return { merged: cloud, localWasNewer: false };
  }

  const localTime = local.updatedAt || 0;
  const cloudTime = cloud.updatedAt || 0;

  // Case 1: Local store has an explicit newer timestamp than cloud
  if (localTime > cloudTime) {
    return { merged: local, localWasNewer: true };
  }

  // Case 2: Legacy state where Firestore save previously failed on undefined fields
  if (cloudTime === 0 && (local.plans.length > 0 || local.tasks.length > 0)) {
    const cloudPlanIds = new Set(cloud.plans.map((p) => p.id));
    const missingLocalPlans = local.plans.filter((p) => !cloudPlanIds.has(p.id));

    const mergedPlans = cloud.plans.map((cp) => {
      const lp = local.plans.find((p) => p.id === cp.id);
      return lp ? lp : cp;
    });

    const cloudTaskIds = new Set(cloud.tasks.map((t) => t.id));
    const missingLocalTasks = local.tasks.filter((t) => !cloudTaskIds.has(t.id));

    const mergedCustomCategories = Array.from(
      new Set([...(cloud.customCategories || []), ...(local.customCategories || [])])
    );

    const hasDifferences =
      missingLocalPlans.length > 0 ||
      missingLocalTasks.length > 0 ||
      mergedCustomCategories.length > (cloud.customCategories || []).length;

    const merged: NeoFlowStore = {
      ...cloud,
      plans: [...mergedPlans, ...missingLocalPlans],
      tasks: [...cloud.tasks, ...missingLocalTasks],
      customCategories: mergedCustomCategories,
      currency: local.currency || cloud.currency || "SAR",
      customDisplayName: local.customDisplayName || cloud.customDisplayName || "",
      updatedAt: Date.now(),
    };

    return { merged, localWasNewer: hasDifferences };
  }

  return { merged: cloud, localWasNewer: false };
}

export function NeoFlowProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<NeoFlowStore>(() => {
    if (typeof window !== "undefined") {
      const backup = loadFromLocalStorage(LATEST_BACKUP_KEY);
      if (backup) return backup;
    }
    return emptyStore;
  });
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const activeUserRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const isCloudLoadedRef = useRef(false);
  const writeInFlightRef = useRef(false);
  const writeGraceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const doCloudSave = useCallback(async (uid: string, data: NeoFlowStore): Promise<boolean> => {
    if (!uid || uid === "guest") return false;
    writeInFlightRef.current = true;
    if (writeGraceTimerRef.current) clearTimeout(writeGraceTimerRef.current);
    try {
      return await saveUserData(uid, data);
    } catch (e) {
      console.warn("Cloud save error:", e);
      return false;
    } finally {
      writeGraceTimerRef.current = setTimeout(() => {
        writeInFlightRef.current = false;
      }, 900);
    }
  }, []);

  /**
   * Synchronously commits state update to React state AND localStorage immediately,
   * then schedules Firestore cloud sync. This guarantees zero data loss even if the
   * user reloads the page 10ms after creating a plan or changing a tag.
   */
  const commitStoreUpdate = useCallback(
    (updater: (prev: NeoFlowStore) => NeoFlowStore) => {
      setStore((prev) => {
        const nextRaw = updater(prev);
        const builtIn = new Set([
          "study",
          "skill",
          "life",
          "religion",
          "exam",
          "habit",
          "work",
          "health",
        ]);
        const planCustomCats = nextRaw.plans
          .map((p) => p.category)
          .filter((c) => c && !builtIn.has(c.toLowerCase()));
        const mergedCustomCats = Array.from(
          new Set([...(nextRaw.customCategories || []), ...planCustomCats])
        );

        const next: NeoFlowStore = {
          ...nextRaw,
          plans: nextRaw.plans.map(sanitizePlan),
          customCategories: mergedCustomCats,
          updatedAt: Date.now(),
        };

        const userId = activeUserRef.current || "guest";
        saveToLocalStorage(`${STORAGE_KEY}-${userId}`, next);

        if (userId !== "guest" && isCloudLoadedRef.current) {
          if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
          saveDebounceRef.current = setTimeout(() => {
            if (mountedRef.current && activeUserRef.current === userId) {
              doCloudSave(userId, next);
            }
          }, 250);
        }

        return next;
      });
    },
    [doCloudSave]
  );

  // Auth listener + Firestore real-time subscription
  useEffect(() => {
    if (!auth) {
      activeUserRef.current = "guest";
      isCloudLoadedRef.current = true;
      const guestData =
        loadFromLocalStorage(`${STORAGE_KEY}-guest`) ||
        loadFromLocalStorage(LATEST_BACKUP_KEY) ||
        emptyStore;
      setStore(guestData);
      return;
    }

    let snapshotUnsub: (() => void) | null = null;

    const authUnsub = onAuthStateChanged(auth, (user) => {
      if (snapshotUnsub) {
        snapshotUnsub();
        snapshotUnsub = null;
      }

      if (user) {
        activeUserRef.current = user.uid;
        setCurrentUserId(user.uid);
        isCloudLoadedRef.current = false;

        const userKey = `${STORAGE_KEY}-${user.uid}`;

        // 1. Load local cache (or latest backup if user just signed in or reloaded)
        const userLocal = loadFromLocalStorage(userKey);
        const latestBackup = loadFromLocalStorage(LATEST_BACKUP_KEY);
        const localCache =
          userLocal && (userLocal.updatedAt || 0) >= (latestBackup?.updatedAt || 0)
            ? userLocal
            : latestBackup || userLocal;

        if (localCache) {
          setStore(localCache);
          saveToLocalStorage(userKey, localCache);
        }

        // 2. Subscribe to real-time Firestore cloud data with smart reconciliation
        snapshotUnsub = subscribeToUserData(user.uid, (cloudData) => {
          if (!mountedRef.current) return;
          if (writeInFlightRef.current) return;

          const currentLocal = loadFromLocalStorage(userKey) || localCache;

          if (cloudData) {
            const parsedCloud = parseStore(cloudData);
            if (parsedCloud) {
              const { merged, localWasNewer } = reconcileLocalAndCloud(
                currentLocal,
                parsedCloud
              );
              setStore(merged);
              saveToLocalStorage(userKey, merged);
              isCloudLoadedRef.current = true;

              if (localWasNewer) {
                doCloudSave(user.uid, merged);
              }
              return;
            }
          } else if (
            currentLocal &&
            (currentLocal.plans.length > 0 || currentLocal.tasks.length > 0)
          ) {
            isCloudLoadedRef.current = true;
            doCloudSave(user.uid, currentLocal);
            return;
          }

          isCloudLoadedRef.current = true;
        });

        setTimeout(() => {
          if (mountedRef.current && activeUserRef.current === user.uid) {
            isCloudLoadedRef.current = true;
          }
        }, 2500);
      } else {
        activeUserRef.current = "guest";
        setCurrentUserId(null);
        isCloudLoadedRef.current = true;
        const guestData =
          loadFromLocalStorage(`${STORAGE_KEY}-guest`) ||
          loadFromLocalStorage(LATEST_BACKUP_KEY) ||
          emptyStore;
        setStore(guestData);
      }
    });

    return () => {
      authUnsub();
      if (snapshotUnsub) snapshotUnsub();
    };
  }, [doCloudSave]);

  // ── Settings & Preferences ─────────────────────────────────────────────────

  const setCurrency = useCallback(
    (currency: CurrencyCode) => {
      commitStoreUpdate((prev) => ({ ...prev, currency }));
    },
    [commitStoreUpdate]
  );

  const toggleCurrency = useCallback(() => {
    commitStoreUpdate((prev) => ({
      ...prev,
      currency: prev.currency === "USD" ? "SAR" : "USD",
    }));
  }, [commitStoreUpdate]);

  const addCustomCategory = useCallback(
    (category: string) => {
      const trimmed = category.trim();
      if (!trimmed) return;
      commitStoreUpdate((prev) => {
        const existing = prev.customCategories || [];
        if (existing.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          customCategories: [...existing, trimmed],
        };
      });
    },
    [commitStoreUpdate]
  );

  const removeCustomCategory = useCallback(
    (category: string) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        customCategories: (prev.customCategories || []).filter(
          (c) => c.toLowerCase() !== category.toLowerCase()
        ),
      }));
    },
    [commitStoreUpdate]
  );

  const setCustomDisplayName = useCallback(
    (name: string) => {
      commitStoreUpdate((prev) => ({ ...prev, customDisplayName: name.trim() }));
    },
    [commitStoreUpdate]
  );

  const forceCloudSync = useCallback(async (): Promise<boolean> => {
    const uid = activeUserRef.current;
    saveToLocalStorage(`${STORAGE_KEY}-${uid || "guest"}`, store);
    if (!uid || uid === "guest") return true;
    isCloudLoadedRef.current = true;
    return await doCloudSave(uid, store);
  }, [store, doCloudSave]);

  const importStoreData = useCallback(
    (data: Partial<NeoFlowStore>) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        plans: Array.isArray(data.plans) ? data.plans.map(sanitizePlan) : prev.plans,
        tasks: Array.isArray(data.tasks) ? data.tasks : prev.tasks,
        financialGoals: Array.isArray(data.financialGoals)
          ? data.financialGoals
          : prev.financialGoals,
        savedAmount:
          typeof data.savedAmount === "number" ? data.savedAmount : prev.savedAmount,
        transactions: Array.isArray(data.transactions)
          ? data.transactions
          : prev.transactions,
        customCategories: Array.isArray(data.customCategories)
          ? data.customCategories
          : prev.customCategories,
        currency:
          data.currency === "USD" || data.currency === "SAR"
            ? data.currency
            : prev.currency,
      }));
    },
    [commitStoreUpdate]
  );

  const resetAllData = useCallback(() => {
    commitStoreUpdate(() => ({
      ...emptyStore,
      updatedAt: Date.now(),
    }));
  }, [commitStoreUpdate]);

  // ── Plans ──────────────────────────────────────────────────────────────────

  const addPlan = useCallback(
    (plan: Omit<Plan, "id" | "createdAt">) => {
      const newPlan = sanitizePlan({
        ...plan,
        id: generateId(),
        createdAt: new Date().toISOString(),
      });
      commitStoreUpdate((prev) => ({
        ...prev,
        plans: [...prev.plans, newPlan],
      }));
    },
    [commitStoreUpdate]
  );

  const updatePlan = useCallback(
    (id: string, updates: Partial<Plan>) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        plans: prev.plans.map((p) =>
          p.id === id
            ? sanitizePlan({ ...p, ...updates, id: p.id, createdAt: p.createdAt })
            : p
        ),
      }));
    },
    [commitStoreUpdate]
  );

  const deletePlan = useCallback(
    (id: string) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        plans: prev.plans.filter((p) => p.id !== id),
      }));
    },
    [commitStoreUpdate]
  );

  const toggleDailyCheckin = useCallback(
    (planId: string, date: string) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        plans: prev.plans.map((p) => {
          if (p.id !== planId) return p;
          const currentCheckins = p.dailyCheckins || {};
          const isChecked = currentCheckins[date] === true;
          const newCheckins = { ...currentCheckins, [date]: !isChecked };

          const { totalDays, calculatedProgress } = getPlanStreakProgress({
            ...p,
            dailyCheckins: newCheckins,
          });

          const stepAmount = Math.max(1, Math.round(100 / totalDays));
          let newProgress = p.progress;

          if (!isChecked) {
            newProgress = Math.min(
              100,
              Math.max(calculatedProgress, (p.progress || 0) + stepAmount)
            );
          } else {
            newProgress = Math.max(0, (p.progress || 0) - stepAmount);
          }

          return sanitizePlan({
            ...p,
            dailyCheckins: newCheckins,
            progress: newProgress,
          });
        }),
      }));
    },
    [commitStoreUpdate]
  );

  // ── Tasks ──────────────────────────────────────────────────────────────────

  const addTask = useCallback(
    (task: Omit<Task, "id" | "createdAt">) => {
      const now = Date.now();
      let initialStatus = task.status;
      if (
        initialStatus === "todo" &&
        task.scheduledDate &&
        task.autoStartOnSchedule !== false
      ) {
        const schedTime = new Date(task.scheduledDate).getTime();
        if (!isNaN(schedTime) && schedTime <= now) {
          initialStatus = "in-progress";
        }
      }
      const newTask: Task = {
        ...task,
        status: initialStatus,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      commitStoreUpdate((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    },
    [commitStoreUpdate]
  );

  useEffect(() => {
    const checkScheduledTasks = () => {
      const now = Date.now();
      let needsUpdate = false;
      for (const t of store.tasks) {
        if (
          t.status === "todo" &&
          t.scheduledDate &&
          t.autoStartOnSchedule !== false
        ) {
          const schedTime = new Date(t.scheduledDate).getTime();
          if (!isNaN(schedTime) && schedTime <= now) {
            needsUpdate = true;
            break;
          }
        }
      }
      if (needsUpdate) {
        commitStoreUpdate((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => {
            if (
              t.status === "todo" &&
              t.scheduledDate &&
              t.autoStartOnSchedule !== false
            ) {
              const schedTime = new Date(t.scheduledDate).getTime();
              if (!isNaN(schedTime) && schedTime <= now) {
                return { ...t, status: "in-progress" as const };
              }
            }
            return t;
          }),
        }));
      }
    };

    checkScheduledTasks();
    const interval = setInterval(checkScheduledTasks, 15000);
    return () => clearInterval(interval);
  }, [store.tasks, commitStoreUpdate]);

  const updateTask = useCallback(
    (id: string, updates: Partial<Task>) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
    },
    [commitStoreUpdate]
  );

  const deleteTask = useCallback(
    (id: string) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
    },
    [commitStoreUpdate]
  );

  const toggleSubtask = useCallback(
    (taskId: string, subtaskId: string) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: (t.subtasks || []).map((st) =>
              st.id === subtaskId ? { ...st, completed: !st.completed } : st
            ),
          };
        }),
      }));
    },
    [commitStoreUpdate]
  );

  // ── Financial Goals ────────────────────────────────────────────────────────

  const addFinancialGoal = useCallback(
    (goal: Omit<FinancialGoal, "id" | "createdAt">) => {
      const newGoal: FinancialGoal = {
        ...goal,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      commitStoreUpdate((prev) => ({
        ...prev,
        financialGoals: [...prev.financialGoals, newGoal],
      }));
    },
    [commitStoreUpdate]
  );

  const updateFinancialGoal = useCallback(
    (id: string, updates: Partial<FinancialGoal>) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        financialGoals: prev.financialGoals.map((g) =>
          g.id === id ? { ...g, ...updates } : g
        ),
      }));
    },
    [commitStoreUpdate]
  );

  const deleteFinancialGoal = useCallback(
    (id: string) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        financialGoals: prev.financialGoals.filter((g) => g.id !== id),
      }));
    },
    [commitStoreUpdate]
  );

  const purchaseFinancialGoal = useCallback(
    (id: string) => {
      commitStoreUpdate((prev) => {
        const goal = prev.financialGoals.find((g) => g.id === id);
        if (!goal || goal.isPurchased || prev.savedAmount < goal.price) return prev;
        const newTx: TransactionRecord = {
          id: generateId(),
          type: "purchase",
          amount: goal.price,
          description: `Purchased Goal: "${goal.name}"`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          savedAmount: Math.max(0, prev.savedAmount - goal.price),
          financialGoals: prev.financialGoals.map((g) =>
            g.id === id
              ? { ...g, isPurchased: true, purchasedAt: new Date().toISOString() }
              : g
          ),
          transactions: [newTx, ...(prev.transactions || [])],
        };
      });
    },
    [commitStoreUpdate]
  );

  const unpurchaseFinancialGoal = useCallback(
    (id: string) => {
      commitStoreUpdate((prev) => {
        const goal = prev.financialGoals.find((g) => g.id === id);
        if (!goal || !goal.isPurchased) return prev;
        const newTx: TransactionRecord = {
          id: generateId(),
          type: "refund",
          amount: goal.price,
          description: `Reverted purchase for Goal: "${goal.name}"`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          savedAmount: prev.savedAmount + goal.price,
          financialGoals: prev.financialGoals.map((g) => {
            if (g.id !== id) return g;
            const copy = { ...g, isPurchased: false };
            delete copy.purchasedAt;
            return copy;
          }),
          transactions: [newTx, ...(prev.transactions || [])],
        };
      });
    },
    [commitStoreUpdate]
  );

  const updateSavedAmount = useCallback(
    (amount: number) => {
      commitStoreUpdate((prev) => ({ ...prev, savedAmount: Math.max(0, amount) }));
    },
    [commitStoreUpdate]
  );

  const addToSavings = useCallback(
    (amount: number) => {
      commitStoreUpdate((prev) => {
        const newTx: TransactionRecord = {
          id: generateId(),
          type: amount >= 0 ? "deposit" : "withdrawal",
          amount: Math.abs(amount),
          description: amount >= 0 ? `Deposit to Wallet` : `Withdrawal from Wallet`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          savedAmount: Math.max(0, prev.savedAmount + amount),
          transactions: [newTx, ...(prev.transactions || [])],
        };
      });
    },
    [commitStoreUpdate]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      commitStoreUpdate((prev) => ({
        ...prev,
        transactions: (prev.transactions || []).filter((tx) => tx.id !== id),
      }));
    },
    [commitStoreUpdate]
  );

  const clearAllTransactions = useCallback(() => {
    commitStoreUpdate((prev) => ({ ...prev, transactions: [] }));
  }, [commitStoreUpdate]);

  return (
    <NeoFlowContext.Provider
      value={{
        ...store,
        currency: store.currency || "SAR",
        customCategories: store.customCategories || [],
        customDisplayName: store.customDisplayName || "",
        currentUserId,
        setCurrency,
        toggleCurrency,
        addCustomCategory,
        removeCustomCategory,
        setCustomDisplayName,
        addPlan,
        updatePlan,
        deletePlan,
        toggleDailyCheckin,
        addTask,
        updateTask,
        deleteTask,
        toggleSubtask,
        addFinancialGoal,
        updateFinancialGoal,
        deleteFinancialGoal,
        purchaseFinancialGoal,
        unpurchaseFinancialGoal,
        updateSavedAmount,
        addToSavings,
        deleteTransaction,
        clearAllTransactions,
        forceCloudSync,
        importStoreData,
        resetAllData,
      }}
    >
      {children}
    </NeoFlowContext.Provider>
  );
}

export function useNeoFlow() {
  const context = useContext(NeoFlowContext);
  if (!context) throw new Error("useNeoFlow must be used within a NeoFlowProvider");
  return context;
}
