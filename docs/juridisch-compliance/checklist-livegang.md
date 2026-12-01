# Checklist livegang zonderstroomengas.nl

> Stand 1 december 2026. Alles hieronder doe jij zelf; ik (de compliance-agent) heb geen contact opgenomen, niets aangemaakt en niets verstuurd. Uitleg bij elk punt staat in `rapport.md`.

## Wat moet de eigenaar doen?

Werk de lijst van boven naar beneden af. **Zet de echte Mollie-sleutel pas aan als alle punten onder "Voor de eerste bestelling" klaar zijn.**

## Voor de eerste bestelling (verplicht)

### Bedrijf en identiteit
- [ ] Leeftijd gecheckt. Is een eigenaar jonger dan 18: toestemming van ouders of handlichting regelen (<https://ondernemersplein.kvk.nl/regels-voor-minderjarige-ondernemers/>).
- [ ] Rechtsvorm gekozen (vof of bv; met twee eigenaren meestal vof). Zie rapport punt 1.
- [ ] Ingeschreven bij de KvK. KvK-nummer: ________
- [ ] Btw-identificatienummer van de Belastingdienst. Nummer: ________
- [ ] Beslissing over kleineondernemersregeling (KOR) genomen met een boekhouder of de Belastingdienst.
- [ ] Zakelijke bankrekening geopend.
- [ ] Adres voor de site gekozen (geen huisadres als je dat niet wilt tonen).
- [ ] `web/src/config/site.ts` laten invullen door de bouwer: `legalName`, `kvk`, `vat`, `street`, `postalCode`, `city`, `phone` (of bewust leeg met e-mail als enig contact). Dan verdwijnt de oranje "concept"-melding vanzelf.
- [ ] Het KvK-nummer en bedrijfsnaam staan onder aan elke e-mail (laat de bouwer `emails/layout.ts` aanpassen).

### Teksten op de site
- [ ] Voorwaarden aangepast volgens rapport punt 4 en 5.
- [ ] Retourpagina vervangen volgens rapport punt 6.
- [ ] Privacyverklaring aangevuld volgens rapport punt 9.
- [ ] "Officiële 72-uursadvies" weg uit `site.ts` en uit de beschrijving van `/zakelijk` (rapport punt 8).
- [ ] Doorgestreepte prijs weggehaald uit `PriceTag.tsx` (rapport punt 10).
- [ ] Reactietijd overal gelijk (rapport punt 13).

### Bestelproces (bouwer)
- [ ] Knop op `/afrekenen`: "Bestelling met betalingsverplichting" (rapport punt 3).
- [ ] Informatieblok bij de knop (prijs, levertijd, bedenktijd, kosten terugsturen).
- [ ] Orderbevestiging per mail met bedenktijd, modelformulier, bedrijfsgegevens en voorwaarden (rapport punt 3).
- [ ] **Herroepingsfunctie** (knop "Overeenkomst ontbinden" en pagina `/retour/herroepen`, twee stappen, bevestigingsmail) gebouwd en getest (rapport punt 2). Verplicht sinds 19 juni 2026.
- [ ] Review-mail pas inschakelen als de klant bij het bestellen kan weigeren (rapport punt 9). Zonder `REVIEW_URL` staat ze al uit.
- [ ] Dagelijkse opruimtaak voor `page_views` ingepland (`purge_old_page_views`), of de tekst "13 maanden" geschrapt.

### Verzending en vervoerder
- [ ] Schriftelijk of per mail bij PostNL en DHL (en eventueel een fulfilmentpartner zoals Monta) gevraagd: mogen **butaan-gascassettes (UN 2037), gasaanstekers (UN 1057), lucifers en een powerbank (lithium-ion)** in een pakket naar NL en BE? Onder welke voorwaarden, en met welk contract? Antwoord bewaard.
- [ ] Besloten: één zending, meerdere zendingen of gevaarlijke onderdelen weglaten (rapport punt 5).
- [ ] Vlag voor gevaarlijke goederen in `web/src/lib/catalog/index.ts` en in `/admin/voorraad` gecorrigeerd (aanstekers, lucifers en waxinelichtjes; zie rapport punt 5).
- [ ] UN38.3-testrapport van de powerbank en de radio-accu opgevraagd bij de leverancier.
- [ ] Verpakking en etiket voor een zending met gevaarlijke stoffen volgens de voorwaarden van de vervoerder.
- [ ] Afspraak over retour van gas: "klant houdt ze" of "wij halen op" (rapport punt 6).
- [ ] Pakketverzekering of vervoerdersverzekering afgesloten.

### Betaling en boekhouding
- [ ] Mollie-account volledig geverifieerd (KYC). Testbetaling gedaan in testmodus. Pas daarna de live-sleutel.
- [ ] Moneybird (of ander boekhoudprogramma) gekoppeld, zodat elke bestelling een factuur krijgt. Nu zijn Monta en Moneybird nog stubs.
- [ ] Administratie bewaren: 7 jaar (fiscaal).

### Privacy (AVG)
- [ ] **Verwerkersovereenkomsten** geaccepteerd en opgeslagen (pdf of screenshot) bij: Vercel, Supabase (regio EU, Frankfurt of Ierland), Resend (kies EU-regio als dat kan). Voor Mollie geldt een eigen overeenkomst; lees hun voorwaarden.
- [ ] Moneybird en Monta toegevoegd aan de privacyverklaring zodra ze actief zijn, met verwerkersovereenkomst.
- [ ] Verwerkingsregister gemaakt (een tabel: gegevens, doel, grondslag, bewaartermijn, ontvanger).
- [ ] Procedure datalek op papier: wie belt wie, melden bij Autoriteit Persoonsgegevens binnen 72 uur als er risico is.
- [ ] Wie is contactpersoon voor verzoeken van klanten (inzage, verwijderen)? Mailbox `info@` wordt gelezen.

### Veiligheid en producten
- [ ] Per product opgevraagd (bij Action, groothandel of leverancier): fabrikant, adres, CE-verklaring of testrapport (gasstel EN 521, radio RED, lampen), batchnummer, Nederlandse gebruiksaanwijzing en waarschuwingen (GPSR, rapport punt 11).
- [ ] Zonder CE-papieren: "CE-gekeurd" weghalen van de site.
- [ ] Gebruiksaanwijzing van het gasstel en de cassettes in het pakket (Nederlands), met de koolmonoxide-waarschuwing.
- [ ] Op de pakbon de garantie- en retourinformatie.
- [ ] Controle of jullie "producent" zijn voor batterijen (Stibat), elektronica (Stichting OPEN) en verpakking (Verpact). Antwoord vastgelegd (rapport punt 11).
- [ ] **Bedrijfs- en productaansprakelijkheidsverzekering** afgesloten, met dekking voor gas, kaarsen en lithium. Vraag expliciet naar uitsluitingen voor brandbare artikelen.

### Outreach
- [ ] Outreach-mail aangepast (naam, bedrijf, adres, KvK, afmeldregel) volgens rapport punt 7.
- [ ] Lijst "niet mailen" aangemaakt en gekoppeld aan het versturen.
- [ ] Alleen bv, nv, stichting, vereniging of coöperatie gemaild; eenmanszaken, vof's en maatschappen niet (zoals `mayEmail` nu doet).

## Kort na de start

- [ ] Eerste echte bestelling volledig nagelopen: betaling, bevestigingsmail, factuur, verzending, retour (probeer een proefretour met jezelf).
- [ ] Klachtenroute werkt: wie leest `info@`, hoe snel, en wie beslist over terugbetaling.
- [ ] Omzet naar België bijhouden voor de OSS-drempel van € 10.000 (rapport punt 12).
- [ ] Na 3 maanden: laat een jurist of de Thuiswinkel Juridische helpdesk de teksten nalezen (optioneel, maar slim bij een product met gas en lithium).
- [ ] Datum "Laatst bijgewerkt" bijwerken bij elke wijziging in voorwaarden, retour en privacy.

## Wat NIET hoeft

- Een link naar het Europese ODR-platform: opgeheven op 20 juli 2025.
- Cookiebanner: de site gebruikt geen volgcookies; de bezoekersteller werkt zonder cookies. Voeg later wel een banner toe als je advertentie- of social-pixels toevoegt.
- Toestemming voor een winkelwagen in je eigen browser (noodzakelijk voor de dienst).

## Bronnen

- ACM, verplichte informatie bij koop: <https://consument.acm.nl/aankoop-dienst-annuleren/verplichte-informatie-bij-koop-product-dienst>
- Herroepingsknop (19 juni 2026): <https://rassers.nl/nieuws/herroepingsknop-webshop-2026/>
- Overheid, noodpakket (geen keurmerk): <https://www.denkvooruit.nl/veelgestelde-vragen/noodpakket>
- PostNL, verboden goederen: <https://www.postnl.nl/versturen/brief-of-kaart-versturen/hoe-verstuur-ik-een-brief-of-kaart/verboden-goederen-en-stoffen-binnenland/>
- PostNL, lithium: <https://www.postnl.nl/versturen/pakket-versturen/pakket-buitenland/verzendvoorwaarden/lithium-verzendvoorwaarden/>
- KvK, btw bij e-commerce in de EU: <https://kvk.nl/internationaal/btw-regels-voor-e-commerce-in-de-eu/>
- KvK, minderjarige ondernemers: <https://ondernemersplein.kvk.nl/regels-voor-minderjarige-ondernemers/>
- Telecommunicatiewet 11.7: <https://wetten.overheid.nl/BWBR0009950>
