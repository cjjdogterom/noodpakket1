# Frontend-notities

> **In het kort:** Dit document beschrijft de voorkant van de webshop: welke pagina's er zijn, welke afspraken er met de backend gelden en welke punten nog open staan. Het is bijgehouden door de website-bouwer (laatst bijgewerkt op 30-11-2026). De site is af om te testen, maar er staan nog elf open punten. Een deel daarvan vraagt een beslissing van jou: verzendkosten, hoeveel water per persoon, hoe je losse prijzen toont, de minimumprijs in de configurator, de CO-veiligheidskaart en de gegevens voor de juridische teksten.

## Wat moet jij doen?

1. **Beslis over verzendkosten.** Is gratis verzending definitief? Dan kan de site dat als voordeel tonen. Zie open punt 1.
2. **Trek de hoeveelheid water per persoon gelijk.** Kies per pakket hoeveel liter en voor hoeveel personen. Zie open punt 2.
3. **Beslis hoe je losse prijzen noemt.** Gebruik het woord "waarde", of verkoop de artikelen ook echt los. Zie open punt 3.
4. **Beslis of de minimumprijs in de configurator 40% blijft of 30% wordt.** Zie open punt 4.
5. **Bevestig dat de CO-veiligheidskaart echt in elk pakket met een brander gaat.** Zie open punt 5.
6. **Lever de gegevens voor de juridische teksten aan:** KvK-nummer, btw-nummer, adres, verwerkers, retourkosten en de voorwaarden van het abonnement. Zie open punt 8.
7. **Geef het echte e-mailadres van de winkel door.** Nu staat er `info@example.com`. Zie open punt 9.

## Begrippen in dit document

| Begrip | Uitleg |
|---|---|
| **Frontend (voorkant)** | Het deel van de webshop dat bezoekers zien: pagina's, knoppen en formulieren. |
| **Backend** | Het deel achter de schermen: database, betalingen en mails. Zie `docs/backend-notities.md`. |
| **Route** | Het adres van een pagina, zoals `/pakketten`. |
| **Statisch** | De pagina wordt één keer van tevoren gemaakt. Hij is daardoor snel. |
| **Dynamisch** | De pagina wordt bij elk bezoek opnieuw opgebouwd, bijvoorbeeld omdat hij van de bezoeker afhangt. |
| **SSG** | *Static site generation*: van tevoren gemaakte pagina's, hier één per pakket (4 stuks). |
| **Client** | De browser van de bezoeker. "Statisch (client)" betekent dat de pagina in de browser zelf werkt, bijvoorbeeld met de winkelwagen. |
| **Pollen** | Steeds opnieuw vragen of er al iets veranderd is, hier: "is de betaling al binnen?". |
| **schema.org** | Een vaste manier om informatie (product, prijs, veelgestelde vragen) zo op te maken dat Google die goed begrijpt. |
| **Honeypot** | Een verborgen formulierveld dat alleen spamrobots invullen. Zo herken je spam. |
| **localStorage** | Een kleine opslag in de browser van de bezoeker. Daarin bewaart de site de winkelwagen. |
| **Configurator ("Heb je al?")** | De pagina waar de klant aanvinkt wat hij al heeft, zodat hij alleen betaalt voor wat ontbreekt. |
| **ACM** | De Autoriteit Consument & Markt. Die let op misleidende prijzen en reclame. |
| **Referentieprijs** | Een "van"-prijs waarmee je een korting laat zien. Die moet echt bestaan, anders is het misleidend. |

---

## 1. De pagina's van de site

| Route | Soort pagina | Wat staat erop |
|---|---|---|
| `/` | statisch | De homepage. Bovenaan een paklijst om mee te werken (Gezin 72). Daarna: advies versus kant-en-klaar pakket, de pakketten (Gezin en Zonder stroom & gas uitgelicht), "Heb je al?" in 3 stappen, een tabel met prijzen per artikel, wat we niet doen, de waarschuwing over koolmonoxide (CO), het abonnement Altijd vers, reviews (een eerlijke tijdelijke tekst), veelgestelde vragen en een afsluitende knop om te bestellen. |
| `/pakketten` | statisch | Overzicht van alle pakketten, met een tabel die per pakket laat zien welke artikelen erin zitten. |
| `/pakketten/[slug]` | SSG (4 pagina's, één per pakket) | De inhoud per categorie, met per artikel "waarom het erin zit". Bij de brander een CO-waarschuwing. Een blok "dit moet je zelf toevoegen": water aanvullen, gascartouche, contant geld en medicijnen. Opgemaakt als schema.org-product. |
| `/samenstellen?pakket=&heb=` | dynamisch | De configurator "Heb je al?": pakket kiezen, paklijst met vinkjes en uitleg, extra modules (add-ons), een prijs die direct meeverandert en een prijsbalk op mobiel. |
| `/winkelwagen` | statisch (client) | De artikelen, de aantallen en het totaal. |
| `/afrekenen` | statisch (client) | De klant vult zijn gegevens in. De site stuurt die naar `POST /api/checkout` en stuurt de klant door naar de betaalpagina (`checkoutUrl`). |
| `/bedankt?order=` | dynamisch | Vraagt elke 3 seconden de betaalstatus op via `GET /api/orders/<id>/status`, maximaal 20 keer. Is de betaling binnen (`paid`), dan wordt de winkelwagen leeggemaakt. |
| `/abonnement` | statisch | Het abonnement Altijd vers, per maand of per jaar, met een knop om het in de winkelwagen te doen. |
| `/zakelijk` | statisch | Het formulier voor zakelijke klanten. Het gaat naar `POST /api/b2b-lead`, met het verborgen veld `website` als honeypot tegen spam. |
| `/faq` | statisch | Alle veelgestelde vragen, opgemaakt als schema.org FAQPage. |
| `/voorwaarden`, `/privacy`, `/retour`, `/contact` | statisch | Concepten van de juridische teksten, met een duidelijke melding dat het een concept is. |

## 2. Afspraken met de backend

- **Prijsregel van de configurator** (in `src/components/configurator/price.ts`).
  - Prijs = pakketprijs − round(som van de losse prijzen van de weggelaten artikelen × 0,85).
  - Met een minimum van ceil(pakketprijs × 0,4). Dat is 40% van de pakketprijs, naar boven afgerond.
  - De afronding is gelijk aan die in de backend (`src/lib/pricing/quote.ts`).
  - Alleen artikelen met `optionalInConfigurator: true` die in het pakket zitten, kunnen weg. De voorkant laat de andere artikelen al niet als keuze zien.
- **Abonnement.**
  - De eerste termijn telt mee in het totaal van de winkelwagen, net als op de server.
  - Afrekenen kan niet als er alleen een abonnement in de winkelwagen zit (foutcode `SUBSCRIPTION_REQUIRES_BUNDLE`). Een abonnement kan alleen samen met een pakket.
- **Foutmeldingen bij het afrekenen.**
  - De voorkant leest de fout van de server in de vorm `{ error, details: [{ path, message }] }`.
  - Fouten in de klantgegevens (`customer.*`) komen als melding bij het juiste invulveld.
  - Foutcode 404 of 405: de site meldt "nog niet beschikbaar".
  - Foutcode 503: de site toont de foutmelding (`error`) van de server.
- **Zakelijk formulier.** Het aantal medewerkers (`employees`) wordt verstuurd als bereik: "1–10", "11–50", "51–250", "251–1000" of "Meer dan 1000". Dat past bij de controle in de backend (`b2bLeadSchema`).
- **Winkelwagen.** Bewaard in de browser onder de naam `np-cart-v1`. Maximaal 20 stuks per artikel in de winkelwagen (de server staat er 25 toe).

## 3. Open punten

Deze punten wachten op de backend of op een beslissing van jou.

1. **Verzendkosten.**
   - De site noemt nergens een bedrag. Er staat "zie je bij het betalen".
   - In de backend is verzending gratis (`SHIPPING_CENTS = 0`).
   - Is gratis verzending definitief, dan kan de site dat als verkoopargument laten zien.
2. **Water per persoon.**
   - De coördinator vroeg om "3 L houdbaar water per persoon" te noemen. Dat klopt niet voor elk pakket:
     - Zonder stroom & gas heeft 3 L voor 1–2 personen;
     - Gezin 72 heeft 9 L voor 2–4 personen.
   - Daarom toont de site per pakket het exacte aantal liters. De FAQ zegt "startvoorraad (in Basis 72 is dat 3 liter)".
   - Graag de aantallen of het aantal personen per pakket (`persons`) gelijktrekken.
3. **Losse prijzen versus pakketprijs.**
   - Alle losse prijzen bij elkaar zijn veel hoger dan de pakketprijs.
   - De site toont per artikel de losse prijs. Dat is nodig om "Heb je al?" uit te leggen.
   - De site zegt bewust **niet** "je bespaart X%". Als de artikelen niet echt los te koop zijn, is een vergelijking met losse prijzen een risico: de ACM kan dat zien als een misleidende referentieprijs.
   - Overweeg het woord "waarde", of verkoop de artikelen ook echt los.
4. **Minimumprijs 40%.**
   - De ondergrens in de configurator wordt snel bereikt. Bij Basis 72 al na het weglaten van de radio en de EHBO-set.
   - De site legt dat uit, maar het kan klanten teleurstellen. Overweeg 30%.
5. **CO-veiligheidskaart.** De site belooft: "in elk pakket met een brander zit een veiligheidskaart". Graag bevestigen dat die kaart echt in de doos gaat.
6. **Reviews.**
   - Er staat bewust een eerlijke tijdelijke tekst. Geen nep-reviews en geen sterren in de schema.org-opmaak.
   - De backend heeft een automatische taak `review-uitnodigingen`. Zodra er echte reviews zijn, kan er een reviewsectie bij, met een gemiddelde score (AggregateRating) voor Google.
7. **Voorraadstatus voor Google.** In de schema.org-opmaak staat `availability` nu altijd op "op voorraad" (InStock). Dit moet aan de echte voorraad gekoppeld worden zodra die koppeling (API) er is.
8. **Juridische teksten.** Dit zijn concepten met lege plekken voor: KvK-nummer, btw-nummer, adres, verwerkers (bedrijven die persoonsgegevens voor je verwerken), retourkosten en de voorwaarden van het abonnement (looptijd, opzeggen, wat er wordt vervangen).
9. **E-mailadres.** Komt uit de instelling `site.email`. Nu staat daar `info@example.com`.
10. **Productfoto's.** Er worden nog geen foto's gebruikt, alleen lucide-iconen en een eigen SVG-logo. Het veld `Product.image` wordt nog niet getoond.
11. **Testservers op één computer.**
    - Twee testservers (`next dev`) in dezelfde map delen de map `.next` en verstoren elkaar (foutmelding 404 op onderdelen van de pagina).
    - De backend-agent draaide op poort 3005. De website-bouwer heeft daarop gecontroleerd en de eigen server gestopt.
    - De site bouwen (`next build`) terwijl een testserver draait, verstoort die server ook.
    - Dit heeft geen gevolgen voor de live site.

## 4. Ontwerp in het kort

Het volledige ontwerp staat in `docs/design-referenties.md`. Kort samengevat:
- **Kleuren** staan in `src/app/globals.css` (onder `@theme`): linnen, inkt, dennengroen, salie, lamplicht-amber en CO-rood.
- **Lettertypes** (geladen via `next/font`): Archivo (verbreed, voor koppen), Atkinson Hyperlegible (gewone tekst) en IBM Plex Mono (aantallen en prijzen).
- **Herkenningspunt:** de paklijst, een kaart als een pakbon met vinkjes "Heb ik al". De code staat in `src/components/configurator/Paklijst.tsx`.
