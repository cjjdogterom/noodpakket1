# Juridisch rapport zonderstroomengas.nl (stand 1 december 2026)

> Dit is geen juridisch advies van een advocaat. Het is een controle door de compliance-agent. Laat de teksten vóór livegang bij voorkeur nog door een jurist lezen, vooral de punten 1 tot en met 6. Waar ik iets niet zeker weet, staat "controleer".

## Wat moet de eigenaar doen?

1. **Vul de bedrijfsgegevens in** (KvK, btw-nummer, adres, rechtsvorm). Zonder die gegevens mag de shop niet live. Zie punt 1 en `checklist-livegang.md`.
2. **Regel de verzending van gas, aanstekers, lucifers en powerbank.** PostNL neemt aanstekers en lucifers niet aan. Zonder afspraak met een vervoerder kun je het pakket niet beloven. Zie punt 5.
3. **Laat de ontwikkelaar een herroepingsknop bouwen** (verplicht sinds 19 juni 2026) en de bestelknop aanpassen. Zie punt 2 en 3.
4. **Stuur de outreach-mail pas als je naam, bedrijf en adres erin staan**, en alleen naar bedrijven waarvoor dat mag. Zie punt 7.
5. **Pas de teksten aan** met de voorstellen hieronder (voorwaarden, retour, privacy, "72-uursadvies"). Jij of de bouwer plakt ze in; ik heb niets aangepast.
6. **Vraag per product de CE-verklaring en veiligheidsinformatie op** bij de leverancier (punt 11).

## Overzicht

| # | Ernst | Onderwerp |
|---|---|---|
| 1 | Hoog | Bedrijfsgegevens leeg, rechtsvorm en leeftijd eigenaren |
| 2 | Hoog | Herroepingsfunctie (online "ontbinden"-knop) ontbreekt |
| 3 | Hoog | Bestelknop en informatie vóór de bestelling; informatie op papier of per mail |
| 4 | Hoog | Aansprakelijkheidsbeperking gaat te ver voor een gas- en vuurproduct |
| 5 | Hoog | Vervoer van gascassettes, aanstekers, lucifers, powerbank; retour van gas |
| 6 | Hoog | Retourpagina: fouten en ontbrekende stukken |
| 7 | Hoog | Outreach-mail aan bedrijven (Telecommunicatiewet, AVG) |
| 8 | Middel | "Officiële 72-uursadvies" en "volgens het 72-uursadvies" |
| 9 | Middel | Privacyverklaring: lacunes en een claim die niet klopt (bewaartermijn) |
| 10 | Middel | Doorgestreepte prijs en kortingscode |
| 11 | Middel | Productveiligheid, CE, afvalregistraties (GPSR, Stichting OPEN, Stibat) |
| 12 | Middel | Btw: 21%, Belgische klanten (OSS), kleineondernemersregeling |
| 13 | Laag | Overige teksten: reactietijden, claims, links, review-mail |

---

## 1. Bedrijfsgegevens zijn leeg (Hoog)

**Wat is er mis?** In `web/src/config/site.ts` staan `legalName`, `kvk`, `vat`, `street`, `postalCode`, `city` en `phone` leeg. De site toont nu "[invullen]" en een oranje melding. Een webshop moet de klant vóór de bestelling laten weten wie de verkoper is: naam, geografisch adres, e-mailadres, KvK-nummer en btw-nummer. Ontbreken die gegevens, dan is dat een overtreding van de informatieplicht en kan de ACM een boete geven.

**Regel.** Burgerlijk Wetboek 6:230m (informatie vóór een overeenkomst op afstand) en 3:15d (gegevens van een onderneming op de website). Zie <https://wetten.overheid.nl/BWBR0005290> en de ACM-uitleg <https://consument.acm.nl/aankoop-dienst-annuleren/verplichte-informatie-bij-koop-product-dienst>.

**Twee extra punten.**
- **Rechtsvorm.** Jullie zijn met twee. Samen een winkel drijven is meestal een **vof** (of maatschap), geen eenmanszaak. Bij een vof ben je persoonlijk aansprakelijk voor schulden. Kies dit bewust, eventueel een bv. Vraag de KvK of een boekhouder om hulp.
- **Leeftijd.** Zijn een of beide eigenaren jonger dan 18? Dan heb je toestemming van ouders nodig om je in te schrijven, of een handlichting van de kantonrechter (vanaf 16 jaar). Zie <https://ondernemersplein.kvk.nl/regels-voor-minderjarige-ondernemers/>. Ik weet de leeftijd niet; dit is een vraag voor jullie. Zonder inschrijving krijg je ook geen Mollie-account (KYC).

**Wat te doen.** Schrijf eerst in bij de KvK, vraag een btw-identificatienummer aan, en vul dan `company` in. Gebruik de naam zoals bij de KvK. Het adres op de site moet een adres zijn waar de klant jullie kan bereiken. Wil je je huisadres niet tonen, kies dan een zakelijk adres (bijvoorbeeld een bedrijfsverzamelgebouw); controleer bij de KvK wat zichtbaar wordt.

**Concrete tekst** voor de pagina "Contact" en onderaan elke e-mail (invullen):

> [Bedrijfsnaam, zoals bij de KvK] (handelend onder de naam zonderstroomengas.nl)
> [Straat nummer], [postcode] [plaats], Nederland
> KvK-nummer: [8 cijfers] · Btw-nummer: NL[...]B01
> E-mail: info@zonderstroomengas.nl · Telefoon: [nummer] (of laat telefoon weg en zeg: "Wij zijn alleen per e-mail bereikbaar")

Een telefoonnummer is niet verplicht, maar het e-mailadres wel. Zet je een nummer neer, dan moet je het ook opnemen.

---

## 2. Herroepingsfunctie ontbreekt (Hoog)

**Wat is er mis?** Sinds **19 juni 2026** moet een webshop die aan consumenten verkoopt een duidelijke online functie hebben om een overeenkomst te herroepen ("hier de overeenkomst ontbinden"). Op `/retour` staat alleen een e-mailadres en een modelformulier. Er is geen knop.

**Regel.** Nieuw artikel 6:230oa BW, op basis van Richtlijn (EU) 2023/2673. Volgens de bronnen die ik las werkt het zo: de klant vult online een korte verklaring in (naam, gegevens om de bestelling te vinden, e-mail voor de ontvangstbevestiging), bevestigt in een tweede stap, en krijgt direct een bevestiging per e-mail met datum en tijd. De functie moet de hele bedenktijd beschikbaar zijn en zonder account werken. Bronnen: <https://rassers.nl/nieuws/herroepingsknop-webshop-2026/> en <https://business.trustedshops.nl/blog/herroepingsknop>. Controleer de officiële wettekst (Kamerstuk 36860) voordat de bouwer start; ik heb de wettekst zelf niet kunnen openen.

**Wat te doen.** Laat de website-bouwer een pagina `/retour/herroepen` maken met een knop "Hier de overeenkomst ontbinden" in de footer en op `/retour`. Daarna "Ontbinding bevestigen". De e-mail naar de klant komt via de bestaande mailfunctie (Resend). Tot die knop live is, zeg niet dat de functie er is.

**Concrete tekst voor de knop en pagina:**

> **Knop (footer en /retour):** Overeenkomst ontbinden
> **Pagina:** Wil je je bestelling herroepen? Vul hieronder je naam, je bestelnummer en je e-mailadres in. Je hoeft geen reden te geven en geen account te maken.
> **Knop stap 1:** Verder
> **Overzicht:** Controleer je gegevens. Je herroept hiermee je bestelling [nummer] van [datum].
> **Knop stap 2:** Ontbinding bevestigen
> **Na het versturen:** We hebben je herroeping ontvangen op [datum, tijd]. Je krijgt een bevestiging per e-mail.

---

## 3. Bestelknop en informatie vóór de bestelling (Hoog)

**Wat is er mis?**

a. **Knoptekst.** De knop op `/afrekenen` zegt "Doorgaan naar betalen". De wet wil dat de knop duidelijk zegt dat je een betalingsverplichting aangaat. Rechters en de ACM beoordelen losse woorden als "Bestelling plaatsen" of "Bevestig bestelling" als onvoldoende. De veilige formulering is "Bestelling met betalingsverplichting". Zie art. 6:230v lid 3 BW en <https://mkbjuristen.nl/blog/ondernemen/ook-voor-bestelknoppen-bestaan-er-regels-en-ze-zijn-niet-onbelangrijk/>. Een slecht gemerkte knop kan betekenen dat de klant niet gebonden is.

b. **Informatie bij de knop.** Direct boven of onder de knop moeten de belangrijkste gegevens staan: wat je koopt, de totaalprijs, levertijd, de bedenktijd en de kosten van terugsturen. Nu staat er alleen een regel over betalen en de voorwaarden.

c. **Informatie op een duurzame drager.** De orderbevestiging per e-mail (`emails/customer.ts`) bevat geen informatie over bedenktijd, het modelformulier, de bedrijfsgegevens of de voorwaarden. Deze stukken moeten uiterlijk bij levering in een mail of op papier bij de klant zijn. Ontbreekt dit, dan loopt de bedenktijd 12 maanden langer door (art. 6:230o BW).

**Concrete tekst.**

> **Knop:** Bestelling met betalingsverplichting
> **Onder de knop:** Je betaalt [bedrag] incl. btw, verzending gratis. Levering meestal binnen 5 werkdagen. Je hebt 14 dagen bedenktijd na ontvangst. Terugsturen kost je zelf de verzendkosten. Door op de knop te klikken ga je akkoord met de [algemene voorwaarden] en bevestig je dat je de [privacyverklaring] hebt gelezen.

> **Toevoeging aan de orderbevestiging (mail):**
> Bedenktijd: je mag je bestelling binnen 14 dagen na ontvangst zonder reden herroepen. De termijn start op de dag dat je het laatste deel van je bestelling hebt ontvangen. Hoe het werkt, lees je op https://zonderstroomengas.nl/retour. Hieronder staan het modelformulier en onze bedrijfsgegevens. In de bijlage zitten onze algemene voorwaarden. [modelformulier + bedrijfsgegevens + voorwaarden als bijlage of tekst]

---

## 4. Aansprakelijkheidsbeperking (Hoog)

**Wat is er mis?** Artikel 10 van de voorwaarden beperkt de aansprakelijkheid tot het orderbedrag, behalve bij "opzet of grove nalatigheid". Jullie verkopen gas, aanstekers, kaarsen en lithium. Schade door brand, koolmonoxide of letsel kan veel hoger zijn dan €129,95. Tegen een consument kun je de aansprakelijkheid voor een gebrekkig product volgens de wet niet beperken (art. 6:192 BW), en een beding dat aansprakelijkheid voor dood of letsel uitsluit is voor consumenten verboden (zwarte lijst, art. 6:236 BW). Nu staat er "behalve bij opzet of grove nalatigheid"; dat dekt dit niet. Dat maakt het artikel misleidend, en een rechter kan het (deels) buiten werking stellen.

**Aanbeveling.** Schrap het cap-beding voor consumenten, of beperk het sterk. Regel daarnaast een **bedrijfs- en productaansprakelijkheidsverzekering** die gas en lithium dekt (zie checklist).

**Vervangende tekst voor artikel 10:**

> **10. Aansprakelijkheid**
> Wij zijn aansprakelijk voor schade die het gevolg is van een tekortkoming van ons, volgens de wet. Dat geldt ook voor schade door een gebrekkig product waarvoor de wet ons aansprakelijk maakt, en voor schade bij overlijden of letsel. Wij sluiten dat niet uit. Als je een bedrijf bent, is onze aansprakelijkheid beperkt tot het bedrag dat je voor de bestelling hebt betaald, behalve bij opzet of bewuste roekeloosheid.

---

## 5. Vervoer van gevaarlijke goederen (Hoog)

**Wat is er mis?** In het pakket zitten:
- 3 butaan-gascassettes (UN 2037),
- 5 gasaanstekers (UN 1057),
- 4 doosjes lucifers,
- een powerbank van 10.000 mAh (lithium-ion),
- een noodradio met ingebouwde lithium-ion-accu.

Wat ik vond:
- PostNL noemt op de pagina "Verboden goederen en stoffen binnenland" **aanstekers, gasbusjes en alle soorten lucifers** als goederen die je niet per post mag versturen. Die pagina gaat over post; controleer de pakkettenvoorwaarden. Bron: <https://www.postnl.nl/versturen/brief-of-kaart-versturen/hoe-verstuur-ik-een-brief-of-kaart/verboden-goederen-en-stoffen-binnenland/>. PostNL zegt in de algemene voorwaarden dat het geen gevaarlijke stoffen of verboden goederen aanneemt en dat de afzender aansprakelijk is.
- PostNL staat lithium in apparaten onder voorwaarden toe (maximaal 2 batterijen per zending, gekeurd, niet samen met gassen) en geen losse batterijen of "apparatuur met daarnaast batterijen". Een powerbank is zelf een losse accu. Zit hij in dezelfde doos als gas, dan is dat niet toegestaan. Bron: <https://www.postnl.nl/versturen/pakket-versturen/pakket-buitenland/verzendvoorwaarden/lithium-verzendvoorwaarden/>.
- DHL rekent "gevaarlijke stoffen" en batterijen bij de verboden goederen voor consumenten. Aanstekers, gas en lucifers worden daar niet bij naam genoemd. Controleer dit rechtstreeks bij DHL. Bron: <https://www.dhlecommerce.nl/nl/consument/support/verzenden/verboden-te-versturen>.

**Gevolg.** De belofte "gratis verzending, meestal binnen 5 werkdagen" en de verpakking in één doos kloppen waarschijnlijk niet voor dit pakket. Verstuurt een pakketdienst het toch, dan kan het pakket worden vernietigd of kunnen jullie aansprakelijk zijn bij brand.

**Fouten in de code** (alleen melden, ik wijzig niets):
- In `web/src/lib/catalog/index.ts` staat de vlag voor gasaansteker bij `kaarsen-aansteker`. Dat product zijn de **waxinelichtjes**. De echte aanstekers (`aanstekers`) en de `lucifers` hebben geen vlag.
- De verzendnotitie voor het gasstel zegt "gascassettes zitten apart in het pakket"; maar de cassettes zitten in het pakket en zijn product `gascassettes-3`.

**Wat te doen.** Kies vóór livegang een van deze wegen:
1. Een vervoerder of fulfilmentpartner met ADR/Limited Quantity-afspraken (vraag schriftelijk, zie checklist). Gebruik apart verpakte "gevaarlijke" zendingen en een zendingslabel.
2. Verstuur de gevaarlijke onderdelen apart (en laat de klant dit weten bij de bestelling). Dan geldt voor "bedenktijd" dat de termijn start bij ontvangst van het laatste deel.
3. Laat de gevaarlijke onderdelen uit het pakket en lever een lijst "dit moet je zelf kopen" (dit wijzigt het product; beslissing voor jullie).

**Tekst voor de voorwaarden (vervangt de laatste regel van artikel 6):**

> Je pakket kan uit meerdere zendingen bestaan. Butaan-gascassettes, gasaanstekers, lucifers en producten met een lithium-accu vallen onder de regels voor gevaarlijke stoffen. Daarom versturen we ze soms apart of met een andere vervoerder. Je betaalt hiervoor niets extra. We laten je in de verzendmail weten welke zendingen onderweg zijn. De bedenktijd begint op de dag nadat je het laatste deel hebt ontvangen.

**Tekst voor de productpagina en de bevestiging:** "Het pakket kan in twee of meer zendingen komen. Levering binnen 5 werkdagen is een streven; uiterlijk binnen 30 dagen."

---

## 6. Retourpagina: fouten en ontbrekende stukken (Hoog)

Pagina: `web/src/app/retour/page.tsx`. Wat klopt: 14 dagen bedenktijd, terugsturen binnen 14 dagen na melding, terugbetalen binnen 14 dagen, wachten tot de producten terug zijn. Wat niet klopt of ontbreekt:

1. **Herroepingstermijn begint pas bij het laatste deel.** Als het pakket in meerdere zendingen komt (punt 5), begint de termijn na ontvangst van het laatste deel. Nu staat er alleen "na ontvangst".
2. **Gas terugsturen.** Een klant mag per post geen gascassettes of aanstekers terugsturen (zie punt 5), maar de wet staat toe dat hij zonder reden herroept. Je mag het recht niet beperken voor een ongeopend pakket. Kies: (a) de klant mag de gevaarlijke onderdelen houden en krijgt het bedrag terug, of (b) jullie halen ze op op eigen kosten. Zeg het erbij.
3. **Uitzonderingen kloppen niet met het product.** "Drinkwater en levensmiddelen" en "EHBO-materialen" zitten niet in het pakket (eten en water ontbreken; de EHBO-set is geen onderdeel). De uitzondering voor verzegelde hygiëneproducten past niet. Haal dit weg, anders lijkt het alsof de klant minder rechten heeft. Het pakket is ook niet "op maat gemaakt" als de klant onderdelen weglaat. Dus geen uitzondering voor persoonlijk samengestelde producten.
4. **Modelformulier** wijkt af van het wettelijke model. Het bevat geen adres van de verkoper en geen regel voor de handtekening (alleen bij papier). Gebruik de tekst hieronder.
5. **Geen bedrijfsadres** zolang de gegevens leeg zijn (punt 1).
6. **"Ongebruikt"** is te streng. De klant mag het product uitproberen zoals in een winkel. Je mag alleen een vergoeding vragen voor waardevermindering door gebruik dat verder gaat dan nodig om te testen. Dat staat wel zo in de tekst, maar de zin "ongebruikt" bovenaan zegt het tegenovergestelde.

**Vervangende tekst voor de hele pagina "Retourneren" (invullen tussen haakjes):**

> **Retourneren en bedenktijd**
> Je hebt 14 dagen bedenktijd, zonder dat je een reden hoeft te geven. De 14 dagen beginnen op de dag nadat jij (of iemand die jij aanwijst, behalve de vervoerder) het laatste deel van je bestelling hebt ontvangen.
>
> **Zo herroep je**
> - Klik op "Overeenkomst ontbinden" in de footer van de site, of mail naar info@zonderstroomengas.nl met je bestelnummer, of gebruik het modelformulier hieronder.
> - Je krijgt direct een bevestiging per e-mail.
>
> **Terugsturen**
> - Stuur de producten binnen 14 dagen nadat je ons hebt laten weten dat je herroept naar [adres]. De kosten van terugsturen zijn voor jou.
> - **Gascassettes, gasaanstekers en lucifers** stuur je niet op. Die mag je houden of veilig weggooien. Je krijgt de prijs daarvoor terug. [Of: Wij halen ze op: mail ons.]
> - Je mag het pakket uitpakken en bekijken zoals je dat in een winkel zou doen. Is een product daardoor minder waard geworden, dan kunnen we daarvoor een bedrag aftrekken.
>
> **Terugbetaling**
> We betalen het bedrag voor de teruggestuurde producten, inclusief de oorspronkelijke verzendkosten (nu gratis), binnen 14 dagen nadat je hebt laten weten dat je herroept. We betalen terug op dezelfde manier als je hebt betaald. We mogen wachten met terugbetalen tot we de producten hebben ontvangen, of tot je bewijst dat je ze hebt teruggestuurd. Stuur je maar een deel terug, dan betalen we dat deel terug.
>
> **Kapot of iets vergeten?** Mail ons binnen een redelijke tijd, met een foto. We sturen het ontbrekende of beschadigde onderdeel kosteloos na.
>
> **Modelformulier voor herroeping** (alleen invullen en terugsturen als je de overeenkomst wilt herroepen)
> Aan: [bedrijfsnaam], [adres], [e-mailadres]
> Ik deel u hierbij mee dat ik onze overeenkomst betreffende de verkoop van de volgende producten herroep: [product].
> Besteld op / ontvangen op: [datum]
> Naam: [naam]
> Adres: [adres]
> Handtekening (alleen als je dit formulier op papier indient): [handtekening]
> Datum: [datum]

---

## 7. Outreach-mail aan bedrijven (Hoog)

**Waar?** `web/src/data/admin/outreach.ts` en `web/src/app/admin/leads/page.tsx`. Jullie mailen bedrijven in postcodes 1056 en 1057 met code BAARSJES10.

**Wat goed is.** De code `mayEmail` mailt alleen bv's, nv's, stichtingen, verenigingen en coöperaties. Eenmanszaak, vof en maatschap vallen af. Dat is de voorzichtige lezing van art. 11.7 Telecommunicatiewet en een goede keuze. Er staat ook een afmeldregel in.

**Wat ontbreekt of mis kan gaan.**
1. **Afzender.** In de mail staat geen bedrijfsnaam, geen adres en geen KvK-nummer, alleen "[jouw naam]" en de naam van de site. De wet vraagt dat de afzender zijn echte identiteit en een geldig adres of nummer geeft waar de ontvanger kan afmelden (art. 11.7 lid 7; controleer de tekst op <https://wetten.overheid.nl/BWBR0009950>). "Antwoord met afmelden" is prima, maar dan moet je ook echt die afmeldingen bijhouden.
2. **Uitzondering voor openbare adressen.** Volgens een samenvatting van art. 11.7 lid 3 is toestemming niet nodig bij rechtspersonen en bij ondernemers als hun e-mailadres voor dit doel openbaar is gemaakt. Controleer de precieze eisen bij ACM voordat je mailt. Houd in elk geval de voorzichtige regel aan.
3. **AVG.** Staat er een persoonsnaam in het adres (bijvoorbeeld jan@bedrijf.nl), dan is het een persoonsgegeven. Je moet dan melden waar je het adres vandaan hebt, waarom je het gebruikt en hoe lang je het bewaart (art. 14 AVG). Noteer in de privacyverklaring "Zakelijke contacten".
4. **Toon.** "Wij zijn twee jongens uit de buurt" is eerlijk, maar zonder bedrijfsnaam kan het als anoniem overkomen. Voeg de bedrijfsnaam toe.
5. **Code.** BAARSJES10 staat in de mail "voor bedrijven", maar werkt ook voor consumenten. Dat is geen overtreding, maar noem het niet "alleen voor bedrijven".

**Concrete tekst (vervangt de afsluiting van de mail):**

> Met vriendelijke groet,
> [Voor- en achternaam]
> [Bedrijfsnaam], handelend onder de naam zonderstroomengas.nl
> [Straat nummer, postcode plaats] · KvK [nummer]
> info@zonderstroomengas.nl
>
> U ontvangt deze mail omdat dit e-mailadres op de website van uw organisatie staat. Wilt u geen e-mail meer van ons ontvangen? Antwoord dan met "afmelden" of mail naar info@zonderstroomengas.nl, dan mailen we u niet meer. We bewaren dan alleen uw e-mailadres in een lijst "niet mailen".

**Let op:** stuur zelf pas als punt 1 klaar is. Ik heb niets verstuurd.

---

## 8. "Officiële 72-uursadvies" (Middel)

**Wat is er mis?**
- `web/src/config/site.ts`: `tagline: "Het officiële 72-uursadvies, eerlijk samengesteld."`. De tagline wordt op dit moment nergens op de site getoond (controleer), maar hij kan later op social media of in zoekmachines terechtkomen.
- `web/src/app/zakelijk/page.tsx`: de beschrijving (die zoekmachines tonen) zegt "Volgens het 72-uursadvies".
- De overheid zegt zelf: "De overheid geeft geen keurmerk aan kant-en-klare noodpakketten." Het advies van Denk Vooruit is dat je zelf een pakket samenstelt voor de eerste 72 uur, inclusief water en eten. Zie <https://www.denkvooruit.nl/veelgestelde-vragen/noodpakket>. Jullie pakket heeft geen eten en water. Een claim dat het "officieel" is of "volgens" het advies, kan klanten doen geloven dat de overheid het goedkeurt. Valse goedkeuringsclaims staan op de zwarte lijst van oneerlijke handelspraktijken (art. 6:193g BW; zie <https://www.acm.nl/nl/verkoop-aan-consumenten/oneerlijke-handelspraktijken>).

**Wat te doen.** Haal "officiële" weg. Zeg wat je wel kunt zeggen: dat het pakket past bij het advies om thuis voorbereid te zijn, met de eerlijke aanvulling over eten en water.

**Vervangende tekst:**

> **Tagline:** Een noodpakket voor als stroom en gas uitvallen.
> **Zakelijk (beschrijving):** Noodpakketten voor je personeel, bewoners of leerlingen. Hetzelfde pakket als voor thuis, in grotere aantallen, eventueel met je eigen logo. Eten en water zitten er niet in; de overheid adviseert die zelf in huis te halen.
> **Op de site, onder "Wat zit erin":** Dit pakket is niet door de overheid goedgekeurd. De overheid geeft geen keurmerk aan noodpakketten. Het helpt bij koken, licht, warmte, nieuws en opladen. Voor eten en water volg je zelf het advies van [denkvooruit.nl](https://www.denkvooruit.nl).

---

## 9. Privacyverklaring (Middel)

**Wat klopt.** Doel per gegeven, bewaartermijn 7 jaar voor facturen, recht op inzage, klachtmogelijkheid bij de AP, geen reclamecookies.

**Wat ontbreekt of is niet waar.**
1. **Bewaartermijn bezoekersgegevens: 13 maanden.** In de database staat wel een functie `purge_old_page_views()` (verwijdert na 400 dagen), maar nergens wordt die aangeroepen: niet in `vercel.json` en niet in de code. De tekst belooft meer dan er gebeurt. Laat de bouwer de functie dagelijks inplannen, of pas de tekst aan.
2. **"Niet terug te rekenen naar jou".** Het is een hash van een geheime sleutel, dag, IP-adres en browser. Zonder de sleutel kun je er geen persoon uit afleiden, maar het blijft een pseudoniem persoonsgegeven. Schrijf het eerlijk. Er is geen toestemming nodig voor tellen zonder cookies en zonder gegevens op het apparaat te zetten, maar je hebt wel een grondslag nodig (gerechtvaardigd belang).
3. **Rechtsgrond ontbreekt** bij: bezoekersteller, zakelijke leads, review-uitnodiging, herinnering aan houdbaarheid. Noem per doel de grondslag.
4. **Ontvangers.** Moneybird (facturen) en Monta (fulfilment) staan in de code maar niet in de tekst. Voeg ze toe zodra ze actief zijn. Mollie bepaalt zelf waarom en hoe het betaalgegevens gebruikt; noem het als eigen verantwoordelijke.
5. **Zakelijke contacten (outreach)** staan er niet in (zie punt 7).
6. **Verwerkersovereenkomsten** met Vercel, Supabase en Resend moeten geaccepteerd en bewaard zijn (zie checklist). De tekst zegt "afspraken over beveiliging"; zorg dat dat klopt.
7. **Review-uitnodiging.** Een mail 7 dagen na levering met een link naar een review is een commerciële mail. Mag naar bestaande klanten voor eigen gelijksoortige producten, als je de klant bij het bestellen een duidelijke manier geeft om dit te weigeren en bij elke mail weer (art. 11.7 lid 4 Telecommunicatiewet). Nu staat er in de checkout geen weigermogelijkheid. Voeg toe of schakel de review-mail pas in als dat er staat.
8. **Datalek.** Zet een korte procedure klaar (melden bij AP binnen 72 uur als er risico is). Geen tekst nodig op de site.
9. **Verwerkingsregister.** Maak een eenvoudig register (art. 30 AVG): welke gegevens, waarom, bij wie, hoe lang. Een tabel is genoeg.

**Concrete teksten.**

> **Welke gegevens en waarom (vervangt de lijst):**
> - **Bestellen:** naam, adres, e-mailadres, telefoonnummer (optioneel), je bestelling en de betaalstatus. Om je bestelling te leveren en je te helpen (uitvoering van de overeenkomst).
> - **Betalen:** Mollie regelt de betaling en is zelf verantwoordelijk voor de gegevens die het daarvoor gebruikt. Wij zien alleen of en hoe je hebt betaald.
> - **Boekhouding:** facturen en betaalgegevens bewaren we 7 jaar omdat de wet dat vraagt (wettelijke plicht).
> - **Bezoekers tellen:** we tellen zonder cookies hoeveel mensen de site bezoeken (gerechtvaardigd belang: de site verbeteren). We maken per dag een code van je IP-adres en browser met een geheime sleutel. Het is geen naam of adres; zonder de sleutel kunnen we er geen persoon uit afleiden. We bewaren de dag, de pagina, de code en de site waarvan je kwam, maximaal 13 maanden.
> - **Review en herinneringen:** na levering sturen we je soms één mail met een verzoek om een review (gerechtvaardigd belang, voor ons eigen vergelijkbare product). Je kunt dit bij het bestellen weigeren en via de afmeldlink in de mail. Een herinnering over houdbaarheid sturen we omdat het bij de dienst hoort.
> - **Zakelijke contacten:** we mailen soms bedrijven in De Baarsjes en Bos en Lommer op het e-mailadres dat zij zelf op hun website hebben gezet. Dat doen we met een afmeldmogelijkheid en bewaren alleen het adres om je niet nog eens te mailen (gerechtvaardigd belang).
>
> **Bewaartermijn bezoekersgegevens:** [alleen laten staan als de verwijdering dagelijks draait]

---

## 10. Doorgestreepte prijs en kortingscode (Middel)

**Doorgestreepte prijs.** `web/src/components/package/PriceTag.tsx` zet € 129,95 doorgestreept naast de lagere prijs als de klant onderdelen weglaat ("Heb ik al"). Dat is geen echte prijsverlaging van hetzelfde product: het pakket is dan kleiner. De ACM staat een doorgestreepte prijs alleen toe als dat de laagste prijs was die je zelf in de laatste 30 dagen vroeg voor hetzelfde product (Omnibus-regel). Zie <https://www.acm.nl/system/files/documents/acm-leidraad-prijsweergave-en-vergelijkingen.pdf>. De regel geldt niet voor "uitleg": kies een neutrale weergave.

**Voorstel:** haal de doorhaling weg en laat staan: "Compleet pakket € 129,95. Je betaalt minder voor wat je al hebt."

**Kortingscode.** In het afrekenen staat het totaal doorgestreept na een code. Dat is in orde, want de korting staat apart benoemd. De code BAARSJES10 geeft 10% op het pakket. Zorg dat de code een einddatum of maximaal gebruik heeft; dan is hij geen blijvende "nepkorting". In de mail staat "10% korting"; zet er geen verloopdatum in als die er niet is.

**Prijs van onderdelen.** De "Heb ik al"-korting per onderdeel (bijv. € 8 voor de jerrycan) mag niet hoger zijn dan de waarde in het pakket; controleer dat de som van de kortingen onder de pakketprijs blijft (dit staat al als controle in de admin).

---

## 11. Productveiligheid, CE, afval (Middel)

1. **GPSR (Verordening (EU) 2023/988, sinds 13 december 2024).** Een online verkoper moet bij het aanbod laten zien: naam en adres van de fabrikant (of importeur/EU-vertegenwoordiger), een herkenbaar type of batch, en de veiligheidswaarschuwingen en instructies in het Nederlands. Bron (praktijkuitleg): <https://webwinkelcommunity.nl/kennisbank/gpsr-uitgelegd-voor-webshops/>. Jullie verkopen goederen van Action/Alibaba/groothandels. Controleer wie de fabrikant is en vraag de gegevens op. Als jullie zelf een merk op het pakket zetten, kunnen jullie als fabrikant gelden.
2. **CE-claims.** De catalogus zegt "CE-gekeurd" bij de radio. Vraag een CE-verklaring (RED) op. Het gasstel valt onder Verordening (EU) 2016/426 (gastoestellen); vraag EN 521 en een CE-verklaring (staat al in de conceptmail naar leveranciers). Zonder papieren: de claim weghalen.
3. **Reddingsdekens "tot 90% warmte".** Een claim op de verpakking van de leverancier mag je overnemen als je de bron kunt tonen; zet bij twijfel "houden warmte vast".
4. **"± 400 uur kaarslicht"** (`page.tsx`): 100 waxinelichtjes × 4 uur. Dat is een optelsom, niet 400 uur licht in een kamer. Zet erbij: "100 waxinelichtjes, elk ongeveer 4 uur".
5. **Afvalregistraties.** Voor batterijen (Stibat) en elektronica (Stichting OPEN) geldt geen minimumhoeveelheid als je als producent of importeur de apparaten op de Nederlandse markt brengt; voor verpakkingen (Verpact) geldt een drempel van 50.000 kg per jaar. Bron: <https://kidv.nl/producentenverantwoordelijkheid> en <https://www.thuiswinkel.org/kennisbank/kennisartikelen/afvalbeheersbijdrage-verpakkingen/>. Wie "producent" is, hangt af van wie het product voor het eerst in NL op de markt brengt. Koop je bij een Nederlandse winkel of groothandel, dan heeft die meestal al betaald. Importeer je uit het buitenland, dan niet. Vraag de leverancier en controleer bij Stichting OPEN en Stibat.

---

## 12. Btw (Middel)

- **Tarief.** Alle onderdelen vallen onder 21% (batterijen, lampen, kaarsen, gas, dekens, radio). De catalogus heeft ook drie producten met 9% (eten, water); die zitten niet in het pakket en staan in de upsells (uit). Voor het pakket is 21% op de hele prijs correct. Een pakket met eten of water erin zou de btw moeten splitsen; de code doet dat al (`vat9Cents`).
- **Belgische klanten.** Verkoop je voor meer dan **€ 10.000 per jaar** aan consumenten in andere EU-landen (samen), dan reken je de btw van het land van de klant en doe je aangifte via de OSS. Bron: <https://kvk.nl/internationaal/btw-regels-voor-e-commerce-in-de-eu/>. Houd de omzet naar België bij.
- **Kleineondernemersregeling (KOR).** Is de omzet in Nederland lager dan € 20.000 per jaar, dan kunnen jullie de KOR kiezen. Dan zet je geen btw op de factuur. Dit past niet bij "inclusief btw" op de site. Kies bewust met de belastingadviseur.
- **Factuur.** Elke bestelling moet een factuur krijgen als de klant er om vraagt, en altijd bij zakelijke klanten. Moneybird is nog een stub (`docs/backend-notities.md`).

---

## 13. Overige punten (Laag)

1. **Reactietijd klopt niet overal.** Contact: "binnen 1 werkdag". FAQ: "op werkdagen". Voorwaarden: "binnen 5 werkdagen" voor een klacht. Kies één waarheid en gebruik die overal: "Binnen 2 werkdagen een reactie; binnen 5 werkdagen een oplossing."
2. **Link ConsuWijzer.** Voorwaarden verwijst naar `consuwijzer.nl`. Het adres is veranderd naar <https://consument.acm.nl>. Controleer of de link werkt en pas aan.
3. **Europees ODR-platform.** Dat is opgeheven op 20 juli 2025; de link is niet meer verplicht. Jullie hebben die ook niet gezet. Zo laten. Bron: <https://www.thuiswinkel.org/kennisbank/kennisartikelen/webshops-zijn-niet-langer-verplicht-een-link-naar-het-eu-geschillenplatform-te-plaatsen/>.
4. **Klachtenregeling / geschillencommissie.** Niet verplicht. Een aansluiting (Stichting Webshop Keurmerk, Thuiswinkel) maakt de shop betrouwbaarder, maar kost geld.
5. **Overeenkomst komt tot stand bij betaling.** Dat mag. Zet erbij dat de bevestiging per mail volgt (staat al). Als de betaling mislukt, geen overeenkomst; zeg dat in de checkout.
6. **Abonnement "Altijd vers".** Staat niet meer op de site (de code negeert oude regels) maar er staan nog mails voor in `emails/customer.ts` en cron-taken. Zet het nooit terug zonder juridische check: voor een abonnement gelden aparte regels (duidelijke opzegmogelijkheid, vooraf informatie over de looptijd).
7. **"Garantie" in artikel 8.** De tekst "binnen een redelijke termijn na ontdekking" is goed (wettelijk: binnen bekwame tijd; twee maanden worden doorgaans als bekwaam gezien). Zet erbij dat de klant geen "garantie" nodig heeft: dit is een wettelijk recht. Voorstel: "Dit recht heb je altijd, ook zonder fabrieksgarantie."
8. **Algemene voorwaarden: "Kennelijke fouten binden ons niet".** Prima, maar zet erbij dat je de klant dan binnen 14 dagen het geld teruggeeft (staat al bij artikel 4).
9. **Voorwaarden: toepasselijk recht (artikel 12).** Goed. De bescherming van Belgisch consumentenrecht blijft; geen aanpassing nodig.
10. **Bijgewerkt-datum.** Voorwaarden en retour: 30 november 2026; privacy: 1 december 2026. Werk de datum bij elke wijziging bij.
11. **Toegankelijkheid.** Sinds 28 juni 2025 gelden eisen voor webwinkels. Bedrijven met minder dan 10 medewerkers en een omzet onder € 2 miljoen zijn uitgezonderd (microbedrijf). Controleer dit bij jullie rechtsvorm; geen actie nu.

---

## Bronnen en vertrouwen

Gecontroleerd op 1 december 2026 via zoekopdrachten en de pagina's die genoemd staan. Van sommige wetsartikelen kon ik de officiële tekst niet openen (wetten.overheid.nl blokkeerde de pagina); daar baseer ik me op bronnen van advocaten en branche, en staat "controleer". De artikelnummers van het Burgerlijk Wetboek, de Telecommunicatiewet en de AVG zijn volgens mijn kennis juist; de herroepingsfunctie (6:230oa) is nieuw en nog door één bron bevestigd (twee blogs, geen Staatsblad gezien).

Zie ook: `checklist-livegang.md` voor de taken die niet in de teksten zitten.
