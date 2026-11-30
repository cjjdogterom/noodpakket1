-- Eén noodpakket (opzet 30-11-2026): de klant kiest het aantal personen, inhoud en prijs schalen mee.
-- Alleen ADDITIEF: nieuwe, optionele kolommen. Bestaande rijen (oude bundels basis/lite/pro/max en
-- add-ons) blijven staan; de seed zet ze op active = false. Niets wordt verwijderd.
--
-- Het pakket is één rij in public.bundles met slug 'noodpakket':
--   price_cents             = prijs incl. btw voor 1 persoon (PackageDef.basePriceCents)
--   per_person_price_cents  = prijs incl. btw per extra persoon vanaf de 2e (PackageDef.perPersonPriceCents)
--   min/max/default_persons = keuzebereik van het aantal personen
-- De inhoud staat in public.bundle_items met per_person en per_household:
--   aantal bij n personen = per_household + per_person × n
--   quantity               = het aantal bij 1 persoon (per_household + per_person), zodat de bestaande
--                            kolom (check quantity > 0) gevuld en leesbaar blijft.
--
-- De checkout heeft deze migratie NIET nodig: prijzen en inhoud komen uit src/data/package.json en
-- orderregels gebruiken het bestaande schema (line_type 'bundle', ref_id 'noodpakket').
-- Alleen de seed (supabase/seed.sql) schrijft in deze kolommen.

alter table public.bundles
  add column if not exists per_person_price_cents integer check (per_person_price_cents is null or per_person_price_cents >= 0),
  add column if not exists min_persons smallint check (min_persons is null or min_persons >= 1),
  add column if not exists max_persons smallint check (max_persons is null or max_persons >= 1),
  add column if not exists default_persons smallint check (default_persons is null or default_persons >= 1);

alter table public.bundles
  add constraint bundles_persons_range_chk check (
    min_persons is null or max_persons is null or (
      min_persons <= max_persons
      and (default_persons is null or default_persons between min_persons and max_persons)
    )
  );

alter table public.bundle_items
  add column if not exists per_person integer not null default 0 check (per_person >= 0),
  add column if not exists per_household integer not null default 0 check (per_household >= 0);

comment on column public.bundles.price_cents is
  'Prijs incl. btw. Bij het schaalbare pakket (noodpakket): prijs voor 1 persoon.';
comment on column public.bundles.per_person_price_cents is
  'Alleen schaalbaar pakket: prijs incl. btw per extra persoon (vanaf de 2e). Null bij oude vaste bundels.';
comment on column public.bundle_items.per_person is
  'Aantal per persoon (× aantal personen). Aantal bij n personen = per_household + per_person × n.';
comment on column public.bundle_items.per_household is
  'Vast aantal per huishouden, ongeacht het aantal personen.';
comment on column public.bundle_items.quantity is
  'Vaste bundels: aantal per pakket. Schaalbaar pakket: aantal bij 1 persoon (per_household + per_person).';
comment on column public.order_items.ref_id is
  'line_type bundle: ''noodpakket'' (of een oude bundel-slug); product: product-id; subscription: plan-id; addon: oude add-on-id.';
