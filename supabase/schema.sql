-- お父さん銀行 MVP schema
-- Run this in Supabase SQL editor, then enable RLS policies below.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_user_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text not null check (role in ('parent', 'child')),
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_member_id uuid not null references public.family_members(id) on delete cascade,
  name text not null,
  annual_interest_rate_bps integer not null default 1000,
  interest_method text not null default 'monthly_compound'
    check (interest_method in ('daily_compound', 'monthly_compound', 'yearly_compound')),
  rounding_mode text not null default 'floor'
    check (rounding_mode in ('floor', 'round', 'ceil')),
  opened_at date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  type text not null check (type in ('deposit', 'withdrawal', 'interest', 'adjustment')),
  amount_yen bigint not null,
  occurred_on date not null default current_date,
  memo text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  constraint transaction_type_amount_check check (
    (type in ('deposit', 'interest') and amount_yen > 0)
    or (type = 'withdrawal' and amount_yen < 0)
    or (type = 'adjustment' and amount_yen <> 0)
  )
);

create table if not exists public.interest_runs (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  target_month text not null check (target_month ~ '^\d{4}-\d{2}$'),
  from_date date not null,
  to_date date not null,
  principal_yen bigint not null,
  interest_yen bigint not null,
  annual_interest_rate_bps integer not null,
  method text not null,
  created_transaction_id uuid references public.transactions(id),
  created_at timestamptz not null default now(),
  unique (account_id, target_month)
);

create or replace view public.account_balances as
select
  a.id as account_id,
  coalesce(sum(t.amount_yen), 0)::bigint as balance_yen
from public.accounts a
left join public.transactions t on t.account_id = a.id
group by a.id;

alter table public.profiles enable row level security;
alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.interest_runs enable row level security;

create or replace function public.is_family_parent(target_family_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.family_members fm
    where fm.family_id = target_family_id
      and fm.user_id = auth.uid()
      and fm.role = 'parent'
  );
$$;

-- Profiles: user can read/update own profile.
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid());

-- Families and members: parents can manage their own family records.
create policy "families_parent_read" on public.families for select using (public.is_family_parent(id) or owner_user_id = auth.uid());
create policy "families_owner_write" on public.families for all using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

create policy "family_members_parent_read" on public.family_members for select using (public.is_family_parent(family_id) or user_id = auth.uid());
create policy "family_members_parent_write" on public.family_members for all using (public.is_family_parent(family_id)) with check (public.is_family_parent(family_id));

create policy "accounts_family_read" on public.accounts for select using (public.is_family_parent(family_id));
create policy "accounts_parent_write" on public.accounts for all using (public.is_family_parent(family_id)) with check (public.is_family_parent(family_id));

create policy "transactions_family_read" on public.transactions for select using (
  exists (
    select 1 from public.accounts a
    where a.id = transactions.account_id
      and public.is_family_parent(a.family_id)
  )
);
create policy "transactions_parent_write" on public.transactions for all using (
  exists (
    select 1 from public.accounts a
    where a.id = transactions.account_id
      and public.is_family_parent(a.family_id)
  )
) with check (
  exists (
    select 1 from public.accounts a
    where a.id = transactions.account_id
      and public.is_family_parent(a.family_id)
  )
);

create policy "interest_runs_family_read" on public.interest_runs for select using (
  exists (
    select 1 from public.accounts a
    where a.id = interest_runs.account_id
      and public.is_family_parent(a.family_id)
  )
);
create policy "interest_runs_parent_write" on public.interest_runs for all using (
  exists (
    select 1 from public.accounts a
    where a.id = interest_runs.account_id
      and public.is_family_parent(a.family_id)
  )
) with check (
  exists (
    select 1 from public.accounts a
    where a.id = interest_runs.account_id
      and public.is_family_parent(a.family_id)
  )
);
