-- GEGENEREERD door `npm run seed` uit src/data/catalog.ts. Niet met de hand bewerken.
-- Gegenereerd op 2026-11-30T19:24:32.857Z
begin;

-- Producten
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('water-pakje-500', 'Houdbaar drinkwater 0,5 L (5 jaar)', 'water', 'Steriel verpakt drinkwater, 5 jaar houdbaar.', 249, 9, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('jerrycan-10l', 'Opvouwbare jerrycan 10 L met kraantje', 'water', 'Plat op te bergen, met tapkraantje. Vul hem met kraanwater zodra een storing dreigt.', 595, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('waterzuivering-tabletten', 'Waterzuiveringstabletten (10 st.)', 'water', 'Maakt helder water veilig om te drinken; 1 tablet per liter.', 395, 21, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('noodrantsoen-3600', 'Noodrantsoen 500 g (2.430 kcal)', 'voedsel', '9 compacte repen, 5 jaar houdbaar, zonder koken te eten.', 795, 9, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('maaltijd-gevriesdroogd', 'Gevriesdroogde maaltijd', 'voedsel', 'Warme maaltijd: alleen heet water toevoegen. 7 jaar houdbaar.', 1095, 9, 84, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('led-lantaarn', 'LED-lantaarn voor binnen', 'licht', 'Verlicht een hele kamer, op batterijen, tot 40 uur.', 995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('hoofdlamp-led', 'LED-hoofdlamp + batterijen', 'licht', 'Handen vrij, inclusief 2 sets AAA-batterijen.', 995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('kaarsen-aansteker', '10 waxinelichtjes + aansteker', 'licht', 'Langbranders en een aansteker.', 595, 21, null, true, true, 'Gasaansteker (UN1057). Alleen Limited Quantity / vervoerderscontract.', true)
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
values ('batterijen-set', 'Batterijen-set (12× AA + 12× AAA)', 'stroom', 'Alkaline, minimaal 7 jaar houdbaar.', 1295, 21, 84, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('powerbank-solar-20000', 'Powerbank 20.000 mAh + zonnepaneel', 'stroom', 'Laadt een telefoon 4–5 keer op; het zonnepaneel laadt hem weer bij.', 3495, 21, null, true, true, 'Li-ion-accu (UN3480/UN3481). UN38.3-testrapport vereist.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('zonnepaneel-60w', 'Opvouwbaar zonnepaneel 60 W', 'stroom', 'Laadt een powerstation of meerdere telefoons tegelijk op, ook bij bewolking (langzamer).', 9995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('powerstation-300', 'Powerstation 300 Wh met stopcontact', 'stroom', 'Draagbare accu met 230V-stopcontact, USB en 12V. Op te laden via het zonnepaneel.', 29995, 21, null, true, true, 'Grote Li-ion-accu (ca. 300 Wh, > 100 Wh): waarschijnlijk UN3480/UN3481 volledig gereguleerd (klasse 9). Vervoerder moet bevestigen of en hoe hij dit vervoert. UN38.3-testrapport en MSDS vereist.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('nooddeken', 'Nooddeken (thermisch)', 'warmte', 'Houdt tot 90% van je lichaamswarmte vast.', 295, 21, null, false, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('fleece-deken', 'Fleecedeken', 'warmte', 'Warme, lichte deken (130 × 170 cm).', 995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('slaapzak', 'Slaapzak (comfort 0 °C)', 'warmte', 'Warme dekenslaapzak, ook te gebruiken als dekbed.', 3995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('handwarmers', 'Handwarmers (5 paar)', 'warmte', 'Tot 8 uur warmte per paar.', 695, 21, 36, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('kooktoestel-cartouche', 'Mobiel gasstel (1 pit) in koffer', 'koken', 'Tafelkookstel op butaan-gascassettes, met piëzo-ontsteking. Gascassettes niet meegeleverd vanwege verzendregels; ze zijn overal te koop (supermarkt, Action, bouwmarkt).', 2495, 21, null, true, false, 'Gascassettes niet meesturen (gasstel wordt zonder cassettes geleverd).', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('waterketel', 'Fluitketel 1,5 L (ook voor gasstel)', 'koken', 'RVS-ketel, past op het gasstel en op elk fornuis.', 1295, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('thermosfles', 'Thermosfles 1 L', 'koken', 'Houdt water 12 uur heet.', 1495, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('co-melder', 'Koolmonoxidemelder', 'koken', 'Waarschuwt bij gevaarlijke CO-waarden. Op batterijen.', 1995, 21, 120, true, true, 'CONTROLEREN: vaak een ingebouwde lithiumbatterij (UN3091). Navragen bij leverancier; is het alkaline, dan de vlag uitzetten in /admin/voorraad.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('brandblusdeken', 'Blusdeken 120 × 120 cm', 'koken', 'Dooft een kleine brand in de keuken of een pan met vet.', 1495, 21, null, true, false, null, true)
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
values ('multitool-ducttape', 'Ducttape (25 m)', 'gereedschap', 'Sterke tape voor noodreparaties.', 495, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('documentenmap', 'Waterdichte documentenmap + geldenvelop', 'documenten', 'Voor kopieën van ID, polissen en contant geld.', 695, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('tas-noodpakket', 'Stevige opbergtas', 'verpakking', 'Alles bij elkaar, op één plek in huis.', 0, 21, null, false, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
update public.products set active = false where id not in ('water-pakje-500', 'jerrycan-10l', 'waterzuivering-tabletten', 'noodrantsoen-3600', 'maaltijd-gevriesdroogd', 'led-lantaarn', 'hoofdlamp-led', 'kaarsen-aansteker', 'noodradio-slinger', 'powerbank-10000', 'batterijen-set', 'powerbank-solar-20000', 'zonnepaneel-60w', 'powerstation-300', 'nooddeken', 'fleece-deken', 'slaapzak', 'handwarmers', 'kooktoestel-cartouche', 'waterketel', 'thermosfles', 'co-melder', 'brandblusdeken', 'ehbo-compact', 'noodtoilet-zakken', 'hygiene-set', 'multitool-ducttape', 'documentenmap', 'tas-noodpakket');

-- Pakketten
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('basis', 'Basis', 'Het overheidsadvies voor thuis zonder stroom: water, eten, licht, radio, een powerbank en de dingen die je vergeet.', '2 personen · 72 uur', 9995, false, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'basis';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('basis', 'water-pakje-500', 6),
  ('basis', 'jerrycan-10l', 1),
  ('basis', 'waterzuivering-tabletten', 1),
  ('basis', 'noodrantsoen-3600', 4),
  ('basis', 'noodradio-slinger', 1),
  ('basis', 'powerbank-10000', 1),
  ('basis', 'led-lantaarn', 1),
  ('basis', 'kaarsen-aansteker', 1),
  ('basis', 'nooddeken', 2),
  ('basis', 'ehbo-compact', 1),
  ('basis', 'noodtoilet-zakken', 1),
  ('basis', 'documentenmap', 1),
  ('basis', 'tas-noodpakket', 1);
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('lite', 'Lite', 'Basis plus koken zonder gas: een mobiel gasstel, warme maaltijden, een CO-melder, hoofdlampen en reservebatterijen.', '2 personen · 72 uur', 18995, false, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'lite';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('lite', 'water-pakje-500', 12),
  ('lite', 'jerrycan-10l', 1),
  ('lite', 'waterzuivering-tabletten', 1),
  ('lite', 'noodrantsoen-3600', 6),
  ('lite', 'noodradio-slinger', 1),
  ('lite', 'powerbank-10000', 1),
  ('lite', 'led-lantaarn', 1),
  ('lite', 'kaarsen-aansteker', 1),
  ('lite', 'nooddeken', 2),
  ('lite', 'ehbo-compact', 1),
  ('lite', 'noodtoilet-zakken', 2),
  ('lite', 'documentenmap', 1),
  ('lite', 'tas-noodpakket', 1),
  ('lite', 'kooktoestel-cartouche', 1),
  ('lite', 'waterketel', 1),
  ('lite', 'co-melder', 1),
  ('lite', 'maaltijd-gevriesdroogd', 2),
  ('lite', 'hoofdlamp-led', 2),
  ('lite', 'batterijen-set', 1),
  ('lite', 'fleece-deken', 1),
  ('lite', 'hygiene-set', 1),
  ('lite', 'multitool-ducttape', 1);
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('pro', 'Pro', 'Lite plus langer volhouden: een solar-powerbank, meer warme maaltijden, een thermosfles en extra warmte en licht.', '2 personen · 72 uur', 29995, true, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'pro';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('pro', 'water-pakje-500', 18),
  ('pro', 'jerrycan-10l', 2),
  ('pro', 'waterzuivering-tabletten', 1),
  ('pro', 'noodrantsoen-3600', 6),
  ('pro', 'noodradio-slinger', 1),
  ('pro', 'powerbank-10000', 1),
  ('pro', 'led-lantaarn', 2),
  ('pro', 'kaarsen-aansteker', 1),
  ('pro', 'nooddeken', 2),
  ('pro', 'ehbo-compact', 1),
  ('pro', 'noodtoilet-zakken', 2),
  ('pro', 'documentenmap', 1),
  ('pro', 'tas-noodpakket', 1),
  ('pro', 'kooktoestel-cartouche', 1),
  ('pro', 'waterketel', 1),
  ('pro', 'co-melder', 1),
  ('pro', 'maaltijd-gevriesdroogd', 6),
  ('pro', 'hoofdlamp-led', 2),
  ('pro', 'batterijen-set', 1),
  ('pro', 'fleece-deken', 2),
  ('pro', 'hygiene-set', 1),
  ('pro', 'multitool-ducttape', 1),
  ('pro', 'powerbank-solar-20000', 1),
  ('pro', 'thermosfles', 1),
  ('pro', 'handwarmers', 1);
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('max', 'Max', 'Pro plus je eigen stroom: een powerstation met stopcontact en zonnepaneel, slaapzakken en een blusdeken.', '2 personen · 72 uur', 79995, false, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'max';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('max', 'water-pakje-500', 24),
  ('max', 'jerrycan-10l', 2),
  ('max', 'waterzuivering-tabletten', 1),
  ('max', 'noodrantsoen-3600', 8),
  ('max', 'noodradio-slinger', 1),
  ('max', 'powerbank-10000', 1),
  ('max', 'led-lantaarn', 2),
  ('max', 'kaarsen-aansteker', 1),
  ('max', 'nooddeken', 2),
  ('max', 'ehbo-compact', 2),
  ('max', 'noodtoilet-zakken', 3),
  ('max', 'documentenmap', 1),
  ('max', 'tas-noodpakket', 1),
  ('max', 'kooktoestel-cartouche', 1),
  ('max', 'waterketel', 1),
  ('max', 'co-melder', 1),
  ('max', 'maaltijd-gevriesdroogd', 10),
  ('max', 'hoofdlamp-led', 2),
  ('max', 'batterijen-set', 1),
  ('max', 'fleece-deken', 2),
  ('max', 'hygiene-set', 2),
  ('max', 'multitool-ducttape', 1),
  ('max', 'powerbank-solar-20000', 1),
  ('max', 'thermosfles', 1),
  ('max', 'handwarmers', 2),
  ('max', 'powerstation-300', 1),
  ('max', 'zonnepaneel-60w', 1),
  ('max', 'slaapzak', 2),
  ('max', 'brandblusdeken', 1);
update public.bundles set active = false where slug not in ('basis', 'lite', 'pro', 'max');

-- Add-ons
insert into public.add_ons (id, name, description, price_cents, vat_rate, active)
values ('extra-persoon', 'Extra persoon', 'Water (3 L), 2 noodrantsoenen en een nooddeken voor nog één persoon.', 2995, 9, true)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, active = true;
delete from public.add_on_items where add_on_id = 'extra-persoon';
insert into public.add_on_items (add_on_id, product_id, quantity) values ('extra-persoon', 'water-pakje-500', 6), ('extra-persoon', 'noodrantsoen-3600', 2), ('extra-persoon', 'nooddeken', 1);
insert into public.add_ons (id, name, description, price_cents, vat_rate, active)
values ('module-huisdier', 'Huisdier-module', 'Voer voor 3 dagen, opvouwbare waterbak en een extra deken.', 1900, 21, true)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, active = true;
delete from public.add_on_items where add_on_id = 'module-huisdier';
insert into public.add_ons (id, name, description, price_cents, vat_rate, active)
values ('module-baby', 'Baby/peuter-module', 'Luiers, doekjes en een houdbaar voedingspakket.', 2900, 21, true)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, active = true;
delete from public.add_on_items where add_on_id = 'module-baby';
insert into public.add_ons (id, name, description, price_cents, vat_rate, active)
values ('medicijn-organizer', 'Medicijn-organizer + noodkaart', 'Voor je eigen medicijnen voor 3 dagen.', 900, 21, true)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, active = true;
delete from public.add_on_items where add_on_id = 'medicijn-organizer';
update public.add_ons set active = false where id not in ('extra-persoon', 'module-huisdier', 'module-baby', 'medicijn-organizer');

-- Abonnementen
insert into public.subscription_plans (id, name, price_cents, interval, vat_rate, active)
values ('altijd-vers-maand', 'Altijd vers (maandelijks)', 399, '1 month', 21, true)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, interval = excluded.interval, active = true;
insert into public.subscription_plans (id, name, price_cents, interval, vat_rate, active)
values ('altijd-vers-jaar', 'Altijd vers (jaarlijks)', 3900, '12 months', 21, true)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, interval = excluded.interval, active = true;

commit;
