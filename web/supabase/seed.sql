-- GEGENEREERD door `npm run seed` uit src/data/catalog.ts. Niet met de hand bewerken.
-- Gegenereerd op 2026-11-30T18:37:26.731Z
begin;

-- Producten
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('noodradio-slinger', 'Noodradio (slinger + zonne + USB)', 'communicatie', 'FM-radio (87,5–108 MHz) met slinger, zonnepaneel, lamp en USB-powerbank. CE-gekeurd.', 2995, 21, null, true, true, 'Ingebouwde Li-ion-accu (UN3481, in apparatuur). UN38.3-testrapport vereist.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('water-pakje-500', 'Houdbaar drinkwater 0,5 L (5 jaar)', 'water', 'Steriel verpakt drinkwater, 5 jaar houdbaar.', 249, 9, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('waterzuivering-tabletten', 'Waterzuiveringstabletten (50 st.)', 'water', 'Maakt helder water veilig om te drinken.', 895, 21, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('noodrantsoen-3600', 'Noodrantsoen 500 g (2.430 kcal)', 'voedsel', '9 compacte repen, 5 jaar houdbaar, zonder koken te eten.', 795, 9, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('maaltijd-gevriesdroogd', 'Gevriesdroogde maaltijd', 'voedsel', 'Warme maaltijd: alleen heet water toevoegen.', 1095, 9, 84, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('hoofdlamp-led', 'LED-hoofdlamp + batterijen', 'licht', 'Handen vrij, inclusief 2 sets AAA-batterijen.', 995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('kaarsen-aansteker', '10 waxinelichtjes + stormaansteker', 'licht', 'Langbranders en een aansteker die tegen wind kan.', 595, 21, null, true, true, 'Gasaansteker (UN1057). Alleen Limited Quantity / vervoerderscontract.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('powerbank-solar-20000', 'Powerbank 20.000 mAh met zonnepaneel', 'stroom', 'Laadt je telefoon 4–5 keer op en kan bijladen met zonlicht.', 3495, 21, null, true, true, 'Li-ion-accu (UN3480/UN3481). UN38.3-testrapport vereist.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('ehbo-compact', 'EHBO-set compact', 'ehbo', 'Pleisters, verband, gaasjes, schaar, handschoenen.', 995, 21, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('ehbo-gezin', 'EHBO-set gezin', 'ehbo', 'Uitgebreide set voor 4 personen.', 2495, 21, 60, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('nooddeken', 'Nooddeken (thermisch)', 'warmte', 'Houdt tot 90% van je lichaamswarmte vast.', 295, 21, null, false, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('handwarmers', 'Handwarmers (5 paar)', 'warmte', 'Tot 8 uur warmte per paar.', 695, 21, 36, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('kooktoestel-cartouche', 'Compacte gasbrander + windscherm', 'koken', 'Opvouwbare brander voor standaard schroefcartouches. Cartouche niet meegeleverd vanwege verzendregels; verkrijgbaar bij bouwmarkt of outdoorwinkel.', 1995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('waterfilter', 'Waterfilter (persoonlijk)', 'water', 'Filtert tot 1.500 liter.', 1995, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('fluitje', 'Noodfluitje', 'gereedschap', 'Hoorbaar tot op 1 km.', 195, 21, null, false, false, null, true)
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
values ('multitool-ducttape', 'Multitool + ducttape', 'gereedschap', 'Voor kleine reparaties.', 1295, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('documentenmap', 'Waterdichte documentenmap + geldenvelop', 'documenten', 'Voor kopieën van ID, polissen en contant geld.', 695, 21, null, true, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('co-melder', 'Koolmonoxidemelder', 'koken', 'Waarschuwt bij gevaarlijke CO-waarden.', 1995, 21, 120, true, true, 'Vermoedelijk ingebouwde lithiumbatterij (UN3091). Controleer bij leverancier.', true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values ('tas-noodpakket', 'Stevige opbergtas', 'verpakking', 'Waterafstotend en met handvatten.', 0, 21, null, false, false, null, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;
update public.products set active = false where id not in ('noodradio-slinger', 'water-pakje-500', 'waterzuivering-tabletten', 'noodrantsoen-3600', 'maaltijd-gevriesdroogd', 'hoofdlamp-led', 'kaarsen-aansteker', 'powerbank-solar-20000', 'ehbo-compact', 'ehbo-gezin', 'nooddeken', 'handwarmers', 'kooktoestel-cartouche', 'waterfilter', 'fluitje', 'noodtoilet-zakken', 'hygiene-set', 'multitool-ducttape', 'documentenmap', 'co-melder', 'tas-noodpakket');

-- Pakketten
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('basis-72', 'Basis 72', 'Alles wat de overheid adviseert, voor één persoon.', '1 persoon', 8995, false, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'basis-72';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('basis-72', 'noodradio-slinger', 1),
  ('basis-72', 'water-pakje-500', 6),
  ('basis-72', 'waterzuivering-tabletten', 1),
  ('basis-72', 'noodrantsoen-3600', 3),
  ('basis-72', 'hoofdlamp-led', 1),
  ('basis-72', 'kaarsen-aansteker', 1),
  ('basis-72', 'ehbo-compact', 1),
  ('basis-72', 'nooddeken', 1),
  ('basis-72', 'fluitje', 1),
  ('basis-72', 'noodtoilet-zakken', 1),
  ('basis-72', 'documentenmap', 1),
  ('basis-72', 'tas-noodpakket', 1);
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('gezin-72', 'Gezin 72', 'Voor het hele huishouden, 72 uur lang.', '2–4 personen', 18995, true, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'gezin-72';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('gezin-72', 'noodradio-slinger', 1),
  ('gezin-72', 'water-pakje-500', 18),
  ('gezin-72', 'waterzuivering-tabletten', 1),
  ('gezin-72', 'noodrantsoen-3600', 9),
  ('gezin-72', 'hoofdlamp-led', 2),
  ('gezin-72', 'kaarsen-aansteker', 2),
  ('gezin-72', 'ehbo-gezin', 1),
  ('gezin-72', 'nooddeken', 4),
  ('gezin-72', 'fluitje', 2),
  ('gezin-72', 'noodtoilet-zakken', 2),
  ('gezin-72', 'hygiene-set', 1),
  ('gezin-72', 'multitool-ducttape', 1),
  ('gezin-72', 'documentenmap', 1),
  ('gezin-72', 'tas-noodpakket', 1);
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('zonder-stroom-gas', 'Zonder stroom & gas', 'Koken, warm blijven en opladen als alles uitvalt.', '1–2 personen', 13995, false, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'zonder-stroom-gas';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('zonder-stroom-gas', 'noodradio-slinger', 1),
  ('zonder-stroom-gas', 'water-pakje-500', 6),
  ('zonder-stroom-gas', 'waterfilter', 1),
  ('zonder-stroom-gas', 'noodrantsoen-3600', 2),
  ('zonder-stroom-gas', 'maaltijd-gevriesdroogd', 2),
  ('zonder-stroom-gas', 'hoofdlamp-led', 1),
  ('zonder-stroom-gas', 'kaarsen-aansteker', 1),
  ('zonder-stroom-gas', 'powerbank-solar-20000', 1),
  ('zonder-stroom-gas', 'kooktoestel-cartouche', 1),
  ('zonder-stroom-gas', 'ehbo-compact', 1),
  ('zonder-stroom-gas', 'nooddeken', 2),
  ('zonder-stroom-gas', 'handwarmers', 1),
  ('zonder-stroom-gas', 'noodtoilet-zakken', 1),
  ('zonder-stroom-gas', 'documentenmap', 1),
  ('zonder-stroom-gas', 'tas-noodpakket', 1);
insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values ('thuisblijf-7-dagen', 'Thuisblijf 7 dagen', 'Voor wie verder wil kijken dan 72 uur.', '2 personen', 29995, false, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;
delete from public.bundle_items where bundle_slug = 'thuisblijf-7-dagen';
insert into public.bundle_items (bundle_slug, product_id, quantity) values
  ('thuisblijf-7-dagen', 'noodradio-slinger', 1),
  ('thuisblijf-7-dagen', 'water-pakje-500', 12),
  ('thuisblijf-7-dagen', 'waterfilter', 1),
  ('thuisblijf-7-dagen', 'noodrantsoen-3600', 10),
  ('thuisblijf-7-dagen', 'maaltijd-gevriesdroogd', 6),
  ('thuisblijf-7-dagen', 'hoofdlamp-led', 2),
  ('thuisblijf-7-dagen', 'kaarsen-aansteker', 2),
  ('thuisblijf-7-dagen', 'powerbank-solar-20000', 1),
  ('thuisblijf-7-dagen', 'kooktoestel-cartouche', 1),
  ('thuisblijf-7-dagen', 'co-melder', 1),
  ('thuisblijf-7-dagen', 'ehbo-gezin', 1),
  ('thuisblijf-7-dagen', 'nooddeken', 2),
  ('thuisblijf-7-dagen', 'handwarmers', 2),
  ('thuisblijf-7-dagen', 'noodtoilet-zakken', 3),
  ('thuisblijf-7-dagen', 'hygiene-set', 2),
  ('thuisblijf-7-dagen', 'multitool-ducttape', 1),
  ('thuisblijf-7-dagen', 'documentenmap', 1),
  ('thuisblijf-7-dagen', 'tas-noodpakket', 1);
update public.bundles set active = false where slug not in ('basis-72', 'gezin-72', 'zonder-stroom-gas', 'thuisblijf-7-dagen');

-- Add-ons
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
insert into public.add_ons (id, name, description, price_cents, vat_rate, active)
values ('extra-water-6l', 'Extra water 3 liter', '6 pakjes van 0,5 L, 5 jaar houdbaar.', 1495, 9, true)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, active = true;
delete from public.add_on_items where add_on_id = 'extra-water-6l';
insert into public.add_on_items (add_on_id, product_id, quantity) values ('extra-water-6l', 'water-pakje-500', 12);
insert into public.add_ons (id, name, description, price_cents, vat_rate, active)
values ('co-melder', 'Koolmonoxidemelder', 'Aanrader bij het pakket Zonder stroom & gas.', 1900, 21, true)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, active = true;
delete from public.add_on_items where add_on_id = 'co-melder';
insert into public.add_on_items (add_on_id, product_id, quantity) values ('co-melder', 'co-melder', 1);
update public.add_ons set active = false where id not in ('module-huisdier', 'module-baby', 'medicijn-organizer', 'extra-water-6l', 'co-melder');

-- Abonnementen
insert into public.subscription_plans (id, name, price_cents, interval, vat_rate, active)
values ('altijd-vers-maand', 'Altijd vers (maandelijks)', 399, '1 month', 21, true)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, interval = excluded.interval, active = true;
insert into public.subscription_plans (id, name, price_cents, interval, vat_rate, active)
values ('altijd-vers-jaar', 'Altijd vers (jaarlijks)', 3900, '12 months', 21, true)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, interval = excluded.interval, active = true;

commit;
