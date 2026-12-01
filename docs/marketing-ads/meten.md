# Meten zonder cookies

## Wat moet de eigenaar doen?

1. Maak in admin → **Kortingscodes** de codes uit de tabel hieronder aan (de percentages bepaal je zelf, zie de opmerking over marge).
2. Gebruik per advertentie de juiste **UTM-link** uit dit document als bestemmings-URL.
3. Houd elke maandag een eenvoudig overzicht bij (tabel onderaan) met uitgave, klikken, bezoekers en bestellingen per kanaal.
4. Installeer **geen** Meta-pixel of Google-tag zonder dit eerst te overleggen: dat betekent cookies en een cookiebanner, en dat past niet bij de huidige site.

## Hoe de site meet

De webshop telt bezoekers anoniem en zonder cookies (`web/src/app/api/visit/route.ts`, `web/src/lib/analytics/visitor.ts`):

- Per bezoeker een dagelijkse anonieme code, zonder IP-adres of cookie.
- Per bezoek het pad (de pagina) en de **website waar de bezoeker vandaan kwam** (de "verwijzer", bijvoorbeeld `l.facebook.com`, `google.com`).
- Admin → **Bezoekers** toont de bezoekers per dag en de top-verwijzers van de laatste 30 dagen.
- Admin → **Kortingscodes** toont hoe vaak elke code is gebruikt.

**Belangrijk, zodat je niet verkeerd concludeert:** de site slaat het deel achter het vraagteken in de link (dus ook `utm_source` en `utm_campaign`) **niet** op. Het pad wordt zonder die parameters bewaard. UTM-links helpen dus alleen in de rapporten van Meta en Google zelf, niet in admin → Bezoekers. In admin zie je alleen de verwijzende website. Daarom is de kortingscode per kanaal je belangrijkste meetmiddel. (Als je UTM ook in de admin wilt zien, is dat een kleine codewijziging; die doe ik niet, het valt buiten deze taak.)

Verwijzers in admin kunnen ook leeg of "direct" zijn: een deel van de Instagram-app-klikken en alle mensen die de link kopiëren komen zo binnen. Reken dus altijd bij met de codes.

## Kortingscode per kanaal

Maak de codes zelf aan in admin → Kortingscodes. Elke code hoort bij precies één plek, zodat je weet waar een bestelling vandaan komt.

| Code | Waar gebruiken | Voorstel korting | Opmerking |
|---|---|---|---|
| **BAARSJES10** | Meta, concepten 4 en 6 (lokaal, buurt). Bestaat al. | 10% | Lokaal aanbod. Gebruik de code niet ook op andere plekken. |
| **METABREED5** | Meta, concepten zonder code, wanneer je later breder gaat dan Amsterdam-West | 5% | Alleen nodig bij fase 2. |
| **ZOEK5** | Google-advertenties (in de beschrijving van een van de advertenties) | 5% | Mensen die zoeken kopen toch al vaak; een kleine korting is genoeg. |
| **FLYER10** | Papieren flyers (andere taak, voor de volledigheid) | 10% | Zo kun je flyers en advertenties vergelijken. |

Marge-opmerking: 10% korting is € 13,00 incl. btw per pakket (€ 10,74 excl. btw). Dat gaat van je winst af. Reken dat mee in je maxkosten per bestelling (zie `plan.md`). Twijfel je? Begin met 5% overal, behalve BAARSJES10 dat al in gebruik is.

Een kortingscode kan mensen buiten het kanaal bereiken (bijvoorbeeld doorgestuurd). Een code is dus een **goede schatting**, geen exacte telling.

## UTM-links

Gebruik deze links als bestemming (vervang niets behalve wat tussen haakjes staat). Gebruik kleine letters, geen spaties.

Meta (concept 1 tot en met 6; vervang `1` door het nummer van het concept):

```
https://zonderstroomengas.nl/?utm_source=meta&utm_medium=paid_social&utm_campaign=start-westl&utm_content=concept-1
```

Google (zoeken):

```
https://zonderstroomengas.nl/?utm_source=google&utm_medium=cpc&utm_campaign=zoek-start&utm_content=advertentie-1
```

Controleer na het live zetten of de link werkt en naar de juiste pagina gaat (kijk of de homepagina laadt). De site slaat de UTM niet op (zie boven), maar Meta en Google tonen ze wel in hun eigen rapporten.

## Wat je per week bijhoudt

Maak een eenvoudige tabel in een notitie of spreadsheet:

| Week | Kanaal | Uitgegeven (€) | Klikken (uit Meta/Google) | Bezoekers (admin, bron) | Bestellingen met code | Totaal bestellingen (admin → Orders) | Kosten per bestelling |
|---|---|---|---|---|---|---|---|

- **Kosten per bestelling** = uitgegeven / bestellingen met de code van dat kanaal. Bij twijfel ook uitgegeven / alle bestellingen in die week, als bovengrens-schatting.
- Vergelijk met je **maxkosten per bestelling** uit `plan.md`.
- Admin → Orders helpt om te zien welke bestellingen echt betaald zijn, en welke code erbij hoort.

## Beperkingen

- Mensen die zonder code bestellen na het zien van een advertentie, zie je alleen terug als "direct" of onder verwijzer. Dat onderschat de advertenties een beetje.
- Een klein aantal bestellingen (minder dan 10) zegt weinig. Trek pas conclusies bij voldoende data en wissel niet elke dag van tekst.
- Gebruik de verzamelde bezoekers- en orderdata alleen intern. Er worden geen persoonsgegevens van bezoekers verzameld voor de advertenties.
