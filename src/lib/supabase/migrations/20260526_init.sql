-- extensions
create extension if not exists "pgcrypto";

-- tables

create table recipes (
    id         uuid    primary key default gen_random_uuid(),
    user_id    uuid    references auth.users(id) on delete cascade,
    name       text    not null,
    calories   integer not null,
    protein    integer not null,
    fat        integer not null,
    carbs      integer not null,
    is_default boolean default false,
    created_at timestamptz default now()
);

create table recipe_steps (
    id          uuid    primary key default gen_random_uuid(),
    recipe_id   uuid    not null references recipes(id) on delete cascade,
    step_number integer not null,
    description text    not null
);

create table planned_meals (
    id           uuid primary key default gen_random_uuid(),
    user_id      uuid not null references auth.users(id) on delete cascade,
    recipe_id    uuid not null references recipes(id) on delete cascade,
    planned_date date not null,
    meal_type    text not null default 'breakfast',
    created_at   timestamptz default now()
);

create table goals (
    id              uuid    primary key default gen_random_uuid(),
    user_id         uuid    not null unique references auth.users(id) on delete cascade,
    calories_target integer,
    protein_target  integer,
    fat_target      integer,
    carbs_target    integer,
    weight          numeric,
    goal_type       text,
    created_at      timestamptz default now()
);

-- row level security

alter table recipes       enable row level security;
alter table recipe_steps  enable row level security;
alter table planned_meals enable row level security;
alter table goals         enable row level security;

-- recipes policies

create policy "Users can view recipes"
    on recipes for select
    using (is_default = true or auth.uid() = user_id);

create policy "Users can insert recipes"
    on recipes for insert
    with check (auth.uid() = user_id);

create policy "Users can update own recipes"
    on recipes for update
    using (auth.uid() = user_id);

create policy "Users can delete own recipes"
    on recipes for delete
    using (auth.uid() = user_id);

-- recipe_steps policies (scoped through parent recipe)

create policy "Users can view recipe steps"
    on recipe_steps for select
    using (
        exists (
            select 1 from recipes r
            where r.id = recipe_id
              and (r.is_default = true or r.user_id = auth.uid())
        )
    );

create policy "Users can insert recipe steps"
    on recipe_steps for insert
    with check (
        exists (
            select 1 from recipes r
            where r.id = recipe_id
              and r.user_id = auth.uid()
        )
    );

create policy "Users can update own recipe steps"
    on recipe_steps for update
    using (
        exists (
            select 1 from recipes r
            where r.id = recipe_id
              and r.user_id = auth.uid()
        )
    );

create policy "Users can delete own recipe steps"
    on recipe_steps for delete
    using (
        exists (
            select 1 from recipes r
            where r.id = recipe_id
              and r.user_id = auth.uid()
        )
    );

-- planned_meals policies

create policy "Users can view own planned meals"
    on planned_meals for select
    using (auth.uid() = user_id);

create policy "Users can insert own planned meals"
    on planned_meals for insert
    with check (auth.uid() = user_id);

create policy "Users can update own planned meals"
    on planned_meals for update
    using (auth.uid() = user_id);

create policy "Users can delete own planned meals"
    on planned_meals for delete
    using (auth.uid() = user_id);

-- goals policies

create policy "Users can view own goals"
    on goals for select
    using (auth.uid() = user_id);

create policy "Users can insert own goals"
    on goals for insert
    with check (auth.uid() = user_id);

create policy "Users can update own goals"
    on goals for update
    using (auth.uid() = user_id);
