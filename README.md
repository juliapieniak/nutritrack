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
| ✨ AI estimate | Describe a meal in plain text and get an editable estimate of name, macros and steps (Gemini)          |
| 💬 Assistant | Chat about your own data ("average protein this week?") — the model calls read-only tools over your meals |

---

## Tech Stack

| Layer      | Technology                                 |
|------------|--------------------------------------------|
| Framework  | Next.js 16 (App Router)                    |
| Language   | TypeScript                                 |
| Styling    | Tailwind CSS v4                            |
| Auth + DB  | Supabase (PostgreSQL + Row Level Security) |
| AI         | Vercel AI SDK + Google Gemini, Zod schemas |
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

Optional, for the AI estimate feature (server-only, never prefix with `NEXT_PUBLIC_`):

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_google_ai_studio_key   # free key from Google AI Studio
AI_MODEL=gemini-3.5-flash-lite                            # optional, this is the default
```

On Vercel, add the same variables under **Project → Settings → Environment Variables**.

**3. Set up the database**

Run the two migration files in `src/lib/supabase/migrations/` via the Supabase SQL Editor — see
the [Database](#database) section below.

**4. Start the app**

```bash
npm run dev
```

Open http://localhost:3000, create an account, and start tracking.

---

## How the AI features work

### Estimate with AI

On **Add Recipe** you can type a meal description (e.g. *"oatmeal with a banana and a spoon of peanut butter"*) and
click **Estimate with AI**. The form is prefilled with a name, calories, macros and steps, and you review and edit
everything before saving.

1. The browser calls our own route, `POST /api/ai/estimate-recipe`. The API key never reaches the browser.
2. The route handler (a Vercel serverless function) checks the Supabase session with `auth.getUser()` and returns
   `401` without a signed-in user, then validates the input with Zod (`400` on bad input).
3. It calls Gemini through the Vercel AI SDK with `generateText` and `Output.object({ schema })`. The Zod schema
   `RecipeEstimate` (`src/lib/ai/schemas.ts`) is the contract with the model: it is sent as a JSON schema and the
   response is validated against it.
4. If the free quota is used up the route returns `429` with a friendly message, and `503` when the model is
   overloaded; any other model or validation failure returns `502`. Details are logged on the server only.
5. The UI labels the result as an *AI estimate* and shows the model's assumptions (portion sizes, ingredients).

### Assistant (tool calling)

On **Assistant** you can ask questions such as *"How much protein did I eat on average this week?"* or *"Suggest a
dinner that closes my macros for today"*. The model decides which of your data it needs; our code fetches it.

1. `useChat` (`@ai-sdk/react`) sends the conversation and the browser's time zone to `POST /api/ai/chat`.
2. The route checks the session (`401` without a user) and validates the messages with `safeValidateUIMessages`. The
   history comes from the client, so it is treated as untrusted; only the last 20 messages go to the model.
3. `streamText` runs a tool loop (max 5 steps). The model can call four **read-only** tools from
   `src/lib/ai/tools.ts`: `getGoals`, `getPlannedMeals`, `getDailyTotals` and `searchRecipes`.
4. **The model only chooses a tool and its arguments.** Our code runs the query with the Supabase server client that
   carries the user's own JWT, so Row Level Security still applies. No service-role key is used.
5. Totals and averages are computed in code (`src/utils/dailyTotals.ts`), not by the model.
6. The answer streams back to the page, with small badges for each tool call (e.g. *"Checked your meals for Dec 1 – Dec 7"*).

"Today" comes from the user's time zone, because the server runs in UTC on Vercel. The flow is drawn in
[`docs/uml/ai-assistant-flow.puml`](docs/uml/ai-assistant-flow.puml).

### Shared design

The model is created in one place (`src/lib/ai/model.ts`), so switching provider is a one-line change. Tests use the
AI SDK's mock language model, so they never call a real API.

> **Privacy note:** the demo uses the Gemini API free tier, where Google may use requests to improve its products.
> The estimate sends only the meal description you type. The assistant sends your questions plus the data its tools
> read (your goals, planned meals and matching recipes), but never your email or other account details.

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
├── app/          # pages + API route handlers (Next.js App Router)
├── components/   # reusable UI components
├── context/      # React Context providers (user, goals, meals)
├── services/     # data layer (goalService, mealService, recipeService, aiService)
├── utils/        # pure business logic (nutrition, streak, planner)
├── types/        # TypeScript interfaces
└── lib/          # Supabase clients, migrations, AI model + schemas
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
| `ai-assistant-flow.puml` | Assistant request: auth, validation, tool-calling loop with RLS, streamed answer |
