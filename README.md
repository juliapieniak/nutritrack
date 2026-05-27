# NutriTrack 🍎

*Live version: https://nutritrack-ui.vercel.app/*


NutriTrack is a web application designed to help users manage their diet in a simple and integrated way.  
The system allows users to plan meals, track nutritional goals, manage recipes, and monitor progress in a dashboard.

The project was created as a demo full-stack web application using modern web technologies.

---

## Features

### 🔐 Authentication
- User registration
- User login/logout
- Secure authentication handled by Supabase
- Row Level Security (RLS) protecting user data

---

### 👤 User Goals & Profile
- Set daily calorie target
- Define macronutrient distribution (protein, fats, carbs)
- Update body weight
- Select dietary goal:
  - weight loss (reduction)
  - maintenance
  - muscle gain

---

### 🍽️ Recipes
- Create personal custom recipes
- Edit own recipes
- Delete own recipes
- Access built-in default recipe database (managed by Admin directly in Supabase)

---

### 📅 Meal Planner
- Add meals to specific day via modal popup
- Assign meals to meal types:
  - breakfast
  - lunch
  - dinner
  - snack
- Move meals between meal types
- Remove meals from planner
- Calendar-based view
- Meal search functionality

---

### 📊 Dashboard
- Calorie progress tracking (progress bar)
- Macronutrient progress tracking
- Daily summary of calorie intake
- Goal tracking system
- Planned meals overview
- Streak tracking

---

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend (BaaS)
- Supabase
  - PostgreSQL database
  - Authentication
  - Row Level Security (RLS)

### Deployment
- Vercel

---

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Installation & Setup

```bash
git clone git@github.com:juliapieniak/nutritrack-ui.git
cd nutritrack
npm install
```

## Scripts

```bash
npm run dev      # start development server
npm run build    # production build
npm run start    # run production build
```

## Testing

Run the full test suite with a single command:

```bash
bash test.sh
```

This executes (in order):
1. **Unit + integration** — Vitest, no browser required
2. **E2E unauthenticated** — Playwright, auth-wall redirect tests
3. **E2E authenticated** — Playwright, full app flows (skipped if `E2E_EMAIL`/`E2E_PASSWORD` not set in `.env.local`)

Prints a pass/fail summary at the end. Individual suite commands:

```bash
npm run test:run     # unit + integration only
npm run test:e2e     # Playwright only
```

For full documentation (test structure, categories, environment setup) see [`test/TEST.md`](test/TEST.md).

## Supabase Setup

See [`src/lib/supabase/SUPABASE.md`](src/lib/supabase/SUPABASE.md) for full setup instructions.

---

## Running the Application

```bash
npm run dev
```

Application will be available at: http://localhost:3000

---

## Project Structure

```text
src/
 ┣ app/            # application routes (Next.js App Router)
 ┣ components/     # reusable UI components
 ┣ context/        # global state management (React Context)
 ┣ lib/            # Supabase client configuration
 ┣ types/          # TypeScript types
```

---

## Database Architecture

Database schema and initial seed data are included in the project:

```text
src/lib/supabase/migrations/

Included files:

20260526_init.sql – database schema and RLS policies
20260526_seed.sql – default recipe dataset
```

---
## Documentation & UML Diagrams

Project documentation includes UML and architecture diagrams created using PlantUML.

The diagrams are located in the `docs/` directory:

```text
docs/
 ┣ auth-flow.puml
 ┣ component-architecture.puml
 ┣ context-flow.puml
 ┣ data-model.puml
 ┗ page-navigation.puml
```

### Diagram descriptions

| File | Description                                       |
|---|---------------------------------------------------|
| `auth-flow.puml` | User authentication and authorization flow.       |
| `component-architecture.puml` | Application component structure and relationships |
| `context-flow.puml` | React Context state management flow               |
| `data-model.puml` | Database entities and relationships               |
| `page-navigation.puml` | Navigation flow between application pages         |

Diagrams can be rendered using PlantUML-compatible tools or IDE extensions.

---

### Key characteristics:
- Each user has isolated data via RLS policies
- Data is structured around:
  - user goals
  - planned meals
  - recipes steps
  - recipes

### Note:
Database schema was configured directly in Supabase dashboard.

---

## Security

- Authentication via Supabase Auth
- Row Level Security ensures user data isolation
- Only authenticated users can access personal data

---

## Deployment

The application is deployed using Vercel:

- automatic deployment from Git repository
- production build handled by Next.js
