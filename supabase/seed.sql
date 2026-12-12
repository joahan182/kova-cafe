-- KOVA CAFÉ — menu taken from the official menu post on @_kovacafe (October 9).
-- Prices in centavos (MXN). Descriptions are intentionally empty: add the real
-- ones from the admin dashboard (Menú → Editar).

insert into public.categories (slug, name_es, name_en, sort) values
  ('lattes', 'Lattes', 'Lattes', 1)
on conflict (slug) do nothing;

with c as (select id from public.categories where slug = 'lattes')
insert into public.products (category_id, slug, name, image_url, featured, sort)
select c.id, v.slug, v.name, v.image_url, v.featured, v.sort from c, (values
  ('biscoff',              'Biscoff',              '/images/feed/biscoff-especialidad.jpg', true,  1),
  ('bombon-tostado',       'Bombón Tostado',       '/images/feed/bombon-tostado.jpg',       true,  2),
  ('vainilla',             'Vainilla',             null,                                    false, 3),
  ('brown-sugar-cinnamon', 'Brown Sugar Cinnamon', null,                                    false, 4),
  ('cinnamon-toast-crunch','Cinnamon Toast Crunch',null,                                    false, 5),
  ('duvalin',              'Duvalin',              null,                                    false, 6),
  ('cocoa-puffs',          'Cocoa Puffs',          '/images/feed/latte-cocoa-puffs.jpg',    true,  7),
  ('caramel-creme',        'Caramel Créme',        null,                                    false, 8),
  ('pumpkin',              'Pumpkin',              null,                                    false, 9)
) as v(slug, name, image_url, featured, sort)
on conflict (slug) do nothing;

-- Sizes: 12 oz / 16 oz
insert into public.product_sizes (product_id, label, price_cents, sort)
select p.id, s.label, s.price, s.sort
from public.products p
join (values
  ('biscoff', '12 oz', 6500, 1), ('biscoff', '16 oz', 8000, 2),
  ('bombon-tostado', '12 oz', 6500, 1), ('bombon-tostado', '16 oz', 8000, 2),
  ('vainilla', '12 oz', 6000, 1), ('vainilla', '16 oz', 7000, 2),
  ('brown-sugar-cinnamon', '12 oz', 6000, 1), ('brown-sugar-cinnamon', '16 oz', 7000, 2),
  ('cinnamon-toast-crunch', '12 oz', 6500, 1), ('cinnamon-toast-crunch', '16 oz', 8000, 2),
  ('duvalin', '12 oz', 6000, 1), ('duvalin', '16 oz', 7000, 2),
  ('cocoa-puffs', '12 oz', 6500, 1), ('cocoa-puffs', '16 oz', 8000, 2),
  ('caramel-creme', '12 oz', 6000, 1), ('caramel-creme', '16 oz', 7000, 2),
  ('pumpkin', '12 oz', 6000, 1), ('pumpkin', '16 oz', 7000, 2)
) as s(slug, label, price, sort) on s.slug = p.slug
where not exists (select 1 from public.product_sizes ps where ps.product_id = p.id);

-- "Todas nuestras bebidas llevan cold foam": flavour choice, no extra charge.
insert into public.modifier_groups (slug, name_es, name_en, required, max_select, sort) values
  ('cold-foam', 'Cold foam', 'Cold foam', true, 1, 1),
  ('extra-shot', 'Extra shot', 'Extra shot', false, 1, 2)
on conflict (slug) do nothing;

insert into public.modifier_options (group_id, name_es, name_en, price_cents, sort)
select g.id, o.name_es, o.name_en, o.price, o.sort
from public.modifier_groups g
join (values
  ('cold-foam', 'Vanilla', 'Vanilla', 0, 1),
  ('cold-foam', 'Caramelo', 'Caramel', 0, 2),
  ('cold-foam', 'Biscoff', 'Biscoff', 0, 3),
  ('cold-foam', 'Banana', 'Banana', 0, 4),
  ('extra-shot', 'Extra shot de espresso', 'Extra espresso shot', 1000, 1)
) as o(gslug, name_es, name_en, price, sort) on o.gslug = g.slug
where not exists (select 1 from public.modifier_options mo where mo.group_id = g.id);

insert into public.product_modifier_groups (product_id, group_id)
select p.id, g.id from public.products p cross join public.modifier_groups g
on conflict do nothing;

insert into public.gallery_items (image_url, alt_es, alt_en, collection, sort) values
  ('/images/feed/latte-otono.jpg', 'Latte de temporada de otoño con galleta y cold foam', 'Autumn seasonal latte with cookie and cold foam', 'temporada', 1),
  ('/images/feed/biscoff-especialidad.jpg', 'Latte Biscoff, especialidad de la casa', 'Biscoff latte, house specialty', 'cafe', 2),
  ('/images/feed/bombon-tostado.jpg', 'Latte Bombón Tostado', 'Bombón Tostado latte', 'cafe', 3),
  ('/images/feed/latte-cocoa-puffs.jpg', 'Latte con cereal de chocolate y cold foam', 'Latte topped with chocolate cereal and cold foam', 'cafe', 4),
  ('/images/feed/combo-galletas.jpg', 'Lattes Cinnamon Toast y Bombón Tostado con galletas', 'Cinnamon Toast and Bombón Tostado lattes with cookies', 'cafe', 5),
  ('/images/feed/dos-tamanos.jpg', 'Vasos KOVA de 12 oz y 16 oz', 'KOVA 12 oz and 16 oz cups', 'novedades', 6),
  ('/images/feed/proximamente-donas.jpg', 'Próximamente en KOVA: donas', 'Coming soon to KOVA: donuts', 'novedades', 7),
  ('/images/feed/menu-completo.jpg', 'Menú KOVA', 'KOVA menu', 'novedades', 8)
on conflict do nothing;

-- Business information provided by KOVA (December 2026).
update public.settings set
  pickup_enabled = true,
  delivery_enabled = false, -- delivery is quoted by phone/Instagram (varies by location and order size)
  delivery_area_es = 'El costo de entrega a domicilio varía según la ubicación y el tamaño del pedido. Cotiza por teléfono o por Instagram.',
  address = 'Calle Lago de Garda 1215, Jardines del Lago, Mexicali, B.C.',
  maps_query = 'Calle Lago de Garda 1215, Jardines del Lago, Mexicali, Baja California, México',
  phone = '+52 442 409 9947'
where id = 1;
