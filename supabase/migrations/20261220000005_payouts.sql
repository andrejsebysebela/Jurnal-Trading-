-- Payouts received from a prop firm (or withdrawals from a personal account). Additive only.
-- Each payout gets its own certificate; the amount is in the account currency.
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid not null,
  amount numeric(20, 2) not null check (amount > 0),
  paid_on date not null,
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (account_id, user_id) references public.accounts (id, user_id) on delete cascade
);
create index if not exists payouts_user_account_idx on public.payouts (user_id, account_id, paid_on desc);

create trigger t_payouts_updated before update on public.payouts for each row execute function public.set_updated_at();

alter table public.payouts enable row level security;
alter table public.payouts force row level security;
create policy payouts_select on public.payouts for select using (user_id = (select auth.uid()));
create policy payouts_insert on public.payouts for insert with check (user_id = (select auth.uid()));
create policy payouts_update on public.payouts for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy payouts_delete on public.payouts for delete using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.payouts to authenticated;
