# Advertentieplan Noodpakket thuis

## Wat moet de eigenaar doen?

1. Lees dit plan en kies je startbudget. Voorstel: **€ 85 in week 1** (Meta € 50, Google € 35). Samen met je compagnon beslissen; ik geef geen geld uit.
2. Reken eerst uit wat je **maximaal mag betalen per bestelling** (zie "Rekenen voor je begint"). Zonder dat getal kun je niet bepalen of de advertenties werken.
3. Maak zelf de accounts aan (Meta Ads Manager, Google Ads) en de kortingscodes in admin, zie `meten.md`.
4. Zet de advertenties uit `meta-ads.md` en `google-ads.md` zelf live. Gebruik de UTM-links uit `meten.md`.
5. Kijk na 7 dagen en volg de regels onder "Opschalen of stoppen".
6. **Gebruik de stroomuitval van 30 november niet in de advertenties** (zie "Let op: gevoelig moment").

## Doel

Eerste bestellingen van het Noodpakket thuis (€ 129,95 incl. btw, gratis verzending in NL en BE) via betaalde advertenties. We beginnen klein en lokaal, leren welke tekst en welk kanaal werkt en schalen pas op als een bestelling aantoonbaar meer oplevert dan hij kost.

## Het aanbod in het kort

- Eén product: 14 onderdelen voor als stroom en gas uitvallen (licht, warmte, koken, radio, opladen, dekens).
- Geen eten en water in het pakket. Dat staat ook in de advertenties, zodat niemand teleurgesteld is.
- Klanten kunnen onderdelen weglaten ("Heb ik al"); dan zakt de prijs.
- Twee jongens uit De Baarsjes zijn de eigenaren. Dat is een echt en lokaal argument: gebruik het.

## Let op: gevoelig moment

Op 30 november 2026 viel in Amsterdam-West de stroom uit bij ruim 6.700 huishoudens, vooral De Baarsjes en Bos en Lommer (bron: nhnieuws.nl/nieuws/366010). Dat is de aanleiding voor dit plan, maar:

- Noem de storing, de brand of de getroffen buurten **niet** in advertenties. Het komt over als meeprofiteren van andermans pech, en het kan tegen je werken bij beoordeling.
- Meta heeft regels tegen advertenties die angst of sensatie gebruiken. Google heeft een beleid rond gevoelige gebeurtenissen. Beide beleiden kunnen veranderen: controleer ze zelf nog eens vlak voor je live gaat (Meta: Advertentienormen op transparency.meta.com; Google: Advertentiebeleid in het Google Ads-helpcentrum). Ik heb ze hier niet kunnen openen, dus dit is een voorzichtige lezing, geen garantie.
- Wel mag je lokaal richten (zie doelgroepen). Je zegt dan niets over de storing, maar bereikt wel de buurt.

## Doelgroepen

| Fase | Wie | Hoe bereik je ze |
|---|---|---|
| 1 (week 1 en 2) | Mensen in De Baarsjes, Bos en Lommer en de rest van Amsterdam-West (postcodes 1051, 1056, 1057) | Meta: locatie op postcode of, als dat niet kan, een straal van circa 3 km rond De Baarsjes. Google: dezelfde locatie, zoekopdrachten over noodpakket, stroomuitval, noodradio. |
| 2 (week 3 en 4, alleen bij goede cijfers) | Heel Amsterdam en de rest van de Randstad | Zelfde advertenties, grotere locatie. |
| 3 (later) | Heel Nederland en België | Alleen als de kosten per bestelling laag genoeg blijven. Gratis verzending geldt ook in BE. |

Op Meta stel je leeftijd ruim in (bijvoorbeeld 25 tot en met 65+) en gebruik je geen interessetargeting op angst of persoonlijke kenmerken. Laat Meta zelf zoeken binnen de locatie. Dat past bij het beleid en is bij zo'n klein gebied meestal genoeg.

## Kanalen

1. **Meta (Facebook en Instagram)**: bereik in de buurt. Mensen zoeken hier niet actief, dus de tekst moet rustig en duidelijk zijn. Zes concepten in `meta-ads.md`.
2. **Google zoekadvertenties**: mensen die al zoeken naar een noodpakket of noodradio. Die zijn dichter bij kopen. Zie `google-ads.md`.
3. Niet nu: Google Display, YouTube, TikTok. Te veel kosten voor te weinig leerwaarde bij dit budget.

## Startbudget-voorstel

Ik heb geen betrouwbare gemiddelden voor klikprijzen of conversie voor dit product. Daarom is dit **geen voorspelling** maar een testbudget: genoeg om te zien of er klikken en bestellingen komen, niet genoeg om veel geld te verliezen. Eerste week kijken we vooral naar de echte cijfers uit je eigen accounts.

| Week | Meta | Google | Totaal | Waarom |
|---|---|---|---|---|
| 1 | € 50 (circa € 7 per dag) | € 35 (circa € 5 per dag) | **€ 85** | Test: 3 meta-concepten tegen elkaar, 1 Google-campagne. Klein genoeg om te stoppen zonder pijn. |
| 2 | € 50 | € 35 | € 85 | Zelfde budget, maar zonder de zwakste concepten. Zo vergelijk je eerlijk met week 1. |
| 3 en 4 | Alleen verhogen volgens de regels hieronder | Idem | Maximaal € 170 per week | Pas na bewijs. |

Meta en Google hebben eigen minimumbudgetten per dag en per advertentiegroep; in Google Ads staat bij een campagne wat een dagbudget kost. Controleer dat zelf bij het aanmaken.

Verdeling Meta in week 1: 3 concepten, ongeveer € 16 elk. Kies de 3 verschillende uit de 6 (bijvoorbeeld 1, 3 en 4). Zet de overige 3 in week 2 in plaats van de verliezers.

## Rekenen voor je begint

Zonder dit getal weet je niet of je wint of verliest.

- Verkoopprijs excl. btw: € 129,95 / 1,21 = **€ 107,40**.
- Haal daar de inkoop van het pakket af (zie `web/src/data/admin/sourcing.ts` en admin → Pakket; `docs/prijzen-en-marges.md` is voor een ouder pakket en niet meer leidend).
- Haal daar de fulfilment- en betaalkosten af (Mollie-kosten per iDEAL-betaling, kosten voor inpakken en versturen; verzending is gratis voor de klant, dus die betaal je zelf).
- Wat overblijft is je **brutowinst per bestelling**. Dat is ook het maximum dat je per bestelling aan advertenties mag uitgeven om niet te verliezen. Bij een kortingscode gaat de korting er ook nog af (10% is € 13,00 incl. btw, ongeveer € 10,74 excl. btw).
- Noem dit getal **maxkosten per bestelling**. Alle regels hieronder gebruiken dat.

## Opschalen of stoppen

Bekijk de cijfers pas na minimaal 7 dagen en minimaal € 50 besteed per kanaal. Eerder is te weinig data. Bestellingen tel je met de kortingscodes en de bronnen in admin (zie `meten.md`).

| Situatie | Wat doe je |
|---|---|
| Kosten per bestelling (uitgave gedeeld door bestellingen) liggen **onder** je maxkosten per bestelling | Verhoog het budget van dat kanaal met maximaal 30% per week. Meer is te snel; Meta en Google moeten opnieuw leren. |
| Ze liggen er ongeveer op (binnen 20%) | Houd het budget gelijk. Vervang de zwakste tekst door een nieuwe. |
| Ze liggen er duidelijk boven, of er zijn na € 100 uitgaven in een kanaal **nul** bestellingen | Pauzeer dat kanaal. Kijk eerst naar de site (admin → Bezoekers): komen er wel mensen en blijven ze hangen? Zo niet, dan is de advertentie het probleem. Zo ja, dan is de pagina of de prijs het probleem. |
| Een concept krijgt na € 15 geen klikken terwijl de andere wel | Pauzeer dat concept. |
| Klachten, vragen over "angst" of afkeuring door Meta/Google | Pas de tekst aan en niet blijven doordrukken. Een afgekeurde advertentie niet steeds opnieuw proberen. |

Stop helemaal na 4 weken als er in totaal minder dan 3 bestellingen via de advertenties zijn gekomen. Dan is flyeren in de buurt of een lokale Facebookgroep waarschijnlijk een betere plek voor je geld.

## Weekritme

- Maandag: cijfers bekijken (Meta, Google, admin), notities maken, beslissen volgens de tabel.
- Elke twee weken: een nieuw concept erbij, het zwakste eruit.
- Schrijf per week 3 regels op: uitgegeven, aantal bestellingen, wat je gaat veranderen.

## Wat dit plan niet doet

Geen pixel of tracking-cookie op de webshop: de site telt anoniem en zonder cookies. Meten gaat daarom met kortingscodes en bronnen, en is minder precies dan met een pixel. Zie `meten.md`.
