-- KOVA CAFÉ — initial schema
-- Money is stored as integer centavos (MXN). 6500 = $65.00 MXN.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'staff' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid() and role = 'owner');
$$;

-- ---------------------------------------------------------------------------
-- Menu
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_es text not null,
  name_en text not null,
  sort int not null default 0,
  active boolean not null default true
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  slug text not null unique,
  name text not null,
  description_es text,
  description_en text,
  image_url text,
  featured boolean not null default false,
  available boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null,
  price_cents int not null check (price_cents >= 0),
  sort int not null default 0
);

create table public.modifier_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_es text not null,
  name_en text not null,
  required boolean not null default false,
  max_select int not null default 1 check (max_select >= 1),
  sort int not null default 0,
  active boolean not null default true
);

create table public.modifier_options (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.modifier_groups (id) on delete cascade,
  name_es text not null,
  name_en text not null,
  price_cents int not null default 0 check (price_cents >= 0),
  available boolean not null default true,
  sort int not null default 0
);

create table public.product_modifier_groups (
  product_id uuid not null references public.products (id) on delete cascade,
  group_id uuid not null references public.modifier_groups (id) on delete cascade,
  primary key (product_id, group_id)
);

-- ---------------------------------------------------------------------------
-- Discounts
-- ---------------------------------------------------------------------------
create table public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  kind text not null check (kind in ('percent', 'fixed')),
  value int not null check (value > 0), -- percent (1-100) or centavos
  min_subtotal_cents int not null default 0,
  max_uses int,
  uses int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint percent_range check (kind <> 'percent' or value <= 100)
);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001) unique,
  public_token text not null default encode(gen_random_bytes(24), 'hex'),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  fulfillment text not null check (fulfillment in ('pickup', 'delivery')),
  delivery_address text,
  notes text,
  subtotal_cents int not null,
  discount_cents int not null default 0,
  delivery_fee_cents int not null default 0,
  total_cents int not null check (total_cents >= 0),
  discount_code text,
  status text not null default 'pending_payment' check (status in
    ('pending_payment', 'received', 'accepted', 'preparing', 'ready', 'completed', 'cancelled', 'rejected')),
  payment_status text not null default 'pending' check (payment_status in
    ('pending', 'in_process', 'approved', 'rejected', 'cancelled', 'refunded', 'charged_back')),
  payment_provider text not null default 'mercadopago',
  mp_preference_id text,
  mp_payment_id text,
  paid_at timestamptz,
  confirmation_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  size_label text not null,
  unit_price_cents int not null,
  quantity int not null check (quantity between 1 and 50),
  modifiers jsonb not null default '[]'::jsonb,
  instructions text,
  line_total_cents int not null
);
create index order_items_order_idx on public.order_items (order_id);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  changed_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

-- Raw provider notifications, for audit and idempotency.
create table public.payment_events (
  id bigint generated always as identity primary key,
  provider text not null,
  provider_payment_id text not null,
  status text not null,
  order_id uuid references public.orders (id) on delete set null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create index payment_events_payment_idx on public.payment_events (provider_payment_id);

-- ---------------------------------------------------------------------------
-- Gallery & settings
-- ---------------------------------------------------------------------------
create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt_es text not null default '',
  alt_en text not null default '',
  collection text not null default 'cafe', -- e.g. cafe, temporada, novedades
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.settings (
  id int primary key default 1 check (id = 1),
  ordering_open boolean not null default true,
  pickup_enabled boolean not null default true,
  delivery_enabled boolean not null default false,
  delivery_fee_cents int not null default 0,
  delivery_min_cents int not null default 0,
  delivery_area_es text,
  delivery_area_en text,
  address text,
  maps_query text,
  phone text,
  whatsapp text,
  instagram_url text not null default 'https://www.instagram.com/_kovacafe/',
  hours jsonb not null default '[]'::jsonb, -- [{ "day": 1, "open": "08:00", "close": "20:00" }]
  about_es text,
  about_en text,
  notification_email text,
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict do nothing;

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Payment application (called only by the server with the service role)
-- Idempotent: applying the same approved payment twice changes nothing.
-- Returns true when this call is the one that moved the order to "approved".
-- ---------------------------------------------------------------------------
create or replace function public.apply_payment(
  p_order_id uuid,
  p_payment_id text,
  p_status text,
  p_amount_cents int
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders%rowtype;
  newly_paid boolean := false;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'order % not found', p_order_id;
  end if;

  if p_status = 'approved' then
    if p_amount_cents <> o.total_cents then
      raise exception 'amount mismatch for order %: paid %, expected %', o.order_number, p_amount_cents, o.total_cents;
    end if;
    if o.payment_status <> 'approved' then
      update public.orders
        set payment_status = 'approved',
            mp_payment_id = p_payment_id,
            paid_at = now(),
            status = case when status = 'pending_payment' then 'received' else status end
        where id = p_order_id;
      insert into public.order_status_history (order_id, status) values (p_order_id, 'received');
      if o.discount_code is not null then
        update public.discount_codes set uses = uses + 1 where code = o.discount_code;
      end if;
      newly_paid := true;
    end if;
  elsif o.payment_status <> 'approved' or p_status in ('refunded', 'charged_back', 'cancelled') then
    update public.orders
      set payment_status = p_status,
          mp_payment_id = p_payment_id,
          status = case
            when p_status in ('refunded', 'charged_back') then 'cancelled'
            else status end
      where id = p_order_id;
  end if;

  return newly_paid;
end;
$$;
revoke all on function public.apply_payment(uuid, text, text, int) from public, anon, authenticated;
grant execute on function public.apply_payment(uuid, text, text, int) to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_sizes enable row level security;
alter table public.modifier_groups enable row level security;
alter table public.modifier_options enable row level security;
alter table public.product_modifier_groups enable row level security;
alter table public.discount_codes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.payment_events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.settings enable row level security;

-- Public read of the menu, gallery and business settings.
create policy "public read categories" on public.categories for select using (active or public.is_admin());
create policy "public read products" on public.products for select using (true);
create policy "public read sizes" on public.product_sizes for select using (true);
create policy "public read groups" on public.modifier_groups for select using (true);
create policy "public read options" on public.modifier_options for select using (true);
create policy "public read product groups" on public.product_modifier_groups for select using (true);
create policy "public read gallery" on public.gallery_items for select using (active or public.is_admin());
create policy "public read settings" on public.settings for select using (true);

-- Admin writes.
create policy "admin write categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write sizes" on public.product_sizes for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write groups" on public.modifier_groups for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write options" on public.modifier_options for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write product groups" on public.product_modifier_groups for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write gallery" on public.gallery_items for all using (public.is_admin()) with check (public.is_admin());
create policy "owner write settings" on public.settings for update using (public.is_owner()) with check (public.is_owner());
create policy "admin all discounts" on public.discount_codes for all using (public.is_admin()) with check (public.is_admin());

-- Orders: no anonymous access at all. Customers read their order through the
-- server (service role + public_token). Staff can read and update.
create policy "admin read orders" on public.orders for select using (public.is_admin());
create policy "admin update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "admin read items" on public.order_items for select using (public.is_admin());
create policy "admin read history" on public.order_status_history for select using (public.is_admin());
create policy "admin insert history" on public.order_status_history for insert with check (public.is_admin());
create policy "admin read payment events" on public.payment_events for select using (public.is_admin());
create policy "admin read self" on public.admin_users for select using (user_id = auth.uid() or public.is_owner());
create policy "owner manage admins" on public.admin_users for all using (public.is_owner()) with check (public.is_owner());

-- Staff may not change payment fields from the dashboard.
create or replace function public.guard_order_payment_fields()
returns trigger language plpgsql as $$
begin
  if auth.role() = 'authenticated' and (
       new.payment_status is distinct from old.payment_status
    or new.total_cents is distinct from old.total_cents
    or new.mp_payment_id is distinct from old.mp_payment_id
    or new.paid_at is distinct from old.paid_at) then
    raise exception 'payment fields can only be changed by the payment webhook';
  end if;
  return new;
end; $$;
create trigger orders_guard_payment before update on public.orders
  for each row execute function public.guard_order_payment_fields();

-- ---------------------------------------------------------------------------
-- Storage bucket for menu and gallery photos (public read, admin write)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "admin upload media" on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());
create policy "admin update media" on storage.objects for update
  using (bucket_id = 'media' and public.is_admin());
create policy "admin delete media" on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());
