## Supabase Setup

The project requires a Supabase project with PostgreSQL database and authentication enabled.


### Database initialization

Run the SQL migration file:

```text
src/lib/supabase/migrations/20260526_init.sql
```

Then run the seed file:

```text
src/lib/supabase/migrations/20260526_seed.sql
```

Both files can be executed inside the Supabase SQL Editor.

The init file creates:
- database schema
- tables
- relationships
- Row Level Security policies

The seed file includes a predefined recipe dataset used for demonstration and testing purposes.

Default recipes include:
- breakfast meals
- lunch meals
- dinner meals
- snacks
