# Testing

## Stack

| Tool | Purpose |
|---|---|
| Vitest | Unit and integration test runner |
| @testing-library/react | Component and context rendering |
| @testing-library/jest-dom | DOM matchers (`toBeInTheDocument`, etc.) |
| Playwright | End-to-end browser tests |
| jsdom | DOM environment for Vitest |

---

## Structure

```
test/
├── setup.ts               # global Vitest setup (jest-dom matchers)
├── helpers/
│   └── fakeSupabase.ts    # chainable fake Supabase query builder that records calls
├── stubs/
│   └── server-only.ts     # no-op replacement for Next's server-only guard (aliased in vitest.config.ts)
├── unit/
│   ├── nutrition.test.ts  # calculateTotalCalories, calculateProgress, calculateRemaining, calculateMacroPercent
│   ├── planner.test.ts    # normalizeDate, getCaloriesForDay
│   ├── streak.test.ts     # calculateStreak (uses fake timers)
│   ├── proxy.test.ts      # middleware route guard logic
│   ├── aiSchemas.test.ts  # Zod schemas for the AI estimate (request + model output)
│   ├── estimateRecipeRoute.test.ts  # POST /api/ai/estimate-recipe with a mock LLM
│   ├── dateRange.test.ts  # date ranges, time zones, "today" in the user's zone
│   ├── dailyTotals.test.ts  # per-day totals and averages used by the assistant
│   ├── assistantTools.test.ts  # assistant tools against a fake Supabase client
│   └── chatRoute.test.ts  # POST /api/ai/chat: tool loop with a mock LLM
├── integration/
│   ├── GoalsProvider.test.tsx       # GoalsContext fetch + state behaviour
│   └── TodayMealsProvider.test.tsx  # TodayMealsContext fetch + state behaviour
└── e2e/
    ├── auth.setup.ts      # Playwright global auth (saves storageState)
    ├── auth.spec.ts       # auth wall redirects, login form
    ├── dashboard.spec.ts  # dashboard page (authenticated)
    ├── planner.spec.ts    # planner page (authenticated)
    ├── recipes.spec.ts    # recipe list + add-recipe flow (authenticated)
    ├── ai-estimate.spec.ts  # "Estimate with AI" prefill + error (authenticated, API mocked)
    └── assistant.spec.ts  # assistant chat: tool badge + streamed answer + error (authenticated, API mocked)
```

---

## Running tests

### All suites — single command

```bash
npm run test:all
```

Runs Vitest (unit + integration) then Playwright (unauthenticated E2E) and prints a pass/fail summary. Authenticated E2E is included automatically when `E2E_EMAIL` and `E2E_PASSWORD` are set.

### Individual suites

```bash
npm run test:run       # unit + integration (Vitest, no browser)
npm run test:e2e       # all Playwright E2E tests
npm run test:ui        # Vitest with interactive UI
npm run test:e2e:ui    # Playwright with interactive UI
```

---

## Authenticated E2E tests

The dashboard, planner, recipes, ai-estimate and assistant specs require a logged-in session. Add a test account to `.env.local`:

```env
E2E_EMAIL=test@example.com
E2E_PASSWORD=yourpassword
```

Playwright logs in once via `auth.setup.ts`, saves the session to `test/e2e/.auth-state.json`, and reuses it across all authenticated specs — no repeated logins.

---

## Test categories

### Unit — `test/unit/`

Mostly pure function tests with no browser and no React. Server code (proxy, API routes, AI tools) uses `vi.mock()` or the fake Supabase helper.

- **nutrition** — calorie calculation, macro percentages, progress capping
- **planner** — date normalization, per-day calorie aggregation
- **streak** — consecutive-day counting with fake timers pinning today's date
- **proxy** — middleware route guard: redirects unauthenticated users, redirects authenticated users away from `/auth`
- **aiSchemas** — request validation (trim, 3–500 chars) and the `RecipeEstimate` output contract (non-negative integer macros, 1–8 steps, assumptions)
- **estimateRecipeRoute** — the AI route handler: `401` without a user, `400` on bad input, `200` with valid model output, `502` when the output breaks the schema or is not JSON, `429` when the provider quota is exhausted (also when wrapped in a `RetryError`), `503` when the model is overloaded, and no raw provider errors in the response. Supabase and the model module are mocked with `vi.mock()`
- **dateRange / dailyTotals** — pure helpers behind the assistant: inclusive ranges across month/year/DST boundaries, time-zone aware "today", per-day sums with empty days, averages over logged days only
- **assistantTools** — each tool against `test/helpers/fakeSupabase.ts`: queries are filtered by the signed-in user's id and the requested range, too-long ranges return an error to the model without querying, LIKE wildcards are escaped, Supabase errors propagate
- **chatRoute** — the assistant route: `401`/`400` (bad body, invalid messages, last message not from the user, too long), the full tool loop (the mock model calls `getDailyTotals`, our code queries Supabase, the result goes back to the model in step 2, the answer is streamed), today's date from the user's time zone in the instructions, invalid time zone falls back to UTC, only the last 20 messages are sent, and friendly stream errors for `429`/`503`

### Testing LLM features

Tests never call a real LLM API. The route tests replace `getModel()` with `MockLanguageModelV4` from `ai/test`, which returns a fixed answer (or throws a fixed error). For the assistant, the mock streams a tool call in its first step and a text answer in its second, so the whole tool loop runs deterministically. This makes the tests fast, free and deterministic, and lets them cover failure paths (bad JSON, schema violations, rate limits) that are hard to trigger with a real model.

### Integration — `test/integration/`

Context provider tests rendered with Testing Library inside jsdom. Supabase services are mocked via `vi.mock()` so no network calls are made.

- **GoalsProvider** — fetches goals when user loads, skips fetch when user is null, refetches on user change
- **TodayMealsProvider** — same lifecycle behaviour for today's meals

### E2E — `test/e2e/`

Full browser tests using Playwright + Chromium against the running dev server (`http://localhost:3000`).

- **auth** (unauthenticated) — redirect to `/auth` from all protected routes, form structure, disabled state during submit
- **dashboard** (authenticated) — page loads, calorie section, macro bars
- **planner** (authenticated) — calendar renders, today highlighted, no redirect
- **recipes** (authenticated) — recipe list, add-recipe form fields and submit flow
- **ai-estimate** (authenticated) — mocks `/api/ai/estimate-recipe` with `page.route`, checks the form is prefilled and that a `429` shows a friendly error
- **assistant** (authenticated) — mocks `/api/ai/chat` with a hand-written UI message stream (SSE), checks the tool badge, the streamed answer, that the time zone is sent, and the error message

---

## Environment notes

- Vitest runs in `jsdom` environment by default; `proxy.test.ts`, the AI route tests and `assistantTools.test.ts` override to `node` (required by `NextResponse` and route handlers)
- Supabase env vars are stubbed in `vitest.config.ts` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) so unit/integration tests never need a real Supabase connection
- E2E tests require the dev server to be running — `npm run test:e2e` starts it automatically via Playwright's `webServer` config
