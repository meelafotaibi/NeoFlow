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
  suggestedSubtasks?: string[];
}

export interface SuggestedTaskProposal {
  title: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in-progress" | "done";
  deadline?: string;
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
}

function cleanItemTitle(raw: string): string {
  let cleaned = raw
    .replace(/for\s+\$?\d+[\d,.]*\s*(sar|usd|riyal|riyals)?/gi, "")
    .replace(/\$?\d+[\d,.]*\s*(sar|usd|riyal|riyals)?/gi, "")
    .replace(/\b(i\s+want\s+to|i\s+want|wanna|buy|purchase|get|order|subscribe|make|build|plan|how\s+to|lets)\b/gi, "")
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
  const monthlyRate = contextData.monthlySavingsRate || 500;

  // 🌐 TRY DYNAMIC GEMINI API IF API KEY IS SET IN ENV
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (apiKey && apiKey.length > 5) {
    try {
      const apiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are NEXA, the strategic operations partner for NeoFlow Life OS. The user prompt is: "${userQuery}". Respond ONLY with valid JSON (no markdown fence) matching this schema:
{
  "type": "Strategic Execution Plan",
  "headline": "Strategy title",
  "actionSteps": ["Phase 1 ...", "Phase 2 ...", "Phase 3 ..."],
  "impactScore": "+40% Growth",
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
    "deadline": "2026-08-30T00:00:00.000Z",
    "suggestedSubtasks": ["Subtask 1", "Subtask 2", "Subtask 3", "Subtask 4"]
  },
  "suggestedTask": {
    "title": "Kickoff task",
    "priority": "high",
    "status": "in-progress",
    "deadline": "2026-07-30T00:00:00.000Z",
    "subtasks": ["Step 1", "Step 2", "Step 3"]
  }
}`
                  }
                ]
              }
            ]
          })
        }
      );
      const data = await apiRes.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        const cleaned = rawText.replace(/```json/gi, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        if (parsed && parsed.headline) return parsed as AiStrategyResponse;
      }
    } catch {}
  }

  // 💰 Price extraction for purchases
  let extractedPrice = 0;
  let currency = "USD";
  if (q.includes("sar") || q.includes("riyal")) currency = "SAR";

  if (q.includes("million") || q.includes("mil") || q.includes("1.5m")) {
    if (q.includes("1.5") || q.includes("million and half")) extractedPrice = 1500000;
    else extractedPrice = 1000000;
  } else {
    const priceMatch = q.match(/\$?([\d,.]+)/);
    if (priceMatch) {
      const cleaned = parseFloat(priceMatch[1].replace(/,/g, ""));
      if (!isNaN(cleaned)) extractedPrice = cleaned;
    }
  }

  // 1. REAL ESTATE & VILLA
  if (q.includes("villa") || q.includes("house") || q.includes("home") || extractedPrice >= 1000000) {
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
    extractedPrice > 0;

  if (isPurchaseOrShopping) {
    const itemName = cleanItemTitle(userQuery) || "Purchases & Groceries";
    let defaultPrice = 150; // Default groceries/shopping estimate
    let imgUrl = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80"; // Groceries default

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
    const monthsNeeded = monthlyRate > 0 ? Math.ceil(Math.max(0, targetPrice - contextData.savedAmount) / monthlyRate) : 1;

    return {
      type: "Financial Goal & Purchase Strategy",
      headline: `Purchase Target: ${itemName} (${targetPrice.toLocaleString()} ${currency})`,
      mathAnswer: `Item budget: ${targetPrice.toLocaleString()} ${currency}. Saved balance available: $${contextData.savedAmount.toLocaleString()}. You can add this directly as a Financial Goal, Active Plan, or Task below!`,
      suggestedType: "multi",
      suggestedTitle: itemName,
      actionSteps: [
        `Option 1: Click "+ Add as Financial Goal" to track ${itemName} (${targetPrice.toLocaleString()} ${currency}) on your finance board.`,
        `Option 2: Click "+ Add as Active Plan" for a structured purchase budget plan.`,
        `Option 3: Click "+ Add as Priority Task" to set a quick buy reminder task.`,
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
  if (q.includes("quran") || q.includes("qur'an") || q.includes("hifdh") || q.includes("memoriz")) {
    return {
      type: "Spiritual Hifdh Roadmap",
      headline: "Qur'an Memorization & Revision System",
      mathAnswer: "Structured Hifdh routine combining daily new memorization after Fajr with a 5-tier Muraja'ah (revision) system.",
      suggestedType: "multi",
      suggestedTitle: "Qur'an Hifdh & Revision System",
      suggestedDescription: "Daily 1-page Hifdh routine with structured Muraja'ah repetition",
      category: "habit",
      impactScore: "+60% Spiritual Balance",
      actionSteps: [
        "Phase 1 (Weeks 1-4): Daily 1-Page New Hifdh after Fajr prayer with 5-tier Muraja'ah system.",
        "Phase 2 (Weeks 5-12): Consolidate current Juz' with daily 5-page repetition before Maghrib/Isha.",
        "Phase 3 (Weeks 13-24): Recitation review under qualified teacher (Tasmia') with Tajweed precision.",
      ],
      suggestedPlan: {
        title: "Qur'an Hifdh & Revision System",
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
        title: "Daily Fajr Hifdh Session",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: ["Recite new page 10 times", "Listen to Qari audio 3 times", "Recite in Sunnah prayers"],
      },
    };
  }

  // 4. ENGLISH / VOCABULARY (500 WORDS PER WEEK)
  if (q.includes("word") || q.includes("vocab") || q.includes("english") || q.includes("language")) {
    const wordMatch = q.match(/(\d+)\s*word/);
    const wordCount = wordMatch ? wordMatch[1] : "500";
    const dailyCount = Math.ceil(parseInt(wordCount, 10) / 7);

    return {
      type: "Language & Vocabulary Acceleration",
      headline: `Vocabulary Mastery (${wordCount} Words/Week)`,
      mathAnswer: `Intensive vocabulary system: ${dailyCount} new words daily using Spaced Repetition (Anki/Flashcards) + weekly active recall testing.`,
      suggestedType: "multi",
      suggestedTitle: `Master ${wordCount} Words/Week`,
      suggestedDescription: `Spaced repetition vocabulary system for ${wordCount} words weekly`,
      category: "study",
      impactScore: "+55% Fluency",
      actionSteps: [
        `Phase 1 (Mon-Fri): Learn ${dailyCount} new vocabulary words daily using Spaced Repetition flashcards.`,
        `Phase 2 (Saturday): Write 10 contextual sentences & execute weekly 500-word active recall quiz.`,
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
          "Saturday 500-word active recall quiz",
          "Sunday reading & podcast immersion",
        ],
      },
      suggestedTask: {
        title: `Daily ${dailyCount} Vocabulary Anki Sprint`,
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: [`Review ${dailyCount} new vocabulary cards`, "Write 5 example sentences"],
      },
    };
  }

  // 5. GAMING BACKLOG / FINISH 7 GAMES BY SUMMER
  if (q.includes("game") || q.includes("gaming") || q.includes("backlog") || q.includes("ps5") || q.includes("steam")) {
    const gameMatch = q.match(/(\d+)\s*game/);
    const gameCount = gameMatch ? gameMatch[1] : "7";

    return {
      type: "Entertainment & Gaming Backlog Mastery",
      headline: `Summer Gaming Backlog (${gameCount} Games Target)`,
      mathAnswer: `Gaming backlog strategy: Pacing ${gameCount} games across 3 summer months with 1.5-hour daily focus windows.`,
      suggestedType: "multi",
      suggestedTitle: `Finish ${gameCount} Games by End of Summer`,
      suggestedDescription: `Paced gaming backlog completion plan for ${gameCount} games`,
      category: "life",
      impactScore: "100% Backlog Cleared",
      actionSteps: [
        `Phase 1 (Month 1): Clear 2 short story-driven games (10-15 hrs each).`,
        `Phase 2 (Month 2): Complete 3 mid-length RPG & Action titles.`,
        `Phase 3 (Month 3): Finish final 2 open-world titles & complete summer backlog review.`,
      ],
      suggestedPlan: {
        title: `Finish ${gameCount} Games by End of Summer`,
        category: "life",
        description: `Clear ${gameCount} games across summer with 1.5 hr daily sessions`,
        deadline: new Date(Date.now() + 90 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Finish Game 1 & 2 (Short narrative games)",
          "Finish Game 3, 4 & 5 (Action RPG titles)",
          "Finish Game 6 & 7 (Open-world games)",
          "Log completed titles & ratings",
        ],
      },
      suggestedTask: {
        title: "Set Up 1.5 Hr Daily Gaming Session",
        priority: "medium",
        status: "todo",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: ["Select Game 1 from backlog", "Set 1.5 hr daily focus timer"],
      },
    };
  }

  // 6. FASTING & NUTRITION
  if (q.includes("fast") || q.includes("fasting") || q.includes("intermittent") || q.includes("ramadan")) {
    return {
      type: "Intermittent Fasting & Health Protocol",
      headline: "16:8 Intermittent Fasting System",
      mathAnswer: "16:8 Intermittent Fasting protocol combining an 8-hour eating window with electrolyte hydration during the 16-hour fast.",
      suggestedType: "multi",
      suggestedTitle: "16:8 Intermittent Fasting System",
      suggestedDescription: "Daily 16:8 fasting habit tracker with electrolyte hydration",
      category: "habit",
      impactScore: "+50% Health & Focus",
      actionSteps: [
        "Phase 1 (Days 1-7): Establish 16:8 Fasting Window (8 PM to 12 PM next day).",
        "Phase 2 (Days 8-21): Electrolyte & Hydration Balance (3L water + black coffee/tea).",
        "Phase 3 (Days 22-30): High-Protein Macro Meal Refeeds & Long-Term Consistency.",
      ],
      suggestedPlan: {
        title: "16:8 Intermittent Fasting System",
        category: "habit",
        description: "16-hour fast (8 PM - 12 PM) with high-protein refeeds",
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Fast from 8 PM to 12 PM daily",
          "Drink 3L water + electrolytes during fast",
          "Break fast with 40g+ protein meal",
          "Track energy levels & mental clarity",
        ],
      },
      suggestedTask: {
        title: "Start 16:8 Fasting Schedule Today",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: ["Set 8 PM fasting timer", "Prepare hydration bottle"],
      },
    };
  }

  // 7. SLEEP 8 HOURS DAILY & CIRCADIAN RHYTHM
  if (q.includes("sleep") || q.includes("bedtime") || q.includes("rest") || q.includes("insomnia")) {
    const sleepMatch = q.match(/(\d+)\s*hour/);
    const sleepHours = sleepMatch ? sleepMatch[1] : "8";

    return {
      type: "Circadian Rhythm & Sleep Optimization",
      headline: `Circadian Rhythm (${sleepHours}-Hour Sleep System)`,
      mathAnswer: `Sleep optimization system: Fixed ${sleepHours}-hour sleep window (10:30 PM - 6:30 AM) with 9:30 PM screen sunset and 15-min morning sunlight.`,
      suggestedType: "multi",
      suggestedTitle: `Sleep ${sleepHours} Hours Daily`,
      suggestedDescription: `Fixed bedtime & circadian rhythm sleep tracker`,
      category: "habit",
      impactScore: "+65% Mental Recovery",
      actionSteps: [
        `Phase 1 (Week 1): Fixed Sleep Window (10:30 PM - 6:30 AM) & Screen Sunset at 9:30 PM.`,
        `Phase 2 (Week 2): Bedroom Optimization (Cool 19°C room, blackout curtains, no caffeine after 2 PM).`,
        `Phase 3 (Weeks 3-4): 15-Minute Morning Sunlight Exposure upon waking to anchor body clock.`,
      ],
      suggestedPlan: {
        title: `Sleep ${sleepHours} Hours Daily`,
        category: "habit",
        description: "Circadian rhythm anchoring & screen sunset habit",
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Screens off by 9:30 PM daily",
          "In bed by 10:30 PM (8-hr window)",
          "15-min morning sunlight at 6:30 AM",
          "No caffeine after 2:00 PM",
        ],
      },
      suggestedTask: {
        title: "Set Nightly Screen Sunset Alarm",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: ["Set 9:30 PM screen off alarm", "Prepare cool bedroom environment"],
      },
    };
  }

  // 8. LEARN SWIMMING BY SUMMER
  if (q.includes("swim") || q.includes("swimming") || q.includes("pool")) {
    return {
      type: "Athletic & Skill Mastery Roadmap",
      headline: "Swimming Mastery Roadmap",
      mathAnswer: "10-week swimming program covering water comfort, rhythmic breathing, freestyle kicks, breaststroke, and 50m continuous laps.",
      suggestedType: "multi",
      suggestedTitle: "Learn Swimming by Summer",
      suggestedDescription: "10-week structured pool training program",
      category: "skill",
      impactScore: "+50% Athletic Capability",
      actionSteps: [
        "Phase 1 (Weeks 1-2): Water Comfort, Rhythmic Side Breathing & Floating Fundamentals.",
        "Phase 2 (Weeks 3-6): Freestyle Flutter Kicks, Arm Strokes & Side Breathing Coordination.",
        "Phase 3 (Weeks 7-10): Breaststroke Technique, Treading Water & 50m Continuous Lap Sprint.",
      ],
      suggestedPlan: {
        title: "Learn Swimming by Summer",
        category: "skill",
        description: "2x weekly pool training for 50m continuous lap mastery",
        deadline: new Date(Date.now() + 70 * 86400000).toISOString(),
        suggestedSubtasks: [
          "2x weekly pool practice sessions",
          "Master rhythmic side breathing & flutter kick",
          "Learn breaststroke & treading water",
          "Complete 50m continuous lap sprint",
        ],
      },
      suggestedTask: {
        title: "Book Local Pool Pass / Swimming Class",
        priority: "high",
        status: "todo",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: ["Find nearest pool facility", "Get goggles & swim gear", "Schedule first pool session"],
      },
    };
  }

  // 9. BUILD PORTFOLIO & CASE STUDIES
  if (q.includes("portfolio") || q.includes("showcase") || q.includes("case study") || q.includes("cv")) {
    return {
      type: "Career & Portfolio Engineering",
      headline: "Portfolio & Showcase System",
      mathAnswer: "4-week portfolio creation process: Selecting 3 flagship projects, writing case studies, building UI, and publishing to custom domain.",
      suggestedType: "multi",
      suggestedTitle: "Build & Launch Portfolio",
      suggestedDescription: "4-week portfolio showcase creation & deployment plan",
      category: "skill",
      impactScore: "+80% Career Impact",
      actionSteps: [
        "Phase 1 (Week 1): Select Top 3 Flagship Projects & Write Case Study Documentation.",
        "Phase 2 (Weeks 2-3): Design & Build Responsive Portfolio Website (Next.js / Tailwind).",
        "Phase 3 (Week 4): Deploy to Custom Domain, SEO Optimization & Share on LinkedIn/GitHub.",
      ],
      suggestedPlan: {
        title: "Build & Launch Portfolio",
        category: "skill",
        description: "Document 3 flagship projects & build live portfolio website",
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Select & write case studies for 3 flagship projects",
          "Design & develop responsive portfolio site",
          "Deploy live link & add to resume/LinkedIn",
        ],
      },
      suggestedTask: {
        title: "Draft Case Study for Best Project",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: ["Outline problem & solution", "Take high-res screenshots", "Write technical architecture section"],
      },
    };
  }

  // 10. ALGORITHMS / COMPUTER SCIENCE
  if (q.includes("algorithm") || q.includes("algorithms") || q.includes("leetcode") || q.includes("dsa") || q.includes("big-o")) {
    return {
      type: "Data Structures & Algorithms Roadmap",
      headline: "Algorithmic Mastery Roadmap",
      mathAnswer: "Structured 30-day algorithm mastery plan focused on Big-O analysis, core data structures, dynamic programming, and technical interviews.",
      suggestedType: "multi",
      suggestedTitle: "Master Data Structures & Algorithms",
      suggestedDescription: "30-day intensive DSA & LeetCode problem solving roadmap",
      category: "skill",
      impactScore: "+40% Problem Solving",
      actionSteps: [
        "Phase 1 (Days 1-7): Big-O Space/Time Complexity, Arrays, Hash Tables & Linked Lists.",
        "Phase 2 (Days 8-18): Binary Trees, Graphs, Dynamic Programming & Backtracking.",
        "Phase 3 (Days 19-30): LeetCode Medium/Hard Sprints & Timed Mock Technical Interviews.",
      ],
      suggestedPlan: {
        title: "Master Data Structures & Algorithms",
        category: "skill",
        description: "30-day DSA roadmap for technical interview readiness",
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Week 1: Big-O analysis & core data structures",
          "Week 2: Graph traversals (BFS/DFS) & Binary Search",
          "Week 3: Dynamic Programming patterns & Greedy algorithms",
          "Week 4: Complete 20 Medium LeetCode problems & mock interview",
        ],
      },
      suggestedTask: {
        title: "Kickoff DSA Study Sprint",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: [
          "Review Big-O cheat sheet & space/time complexity",
          "Solve 3 array & hash table practice problems",
          "Set up daily 45-min LeetCode focus timer",
        ],
      },
    };
  }

  // 11. DYNAMIC GENERAL FALLBACK FOR ANY OTHER CUSTOM USER QUERY (INCLUDES FINANCIAL GOAL PROPOSAL!)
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
    type: "Tailored Strategic Execution Plan",
    headline: `Strategic Plan: "${topicTitle}"`,
    suggestedType: "multi",
    suggestedTitle: topicTitle,
    suggestedDescription: `Tailored 30-day execution roadmap for: ${topicTitle}`,
    category: "life",
    impactScore: "+35% Output",
    actionSteps: [
      `Phase 1 (Days 1-7): Research, Core Setup & Requirement Analysis for "${topicTitle}".`,
      `Phase 2 (Days 8-20): Focused Execution, Milestone Sprints & Daily Progress Tracking.`,
      `Phase 3 (Days 21-30): Refinement, Self-Assessment & Final Goal Accomplishment.`,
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
      title: `Kickoff Task: ${topicTitle}`,
      priority: "high",
      status: "in-progress",
      deadline: new Date(Date.now() + 86400000).toISOString(),
      subtasks: [
        `Gather resources & define clear targets for ${topicTitle}`,
        `Set up dedicated focus environment`,
        `Execute Day 1 kickoff step`,
      ],
    },
  };
}
