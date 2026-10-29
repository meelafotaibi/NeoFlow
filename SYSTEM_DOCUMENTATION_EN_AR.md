# NeoFlow (Life OS) — Comprehensive System Documentation & Bilingual (EN/AR) Architecture Guide
# توثيق نظام نيو فلو (NeoFlow Life OS) الشامل ودليل دعم اللغتين (الإنجليزية والعربية)

---

## 1. What the System Is About (نبذة شاملة عن النظام)

**NeoFlow (Life OS)** is a unified, high-performance **Personal Operating System & Command Center** built with **Next.js 16**, **React 19**, **Tailwind CSS**, **Firebase Cloud Sync**, **AES-GCM 256-bit Local Encryption**, and a **Sub-Millisecond C++ Analytics Engine**, paired with **NEXA 2.5 AI**.

Instead of fragmenting your life across separate apps for long-term goal roadmaps, daily habit streaks, Kanban task boards, Pomodoro timers, and personal finance/savings tracking, NeoFlow integrates them into one cohesive glassmorphic command center where every action feeds into your real-time **Flow State Index (0–100)**.

---

## 2. What the System Has — Complete Module Breakdown (مكونات النظام بالتفصيل)

### A. Executive Command Center (`components/dashboard.tsx`)
1. **Dynamic Personalized Header & Bilingual Switcher**:
   - Greets the user by time of day (*Good morning / afternoon / evening*) in English or Arabic.
   - 1-click **EN / العربية** switcher that flips layout direction (`LTR` ↔ `RTL`) and translates labels live.
   - Quick **Add Plan**, **Add Task**, and **Print PDF Report** actions.
2. **Visual Plans Gallery & Active Plans Progress**:
   - **Visual Plans Quick Strip**: Displays cover images for active plans right beside the Nearest Target Deadline so you can visually recognize every goal at a glance.
   - **Active Plans & Visual Progress Panel**: Displays each plan's **high-resolution cover image**, **Category Badge** (*Study*, *Skill*, *Life*, *Exam*, *Habit*), **Active Streak / Daily Pace Badge** (`+X%/day`), **Gradient Progress Bar**, and **Labeled Circular Progress Ring (`ProgressRing`)** so you can immediately differentiate between plans and see exact progress.
3. **Nearest Target Deadline Card**:
   - Highlights the most urgent upcoming plan or task with its cover thumbnail, category pill, progress bar, and live second-by-second countdown (`Days : Hours : Minutes : Seconds`).
4. **Priority & Scheduled Tasks Panel**:
   - Shows top tasks with priority badges, **Scheduled Date (`Sched: ...`)** badges, countdowns, and a 1-click **▶ Start** button to manually move any `To Do` task into `In Progress`.

---

### B. Plans & Roadmaps (`components/plans-page.tsx`)
1. **Visual Goal Cards**:
   - Custom cover image picker (`components/image-picker.tsx`) to give every plan an unmistakable visual identity.
2. **7-Day Daily Streak & Check-In Grid (`S M T W T F S`)**:
   - Interactive daily check-ins that automatically calculate your daily percentage step (`100% / totalDays`) and advance your plan progress each day you hold your streak.
3. **Full Monthly Streak & Missed Days Calendar Modal**:
   - Tracks current streak, completed days, missed days, and daily pace across months.
4. **Clean, Unified Completion Progress**:
   - Removed the cluttered `-5% / +5% / 0% / 25% / 50% / 75% / 100%` jump buttons.
   - Uses a clean **ProgressRing** + smooth draggable **Slider** that stays visually consistent with the Dashboard.

---

### C. Tasks & Flexible Scheduling (`components/tasks-page.tsx`)
1. **Dual Start Modes (Scheduled vs. Manual — Non-Strict)**:
   - **Schedule to Date (`To Do → In Progress`)**: Assign a `scheduledDate` (with quick presets: *Today*, *Tomorrow 9AM*, *+3 Days*, *Next Week*, or custom date/time). When the scheduled date/time arrives, NeoFlow's background scheduler in `lib/store.tsx` automatically moves the task from **To Do** into **In Progress**.
   - **Manual Start Anytime**: Even if a task is scheduled for a future date (or set to Manual Mode), every `To Do` card has a 1-click **▶ Start Now** button so you can start working on it manually whenever you want.
2. **Subtask Checklists & Progress Bar**:
   - Break tasks into checkable steps with live completion ratios (`2/4`).
3. **Kanban & Interactive Calendar Views (`components/calendar-view.tsx`)**:
   - Switch between 3-column Kanban (*To Do*, *In Progress*, *Done*) and the interactive monthly Calendar showing both **Scheduled Start Dates** and **Target Deadlines**.

---

### D. Focus Studio — Circular Progress Ring (`components/pomodoro-timer.tsx`)
1. **Exciting SVG Circular Progress Ring**:
   - 210×210px animated SVG ring with dual neon gradients (`#3b82f6 → #8b5cf6 → #22d3ee` for Focus; `#22d3ee → #4ade80` for Break/Rest).
   - **36 Outer Precision Tick Marks** that light up around the perimeter as your session progresses.
   - **Glowing Orbiting Leading Orb** at the tip of the arc + radial aura pulse when active.
   - Center readout showing live state (*🔥 In Flow* / *✨ Ready* / *Recharging*), digital countdown (`25:00`), and live completion percentage (`0% – 100%`).
2. **Customizable Sprint Durations**:
   - Quick `15m`, `25m`, `45m`, and `60m` focus duration pills.
3. **Automatic Task Synchronization**:
   - Selecting a `To Do` task and clicking **Start Focus** automatically transitions that task into **In Progress**, and completing the timer automatically marks the task **Done** with an audio chime.

---

### E. NEXA 2.5 AI — Context-Aware Intelligence (`lib/gemini-ai.ts` & `components/smart-focus-engine.tsx`)
1. **Live Workspace Context Injection**:
   - Reads your actual active plans, pending/scheduled tasks, urgent bottlenecks, saved wallet balance, financial goals, and Flow State Index.
2. **Hybrid Gemini 2.5 Flash + Built-in Local Intelligence**:
   - Connects to `gemini-2.5-flash` (with fallback to `gemini-2.0-flash`) when `NEXT_PUBLIC_GEMINI_API_KEY` is configured, and includes a deep, deterministic local strategy engine that works 100% offline with zero latency.
3. **Bilingual Prompts & 1-Click Deployment**:
   - Understands both **English** and **Arabic** queries.
   - Lets you deploy AI recommendations with 1 click as:
     - **+ Add Financial Goal**
     - **+ Add as Active Plan**
     - **+ Start Task Now (In Progress)**
     - **+ Schedule Task (Auto To Do → In Progress)**

---

### F. Finance, Analytics, History & Security
- **Finance & Savings Simulator (`components/finance-page.tsx`)**: Tracks wallet balance, deposits/withdrawals, wishlist goals, and compound savings projections.
- **Native C++ Analytics Engine (`cpp/src/analytics_engine.cpp` & `lib/cpp-engine-adapter.ts`)**: Sub-millisecond task prioritization, focus efficiency scoring, and financial forecasting.
- **AES-GCM Vault (`lib/crypto-vault.ts`) & Firebase Cloud Sync (`lib/firebase.ts`)**: Encrypted local persistence plus real-time cross-device Firestore synchronization.

---

## 3. Summary of Upgrades Completed (ملخص التحديثات المنفذة)

1. **Dashboard Visual Plans & Progress (`components/dashboard.tsx`)**:
   - Added high-visibility Plan Cover Images, Category Badges, Streak Indicators, Horizontal Progress Bars, and Labeled Progress Rings to **Active Plans & Visual Progress**, plus a **Visual Plans Quick Strip** and image previews in **Nearest Target Deadline**.
2. **Clean Plans Progress Control (`components/plans-page.tsx`)**:
   - Removed the cluttered percentage jump buttons (`-5%`, `+5%`, `0%`, `25%`, `50%`, `75%`, `100%`, `Sync`) and unified the progress card with a clean `ProgressRing` + smooth draggable `Slider`.
3. **Flexible Task Scheduling (`lib/types.ts`, `lib/store.tsx`, `components/tasks-page.tsx`, `components/calendar-view.tsx`)**:
   - Added `scheduledDate` and `autoStartOnSchedule` to tasks.
   - Added automatic background transition from `To Do` → `In Progress` when the scheduled date arrives, while keeping a 1-click **Start Now** button on every task for flexible manual control.
4. **Circular Focus Studio (`components/pomodoro-timer.tsx`)**:
   - Replaced the rectangular timer box with an animated SVG Circular Progress Ring featuring 36 lit perimeter ticks, glowing arc gradients, an orbiting tip orb, and `15m / 25m / 45m / 60m` sprint presets.
5. **Upgraded NEXA 2.5 AI (`lib/gemini-ai.ts` & `components/smart-focus-engine.tsx`)**:
   - Enhanced AI reasoning with full workspace context, bilingual EN/AR support, quick-command chips, and 1-click Scheduled Task creation.
6. **Live Bilingual EN/AR Support (`lib/translations.ts`, `locales/en.json`, `locales/ar.json`, `components/sidebar.tsx`, `app/page.tsx`)**:
   - Added `LanguageProvider` and `useLanguage()` hook with automatic `RTL`/`LTR` document direction switching and live **EN / عربي** toggle buttons in the Sidebar and Dashboard header.

---

## 4. Key Benefits of NeoFlow (أهم مميزات وفوائد النظام)

- **Visual Clarity & Instant Differentiation**: Every plan and goal is paired with visual imagery and dual progress indicators (bar + ring), eliminating cognitive overload.
- **Flexible, Stress-Free Task Execution**: Tasks can be scheduled ahead of time to auto-activate into *In Progress* on their target date, or started manually whenever inspiration strikes.
- **High-Excitement Deep Work**: The Circular Focus Studio turns 25-minute work blocks into an engaging visual experience that automatically updates task statuses.
- **Actionable AI (Not Just Chat)**: NEXA AI doesn't just give text advice—it calculates timelines and creates real plans, scheduled tasks, and financial goals directly in your store.
- **Bilingual Accessibility (EN/AR)**: Full support for both English (`LTR`) and Arabic (`RTL`) users.

---

## 5. How the English / Arabic (`EN` / `AR`) System Works & How to Extend It

### Architecture Overview
1. **Dictionary & Locale Files**:
   - [lib/translations.ts](file:///c:/Users/meela/Downloads/neo-flow-personal-dashboard/lib/translations.ts) holds the central `DICTIONARY` object mapping every key to `{ en: "...", ar: "..." }`.
   - [locales/en.json](file:///c:/Users/meela/Downloads/neo-flow-personal-dashboard/locales/en.json) and [locales/ar.json](file:///c:/Users/meela/Downloads/neo-flow-personal-dashboard/locales/ar.json) store standard JSON key-value pairs for external i18n tooling.
2. **React Context & Automatic RTL/LTR Direction**:
   - `LanguageProvider` in [lib/translations.ts](file:///c:/Users/meela/Downloads/neo-flow-personal-dashboard/lib/translations.ts) wraps the app in [app/page.tsx](file:///c:/Users/meela/Downloads/neo-flow-personal-dashboard/app/page.tsx).
   - Whenever `lang` toggles between `"en"` and `"ar"`, `LanguageProvider` automatically sets:
     ```ts
     document.documentElement.lang = lang;
     document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
     localStorage.setItem("neoflow-lang", lang);
     ```
   - The sidebar in [components/sidebar.tsx](file:///c:/Users/meela/Downloads/neo-flow-personal-dashboard/components/sidebar.tsx) automatically docks to the right (`right-0 border-l`) in Arabic (`RTL`) and to the left (`left-0 border-r`) in English (`LTR`).
3. **Using Translations in Any Component**:
   ```tsx
   import { useLanguage } from "@/lib/translations";

   export function MyComponent() {
     const { lang, isRtl, tr, toggleLang } = useLanguage();
     return <h1>{tr("nav_dashboard", "Dashboard")}</h1>;
   }
   ```

