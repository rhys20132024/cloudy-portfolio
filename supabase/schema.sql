-- Run once in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.cloudy_orders (
 id uuid primary key default gen_random_uuid(),
 client_name text not null check (char_length(client_name) between 1 and 120),
 project text not null check (char_length(project) between 1 and 180),
 amount numeric(10,2) check (amount is null or amount >= 0),
 status text not null default 'New' check (status in ('New','In progress','Awaiting payment','Completed','Cancelled')),
 contact text, due_date date, notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.cloudy_orders enable row level security;
revoke all on public.cloudy_orders from anon, authenticated;
grant all on public.cloudy_orders to service_role;
create index if not exists cloudy_orders_created_at_idx on public.cloudy_orders(created_at desc);
create index if not exists cloudy_orders_status_idx on public.cloudy_orders(status);
-- Dashboard enhancements: payment tracking and a private activity timeline.
alter table public.cloudy_orders
 add column if not exists paid_amount numeric(10,2) not null default 0
 check (paid_amount >= 0);
create table if not exists public.cloudy_order_activity (
 id uuid primary key default gen_random_uuid(),
 order_id uuid,
 client_name text not null,
 project text not null,
 event_type text not null,
 message text not null,
 created_at timestamptz not null default now()
);
alter table public.cloudy_order_activity enable row level security;
revoke all on public.cloudy_order_activity from anon, authenticated;
grant all on public.cloudy_order_activity to service_role;
create index if not exists cloudy_order_activity_created_at_idx
 on public.cloudy_order_activity(created_at desc);
