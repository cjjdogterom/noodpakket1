-- GEGENEREERD door `npm run seed` uit src/data/catalog.ts. Niet met de hand bewerken.
-- Gegenereerd op 2026-11-30T22:26:35.553Z
begin;

-- Producten
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('water-pakje-500', 'Houdbaar drinkwater 0,5 L (5 jaar)', 'water', 'Steriel verpakt drinkwater, 5 jaar houdbaar.', 495, 9, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('jerrycan-10l', 'Opvouwbare jerrycan 10 L met kraantje', 'water', 'Plat op te bergen, met tapkraantje. Vul hem met kraanwater zodra een storing dreigt.', 1295, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('waterzuivering-tabletten', 'Waterzuiveringstabletten (10 st.)', 'water', 'Maakt helder water veilig om te drinken; 1 tablet per liter.', 395, 21, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('noodrantsoen-3600', 'Noodrantsoen 500 g (2.430 kcal)', 'voedsel', '9 compacte repen, 5 jaar houdbaar, zonder koken te eten.', 995, 9, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('maaltijd-gevriesdroogd', 'Gevriesdroogde maaltijd', 'voedsel', 'Warme maaltijd: alleen heet water toevoegen. 7 jaar houdbaar.', 1695, 9, 84, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('led-lantaarn', 'VARTA LED-lantaarn (360°, 150 lumen)', 'licht', 'Rondom licht, dimbaar, met haak en magneet. Werkt op 3 AA-batterijen (zitten in de batterijenset).', 1295, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('hoofdlamp-led', 'LED-hoofdlamp + batterijen', 'licht', 'Handen vrij, inclusief 2 sets AAA-batterijen.', 995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('kaarsen-aansteker', '100 waxinelichtjes + 5 aanstekers', 'licht', '100 langbranders (± 4 uur per stuk) en 5 aanstekers.', 995, 21, null, true, true, 'Gasaansteker (UN1057). Alleen Limited Quantity / vervoerderscontract.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('noodradio-slinger', 'Noodradio (slinger + zonne + USB)', 'communicatie', 'FM-radio (87,5–108 MHz) met slinger, zonnepaneel, lamp en USB-powerbank. CE-gekeurd.', 2995, 21, null, true, true, 'Ingebouwde Li-ion-accu (UN3481, in apparatuur). UN38.3-testrapport vereist.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('powerbank-10000', 'Powerbank 10.000 mAh', 'stroom', 'Laadt een telefoon 2–3 keer op. USB-C en USB-A.', 1995, 21, null, true, true, 'Li-ion-accu (UN3480). UN38.3-testrapport vereist.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('batterijen-set', 'Batterijen: 20× AA + 20× AAA', 'stroom', 'Alkaline, minimaal 7 jaar houdbaar.', 995, 21, 84, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('powerbank-solar-20000', 'Powerbank 20.000 mAh + zonnepaneel', 'stroom', 'Laadt een telefoon 4–5 keer op; het zonnepaneel laadt hem weer bij.', 3495, 21, null, true, true, 'Li-ion-accu (UN3480/UN3481). UN38.3-testrapport vereist.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('nooddeken', 'Reddingsdekens (3 stuks)', 'warmte', '3 thermische reddingsdekens van 160 × 210 cm.', 995, 21, null, false, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('fleece-deken', 'Fleecedeken', 'warmte', 'Warme, lichte deken (130 × 170 cm).', 995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('slaapzak', 'Slaapzak (comfort 0 °C)', 'warmte', 'Warme dekenslaapzak, ook te gebruiken als dekbed.', 8395, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('handwarmers', 'Handwarmers (5 paar)', 'warmte', 'Tot 8 uur warmte per paar.', 495, 21, 36, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('kooktoestel-cartouche', 'Mobiel gasstel (1 pit) in koffer', 'koken', 'Tafelkookstel op butaan-gascassettes (227 g), met piëzo-ontsteking, in een koffer.', 2495, 21, null, true, false, 'Gasstel zelf is geen gevaarlijke stof; de cassettes zitten apart in het pakket (product gascassettes-3).', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('gascassettes-3', '3 butaan-gascassettes (227 g)', 'koken', 'Standaard butaancassettes voor het mobiele gasstel. Eén cassette brandt ± 1,5 à 2 uur op vol vermogen.', 595, 21, null, true, true, 'Butaan-gascassettes (UN2037, gaspatronen). Alleen als Limited Quantity met een vervoerder die dit accepteert; niet per luchtvracht.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('waterketel', 'Fluitketel 1,5 L (ook voor gasstel)', 'koken', 'RVS-ketel, past op het gasstel en op elk fornuis.', 1995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('thermosfles', 'Thermosfles 1 L', 'koken', 'Houdt water 12 uur heet.', 1295, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('co-melder', 'Koolmonoxidemelder', 'koken', 'Waarschuwt bij gevaarlijke CO-waarden. Op batterijen.', 1995, 21, 120, true, true, 'CONTROLEREN: vaak een ingebouwde lithiumbatterij (UN3091). Navragen bij leverancier; is het alkaline, dan de vlag uitzetten in /admin/voorraad.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('brandblusdeken', 'Blusdeken 180 × 120 cm', 'koken', 'Dooft een kleine brand in de keuken of een pan met vet.', 2495, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('ehbo-compact', 'EHBO-set', 'ehbo', 'Pleisters, verband, gaasjes, schaar, handschoenen.', 995, 21, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('noodtoilet-zakken', 'Noodtoiletzakken met absorbeerpoeder (5 st.)', 'hygiene', 'Past op je eigen toiletpot.', 895, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('hygiene-set', 'Hygiëneset (handgel, doekjes, vuilniszakken)', 'hygiene', 'Basishygiëne zonder stromend water.', 795, 21, 36, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('multitool-ducttape', 'Ducttape (25 m)', 'gereedschap', 'Sterke tape voor noodreparaties.', 295, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('documentenmap', 'Waterdichte documentenmap + geldenvelop', 'documenten', 'Voor kopieën van ID, polissen en contant geld.', 895, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('tas-noodpakket', 'Stevige opbergtas', 'verpakking', 'Alles bij elkaar, op één plek in huis.', 0, 21, null, false, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
update public.products set active = false where id not in ('water-pakje-500', 'jerrycan-10l', 'waterzuivering-tabletten', 'noodrantsoen-3600', 'maaltijd-gevriesdroogd', 'led-lantaarn', 'hoofdlamp-led', 'kaarsen-aansteker', 'noodradio-slinger', 'powerbank-10000', 'batterijen-set', 'powerbank-solar-20000', 'nooddeken', 'fleece-deken', 'slaapzak', 'handwarmers', 'kooktoestel-cartouche', 'gascassettes-3', 'waterketel', 'thermosfles', 'co-melder', 'brandblusdeken', 'ehbo-compact', 'noodtoilet-zakken', 'hygiene-set', 'multitool-ducttape', 'documentenmap', 'tas-noodpakket');

-- Het ene noodpakket (bundles-rij 'noodpakket'; migratie 20261130000002_package.sql)
insert into public.bundles (slug, name, subtitle, persons, price_cents, per_person_price_cents, min_persons, max_persons, default_persons, highlight, active)
values ('noodpakket', 'Noodpakket thuis', 'Het noodpakket voor als stroom en gas wegvallen: koken, licht, warmte, radio en opladen.', '1-1 personen', 11495, 0, 1, 1, 1, true, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, per_person_price_cents = excluded.per_person_price_cents,
  min_persons = excluded.min_persons, max_persons = excluded.max_persons, default_persons = excluded.default_persons,
  highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'noodpakket';
insert into public.bundle_items (bundle_slug, product_id, quantity, per_person, per_household) values
  ('noodpakket', 'jerrycan-10l', 1, 0, 1),
  ('noodpakket', 'waterzuivering-tabletten', 1, 0, 1),
  ('noodpakket', 'kooktoestel-cartouche', 1, 0, 1),
  ('noodpakket', 'gascassettes-3', 1, 0, 1),
  ('noodpakket', 'noodradio-slinger', 1, 0, 1),
  ('noodpakket', 'powerbank-10000', 1, 0, 1),
  ('noodpakket', 'batterijen-set', 1, 0, 1),
  ('noodpakket', 'led-lantaarn', 1, 0, 1),
  ('noodpakket', 'hoofdlamp-led', 1, 0, 1),
  ('noodpakket', 'kaarsen-aansteker', 1, 0, 1),
  ('noodpakket', 'fleece-deken', 2, 0, 2),
  ('noodpakket', 'nooddeken', 1, 0, 1);

-- Vervallen bundels (basis/lite/pro/max) en alle add-ons: inactief, niet verwijderen (oude orders verwijzen ernaar).
update public.bundles set active = false where slug <> 'noodpakket';
update public.add_ons set active = false;

-- Abonnementen
insert into public.subscription_plans (id, name, price_cents, interval, vat_rate, active)
values ('altijd-vers-maand', 'Altijd vers (maandelijks)', 399, '1 month', 21, true)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, interval = excluded.interval, active = true;
insert into public.subscription_plans (id, name, price_cents, interval, vat_rate, active)
values ('altijd-vers-jaar', 'Altijd vers (jaarlijks)', 3900, '12 months', 21, true)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, interval = excluded.interval, active = true;

commit;
