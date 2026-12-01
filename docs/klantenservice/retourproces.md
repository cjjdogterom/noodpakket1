# Retourproces voor de eigenaar

> **Wat moet de eigenaar doen?**
> 1. Vul eerst het retouradres en de bedrijfsgegevens in `web/src/config/site.ts`. Zonder retouradres kun je niemand een retour aanmelden.
> 2. Beslis de twee open punten onderaan: retour van gascassettes/accu-producten en wat je met voorraad doet na een retour.
> 3. Gebruik per stap hieronder de mail uit `standaardantwoorden.md`. Alles wordt handmatig verstuurd. De site stuurt zelf geen retourmails.

## De regels in het kort (uit de voorwaarden en de retourpagina, 30-11-2026)

- Klant meldt het retour binnen **14 dagen na ontvangst** per e-mail, met bestelnummer.
- Klant stuurt de producten binnen **14 dagen na melding** terug, ongebruikt en zo veel mogelijk in de originele verpakking.
- Kosten van terugsturen: **klant**.
- Terugbetaling: het aankoopbedrag (inclusief de oorspronkelijke verzendkosten, die zijn € 0) binnen **14 dagen na de melding**, via dezelfde betaalmethode. Je mag wachten tot de producten binnen zijn.
- Deel retour: je betaalt het deel terug dat bij die producten hoort.
- Waardevermindering door gebruik mag je inhouden.

## Stappenplan

### Stap 1. Retour binnenkrijgen en controleren

1. Open `/admin/orders` en zoek de order op e-mail (filter "E-mail bevat") of op ordernummer in de lijst.
2. Open de order met "Verwerken".
3. Controleer drie dingen:
   - **Datum ontvangst.** Gebruik de track-and-trace van de vervoerder. In de admin staat bij Zendingen alleen de verzenddatum en de link. Is de ontvangst meer dan 14 dagen geleden, gebruik dan het antwoord "Buiten 14 dagen".
   - **Betaalstatus** moet "paid" zijn en er moet een Mollie-betaling aan hangen. Anders is terugbetalen via de admin niet mogelijk.
   - **Terugbetaald** bij Bedragen. Is het al gevuld, dan is er eerder (deels) terugbetaald.

**Mail aan klant (stap 1):** antwoord 4 uit `standaardantwoorden.md` (retour aanmelden), met je retouradres.

### Stap 2. Wachten op het pakket

1. Noteer in je eigen lijst: ordernummer, datum melding, uiterste terugstuurdatum (melding + 14 dagen), uiterste terugbetaaldatum (melding + 14 dagen).
2. Er is geen veld in de admin voor een notitie of retourstatus. Gebruik een eigen spreadsheet.
3. Komt het pakket niet binnen 14 dagen? Stuur een herinnering (zie hieronder). Na de termijn hoef je niet meer terug te betalen voor producten die niet zijn teruggestuurd, maar bespreek het eerst met de klant.

**Herinnering aan klant:**

> Hoi [voornaam],
>
> Je hebt op [datum melding] een retour aangemeld voor bestelling #[ordernummer]. We hebben het pakket nog niet ontvangen. Stuur het uiterlijk op [datum] naar [retouradres]. Heb je het al verstuurd? Stuur ons dan het verzendbewijs.
>
> [handtekening]

### Stap 3. Retour ontvangen en controleren

1. Pak uit en controleer: alles aanwezig? ongebruikt? beschadigd?
2. Vergelijk met de pakbon in de order ("dit moet in de doos").
3. Bepaal het bedrag:
   - **Alles netjes, volledig:** het volledige totaalbedrag (in de admin voorgevuld).
   - **Deel retour:** zie de losse prijzen in `web/src/data/catalog.ts`. Bij een pakketprijs zonder losse onderdelen rekent de site met de "weglaat-korting" per onderdeel (`removeCreditCents` in `web/src/data/package.json`). Gebruik dat als richtlijn en noteer je berekening.
   - **Gebruikt of beschadigd:** haal een redelijke waardevermindering af, en leg uit waarom. De regel is een vergoeding voor waardevermindering, niet een boete.

**Mail aan klant (bij afwijking):**

> Hoi [voornaam],
>
> We hebben je retour ontvangen. Er is [beschrijving, bijvoorbeeld: een onderdeel gebruikt / een onderdeel ontbreekt]. Daarom betalen we [bedrag] terug in plaats van [totaalbedrag]. Dit is hoe we het berekenen: [korte uitleg]. Ben je het er niet mee eens? Laat het ons weten.
>
> [handtekening]

### Stap 4. Terugbetalen via Mollie (in de admin)

1. Open de order: `/admin/orders/[id]`.
2. Scrol naar het blok **"Terugbetalen via Mollie"**. Dit blok zie je alleen als: betaling "paid", er een Mollie-betaling is, en nog niet alles is terugbetaald.
3. Controleer **Bedrag (€)**. Het veld staat voorgevuld op wat nog terug te betalen is (totaal min eerder terugbetaald).
   - Gedeeltelijk? Overschrijf het bedrag. Gebruik een komma of punt, bijvoorbeeld `64,98`.
   - Het bedrag mag niet hoger zijn dan wat nog openstaat. Het systeem weigert dat.
4. Vul bij **Reden** in, bijvoorbeeld "Retour binnen 14 dagen". De reden gaat mee naar Mollie, met het ordernummer.
5. Vink **"Ik weet zeker dat dit bedrag terug moet"** aan.
6. Klik **"Terugbetaling aanmaken"**.
7. Je ziet een melding: "Terugbetaling aangemaakt (...). De status wordt bijgewerkt zodra Mollie de webhook stuurt."
8. Ververs de pagina na een paar minuten. Bij Bedragen staat dan "Terugbetaald". Staat het er na een uur nog niet? Kijk in je Mollie-dashboard bij de betaling of er een terugbetaling staat.

**Let op:**
- Een terugbetaling is niet terug te draaien vanuit de admin. Controleer het bedrag twee keer.
- De admin kan alleen terugbetalen naar de oorspronkelijke betaling. Dat is ook wat de voorwaarden beloven.
- Voor een terugbetaling heb je voldoende saldo bij Mollie nodig. Dat kan niet altijd. Controleer dit in je Mollie-dashboard (niet in de bestanden terug te vinden).

**Mail aan klant (stap 4):** antwoord 5 uit `standaardantwoorden.md` (retour ontvangen, terugbetaling gedaan).

### Stap 5. Orderstap terugzetten (alleen als dat nodig is)

De admin heeft knoppen voor de stappen Betaald > Ingepakt > Verzonden. Per ongeluk een stap te ver? Open bovenaan de order het blok "Verwerking", klap "Per ongeluk geklikt? Zet een stap terug" open en klik op **"Eén stap terugzetten"**:

| Nu | Wordt |
|---|---|
| Verzonden | Ingepakt (de zending krijgt status "created") |
| Ingepakt | Betaald (nog in te pakken) |
| Betaald | Geen stap terug mogelijk |

Dit is bedoeld voor een vergissing, **niet** voor retouren. Voor een retour gebruik je: terugbetalen (stap 4) en je eigen lijst.

Een geannuleerde order (alleen betaling en fulfilment "canceled") kun je **niet** via de admin op "geannuleerd" zetten. De admin heeft die knop niet. Een volledig terugbetaalde order blijft dus staan als "paid" met "Terugbetaald" gelijk aan het totaal. Houd dit zelf bij.

### Stap 6. Voorraad en afsluiten

1. De voorraad wordt bij betaling automatisch afgeboekt (FEFO). Ik heb **geen** code gevonden die voorraad terugboekt na een retour of terugbetaling.
2. Zet teruggekomen producten zelf terug op voorraad in `/admin/voorraad` (nieuwe batch ontvangen, met de bestaande houdbaarheid), of schrijf ze af als ze niet meer verkoopbaar zijn.
3. Gascassettes, lucifers en aanstekers kun je beter niet opnieuw verkopen zonder controle. Laat de eigenaar beslissen.
4. Zet in je eigen lijst "afgerond".

## Annuleren voor verzending

1. Controleer in `/admin/orders` dat de order niet is verzonden ("Te inpakken" of "Ingepakt").
2. Is hij al ingepakt? Stuur hem niet. Haal de producten weer uit de doos.
3. Betaal het volledige bedrag terug via stap 4.
4. Mail antwoord 15 uit `standaardantwoorden.md`.
5. Zet de voorraad terug (stap 6).

## Beschadigd of ontbrekend (geen retour)

1. Vraag een foto (antwoord 2 of 3).
2. Stuur het onderdeel na. Dit gaat niet via de site. Verstuur het zelf.
3. Maak in je eigen lijst een notitie. In de admin is geen "vervangingspakket" voor losse onderdelen. Alleen het abonnement Altijd vers maakt vervangorders.
4. Wil de klant liever geld terug? Gedeeltelijke terugbetaling via stap 4, met de reden "Beschadigd onderdeel".

## Open punten

| Punt | Waarom open | Voorstel |
|---|---|---|
| Retour van gascassettes en accu-producten | De voorwaarden zeggen dat ze als gevaarlijke stoffen apart verzonden kunnen worden. Voor het terugsturen staat niets. Een klant kan butaan niet zomaar met PostNL terugsturen. | Kies: (a) gascassettes vallen buiten retour als ze geopend zijn, (b) klant mag ze houden en krijgt het bedrag van de cassettes (€ 4,00 weglaat-korting) terug, (c) een andere regeling. Leg dat vast in de retourpagina. |
| Ontvangstdatum | De admin toont geen ontvangstdatum, alleen de verzenddatum. | Houd de ontvangstdatum bij uit track-and-trace. |
| Retourstatus | Er is geen retourstatus in de admin. | Gebruik een eigen lijst totdat dat in de site komt. |
| Kortingscode en deelretour | Staat de code BAARSJES10 op de order? Dan is het terugbetaalbedrag niet het losse prijs, maar het betaalde deel. | Betaal terug naar rato van wat de klant betaald heeft. |
