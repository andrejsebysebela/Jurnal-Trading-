-- Kitchen: recipes, weekly meal plan and per-day shopping checklist. Additive only.
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  category text not null check (category in ('breakfast', 'soup', 'main', 'dinner', 'dessert', 'snack')),
  servings smallint check (servings is null or servings between 1 and 100),
  -- [{ "name": "Múka", "quantity": "250", "unit": "g" }] — quantity is a decimal string or null
  ingredients jsonb not null default '[]'::jsonb check (jsonb_typeof(ingredients) = 'array'),
  steps text not null default '' check (char_length(steps) <= 20000),
  source_url text check (source_url is null or char_length(source_url) <= 2000),
  note text check (note is null or char_length(note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create index if not exists recipes_user_category_idx on public.recipes (user_id, category, title);
create trigger t_recipes_updated before update on public.recipes for each row execute function public.set_updated_at();

create table if not exists public.meal_plan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  slot text not null check (slot in ('breakfast', 'lunch', 'dinner', 'dessert')),
  recipe_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, day, slot),
  foreign key (recipe_id, user_id) references public.recipes (id, user_id) on delete cascade
);
create index if not exists meal_plan_recipe_idx on public.meal_plan (recipe_id);

create table if not exists public.shopping_checks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  item_key text not null check (char_length(item_key) between 1 and 300),
  created_at timestamptz not null default now(),
  primary key (user_id, day, item_key)
);

do $$
declare t text;
begin
  foreach t in array array['recipes', 'meal_plan', 'shopping_checks'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('create policy %I on public.%I for select using (user_id = (select auth.uid()))', t || '_select', t);
    execute format('create policy %I on public.%I for insert with check (user_id = (select auth.uid()))', t || '_insert', t);
    execute format('create policy %I on public.%I for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t || '_update', t);
    execute format('create policy %I on public.%I for delete using (user_id = (select auth.uid()))', t || '_delete', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
