# One-stop inkoop: 1-2 groothandels met MOQ <= 100 per artikel

*Onderzoek 30-11-2026. Alleen openbaar onderzoek: geen contact, geen accounts, geen formulieren, geen offertes aangevraagd. Labels: **[GEZIEN]** = zelf op de pagina gezien op 30-11-2026; **[SNIPPET]** = uit zoekresultaat, pagina niet zelf bevestigd; **[SCHATTING]** = eigen inschatting. Prijzen excl. btw tenzij anders vermeld. Eerdere bevindingen: zie `docs/leveranciers.md`.*

## 0. Conclusie in vijf regels

1. **Er is geen enkele groothandel gevonden die alle (of 80%+) van de artikelen levert met een openbare prijs en MOQ.** Bijna alle B2B-prijzen zitten achter een login, offerteformulier of "prijs op aanvraag". Dekkingspercentages hieronder zijn dus deels [SCHATTING] op basis van assortiment, niet op basis van geverifieerde prijslijsten.
2. **Beste praktische combinatie (2 leveranciers + 1 NL-drukker):** een maritiem/militair EU-kanaal voor voedsel, water en tabletten (military.eu of Viking Life, beide via offerte/B2B-registratie) **plus Action** (winkelaankoop, geen B2B-account) voor radio, lampen, batterijen, kaarsen, ducttape en hygiene. EHBO en tas via **Hidalgo** (MOQ 25, [GEZIEN]).
3. **Enige echte "alles-in-een"-partij is Noodrantsoen.nl** (complete pallets van 60 Basis-kits, [GEZIEN]), maar dat is een directe concurrent, prijs "op aanvraag", private label niet vermeld. Alleen interessant als noodoplossing of benchmark.
4. **Geschatte inkoop (excl. btw, bij 25-100 pakketten):** Basis 72 **~EUR 54** (bandbreedte 48-62), Gezin 72 **~EUR 127** (bandbreedte 110-145). Alles [SCHATTING] op basis van deels geziene prijzen; zie §4.
5. **Water is het probleem:** 18 zakjes in Gezin 72 zijn ~EUR 36 van de ~EUR 127. De marge op het pakket is dun (zie §4). Overweeg minder zakjes of een waterzak-oplossing.

---

## 1. Catalogusitems per pakket (uit `web/src/data/catalog.ts`)

| # | Artikel (id) | Basis 72 | Gezin 72 |
|---|---|---|---|
| 1 | noodradio-slinger | 1 | 1 |
| 2 | water-pakje-500 | 6 | 18 |
| 3 | waterzuivering-tabletten | 1 | 1 |
| 4 | noodrantsoen-3600 (500 g) | 3 | 9 |
| 5 | hoofdlamp-led (+ 2 sets AAA) | 1 | 2 |
| 6 | kaarsen-aansteker | 1 | 2 |
| 7 | ehbo-compact / ehbo-gezin | compact 1 | gezin 1 |
| 8 | nooddeken | 1 | 4 |
| 9 | fluitje | 1 | 2 |
| 10 | noodtoilet-zakken | 1 | 2 |
| 11 | hygiene-set | - | 1 |
| 12 | multitool-ducttape | - | 1 |
| 13 | documentenmap | 1 | 1 |
| 14 | tas-noodpakket | 1 | 1 |
| | **Aantal verschillende artikelen** | **12** | **14** |

Bij 25 pakketten is de MOQ per artikel dus 25x de hoeveelheid hierboven (bv. water Basis 150 zakjes, Gezin 450). "MOQ <= 100" is bij water en rantsoen alleen te halen als je de **doos** (24-30 st) als eenheid ziet. Dat is bij de maritieme kanalen zo.

---

## 2. Kandidaten: dekking en voorwaarden

Dekking = hoeveel van de 12 (Basis) resp. 14 (Gezin) artikelen de partij naar verwachting levert. "Bevestigd" = product op een pagina gezien of in snippet genoemd; "waarschijnlijk" = past bij het assortiment maar niet bevestigd.

| Kandidaat | Basis bevestigd / waarschijnlijk | Gezin bevestigd / waarschijnlijk | Openbare prijzen | MOQ | Min. order EUR | B2B-eis | Dropship | Betrouwbaarheid |
|---|---|---|---|---|---|---|---|---|
| **military.eu** (PL, Mil-Tec-distributeur) | 1 / ~8 (67%) | 1 / ~9 (64%) [SCHATTING] | Nee (B2B-paneel) | onbekend | niet gepubliceerd | btw-nr, registratie | niet gevonden | Middel-hoog |
| **Viking Life** (maritiem) | 2 / ~5 (42%) | 2 / ~5 (36%) [SCHATTING] | Nee ("Add to inquiry") | doos 24-30 | onbekend | offerte | nee | Hoog (product), onbekend (voorwaarden) |
| **MBS Medizintechnik** (DE, Zivilschutz) | ~4 / ~6 (50%) | ~4 / ~7 (50%) [SCHATTING] | Ja, netto [GEZIEN] | 1 st | geen; gratis verzending alleen DE v.a. 119 | niet vermeld | nee | Hoog |
| **Van Os / Fosco** (NL, Beesd) | 0 / ~4 (33%) | 0 / ~5 (36%) [SCHATTING] | Nee (na registratie) | onbekend | onbekend | KvK/btw, dealerregistratie | nee | Hoog (NL, sinds 1939) |
| **Action** (NL retail) | 9 / 10 (83%) | 11 / 12 (79%) | Ja, incl. btw [GEZIEN] | 1 st | geen | geen | nee | Hoog, maar geen B2B-voorwaarden/leverzekerheid |
| **Hidalgo** (NL promo) | 1 / ~3 (25%) | 1 / ~3 (21%) | Ja, "vanaf" [GEZIEN] | 25 | geen; gratis verzending v.a. 350 | niet vermeld | nee | Middel-hoog |
| **Noodrantsoen.nl** (NL, B2B pallets) | 12 / 12 (100%) | n.v.t. (alleen "Basis"/"Luxe" 1-pers.) | Nee | pallet 60 (Basis) of 36 (Luxe) | n.v.t. | offerte | nee | Hoog, maar **concurrent** |
| **Gearpoint.nl** (NL retail) | 1 / ~3 | 1 / ~3 | Ja [GEZIEN] | 1 st | gratis NL v.a. 100 (incl. btw) | geen | nee | Hoog, retail |
| **Ankorstore / Faire** | ~1 / ~3 | ~1 / ~3 | Ja na login | EUR 100 per merk, EUR 300 totaal [SNIPPET] | 100-300 | KvK | nee | Middel; geen merk met radio+voedsel gevonden |
| **BigBuy** (ES) | 0 / ~2 | 0 / ~3 | Na login | 1 | geen | account | Ja (API/feed) | Middel; geen noodvoedsel/-water gevonden |
| **Alibaba/Made-in-China kit-fabrikanten** | hardware ja, voedsel/water nee | idem | Ja, grof | 100-500 per kit [SNIPPET] | n.v.t. | geen | nee | Laag-middel (importrisico, zie leveranciers.md §5) |

### 2.1 Details per kandidaat

**military.eu (Polen).** B2B-pagina bestaat (`military.eu/en/wholesale`) maar gaf 403 bij ophalen; er is dus **geen minimale orderwaarde, MOQ of prijs bevestigd**. Zoekresultaat noemt "low order thresholds, individual approach" en b2b@military.eu voor een eerste order [SNIPPET]. Productpagina's Seven Oceans 500 g (1, 2 en 5 st) en het merk Seven Oceans/GC Rieber staan in de winkel [SNIPPET]; ook Mil-Tec, Esbit, Highlander, Pro-Ration worden gevoerd. Verzending "binnen 1-2 dagen" in EU [SNIPPET]. Nadeel: geen radio, water of tabletten bevestigd. **Sterkste kandidaat voor "80% van de niet-elektronica", maar niet bewezen.** Samenvoegen met Qogita is niet zinvol (403, richt zich op beauty/household, MOV EUR 300 [SNIPPET]).

**Viking Life (maritiem).** [GEZIEN] Seven Oceans 500 g: doos 24 st, pallet 55 dozen (1.320 st); Seven Oceans water 0,5 L: doos 30 st. Prijs, btw en MOQ staan **niet** op de pagina, alleen "Add to inquiry". Menu noemt categorieen Signals and light, First aid and TPA (thermische beschermingsmiddelen = nooddeken), Polar survival. Dat past bij fluitje, deken, EHBO, voedsel en water in een kanaal. Leverkosten naar NL onbekend. **Beste bron voor SOLAS-water en -rantsoen in dozen.**

**MBS Medizintechnik (DE).** [GEZIEN] Netto prijzen: Langzeitnahrung-Probierpaket EUR 21,45; BW Hartkeks 125 g EUR 1,82; Micropur-tabletten en Rettungsdecken in de Zivilschutz-kits; EHBO-sortiment (Koffer, Verbandmaterial). NRG-5 500 g staat in het assortiment ([SNIPPET], pagina niet geopend). Geen radio, kaarsen of noodtoilet gezien. Wederverkoopsvoorwaarden en NL-verzendkosten niet vermeld; telefoonnummer en offerte op aanvraag voor grotere aantallen. **Goede aanvullende bron voor EHBO + deken + tabletten, met werkelijk netto prijzen.**

**Van Os Imports / Fosco (NL).** Groothandel militair/outdoor sinds 1939 [SNIPPET]; dealerregistratie; assortiment met paracord, firestarters, survival- en medische outdoor-kits, Tactical Foodpack [SNIPPET]. Geen noodpakket, deken of fluitje bevestigd, geen MOQ gevonden. Handig voor multitool, tas/rugzak en kleine survival-artikelen; prijzen pas na registratie.

**Action.** Zie `leveranciers.md` §1-3 voor alle [GEZIEN] prijzen. Niet-zakelijk: geen KvK, geen contract. Risico: hoeveelheidsbeperkingen per klant, wisselend assortiment, geen levergarantie en voorwaarden die doorverkoop kunnen verbieden. Controleer de algemene voorwaarden voordat je dit als structurele bron gebruikt.

**Hidalgo.** [GEZIEN] EHBO-set Diana 10-delig EUR 1,29; Amina 15-delig EUR 2,05; Kairo-tas 17-delig EUR 2,31; Tiffany 16-delig EUR 2,87 ("vanaf"-prijzen, btw niet aangegeven). Filter "minimaal aantal" = 25. Levering onbedrukt 1-3 werkdagen, bedrukt 3-14; gratis verzending v.a. EUR 350. Voor een grotere "gezin"-set is niets gezien; promotionele sets zijn klein. Controleer CE/MDR-documentatie van de inhoud.

**Noodrantsoen.nl.** [GEZIEN] zakelijke pagina: Basis-pallet 60 kits (radio, EHBO, licht, voedsel, water), Luxe-pallet 36 kits, water pallets 360/576 L (50 jaar), waterzakken, rantsoendozen 25 jaar. Prijs en levering "op aanvraag", offerte binnen 24 u; private label en wederverkoop **niet genoemd**. 60 kits valt binnen een eerste bestelling van 25-100.

**Gearpoint.nl.** [GEZIEN] Seven Oceans 500 g EUR 5,95 excl. (EUR 6,49 incl.), op voorraad, SOLAS/ISO 18813, 5 jr THT, gratis NL-verzending v.a. EUR 100. Geen B2B-voorwaarden. Dit is de **enige geziene concrete NL-prijs** voor het rantsoen en dient als bovengrens.

**Urban Survival.** [GEZIEN] radio MC-071 EUR 27,50 (btw onbekend; bevat NOAA, geen FM-only), Pro-Ration Water Box 47 x 330 ml EUR 149, Menu-pakketten EUR 36,90. Geen B2B vermeld. Te duur als groothandel; interessant alleen via offerte.

**Ankorstore/Faire.** FavorAid: min. EUR 100 per merk, EUR 300 totaal [SNIPPET]; alleen EHBO. Faire: radio's met 10.000 mAh en NOAA/AM/FM met minimum USD 50-100 [SNIPPET], maar band/CE-conformiteit voor NL onzeker. Niet voor noodvoedsel.

**BigBuy.** Wel dropship/API, maar bij deze zoekopdracht geen noodradio, -voedsel of -water gevonden. Alleen losse EHBO (Michelin 44-delig, prijs na login [SNIPPET]).

**Alibaba/Made-in-China "72-uurs-kits".** Gevonden [SNIPPET]: "72-HOUR multi-person survival kit" met CE/FDA/ISO-claim (iLand Safety, prijs/MOQ niet bevestigd; pagina gaf 404); Dragon Medical EHBO-kit MOQ 100, USD 0,75-1,45; camping survival kit met tier vanaf 100 st, USD 6,50. **Geen kit met voedsel/water voor de EU aanbevolen** (zie `leveranciers.md` §5: NVWA, biociden). Radio's met lage MOQ: Huanyu MOQ 50, USD 8,88-11,50 [GEZIEN, eerder onderzoek].

**Duitse "Krisenvorsorge"-groothandels.** Twee zoekopdrachten leverden geen echte Großhandel op: wel winkels (MBS, eBay-resellers). Geen aparte kandidaat opgenomen.

**Datrex-distributeur.** In NL/DE geen distributeur gevonden. Alleen Eurosul (PT/BR, DX2400F) en VS-resellers. Valt af.

---

## 3. Eindadvies: combinatie met zo min mogelijk leveranciers

| Rol | Leverancier | Artikelen | % van Basis (12) | % van Gezin (14) |
|---|---|---|---|---|
| Hoofd (voedsel/water/outdoor) | **military.eu** (of Viking Life als SOLAS-water/-rantsoen in dozen) | rantsoen, water, tabletten, deken, fluitje, multitool, documentenmap, tas | ~8 = 67% [SCHATTING] | ~9 = 64% |
| Aanvulling (elektronica/verbruik) | **Action** | radio, hoofdlamp+AAA, kaarsen+lucifers/aansteker, ducttape, hygiene, vuilniszakken | 3 = 25% | 4 |
| EHBO + bedrukte tas | **Hidalgo** (MOQ 25) of MBS | ehbo (en evt. tas) | 1-2 | 1-2 |
| Noodtoilet | Los te vinden (Vetro RO retail EUR 14,72/20 st [SNIPPET]; of eerst bij MBS/Viking Life navragen) | noodtoilet | 1 | 1 |

Dus: **military.eu (of Viking Life) + Action = ~85-90% van de artikelen**, aangevuld met Hidalgo voor EHBO. De 100% oplossing is Noodrantsoen.nl als kant-en-klare pallet, maar die levert alleen een eigen pakket, tegen onbekende prijs en zonder white label.

Eerste stap die écht informatie oplevert: de twee offerteaanvragen in §6 (conceptmail staat klaar; niet verstuurd).

---

## 4. Inkoopprijs per pakket (excl. btw, eerste bestelling 25-100 pakketten)

Aannames: Action-prijzen incl. btw / 1,21 [GEZIEN]; Seven Oceans 500 g groothandel EUR 4,25 (retail EUR 5,95 [GEZIEN] min ~30%); Seven Oceans water 0,5 L EUR 2,00 (retail GBP 3,59 [SNIPPET]; groothandel 1,80-2,20 uit eerder onderzoek); overige regels [SCHATTING]. Verzend-, pick&pack- en verpakkingskosten **niet** meegerekend.

### Basis 72 (12 artikelen)

| Artikel | Aantal | Prijs/st | Totaal | Bron |
|---|---|---|---|---|
| Noodradio (Action 4-in-1) | 1 | 8,22 | 8,22 | [GEZIEN] Action EUR 9,95 incl.; let op: wellicht geen echte FM+CE-dossier voor doorverkoop onder eigen naam |
| Water 0,5 L | 6 | 2,00 | 12,00 | [SCHATTING] |
| Waterzuiveringstabletten (50) | 1 | 5,50 | 5,50 | [SCHATTING] (retail EUR 7,50 incl. [SNIPPET]) |
| Noodrantsoen 500 g | 3 | 4,25 | 12,75 | [SCHATTING] (retail 5,95: totaal 17,85) |
| Hoofdlamp + 4 AAA | 1 | ~3,00 | 3,00 | [GEZIEN] 2,44 + 4 x 0,12 |
| 10 theelichten + aansteker | 1 | 1,50 | 1,50 | [SCHATTING] |
| EHBO compact (Hidalgo Amina) | 1 | 2,50 | 2,50 | [GEZIEN] 2,05 "vanaf" |
| Nooddeken | 1 | 1,00 | 1,00 | [SNIPPET] EU 100-pak 0,85-1,17 |
| Fluitje | 1 | 0,50 | 0,50 | [SCHATTING] |
| Noodtoiletzakken (5) | 1 | 3,00 | 3,00 | [SCHATTING] (Vetro 0,74/st [SNIPPET]) |
| Documentenmap | 1 | 1,50 | 1,50 | [SCHATTING] |
| Tas | 1 | 3,00 | 3,00 | [SCHATTING] |
| **Totaal** | | | **~EUR 54,47** | bandbreedte EUR 48-62 |

Verkoopprijs 89,95 incl. btw = ongeveer EUR 74-76 excl. (gemengd 9%/21% btw). **Brutomarge ~EUR 20, voor verzending en pick&pack.** Dat is dun; de eerdere schatting in `leveranciers.md` (EUR 53-59) komt hiermee overeen.

### Gezin 72 (14 artikelen)

| Artikel | Aantal | Prijs/st | Totaal | Bron |
|---|---|---|---|---|
| Noodradio | 1 | 8,22 | 8,22 | [GEZIEN] |
| Water 0,5 L | 18 | 2,00 | 36,00 | [SCHATTING] |
| Tabletten | 1 | 5,50 | 5,50 | [SCHATTING] |
| Noodrantsoen 500 g | 9 | 4,25 | 38,25 | [SCHATTING] (retail 5,95: 53,55) |
| Hoofdlamp + AAA | 2 | ~2,95 | 5,90 | [GEZIEN] |
| Kaarsen + aansteker | 2 | 1,50 | 3,00 | [SCHATTING] |
| EHBO gezin | 1 | 5,00 | 5,00 | [SCHATTING] (Action auto-EHBO 41-delig EUR 3,99 incl. = 3,30 excl. [GEZIEN]) |
| Nooddeken | 4 | 1,00 | 4,00 | [SNIPPET] |
| Fluitje | 2 | 0,50 | 1,00 | [SCHATTING] |
| Noodtoiletzakken | 2 | 3,00 | 6,00 | [SCHATTING] |
| Hygiene-set | 1 | 2,50 | 2,50 | [SCHATTING] |
| Multitool + ducttape | 1 | 6,50 | 6,50 | [SCHATTING] (tape 1,21 [GEZIEN]) |
| Documentenmap | 1 | 1,50 | 1,50 | [SCHATTING] |
| Tas | 1 | 4,00 | 4,00 | [SCHATTING] |
| **Totaal** | | | **~EUR 127,37** | bandbreedte EUR 110-145 |

Verkoopprijs 189,95 incl. btw = ongeveer EUR 155-158 excl. **Brutomarge ~EUR 30 voor verzending en pick&pack** (zwaar pakket: ~13 kg voedsel+water; verzending kost mogelijk EUR 10-15 [SCHATTING]). Dit pakket is mogelijk **niet winstgevend** zonder prijsverhoging of minder water.

Gevoeligheid: rantsoen tegen retailprijs EUR 5,95 (geen groothandelskorting) maakt Basis ~EUR 5 en Gezin ~EUR 15 duurder.

---

## 5. Waar dit onderzoek tekortschiet

- **Geen openbare prijslijst of MOQ** van military.eu, Viking Life, Van Os en MBS-wederverkoop. Elke groothandelsprijs in §4 is een schatting.
- Dekkingspercentages zijn assortimentsschattingen. Ik kon productpagina's alleen deels openen (military.eu en Qogita gaven 403).
- Radio-bron: de Action-radio is retail. Of Action de radio mag doorverkocht worden en of CE/FM/WEEE bij doorverkoop onder eigen naam volstaat, is niet onderzocht. Een eigen "Phoenix/HXY"-radio is MOQ 500+ en valt buiten deze opdracht.
- Action-voorwaarden (hoeveelheidsbeperking, doorverkoop) niet gecontroleerd.

## 6. Conceptmail (niet verstuurd)

Staat in `/Users/chrisdogterom/Noodpakketten/docs/offerte-aanvragen/one-stop-groothandel.md`. Stuur dezelfde mail naar b2b@military.eu en naar Viking Life (inquiry-formulier), eventueel ook naar MBS.

## 7. Bronnen

- military.eu B2B: https://military.eu/en/wholesale [SNIPPET, 403]
- Seven Oceans bij military.eu: https://military.eu/en/p/gc-rieber/seven-oceans-food-rations-500-g-57721 [SNIPPET]
- Viking Life rantsoen: https://www.viking-life.com/products/additional-lsa/polar-survival/emergency-ration-seven-oceans-05-kg-24-pcscarton/ [GEZIEN]
- Viking Life water: https://www.viking-life.com/products/additional-lsa/polar-survival/emergency-drinking-water-seven-oceans-05-ltr-30-pcscarton/ [GEZIEN]
- MBS Zivilschutz: https://www.mbs-medizintechnik.com/mbs-zivilschutz/ [GEZIEN]
- Gearpoint Seven Oceans: https://www.gearpoint.nl/en/go/product/157491757 [GEZIEN]
- Noodrantsoen.nl zakelijk: https://www.noodrantsoen.nl/zakelijk-organisaties/ [GEZIEN]
- Hidalgo EHBO: https://hidalgo.nl/product-category/4719-promotionele-artikelen/4722-gezondheid/4803-ehbo-kits/page/2 [GEZIEN]
- Urban Survival: https://www.urbansurvival.nl/en/outdoor/survival-kit-emergency-kit/?mode=list [GEZIEN]
- Van Os Imports: https://www.vanosimports.com/ en https://vanosimports.com/account/register [SNIPPET]
- Ankorstore FavorAid: https://www.ankorstore.com/brand/favoraid-50069 [SNIPPET]
- Qogita (MOV EUR 300): https://www.qogita.com/beauty-personal-care/ [SNIPPET]
- Datrex/Eurosul: https://www.eurosul.com/en/products/datrex-dx2400f-emergency-food-ration-500-g-12-bars/ [SNIPPET]
