-- S7FAR Global Portal Production Tables (RLS Enabled)
create table if not exists public.s7far_fan_signals (
  id uuid primary key default gen_random_uuid(),
  city text not null check (char_length(city) between 1 and 40),
  message text not null check (char_length(message) between 1 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.s7far_drop_reservations (
  id uuid primary key default gen_random_uuid(),
  drop_id text not null,
  size text not null,
  contact text,
  created_at timestamptz not null default now()
);

create table if not exists public.s7far_booking_inquiries (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  contact text not null,
  brief text,
  created_at timestamptz not null default now()
);

alter table public.s7far_fan_signals enable row level security;
alter table public.s7far_drop_reservations enable row level security;
alter table public.s7far_booking_inquiries enable row level security;

create policy "public_read_signals" on public.s7far_fan_signals for select using (true);
create policy "public_insert_signals" on public.s7far_fan_signals for insert with check (true);
create policy "public_insert_drops" on public.s7far_drop_reservations for insert with check (true);
create policy "public_insert_bookings" on public.s7far_booking_inquiries for insert with check (true);
