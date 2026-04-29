<p align="center">
  <img src="public/icon.svg" width="80" height="80" alt="SabiOS" style="border-radius: 22px" />
</p>

<h1 align="center">SabiOS</h1>

<p align="center">
  <strong>Your personal chief of staff — built for Africans who move fast and think deeply.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" />
  <img src="https://img.shields.io/badge/Gemini_2.5-Flash-4285F4?style=flat-square&logo=google" />
  <img src="https://img.shields.io/badge/Supabase-Postgres-3FCF8E?style=flat-square&logo=supabase" />
  <img src="https://img.shields.io/badge/PWA-Installable-C4572A?style=flat-square" />
  <img src="https://img.shields.io/badge/License-Proprietary-grey?style=flat-square" />
</p>

---
FIREEEEE 🔥🔥🔥🔥🔥


























## What is SabiOS?

SabiOS is an AI-powered personal operating system that remembers everything you tell it, manages your tasks and relationships, and becomes more useful every single day.

It's not a chatbot. It's not a to-do app. It's the thing sitting between your brain and your life, making sure nothing falls through the cracks.

**SabiOS knows:**
- 🧠 Who your people are and when you last talked to them
- 📋 What tasks you're carrying and which ones are slipping
- 💬 Your communication style, mood patterns, and life priorities
- 📅 Your calendar — and whether you're overcommitting again
- 🔄 What happened yesterday, what matters today, and what you keep putting off

---

## The Architecture

```
User types → Gemini streams response → Background extraction fires →
Facts written to memory → Next message already knows more about you
```

Three parallel AI calls on every message:

| Call | Purpose | Speed |
|------|---------|-------|
| **Conversation** | Stream the response to the user | Real-time |
| **Extraction** | Pull facts, people, tasks, emotions from what they said | Background |
| **Component** | Decide if a UI widget should appear (task card, choice, focus timer) | Background |

The user never waits. The memory never forgets.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| **Frontend** | Next.js 15, React 19, Framer Motion, PWA |
| **AI** | Gemini 2.5 Flash via AI SDK v6, structured output |
| **Database** | Supabase Postgres + pgvector + RLS |
| **Auth** | Google OAuth via Supabase Auth |
| **Payments** | Paystack (NGN) |
| **Notifications** | Web Push API + VAPID |
| **Deployment** | Vercel (Edge + Serverless + Crons) |

---

## Project Structure

```
src/
├── app/                    ← Pages + API routes
│   ├── (auth)/             ← Login + OAuth callback
│   ├── chat/               ← Main daily conversation
│   ├── onboarding/         ← First-time setup flow
│   ├── about/              ← "What I Know About You" memory viewer
│   ├── focus/              ← Fullscreen focus timer
│   ├── wrap/               ← Evening wrap routine
│   ├── upgrade/            ← Pro plan upgrade
│   └── api/
│       ├── chat/           ← Streaming conversation endpoint
│       ├── extract/        ← Background fact extraction
│       ├── component/      ← UI component decision engine
│       ├── briefing/       ← Morning briefing generator
│       ├── memory/         ← Search + update endpoints
│       ├── calendar/       ← Google Calendar integration
│       ├── notifications/  ← Push notification system
│       ├── validate/       ← Anti-hallucination checker
│       └── cron/           ← Midnight reset + morning briefing
│
├── components/             ← Reusable UI components
│   ├── layout/             ← PhoneFrame, StatusBar, TabBar, InputBar
│   ├── chat/               ← SabiBubble, UserBubble, TypingIndicator
│   ├── cards/              ← TaskCard, DaySummary, FocusPrompt, etc.
│   ├── modals/             ← ModalSheet, SingleChoice, MultiChoice
│   ├── focus/              ← FocusScreen, RingTimer
│   └── about/              ← PlanBanner, LimitBars, PersonList
│
├── lib/                    ← Server-side business logic
│   ├── gemini/             ← AI model calls (conversation, extraction, component)
│   ├── memory/             ← Assembler, updater, embeddings, search
│   ├── prompts/            ← System prompts (conversation, extraction, component)
│   ├── notifications/      ← Push, scheduler, fatigue limiter
│   ├── validation/         ← Zod schemas + hallucination checker
│   └── utils/              ← Plan limits, date helpers, classnames
│
├── hooks/                  ← Client hooks (useAuth, useFocusTimer, etc.)
├── stores/                 ← Zustand stores (chat, user, modal state)
└── types/                  ← TypeScript interfaces
```

---

## Memory System

SabiOS has a **three-layer memory architecture**:

```
┌─────────────────────────────────────────┐
│  CORE PROFILE (permanent)               │
│  Name, location, life stage, goals,     │
│  communication style, pain points       │
├─────────────────────────────────────────┤
│  WORKING MEMORY (daily/weekly)          │
│  Emotional baseline, active priorities, │
│  yesterday's summary, streak count      │
├─────────────────────────────────────────┤
│  EPISODIC MEMORY (searchable)           │
│  Every fact ever extracted, vectorized   │
│  with pgvector for semantic search      │
└─────────────────────────────────────────┘
```

Every message runs through the extraction pipeline. Every fact gets categorized, confidence-scored, and stored. The memory assembler builds a fresh context package for every conversation turn.

**Anti-hallucination layer:** After every AI response, a validator checks names, claims, and time references against actual memory. If something doesn't match, it flags it before the user sees nonsense.

---

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase project (with pgvector extension enabled)
- Google Cloud project (Gemini API or Vertex AI)
- Google OAuth credentials

### Setup

```bash
# Clone
git clone https://github.com/thymosian/SabiOS.git
cd SabiOS

# Install
npm install

# Environment
cp .env.example .env.local
# Fill in your keys

# Database
# Run migrations in order against your Supabase project:
# supabase/migrations/001_initial.sql
# supabase/migrations/002_wrap_focus_crons.sql
# supabase/migrations/003_search_rpc.sql

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with Google. Start talking.

---

## Design Language

SabiOS uses a custom design system inspired by West African earth tones:

| Token | Hex | Name |
|-------|-----|------|
| `--tc` | `#C4572A` | Terracotta — primary accent |
| `--sb` | `#3D7AB5` | Santorini Blue — secondary |
| `--mu` | `#C8BDB0` | Muted Stone — borders, subtle |
| `--ch` | `#1A1610` | Charcoal — text, headers |
| `--ww` | `#F7F3EC` | Warm White — background |
| `--sf` | `#FFFCF7` | Soft Fill — card backgrounds |

All typography uses **Outfit** for UI and **DM Mono** for system/data text.

---

## Roadmap

- [x] Onboarding conversation flow
- [x] Real-time AI chat with streaming
- [x] Background extraction pipeline
- [x] Memory persistence + semantic search
- [x] Evening wrap routine
- [x] Focus timer with session logging
- [x] Morning briefing generation
- [x] Anti-hallucination validation
- [x] Push notification infrastructure
- [x] Plan limits (Free / Pro / Student)
- [ ] Habit tracking system
- [ ] Voice input via Web Speech API
- [ ] Whatsapp integration
- [ ] Mobile app (React Native)

---

<p align="center">
  <sub>Built with obsession in Lagos 🇳🇬</sub>
</p>
