import { type CategoryType } from "@/lib/types";

export interface SuggestedGoalProposal {
  name: string;
  price: number;
  currency?: string;
  imageUrl: string;
}

export interface SuggestedPlanProposal {
  title: string;
  category: CategoryType;
  description: string;
  deadline?: string;
  imageUrl?: string;
  suggestedSubtasks?: string[];
}

export interface SuggestedTaskProposal {
  title: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in-progress" | "done";
  deadline?: string;
  scheduledDate?: string;
  autoStartOnSchedule?: boolean;
  estimatedMinutes?: number;
  subtasks?: string[];
}

export interface AiStrategyResponse {
  type: string;
  headline: string;
  actionSteps: string[];
  impactScore: string;
  suggestedType: "goal" | "plan" | "task" | "multi";
  category?: CategoryType;
  suggestedTitle: string;
  suggestedDescription?: string;
  suggestedSubtasks?: string[];
  priority?: "low" | "medium" | "high";
  mathAnswer?: string;
  suggestedGoal?: SuggestedGoalProposal;
  suggestedPlan?: SuggestedPlanProposal;
  suggestedTask?: SuggestedTaskProposal;
}

export interface AiContext {
  tasksCount: number;
  urgentTaskTitle?: string;
  plansCount: number;
  savedAmount: number;
  totalGoalCost: number;
  productivityIndex: number;
  tasksDueToday?: number;
  monthlySavingsRate?: number;
  lang?: "en" | "ar";
  activePlans?: { title: string; progress: number; category: string; deadline: string }[];
  pendingTasks?: {
    title: string;
    priority: string;
    status: string;
    scheduledDate?: string;
    deadline: string;
  }[];
}

function cleanItemTitle(raw: string): string {
  let cleaned = raw
    .replace(/for\s+\$?\d+[\d,.]*\s*(sar|usd|riyal|riyals)?/gi, "")
    .replace(/\$?\d+[\d,.]*\s*(sar|usd|riyal|riyals)?/gi, "")
    .replace(
      /\b(i\s+want\s+to|i\s+want|wanna|buy|purchase|get|order|subscribe|make|build|plan|how\s+to|lets|please|help\s+me)\b/gi,
      ""
    )
    .trim();
  if (!cleaned) cleaned = raw.trim();
  return cleaned
    .split(" ")
    .map((w) => (w.length > 0 ? w.charAt(0).toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

export async function fetchGeminiAiAdvice(
  userQuery: string,
  contextData: AiContext
): Promise<AiStrategyResponse> {
  const q = userQuery.toLowerCase().trim();
  const isArabicQuery = /[\u0600-\u06FF]/.test(userQuery) || contextData.lang === "ar";
  const monthlyRate = contextData.monthlySavingsRate || 500;

  // 🌐 1. TRY DYNAMIC GEMINI API (gemini-2.5-flash -> gemini-2.0-flash fallback) IF API KEY IS SET
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (apiKey && apiKey.length > 5) {
    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    const workspaceSummary = JSON.stringify({
      productivityIndex: contextData.productivityIndex,
      activePlansCount: contextData.plansCount,
      activePlans: contextData.activePlans || [],
      pendingTasksCount: contextData.tasksCount,
      urgentTask: contextData.urgentTaskTitle || "None",
      tasksDueToday: contextData.tasksDueToday || 0,
      pendingTasks: contextData.pendingTasks || [],
      savedAmount: contextData.savedAmount,
      totalGoalCost: contextData.totalGoalCost,
      monthlySavingsRate: monthlyRate,
    });

    for (const modelName of models) {
      try {
        const apiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          contents: [
                            {
                              parts: [
                                {
                                  text: `You are NEXA AI, an elite strategic operations & productivity intelligence engine for NeoFlow Life OS.
User Query: "${userQuery}"
Language Preference: ${isArabicQuery ? "Arabic (respond in fluent Arabic)" : "English"}
Live User Workspace State: ${workspaceSummary}

Analyze the user's request and their live workspace data. Provide deep, quantitative, actionable advice, exact timeline math, and concrete proposals for a Plan, a Scheduled/Priority Task, and (if relevant) a Financial Goal.
Respond ONLY with valid JSON (no markdown fences) matching this exact schema:
{
  "type": "Strategic Execution Plan",
  "headline": "Specific strategy title",
  "mathAnswer": "Quantitative analysis of timeline, daily pace, or financial math tailored to the user's live workspace",
  "actionSteps": ["Phase 1 ...", "Phase 2 ...", "Phase 3 ...", "Phase 4 ..."],
  "impactScore": "+45% Flow Velocity",
  "suggestedType": "multi",
  "suggestedTitle": "Title",
  "suggestedGoal": {
    "name": "Goal item name",
    "price": 150,
    "currency": "USD",
    "imageUrl": "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80"
  },
  "suggestedPlan": {
    "title": "Plan title",
    "category": "skill",
    "description": "Plan description",
    "deadline": "${new Date(Date.now() + 30 * 86400000).toISOString()}",
    "suggestedSubtasks": ["Subtask 1", "Subtask 2", "Subtask 3", "Subtask 4"]
  },
  "suggestedTask": {
    "title": "Kickoff task",
    "priority": "high",
    "status": "todo",
    "scheduledDate": "${new Date(Date.now() + 3600000).toISOString()}",
    "autoStartOnSchedule": true,
    "estimatedMinutes": 45,
    "deadline": "${new Date(Date.now() + 2 * 86400000).toISOString()}",
    "subtasks": ["Step 1", "Step 2", "Step 3"]
  }
                      }`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        const data = await apiRes.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const cleaned = rawText.replace(/```json/gi, "").replace(/```/g, "").trim();
          const parsed = JSON.parse(cleaned);
          if (parsed && parsed.headline) return parsed as AiStrategyResponse;
        }
    } catch {
      // Fallback to next model or local intelligence engine
    }
}
  }

// 💰 Price extraction for purchases
let extractedPrice = 0;
let currency = "USD";
if (q.includes("sar") || q.includes("riyal") || q.includes("ريال")) currency = "SAR";

  if (q.includes("million") || q.includes("mil") || q.includes("1.5m") || q.includes("مليون")) {
    if (q.includes("1.5") || q.includes("million and half")) extractedPrice = 1500000;
    else extractedPrice = 1000000;
  } else {
    const priceMatch = q.match(/\$?([\d,.]+)/);
    if (priceMatch) {
      const cleaned = parseFloat(priceMatch[1].replace(/,/g, ""));
      if (!isNaN(cleaned)) extractedPrice = cleaned;
    }
  }

  // 🧠 0. WORKSPACE BOTTLENECK, FOCUS SCHEDULE & DAILY TRIAGE (Context-Aware!)
  if (
    q.includes("schedule") ||
    q.includes("bottleneck") ||
    q.includes("focus") ||
    q.includes("today") ||
    q.includes("overdue") ||
    q.includes("priorit") ||
    q.includes("analyze") ||
    q.includes("جدول") ||
    q.includes("تركيز") ||
    q.includes("اليوم") ||
    q.includes("تحليل") ||
    q.includes("مهامي")
  ) {
    const urgentTitle = contextData.urgentTaskTitle || "High-Impact Deep Work Sprint";
    const pendingCount = contextData.tasksCount;
    const plansCount = contextData.plansCount;
    const topPlan = contextData.activePlans?.[0];

    if (isArabicQuery) {
      return {
        type: "تحليل ذكي شامل لمساحة العمل والجدول اليومي",
        headline: `خطة التركيز الذكية اليومية (مؤشر التدفق الحالي: ${contextData.productivityIndex}/100)`,
        mathAnswer: `لديك حالياً ${pendingCount} مهام غير مكتملة و ${plansCount} خطط نشطة. إتمام المهمة الأعلى أولوية ("${urgentTitle}") عبر جلسة تركيز دائرية (25 دقيقة) سيرفع مؤشر الإنتاجية بمقدار +14 نقطة فورية.`,
        suggestedType: "multi",
        suggestedTitle: "خطة التركيز وإزالة الاختناقات اليومية",
        impactScore: "+28% كفاءة يومية",
        actionSteps: [
          `الخطوة 1 (جلسة التركيز الأولى - 25 دقيقة): ابدأ فوراً بمهمة "${urgentTitle}" في أستوديو التركيز الدائري.`,
          `الخطوة 2 (تقدم الخطط): سجل الحضور اليومي لخطة "${topPlan ? topPlan.title : "خطتك الرئيسية"}" لرفع نسبة الإنجاز اليومية.`,
          `الخطوة 3 (جدولة مرنة): حدد تاريخ بدء مجدول للمهام المتبقية (${pendingCount} مهام) لتنتقل تلقائياً من قيد الانتظار إلى قيد التنفيذ في وقتها.`,
          `الخطوة 4 (مراجعة المساء): أضف أي فائض مالي إلى محفظة الادخار (${contextData.savedAmount.toLocaleString()} ر.س/دولار متوفر حالياً).`,
        ],
        suggestedPlan: {
          title: "نظام الإنتاجية والتركيز العميق (30 يوماً)",
          category: "habit",
          description: "نظام يومي لإنجاز أهم 3 مهام مع جلستي بومودورو",
          deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
          suggestedSubtasks: [
            "إنجاز أهم مهمة عالية الأولوية صباحاً",
            "تسجيل الحضور اليومي في الخطط النشطة",
            "مراجعة المهام المجدولة لليوم التالي",
          ],
        },
        suggestedTask: {
          title: `جلسة تركيز عميق: ${urgentTitle}`,
          priority: "high",
          status: "todo",
          scheduledDate: new Date().toISOString(),
          autoStartOnSchedule: true,
          estimatedMinutes: 25,
          deadline: new Date(Date.now() + 86400000).toISOString(),
          subtasks: [
            "ربط المهمة بأستوديو التركيز الدائري (25 دقيقة)",
            "إغلاق المشتتات وإنجاز الجزء الأساسي",
            "تحديث حالة المهمة إلى مكتملة",
          ],
        },
      };
    }

    return {
      type: "Live Workspace Intelligence & Bottleneck Triage",
      headline: `Executive Focus Protocol (Flow Index: ${contextData.productivityIndex}/100)`,
      mathAnswer: `Workspace Scan: You have ${pendingCount} open task(s) (${contextData.tasksDueToday || 0} due/overdue) and ${plansCount} active plan(s). Clearing "${urgentTitle}" in a single 25-min Focus Studio circle sprint will raise your Flow State Index by +14 pts.`,
      suggestedType: "multi",
      suggestedTitle: "Daily Deep-Work & Bottleneck Clearance",
      impactScore: "+28% Flow Velocity",
      actionSteps: [
        `Block 1 (0–25m Circular Focus Sprint): Attach "${urgentTitle}" to Focus Studio and execute a distraction-free sprint.`,
        `Block 2 (Plan Streak Check-In): Mark today's check-in on "${topPlan ? topPlan.title : "your primary roadmap"}" (${topPlan ? `${topPlan.progress}% complete` : "active"}) to compound daily momentum.`,
        `Block 3 (Flexible Task Scheduling): Schedule secondary To Do tasks with a Scheduled Start Date so they automatically move to In Progress on their target day.`,
        `Block 4 (Evening Review): Log daily wins and allocate savings toward your $${contextData.totalGoalCost.toLocaleString()} goal target.`,
      ],
      suggestedPlan: {
        title: "High-Velocity Deep Work Operating System",
        category: "habit",
        description: "Daily 2-sprint Focus Studio execution & zero-bottleneck workflow",
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Complete #1 High-Priority task before noon",
          "Check in on all active plans daily",
          "Schedule tomorrow's tasks (auto To Do → In Progress)",
        ],
      },
      suggestedTask: {
        title: `Execute Priority Sprint: ${urgentTitle}`,
        priority: "high",
        status: "todo",
        scheduledDate: new Date().toISOString(),
        autoStartOnSchedule: true,
        estimatedMinutes: 25,
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: [
          "Attach task to Focus Studio circular timer (25m)",
          "Complete core deliverable without context switching",
          "Mark subtasks done & review next scheduled item",
        ],
      },
    };
  }

  // 💻 0.5 CODING, FLUTTER, AI, SOFTWARE ENGINEERING & TECH PROJECTS
  if (
    q.includes("flutter") ||
    q.includes("dart") ||
    q.includes("react") ||
    q.includes("next") ||
    q.includes("coding") ||
    q.includes("program") ||
    q.includes("app") ||
    q.includes("software") ||
    q.includes("برمجة") ||
    q.includes("تطبيق") ||
    q.includes("فلاتر")
  ) {
    const techTopic = cleanItemTitle(userQuery) || "Full-Stack App & Engineering Mastery";
    return {
      type: "Software Engineering & Product Roadmap",
      headline: `Engineering Execution Blueprint: ${techTopic}`,
      mathAnswer: `60-Day Sprint Architecture: 90 minutes/day of hands-on coding + 3 production milestones = 90 total engineering hours (~1.67% progress per daily check-in).`,
      suggestedType: "multi",
      suggestedTitle: techTopic,
      category: "skill",
      impactScore: "+75% Engineering Mastery",
      actionSteps: [
        `Phase 1 (Weeks 1–2): Core Architecture, State Management & UI Component System for ${techTopic}.`,
        `Phase 2 (Weeks 3–5): API Integration, Authentication, Local/Cloud Persistence & Real-Time Sync.`,
        `Phase 3 (Weeks 6–7): Performance Profiling, Unit/Integration Testing & Responsive Polish.`,
        `Phase 4 (Week 8): Production Build, Deployment & Portfolio Case Study Publication.`,
      ],
      suggestedPlan: {
        title: `Master ${techTopic}`,
        category: "skill",
        description: `60-day hands-on engineering roadmap with production deliverables`,
        deadline: new Date(Date.now() + 60 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Set up project architecture & design system",
          "Build core feature modules & state management",
          "Integrate backend/API & offline persistence",
          "Deploy production release & document case study",
        ],
      },
      suggestedTask: {
        title: `Architecture & Setup Sprint: ${techTopic}`,
        priority: "high",
        status: "todo",
        scheduledDate: new Date().toISOString(),
        autoStartOnSchedule: true,
        estimatedMinutes: 45,
        deadline: new Date(Date.now() + 2 * 86400000).toISOString(),
        subtasks: [
          "Initialize repository & folder structure",
          "Configure core dependencies & theme tokens",
          "Build first interactive prototype screen",
        ],
      },
    };
  }

  // 1. REAL ESTATE & VILLA
    if (q.includes("villa") || q.includes("house") || q.includes("home") || q.includes("فيلا") || q.includes("منزل") || extractedPrice >= 1000000) {
      const targetPrice = extractedPrice > 0 ? extractedPrice : 1500000;
      const gap = Math.max(0, targetPrice - contextData.savedAmount);
      const monthsNeeded = monthlyRate > 0 ? Math.ceil(gap / monthlyRate) : 120;
      const targetDate = new Date();
      targetDate.setMonth(targetDate.getMonth() + monthsNeeded);

      return {
        type: "Real Estate & Asset Strategy",
        headline: `Financial Target: Luxury Villa (${targetPrice.toLocaleString()} ${currency})`,
        mathAnswer: `Target: ${targetPrice.toLocaleString()} ${currency}. Requires ~${(monthsNeeded / 12).toFixed(1)} years at $${monthlyRate}/mo savings rate. Target completion: ${targetDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}.`,
        suggestedType: "multi",
        suggestedTitle: `Luxury Villa Dream Goal`,
        actionSteps: [
          `Phase 1: Automated monthly investment allocation ($${monthlyRate}/mo).`,
          `Phase 2: Quarterly real estate portfolio review & yield optimization.`,
          `Phase 3: Milestone targets at 25%, 50%, and 75% down payment.`,
        ],
        impactScore: `${monthsNeeded}mo Target`,
        suggestedGoal: {
          name: `Luxury Villa (${targetPrice.toLocaleString()} ${currency})`,
          price: targetPrice,
          currency,
          imageUrl: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
        },
        suggestedPlan: {
          title: "Villa Wealth Acquisition Plan",
          category: "life",
          description: `Wealth allocation plan for ${targetPrice.toLocaleString()} ${currency} Villa target`,
          deadline: targetDate.toISOString(),
          suggestedSubtasks: [
            "Automate monthly savings deposit",
            "Review quarterly real estate yields",
            "Track 25% down payment milestone",
          ],
        },
        suggestedTask: {
          title: "Open High-Yield Villa Savings Account",
          priority: "high",
          status: "in-progress",
          scheduledDate: new Date().toISOString(),
          autoStartOnSchedule: true,
          estimatedMinutes: 30,
          deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
          subtasks: ["Research investment yields", "Set up automatic salary deduction"],
        },
      };
    }

    // 2. PURCHASES, GROCERIES, SHOPPING & TECH ITEMS
    const isPurchaseOrShopping =
      q.includes("buy") ||
      q.includes("purchase") ||
      q.includes("groceries") ||
      q.includes("grocery") ||
      q.includes("shopping") ||
      q.includes("get") ||
      q.includes("order") ||
      q.includes("subscribe") ||
      q.includes("ticket") ||
      q.includes("iphone") ||
      q.includes("macbook") ||
      q.includes("gpu") ||
      q.includes("5090") ||
      q.includes("ipad") ||
      q.includes("laptop") ||
      q.includes("camera") ||
      q.includes("car") ||
      q.includes("clothes") ||
      q.includes("shoes") ||
      q.includes("food") ||
      q.includes("supermarket") ||
      q.includes("شراء") ||
      q.includes("اشتري") ||
      extractedPrice > 0;

    if (isPurchaseOrShopping) {
      const itemName = cleanItemTitle(userQuery) || "Purchases & Groceries";
      let defaultPrice = 150;
      let imgUrl = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80";

      if (q.includes("groceries") || q.includes("food") || q.includes("supermarket")) {
        defaultPrice = 150;
        imgUrl = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80";
      } else if (q.includes("iphone") || q.includes("phone")) {
        defaultPrice = 1200;
        imgUrl = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80";
      } else if (q.includes("mac") || q.includes("laptop") || q.includes("gpu")) {
        defaultPrice = 2500;
        imgUrl = "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80";
      } else if (q.includes("car")) {
        defaultPrice = 35000;
        imgUrl = "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
      } else if (q.includes("clothes") || q.includes("shoes") || q.includes("shopping")) {
        defaultPrice = 250;
        imgUrl = "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80";
      }

      const targetPrice = extractedPrice > 0 ? extractedPrice : defaultPrice;

      return {
        type: "Financial Goal & Purchase Strategy",
        headline: `Purchase Target: ${itemName} (${targetPrice.toLocaleString()} ${currency})`,
        mathAnswer: `Item budget: ${targetPrice.toLocaleString()} ${currency}. Saved balance available: $${contextData.savedAmount.toLocaleString()}. You can add this directly as a Financial Goal, Active Plan, or Scheduled Task below!`,
        suggestedType: "multi",
        suggestedTitle: itemName,
        actionSteps: [
          `Option 1: Click "+ Add as Financial Goal" to track ${itemName} (${targetPrice.toLocaleString()} ${currency}) on your finance board.`,
          `Option 2: Click "+ Add as Active Plan" for a structured purchase budget plan.`,
          `Option 3: Click "+ Add as Priority Task" to schedule a purchase task.`,
        ],
        impactScore: `${targetPrice.toLocaleString()} ${currency} Target`,
        suggestedGoal: {
          name: itemName,
          price: targetPrice,
          currency,
          imageUrl: imgUrl,
        },
        suggestedPlan: {
          title: `${itemName} Budget & Allocation Plan`,
          category: "life",
          description: `Paced budget & purchase plan for ${itemName}`,
          deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
          suggestedSubtasks: [
            `Set aside ${targetPrice.toLocaleString()} ${currency} from monthly budget`,
            "Compare retailer prices & check discounts",
            "Confirm purchase & verify wallet receipt",
          ],
        },
        suggestedTask: {
          title: `Buy ${itemName}`,
          priority: "high",
          status: "todo",
          scheduledDate: new Date(Date.now() + 86400000).toISOString(),
          autoStartOnSchedule: true,
          estimatedMinutes: 30,
          deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
          subtasks: [
            "Create items shopping checklist",
            "Verify wallet balance & store availability",
            "Complete purchase transaction",
          ],
        },
      };
    }

    // 3. QURAN MEMORIZATION & HIFDH
      if (q.includes("quran") || q.includes("qur'an") || q.includes("hifdh") || q.includes("memoriz") || q.includes("قرآن") || q.includes("حفظ") || q.includes("سورة")) {
        return {
          type: "Spiritual Hifdh Roadmap",
          headline: isArabicQuery ? "خطة حفظ ومراجعة القرآن الكريم" : "Qur'an Memorization & Revision System",
          mathAnswer: isArabicQuery
            ? "نظام حفظ متكامل يجمع بين حفظ صفحة جديدة يومياً بعد الفجر ونظام المراجعة الخماسي لضمان الإتقان 100%."
            : "Structured Hifdh routine combining daily new memorization after Fajr with a 5-tier Muraja'ah (revision) system.",
          suggestedType: "multi",
          suggestedTitle: isArabicQuery ? "خطة حفظ ومراجعة القرآن الكريم" : "Qur'an Hifdh & Revision System",
          suggestedDescription: "Daily 1-page Hifdh routine with structured Muraja'ah repetition",
          category: "habit",
          impactScore: "+60% Spiritual Balance",
          actionSteps: isArabicQuery
            ? [
              "المرحلة 1 (الأسابيع 1-4): حفظ صفحة واحدة يومياً بعد صلاة الفجر مع التكرار السماعي.",
              "المرحلة 2 (الأسابيع 5-12): تثبيت الجزء الحالي بمراجعة 5 صفحات يومياً قبل المغرب.",
              "المرحلة 3 (الأسابيع 13-24): التسميع الأسبوعي وضبط أحكام التجويد.",
            ]
            : [
              "Phase 1 (Weeks 1-4): Daily 1-Page New Hifdh after Fajr prayer with 5-tier Muraja'ah system.",
              "Phase 2 (Weeks 5-12): Consolidate current Juz' with daily 5-page repetition before Maghrib/Isha.",
              "Phase 3 (Weeks 13-24): Recitation review under qualified teacher (Tasmia') with Tajweed precision.",
            ],
          suggestedPlan: {
            title: isArabicQuery ? "خطة حفظ ومراجعة القرآن الكريم" : "Qur'an Hifdh & Revision System",
            category: "habit",
            description: "Daily Hifdh after Fajr & Muraja'ah before Maghrib",
            deadline: new Date(Date.now() + 180 * 86400000).toISOString(),
            suggestedSubtasks: [
              "Daily 1 page Hifdh after Fajr",
              "Muraja'ah past 5 pages before Maghrib",
              "Weekly Tasmia' recitation review",
              "Review Tajweed rules & Ayah meanings",
            ],
          },
          suggestedTask: {
            title: isArabicQuery ? "جلسة حفظ الفجر اليومية" : "Daily Fajr Hifdh Session",
            priority: "high",
            status: "in-progress",
            scheduledDate: new Date().toISOString(),
            autoStartOnSchedule: true,
            estimatedMinutes: 30,
            deadline: new Date(Date.now() + 86400000).toISOString(),
            subtasks: ["Recite new page 10 times", "Listen to Qari audio 3 times", "Recite in Sunnah prayers"],
          },
        };
      }

        // 4. ENGLISH / VOCABULARY / LANGUAGES
        if (q.includes("word") || q.includes("vocab") || q.includes("english") || q.includes("language") || q.includes("romanian") || q.includes("لغة") || q.includes("كلمات")) {
          const wordMatch = q.match(/(\d+)\s*word/);
          const wordCount = wordMatch ? wordMatch[1] : "500";
          const dailyCount = Math.ceil(parseInt(wordCount, 10) / 7);

          return {
            type: "Language & Vocabulary Acceleration",
            headline: `Language & Vocabulary Mastery (${wordCount} Words/Week)`,
            mathAnswer: `Intensive vocabulary system: ${dailyCount} new words daily using Spaced Repetition (Anki/Flashcards) + weekly active recall testing.`,
            suggestedType: "multi",
            suggestedTitle: `Master ${wordCount} Words/Week`,
            suggestedDescription: `Spaced repetition vocabulary system for ${wordCount} words weekly`,
            category: "study",
            impactScore: "+55% Fluency",
            actionSteps: [
              `Phase 1 (Mon-Fri): Learn ${dailyCount} new vocabulary words daily using Spaced Repetition flashcards.`,
              `Phase 2 (Saturday): Write 10 contextual sentences & execute weekly active recall quiz.`,
              `Phase 3 (Sunday): Reading & Listening immersion applying new vocabulary in real contexts.`,
            ],
            suggestedPlan: {
              title: `Master ${wordCount} Words/Week`,
              category: "study",
              description: `Daily ${dailyCount} word flashcard system with weekly recall quiz`,
              deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
              suggestedSubtasks: [
                `Daily ${dailyCount} Anki vocabulary cards (Morning)`,
                "Write 10 contextual sentences with new words",
                "Saturday active recall quiz",
                "Sunday reading & podcast immersion",
              ],
            },
            suggestedTask: {
              title: `Daily ${dailyCount} Vocabulary Sprint`,
              priority: "high",
              status: "in-progress",
              scheduledDate: new Date().toISOString(),
              autoStartOnSchedule: true,
              estimatedMinutes: 25,
              deadline: new Date(Date.now() + 86400000).toISOString(),
              subtasks: [`Review ${dailyCount} new vocabulary cards`, "Write 5 example sentences"],
            },
          };
        }

        // 5. DYNAMIC GENERAL INTELLIGENT FALLBACK (Bilingual EN/AR Support)
        const rawClean = userQuery
          .replace(/make a plan for/gi, "")
          .replace(/make a plan/gi, "")
          .replace(/plan for/gi, "")
          .replace(/how to/gi, "")
          .replace(/lets/gi, "")
          .replace(/i want to/gi, "")
          .trim();

        const topicTitle = rawClean ? rawClean.charAt(0).toUpperCase() + rawClean.slice(1) : "Mastery Strategy";

        return {
          type: isArabicQuery ? "خطة تنفيذ استراتيجية مخصصة" : "Tailored Strategic Execution Plan",
          headline: isArabicQuery ? `الخطة الاستراتيجية: "${topicTitle}"` : `Strategic Plan: "${topicTitle}"`,
          mathAnswer: isArabicQuery
            ? `تم بناء خارطة طريق لمدة 30 يوماً بمعدل تقدم يومي +3.3%، مع مهمة مجدولة جاهزة للبدء الفوري أو التلقائي (مؤشر الإنتاجية الحالي: ${contextData.productivityIndex}/100).`
            : `30-Day Execution Architecture (+3.3%/day streak pace) calibrated for your current Flow State Index (${contextData.productivityIndex}/100) and ${contextData.tasksCount} active tasks.`,
          suggestedType: "multi",
          suggestedTitle: topicTitle,
          suggestedDescription: `Tailored 30-day execution roadmap for: ${topicTitle}`,
          category: "skill",
          impactScore: "+40% Output",
          actionSteps: isArabicQuery
            ? [
              `المرحلة 1 (الأيام 1-7): التأسيس، تحديد المتطلبات، وتجهيز بيئة العمل لـ "${topicTitle}".`,
              `المرحلة 2 (الأيام 8-20): التنفيذ العميق عبر جلسات التركيز الدائرية (25 دقيقة) وتتبع الحماس اليومي.`,
              `المرحلة 3 (الأيام 21-30): المراجعة النهائية، قياس النتائج، وإتمام الهدف بنسبة 100%.`,
            ]
            : [
              `Phase 1 (Days 1-7): Research, Core Setup & Requirement Analysis for "${topicTitle}".`,
              `Phase 2 (Days 8-20): Focused Execution via 25m Circular Focus Sprints & Daily Streak Check-ins.`,
              `Phase 3 (Days 21-30): Refinement, Quality Review & Final Goal Accomplishment.`,
            ],
          suggestedGoal: {
            name: topicTitle,
            price: extractedPrice > 0 ? extractedPrice : 150,
            currency,
            imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
          },
          suggestedPlan: {
            title: topicTitle,
            category: "skill",
            description: `Tailored 30-day execution plan to accomplish ${topicTitle}`,
            deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
            suggestedSubtasks: [
              `Phase 1: Initial research & setup for ${topicTitle}`,
              `Phase 2: Core implementation & milestone sprints`,
              `Phase 3: Final refinement & review session`,
            ],
          },
          suggestedTask: {
            title: isArabicQuery ? `مهمة البدء: ${topicTitle}` : `Kickoff Task: ${topicTitle}`,
            priority: "high",
            status: "todo",
            scheduledDate: new Date().toISOString(),
            autoStartOnSchedule: true,
            estimatedMinutes: 30,
            deadline: new Date(Date.now() + 86400000).toISOString(),
            subtasks: [
              `Gather resources & define clear targets for ${topicTitle}`,
              `Attach to Focus Studio 25-min circular timer`,
              `Execute Day 1 kickoff step`,
            ],
          },
        };
      }
