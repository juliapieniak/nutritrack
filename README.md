# NutriTrack 🍎

A full-stack nutrition tracking app — plan meals, track macros, manage recipes, monitor progress.

**Live version:** https://nutritrack-ui.vercel.app/

---

## Features

| Area         | What it does                                                                                             |
|--------------|----------------------------------------------------------------------------------------------------------|
| 🔐 Auth      | Register, login/logout via Supabase — RLS isolates each user's data                                      |
| 📊 Dashboard | Daily calorie + macro progress bars, meal overview, streak tracking                                      |
| 📅 Planner   | Calendar view — add meals to any day, assign meal type (breakfast/lunch/dinner/snack), reorder or remove |
| 🍽️ Recipes  | Create, edit, delete personal recipes; step-by-step instructions; built-in default recipe library        |
| 👤 Goals     | Set calorie target, macro split, body weight, dietary goal (loss / maintain / gain)                      |

---

## Tech Stack

| Layer      | Technology                                 |
|------------|--------------------------------------------|
| Framework  | Next.js 16 (App Router)                    |
| Language   | TypeScript                                 |
| Styling    | Tailwind CSS v4                            |
| Auth + DB  | Supabase (PostgreSQL + Row Level Security) |
| Testing    | Vitest, Testing Library, Playwright        |
| Deployment | Vercel                                     |

---

## Getting Started

**1. Clone and install**

```bash
git clone git@github.com:juliapieniak/nutritrack-ui.git
cd nutritrack-ui
npm install
```

**2. Configure environment**

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials (find them under **Settings → API** in your Supabase project):

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**3. Set up the database**

Run the two migration files in `src/lib/supabase/migrations/` via the Supabase SQL Editor — see
the [Database](#database) section below.

**4. Start the app**

```bash
npm run dev
```

Open http://localhost:3000, create an account, and start tracking.

---

## Testing

Run the full suite (unit + integration + E2E) with one command:

```bash
bash test.sh
```

Runs Vitest then Playwright, prints a pass/fail summary. Authenticated E2E tests are skipped automatically if
`E2E_EMAIL`/`E2E_PASSWORD` are not set in `.env.local`.

Individual commands:

```bash
npm run test:run     # unit + integration only (no browser)
npm run test:e2e     # Playwright E2E only
npm run test:ui      # Vitest interactive UI
```

See [`test/TEST.md`](test/TEST.md) for full test documentation (structure, categories, environment setup).

---

## Project Structure

```
src/
├── app/          # pages (Next.js App Router)
├── components/   # reusable UI components
├── context/      # React Context providers (user, goals, meals)
├── services/     # Supabase data layer (goalService, mealService, recipeService)
├── utils/        # pure business logic (nutrition, streak, planner)
├── types/        # TypeScript interfaces
└── lib/          # Supabase client + migrations
test/
├── unit/         # Vitest unit tests
├── integration/  # Vitest + Testing Library (context providers)
└── e2e/          # Playwright end-to-end tests
```

---

## Database

PostgreSQL hosted on Supabase. Schema covers four core tables:

| Table           | Description                                     |
|-----------------|-------------------------------------------------|
| `recipes`       | User and system (default) recipes with macros   |
| `recipe_steps`  | Ordered steps per recipe                        |
| `planned_meals` | Meals assigned to a date and meal type per user |
| `goals`         | One row per user — calorie and macro targets    |

All tables have Row Level Security enabled. Users can only read and write their own data. Default recipes (
`is_default = true`) are readable by everyone but managed only via Supabase admin.

Migration files:

```
src/lib/supabase/migrations/20260526_init.sql   # full schema + RLS policies
src/lib/supabase/migrations/20260526_seed.sql   # default recipe dataset
```

See [`src/lib/supabase/SUPABASE.md`](src/lib/supabase/SUPABASE.md) for setup instructions.

---

## Documentation

UML diagrams are in `docs/uml/`, rendered with PlantUML:

| Diagram | Description |
|---|---|
| `auth-flow.puml` | Authentication and authorization flow (login, logout, session bootstrap) |
| `meal-planning-flow.puml` | Core user journey — browsing, adding, editing and removing planned meals |
| `data-model.puml` | Database tables and relationships |
| `page-navigation.puml` | App pages and user actions available on each |
| `context-data-flow.puml` | Context provider hierarchy, exposed state, and consumer dependencies |
