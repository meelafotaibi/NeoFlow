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
  // Multi-entity creation proposals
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
    .replace(/\b(i\s+want|wanna|buy|get|purchase|a|an|the)\b/gi, "")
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

  // Extract Price Numbers (supports SAR, USD, million, 1.5m, etc.)
  let extractedPrice = 0;
  let currency = "USD";
  if (q.includes("sar") || q.includes("riyal")) {
    currency = "SAR";
  }

  if (q.includes("million") || q.includes("mil") || q.includes("1.5m")) {
    if (q.includes("1.5") || q.includes("million and half") || q.includes("milion and half")) {
      extractedPrice = 1500000;
    } else if (q.includes("1")) {
      extractedPrice = 1000000;
    } else if (q.includes("2")) {
      extractedPrice = 2000000;
    } else {
      extractedPrice = 1000000;
    }
  } else {
    const priceMatch = q.match(/\$?([\d,.]+)/);
    if (priceMatch) {
      const cleaned = parseFloat(priceMatch[1].replace(/,/g, ""));
      if (!isNaN(cleaned)) extractedPrice = cleaned;
    }
  }

  // 1. VILLA / REAL ESTATE
  if (q.includes("villa") || q.includes("house") || q.includes("home") || extractedPrice >= 1000000) {
    const targetPrice = extractedPrice > 0 ? extractedPrice : 1500000;
    const gap = Math.max(0, targetPrice - contextData.savedAmount);
    const monthsNeeded = monthlyRate > 0 ? Math.ceil(gap / monthlyRate) : 120;
    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + monthsNeeded);

    return {
      type: "Real Estate & High-Value Asset Strategy",
      headline: `Financial Target: Luxury Villa (${targetPrice.toLocaleString()} ${currency})`,
      mathAnswer: `Target price: ${targetPrice.toLocaleString()} ${currency}. At a monthly savings rate of $${monthlyRate.toLocaleString()}/mo, this requires ${monthsNeeded} months (~${(monthsNeeded / 12).toFixed(1)} years). Target completion date: ${targetDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}.`,
      suggestedType: "multi",
      suggestedTitle: `Luxury Villa Dream Goal`,
      actionSteps: [
        `Option 1: Click "+ Create Financial Goal" to add ${targetPrice.toLocaleString()} ${currency} Villa to your finance board.`,
        `Option 2: Click "+ Create Active Plan" for a Villa Acquisition Wealth Strategy.`,
        `Option 3: Click "+ Create Task" to set an initial savings account task.`,
      ],
      impactScore: `${monthsNeeded}mo Target`,
      suggestedGoal: {
        name: `Luxury Villa (${targetPrice.toLocaleString()} ${currency})`,
        price: targetPrice,
        currency,
        imageUrl: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
      },
      suggestedPlan: {
        title: "Villa Acquisition Wealth Strategy",
        category: "life",
        description: `Monthly wealth allocation plan for ${targetPrice.toLocaleString()} ${currency} Villa target`,
        deadline: targetDate.toISOString(),
        suggestedSubtasks: [
          "Automate monthly investment deposit",
          "Review quarterly real estate portfolio",
          "Track milestone targets at 25%, 50%, 75%",
        ],
      },
      suggestedTask: {
        title: "Open High-Yield Villa Savings Account",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
        subtasks: ["Research investment yields", "Set up automatic salary deduction", "Confirm initial deposit"],
      },
    };
  }

  // 2. TECH HARDWARE, SMARTPHONES, GADGETS & ITEMS WITH PRICE
  const isTechOrItemWithPrice =
    q.includes("iphone") ||
    q.includes("phone") ||
    q.includes("pro max") ||
    q.includes("galaxy") ||
    q.includes("pixel") ||
    q.includes("ipad") ||
    q.includes("apple") ||
    q.includes("watch") ||
    q.includes("camera") ||
    q.includes("5090") ||
    q.includes("gpu") ||
    q.includes("mac") ||
    q.includes("macbook") ||
    q.includes("laptop") ||
    q.includes("tv") ||
    q.includes("car") ||
    (extractedPrice > 0 && extractedPrice < 1000000);

  if (isTechOrItemWithPrice) {
    const targetPrice = extractedPrice > 0 ? extractedPrice : (q.includes("5090") ? 2499 : 3000);
    const itemName = cleanItemTitle(userQuery);
    let imgUrl = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80"; // iPhone / Smartphone default
    if (q.includes("5090") || q.includes("gpu")) {
      imgUrl = "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1200&q=80";
    } else if (q.includes("mac") || q.includes("laptop")) {
      imgUrl = "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80";
    } else if (q.includes("car")) {
      imgUrl = "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
    }

    const gap = Math.max(0, targetPrice - contextData.savedAmount);
    const monthsNeeded = monthlyRate > 0 ? Math.ceil(gap / monthlyRate) : 1;

    return {
      type: "Item & Goal Target Analysis",
      headline: `Target: ${itemName} (${targetPrice.toLocaleString()} ${currency})`,
      mathAnswer: `Item cost: ${targetPrice.toLocaleString()} ${currency}. At your savings rate ($${monthlyRate.toLocaleString()}/mo), this target takes ~${monthsNeeded} month${monthsNeeded !== 1 ? "s" : ""} to reach. Choose how you would like to track this below!`,
      suggestedType: "multi",
      suggestedTitle: itemName,
      actionSteps: [
        `Select "+ Create Financial Goal" to add ${itemName} (${targetPrice.toLocaleString()} ${currency}) to your finance board.`,
        `Select "+ Create Active Plan" for a structured purchase plan.`,
        `Select "+ Create Task" for a quick buy reminder task.`,
      ],
      impactScore: `${monthsNeeded}mo Savings`,
      suggestedGoal: {
        name: itemName,
        price: targetPrice,
        currency,
        imageUrl: imgUrl,
      },
      suggestedPlan: {
        title: `${itemName} Savings Plan`,
        category: "life",
        description: `Short-term upgrade & savings plan for ${itemName}`,
        deadline: new Date(Date.now() + 60 * 86400000).toISOString(),
        suggestedSubtasks: ["Set aside monthly tech budget", "Monitor retailer prices & stock"],
      },
      suggestedTask: {
        title: `Buy ${itemName}`,
        priority: "high",
        status: "todo",
        deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
        subtasks: ["Check authorized store availability", "Verify wallet savings balance"],
      },
    };
  }

  // 3. SKILLS & ROADMAPS (FLUTTER / PYTHON / PROGRAMMING)
  if (q.includes("flutter") || q.includes("python") || q.includes("react") || q.includes("coding") || q.includes("summer")) {
    const lang = q.includes("flutter") ? "Flutter & Dart App Development" : (q.includes("python") ? "Python Programming" : "Software Engineering");

    return {
      type: "Skill Roadmap Strategy",
      headline: `90-Day Summer Skill Mastery: ${lang}`,
      mathAnswer: `Intensive 90-day learning roadmap divided into 4 weekly sprints with practical app deliverables.`,
      suggestedType: "multi",
      suggestedTitle: `Master ${lang} - Summer Roadmap`,
      actionSteps: [
        `Phase 1 (Weeks 1-4): Fundamentals, data models & control flow.`,
        `Phase 2 (Weeks 5-8): Build production mobile application from scratch.`,
        `Phase 3 (Weeks 9-12): Deploy to App Store, GitHub & showcase portfolio.`,
      ],
      impactScore: "+45% Dev Velocity",
      suggestedPlan: {
        title: `Master ${lang} - Summer Roadmap`,
        category: "skill",
        description: `90-Day intensive skill mastery plan with project deliverables`,
        deadline: new Date(Date.now() + 90 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Week 1-2: Core syntax & data structures",
          "Week 3-4: UI Widgets & state management",
          "Week 5-8: Build production mobile app",
          "Week 9-12: Deploy to App Store & GitHub",
        ],
      },
      suggestedTask: {
        title: `Set Up ${lang} Development Environment`,
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: ["Install SDK & IDE extensions", "Clone starter boilerplate", "Run first Hello World app"],
      },
    };
  }

  // 4. ACADEMIC EXAMS (FINALS / MIDTERMS)
  if (q.includes("final") || q.includes("midterm") || q.includes("exam") || q.includes("test")) {
    return {
      type: "Academic Exam Strategy",
      headline: `Academic Exam Preparation System`,
      mathAnswer: `High-priority exam revision schedule using 25-minute Pomodoro focus blocks and active recall.`,
      suggestedType: "multi",
      suggestedTitle: `Finals Exam Revision Sprint`,
      actionSteps: [
        `Step 1: Added high-priority study sprint task to your queue in IN-PROGRESS status.`,
        `Step 2: Scheduled 25-minute Pomodoro study blocks for syllabus coverage.`,
        `Step 3: Solve past papers under timed exam conditions.`,
      ],
      impactScore: "+50% Exam Readiness",
      suggestedTask: {
        title: "Finals Exam Revision Sprint",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 2 * 86400000).toISOString(),
        subtasks: [
          "Review core syllabus chapters 1-4",
          "Solve past exam papers under timed conditions",
          "Create summary flashcards for key formulae",
        ],
      },
      suggestedPlan: {
        title: "Finals Study Block Routine",
        category: "exam",
        description: "Daily study routine with active recall and timed problem solving",
        deadline: new Date(Date.now() + 14 * 86400000).toISOString(),
        suggestedSubtasks: ["Morning: 45-min active recall", "Afternoon: 45-min practice problems", "Evening: 30-min formula summary"],
      },
    };
  }

  // Tasks due today
  if (q.includes("task") && (q.includes("today") || q.includes("how many") || q.includes("left"))) {
    const todayCount = contextData.tasksDueToday || 0;
    return {
      type: "Daily Task Briefing",
      headline: `${todayCount} task${todayCount !== 1 ? "s" : ""} due today`,
      mathAnswer: todayCount === 0
        ? "No tasks due today - perfect moment to get ahead on tomorrow's queue!"
        : `You have ${todayCount} task${todayCount !== 1 ? "s" : ""} due today. Start with your highest-priority item first.`,
      suggestedType: "task",
      suggestedTitle: `Clear today's ${todayCount} task${todayCount !== 1 ? "s" : ""}`,
      actionSteps: [
        `${todayCount} task${todayCount !== 1 ? "s" : ""} due today (${contextData.tasksCount} total in queue)`,
        `Top priority: "${contextData.urgentTaskTitle || "Review your task board"}"`,
        `Run a 25-min Pomodoro sprint to eliminate the first task immediately.`,
      ],
      impactScore: "+30% Daily Output",
      suggestedTask: {
        title: `Clear today's ${todayCount} task${todayCount !== 1 ? "s" : ""}`,
        priority: "high",
        status: "todo",
        deadline: new Date().toISOString(),
        subtasks: ["Execute highest priority task", "Check off daily queue"],
      },
    };
  }

  // Islamic Prayers
  if (q.includes("pray") || q.includes("prayer") || q.includes("salah") || q.includes("salat") ||
      q.includes("fajr") || q.includes("dhuhr") || q.includes("asr") || q.includes("maghrib") || q.includes("isha")) {
    return {
      type: "Islamic Prayer Habit Plan",
      headline: `5 Daily Prayers Productivity System`,
      mathAnswer: `Praying all 5 prayers is a strong daily productivity anchor. Each prayer serves as a natural time-block structuring your day into 5 focused work sessions.`,
      suggestedType: "plan",
      suggestedTitle: "5 Daily Prayers - Anchor Routine",
      suggestedDescription: "Track Fajr, Dhuhr, Asr, Maghrib & Isha with daily check-ins and build a consistent streak",
      category: "habit",
      suggestedSubtasks: [
        "Fajr - Before sunrise (Sunnah + Fard)",
        "Dhuhr - Midday prayer (Focus break)",
        "Asr - Afternoon prayer (Energy reset)",
        "Maghrib - Sunset prayer (Day review)",
        "Isha - Night prayer (Reflection & rest)",
      ],
      actionSteps: [
        `Created daily check-in plan with all 5 prayers as milestones.`,
        `Use each prayer as a natural Pomodoro block divider.`,
        `Set phone reminders for Fajr, Dhuhr, Asr, Maghrib, and Isha.`,
      ],
      impactScore: "+50% Life Balance",
      suggestedPlan: {
        title: "5 Daily Prayers - Anchor Routine",
        category: "habit",
        description: "Track Fajr, Dhuhr, Asr, Maghrib & Isha with daily check-ins",
        deadline: new Date(Date.now() + 365 * 86400000).toISOString(),
        suggestedSubtasks: ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"],
      },
    };
  }

  // 5. E-COMMERCE, WEBSITES & WEB APPLICATION DEVELOPMENT
  const isWebOrEcommerce =
    q.includes("amazon") ||
    q.includes("website") ||
    q.includes("e-commerce") ||
    q.includes("ecommerce") ||
    q.includes("online store") ||
    q.includes("web app") ||
    q.includes("saas") ||
    q.includes("frontend") ||
    q.includes("backend") ||
    q.includes("fullstack");

  if (isWebOrEcommerce) {
    const rawTitle = userQuery.replace(/make a plan for/gi, "").replace(/plan for/gi, "").trim();
    const cleanTitle = rawTitle ? rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1) : "E-Commerce Platform";

    return {
      type: "Web & E-Commerce Engineering Roadmap",
      headline: `Product Roadmap: "${cleanTitle}"`,
      mathAnswer: `Comprehensive 30-day web development plan covering UI/UX wireframes, database architecture, payment gateways, and cloud deployment.`,
      suggestedType: "multi",
      suggestedTitle: `Build ${cleanTitle}`,
      suggestedDescription: `Full-stack development roadmap for building ${cleanTitle}`,
      category: "skill",
      impactScore: "+50% Dev Velocity",
      actionSteps: [
        `Phase 1 (Days 1-7): UI/UX Design, Database Schema (Products, Users, Cart) & Authentication.`,
        `Phase 2 (Days 8-20): Product Catalog, Filtering, Shopping Cart & Checkout System.`,
        `Phase 3 (Days 21-30): Payment Gateway Integration (Stripe/PayPal), Admin Panel & Cloud Deployment.`,
      ],
      suggestedPlan: {
        title: `Build ${cleanTitle}`,
        category: "skill",
        description: `Full-stack 30-day engineering plan for ${cleanTitle}`,
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Phase 1: Wireframes, database schema & auth system",
          "Phase 2: Product catalog, cart & checkout UI",
          "Phase 3: Stripe payment integration & order API",
          "Phase 4: Deploy to Vercel/AWS & test load capacity",
        ],
      },
      suggestedTask: {
        title: `Setup Repository & Schema for ${cleanTitle}`,
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: [
          "Initialize Next.js repository & Tailwind CSS setup",
          "Design PostgreSQL / Firestore database schema",
          "Set up environment variables & Firebase Auth",
        ],
      },
    };
  }

  // 6. COMPUTER SCIENCE ALGORITHMS & DATA STRUCTURES
  const isAlgorithms =
    q.includes("algorithm") ||
    q.includes("algorithms") ||
    q.includes("leetcode") ||
    q.includes("data structure") ||
    q.includes("dsa") ||
    q.includes("big-o");

  if (isAlgorithms) {
    return {
      type: "Data Structures & Algorithms Roadmap",
      headline: `Algorithmic Mastery Roadmap`,
      mathAnswer: `Structured 30-day algorithm mastery plan focused on Big-O analysis, core data structures, dynamic programming, and technical interviews.`,
      suggestedType: "multi",
      suggestedTitle: "Master Data Structures & Algorithms",
      suggestedDescription: "30-day intensive DSA & LeetCode problem solving roadmap",
      category: "skill",
      impactScore: "+40% Problem Solving",
      actionSteps: [
        `Phase 1 (Days 1-7): Big-O Space/Time Complexity, Arrays, Hash Tables & Linked Lists.`,
        `Phase 2 (Days 8-18): Binary Trees, Graphs, Dynamic Programming & Backtracking.`,
        `Phase 3 (Days 19-30): LeetCode Medium/Hard Sprints & Timed Mock Technical Interviews.`,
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

  // 7. BUSINESS, STARTUPS, AGENCIES & MARKETING
  const isBusiness =
    q.includes("business") ||
    q.includes("startup") ||
    q.includes("agency") ||
    q.includes("company") ||
    q.includes("marketing") ||
    q.includes("sales") ||
    q.includes("client") ||
    q.includes("revenue");

  if (isBusiness) {
    const rawTitle = userQuery.replace(/make a plan for/gi, "").replace(/plan for/gi, "").trim();
    const cleanTitle = rawTitle ? rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1) : "Business Growth Strategy";

    return {
      type: "Business Operations & Growth Strategy",
      headline: `Business Launch: "${cleanTitle}"`,
      mathAnswer: `Strategic 30-day business launch roadmap covering market validation, MVP creation, client acquisition, and revenue modeling.`,
      suggestedType: "multi",
      suggestedTitle: `Launch ${cleanTitle}`,
      suggestedDescription: `30-Day strategic business execution plan for ${cleanTitle}`,
      category: "life",
      impactScore: "+60% Revenue Potential",
      actionSteps: [
        `Phase 1 (Days 1-10): Market Validation, Ideal Customer Profile & Offer Pricing.`,
        `Phase 2 (Days 11-20): High-Converting Landing Page & Early Access Lead Capture.`,
        `Phase 3 (Days 21-30): Outreach Campaign, Client Acquisition & Revenue Optimization.`,
      ],
      suggestedPlan: {
        title: `Launch ${cleanTitle}`,
        category: "life",
        description: `30-Day strategic launch plan for ${cleanTitle}`,
        deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        suggestedSubtasks: [
          "Phase 1: Define offer, pricing & target audience",
          "Phase 2: Build landing page & lead collection funnel",
          "Phase 3: Execute launch campaign & acquire first 5 clients",
          "Phase 4: Review unit economics & optimize conversion rate",
        ],
      },
      suggestedTask: {
        title: `Draft Value Proposition for ${cleanTitle}`,
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: [
          "Outline core customer pain points & solution",
          "Determine tier pricing structure",
          "Create 1-page business summary deck",
        ],
      },
    };
  }

  // 8. FITNESS, GYM & HEALTH
  const isFitness =
    q.includes("gym") ||
    q.includes("workout") ||
    q.includes("fitness") ||
    q.includes("muscle") ||
    q.includes("diet") ||
    q.includes("exercise") ||
    q.includes("weight");

  if (isFitness) {
    return {
      type: "Fitness & Body Transformation System",
      headline: "Fitness & Transformation Roadmap",
      mathAnswer: "12-week body transformation plan combining progressive strength training, protein tracking, and recovery.",
      suggestedType: "multi",
      suggestedTitle: "12-Week Body Transformation",
      suggestedDescription: "Consistent workout and nutrition habit tracker",
      category: "habit",
      impactScore: "+50% Energy & Health",
      actionSteps: [
        `Phase 1 (Weeks 1-2): Baseline Conditioning & Habit Consistency.`,
        `Phase 2 (Weeks 3-8): Progressive Overload Training & Caloric Balance.`,
        `Phase 3 (Weeks 9-12): Peak Performance, Body Composition Review & Habit Consolidation.`,
      ],
      suggestedPlan: {
        title: "12-Week Body Transformation",
        category: "habit",
        description: "Consistent workout and nutrition habit tracking plan",
        deadline: new Date(Date.now() + 84 * 86400000).toISOString(),
        suggestedSubtasks: [
          "3-Day Push/Pull/Legs training split",
          "Track daily protein target (1.6g-2.2g per kg)",
          "Maintain 7-8 hours quality sleep schedule",
          "Weekly progress photo & measurement review",
        ],
      },
      suggestedTask: {
        title: "Set Up Fitness Routine & Meal Plan",
        priority: "high",
        status: "in-progress",
        deadline: new Date(Date.now() + 86400000).toISOString(),
        subtasks: [
          "Schedule 3 workout days in weekly calendar",
          "Calculate daily caloric & macro requirements",
          "Prepare weekly grocery shopping list",
        ],
      },
    };
  }

  // 9. DYNAMIC GENERAL FALLBACK FOR ANY CUSTOM USER TOPIC
  const rawClean = userQuery
    .replace(/make a plan for/gi, "")
    .replace(/make a plan/gi, "")
    .replace(/plan for/gi, "")
    .replace(/how to/gi, "")
    .trim();

  const topicTitle = rawClean ? rawClean.charAt(0).toUpperCase() + rawClean.slice(1) : "Mastery Strategy";

  return {
    type: "Tailored Strategic Execution Plan",
    headline: `Strategic Plan: "${topicTitle}"`,
    suggestedType: "multi",
    suggestedTitle: `Mastery Roadmap: ${topicTitle}`,
    suggestedDescription: `Tailored 30-day execution roadmap for: ${topicTitle}`,
    category: "life",
    impactScore: "+35% Completion Rate",
    actionSteps: [
      `Phase 1 (Days 1-7): Research, Core Setup & Requirement Analysis for "${topicTitle}".`,
      `Phase 2 (Days 8-20): Focused Execution, Feature Development & Daily Sprints.`,
      `Phase 3 (Days 21-30): Quality Testing, Refinement & Final Launch of ${topicTitle}.`,
    ],
    suggestedPlan: {
      title: `Roadmap: ${topicTitle}`,
      category: "skill",
      description: `Tailored 30-day plan to accomplish ${topicTitle}`,
      deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
      suggestedSubtasks: [
        `Phase 1: Initial research & tools setup for ${topicTitle}`,
        `Phase 2: Core implementation & progress milestones`,
        `Phase 3: Final refinement & review sprint`,
      ],
    },
    suggestedTask: {
      title: `Kickoff Task: ${topicTitle}`,
      priority: "high",
      status: "in-progress",
      deadline: new Date(Date.now() + 86400000).toISOString(),
      subtasks: [
        `Gather resources & define goals for ${topicTitle}`,
        `Set up dedicated workspace / environment`,
        `Execute first milestone step`,
      ],
    },
  };
}
