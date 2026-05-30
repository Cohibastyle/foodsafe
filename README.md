# FoodSafe 🥦

A gamified, Duolingo-style study & sample-testing web app for the **Ontario Food Handler certificate**.
Learn the standard food-safety curriculum through bite-sized lessons, earn XP, keep a daily streak,
collect badges, climb the leaderboard, and take a timed sample exam.

> ⚠️ **Educational disclaimer:** FoodSafe is an independent study aid. The content covers the topics
> common to accredited Ontario food handler programs but is **not** an official certification and does
> not issue a recognized certificate. Always complete an accredited, public-health-approved program to
> become certified.

## Features

- 🗺️ **Skill-tree lesson map** — 9 modules covering the full curriculum
- 📖 **Study lessons** with markdown content and 🃏 flashcards
- 📝 **Per-lesson quizzes** with hearts (lives) and instant explanations
- ⏱️ **Timed sample exam** — 30 questions, 75% pass mark
- 🎮 **Gamification** — XP, levels, daily streaks, hearts, badges, leaderboard
- 🔑 **Passwordless auth** — magic-link sign-in (no passwords)

## Tech stack

| Layer    | Tech                                                          |
| -------- | ------------------------------------------------------------ |
| Frontend | React + Vite + TypeScript, Tailwind CSS, React Query, Framer Motion |
| Backend  | Node + Express + TypeScript, Prisma ORM                      |
| Database | PostgreSQL                                                    |
| Auth     | Magic-link email + JWT                                        |

## Project structure

```
FoodSafe/
├── client/            # React + Vite frontend
│   └── src/
│       ├── api/        # API client + types
│       ├── auth/       # Auth context + protected routes
│       ├── components/ # Shared UI (TopBar, HeartsBar, XPBar, …)
│       └── pages/      # Login, Learn, Lesson, Quiz, Exam, Profile, Leaderboard
├── server/            # Express + Prisma backend
│   ├── prisma/         # schema, migrations, seed + curriculum content
│   └── src/
│       ├── lib/        # env, prisma, jwt, mailer
│       ├── middleware/ # auth
│       ├── routes/     # auth, me, modules, lessons, quizzes, exam, leaderboard, badges
│       └── services/   # gamification (xp/streak/hearts), badges
├── docker-compose.yml # Postgres (optional)
└── package.json       # npm workspaces + scripts
```

## Getting started

### 1. Prerequisites

- Node.js 18+ and npm 9+
- PostgreSQL 14+ — either via Docker (`docker compose up -d`) or a local install

### 2. Install

```bash
npm install
```

### 3. Database

**Option A — Docker:**

```bash
npm run db:up        # starts Postgres on localhost:5432 (user/pass/db = foodsafe)
```

**Option B — local Postgres:** create a database and user that match `server/.env`:

```sql
CREATE ROLE foodsafe LOGIN PASSWORD 'foodsafe' CREATEDB;
CREATE DATABASE foodsafe OWNER foodsafe;
```

### 4. Configure & migrate

```bash
cp server/.env.example server/.env   # adjust DATABASE_URL if needed
npm run migrate                      # apply Prisma migrations
npm run seed                         # load curriculum + badges
```

### 5. Run

```bash
npm run dev          # starts API (http://localhost:4010) + client (http://localhost:5180)
```

Open <http://localhost:5180>, enter any email, and **the magic-link URL will be printed in the
server console** (no real email is sent in development). Paste it into your browser to sign in.

## Email in development

If `SMTP_*` env vars are empty, magic links are logged to the server console instead of emailed.
To send real emails, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `MAIL_FROM` in
`server/.env`.

## Useful scripts

| Command            | Description                              |
| ------------------ | ---------------------------------------- |
| `npm run dev`      | Run client + server together             |
| `npm run build`    | Production build of server then client   |
| `npm run migrate`  | Run Prisma migrations                    |
| `npm run seed`     | Seed curriculum content                  |
| `npm run db:up`    | Start the Postgres container             |
| `npm run db:down`  | Stop the Postgres container              |

## Gamification rules

- **XP:** +10 per correct quiz answer (on first pass) + lesson bonus; +200 for first exam pass.
- **Levels:** threshold-based (see `server/src/services/gamification.ts`).
- **Streak:** increments on consecutive active days; resets after a missed day.
- **Hearts:** 5 max, −1 per wrong quiz answer, +1 regenerates every 30 minutes.
- **Badges:** first lesson, perfect quiz, module master, 7-day streak, level 5/10, exam passed, all modules.

## Curriculum modules

1. Intro to Food Safety & Foodborne Illness
2. Hazards & Microbiology (FATTOM)
3. Personal Hygiene & Employee Health
4. Receiving & Storage (FIFO)
5. Temperature Control (danger zone 4–60 °C)
6. Cross-Contamination & Allergens
7. Cleaning & Sanitizing
8. Pest Control & Facility
9. Food Safety Management, HACCP & Ontario Reg 493/17
