# FAQ-voorstellen voor zonderstroomengas.nl

Stand: 1 december 2026. Alles hieronder is een concept. Niets is op de site gezet. De antwoorden zijn geschreven in B1 en zijn kort genoeg voor het formaat van `web/src/components/faq/faq-data.ts` (vraag `q` en antwoord `a`, gewone tekst, geen opmaak). Dat is ook wat in de FAQPage-structured data komt.

## Wat moet de eigenaar doen?

1. **Lees de bronnen en keur de antwoorden goed.** Elk antwoord heeft een bron. Controleer ze nog een keer vlak voor je publiceert. Overheidspagina's kunnen veranderen.
2. **Laat de website-bouwer de vragen toevoegen** aan `faq-data.ts`. Ik heb de code niet aangepast.
3. **Let op de volgorde.** De homepage toont alleen de eerste 4 vragen (`faq.slice(0, 4)`). Zet de nieuwe vragen dus **na** de bestaande vier als je de homepage ongewijzigd wilt houden. Of kies bewust welke vier bovenaan staan. Mijn voorstel staat onder "Volgorde".
4. **Beslis over vraag 5** (voor hoeveel personen het pakket is). Zie de opmerking bij die vraag.
5. **Pas ook het bestaande antwoord over het gasstel aan.** Zie onderaan, "Bestaande vraag aanpassen".

## De 8 nieuwe vragen

### 1. Wat moet ik doen als de stroom uitvalt?

**Antwoord:** Kijk eerst of de buren ook geen stroom hebben. Zo ja, dan is het een storing van het net. Bel niet 112, maar het gratis storingsnummer 0800-9009. Houd koelkast en vriezer dicht, haal gevoelige apparaten uit het stopcontact en blijf warm in één kleine kamer. Meer staat in onze gids.

**Bron:** Liander, oorzaak storing achterhalen (https://www.liander.nl/storingen-en-onderhoud/oorzaak-storing-achterhalen); Denk Vooruit, Geen stroom (https://www.denkvooruit.nl/risicos/risicos-in-nederland/geen-stroom). Gelezen op 1 december 2026.
**Koppel aan:** gids 1 (`/gids/stroomstoring-wat-te-doen`).

### 2. Wie bel ik bij een stroomstoring?

**Antwoord:** Bel het Nationaal Storingsnummer: 0800-9009. Het is gratis en dag en nacht bereikbaar. Bel 112 alleen als er levensgevaar is. Een stroomstoring is geen noodgeval. Kijk ook op de storingspagina van je netbeheerder. In Amsterdam is dat Liander.

**Bron:** Liander, oorzaak storing achterhalen (zie boven); Denk Vooruit, Geen stroom. Gelezen op 1 december 2026.
**Opmerking:** Dit is het nummer van netbeheerders in Nederland. Controleer het nummer bij elke herziening van de tekst.

### 3. Hoe lang blijft eten goed in de koelkast en vriezer zonder stroom?

**Antwoord:** Houd de deuren dicht. Een half uur is meestal geen probleem. Een paar uur of een dag wel. Het Voedingscentrum geeft geen vast aantal uren. Is het eten in de vriezer nog hard, dan kun je het terugzetten. Is het zacht, vries het dan niet opnieuw in en eet het binnen 2 dagen op. Is vlees of vis helemaal ontdooid, gooi het dan weg.

**Bron:** Voedingscentrum, wat moet ik doen met mijn eten bij een stroomstoring (https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/veilig-eten/wat-moet-ik-doen-met-mijn-eten-in-de-koelkast-of-vriezer-bij-een-stroomstoring.aspx). Gelezen op 1 december 2026.
**Koppel aan:** gids 1.

### 4. Wat adviseert de overheid voor een noodpakket?

**Antwoord:** De overheid adviseert dat je 72 uur zelf kunt redden, bijvoorbeeld bij een lange stroomuitval. Op denkvooruit.nl staat de lijst: water (3 liter per persoon per dag), houdbaar eten, een radio op batterijen, een zaklamp, kaarsen en lucifers, dekens, een EHBO-doos, een powerbank, contant geld en papieren. Een noodpakket is niet verplicht. Ons pakket dekt een deel van de lijst. Eten, water en een EHBO-doos zitten er niet in.

**Bron:** Denk Vooruit, stel je noodpakket samen (https://www.denkvooruit.nl/bereid-je-voor/stel-je-noodpakket-samen) en veelgestelde vragen (https://www.denkvooruit.nl/veelgestelde-vragen). Gelezen op 1 december 2026.
**Koppel aan:** gids 4.
**Let op:** Noem ons pakket niet "het officiële 72-uurspakket". We zeggen alleen dat we een deel van de lijst dekken.

### 5. Voor hoeveel mensen is het pakket, en hoeveel water heb ik nodig?

**Antwoord (voorstel, eigenaar moet kiezen):** Reken op 3 liter water per persoon per dag. Voor één persoon is dat 9 liter voor 72 uur. De jerrycan van 10 liter in het pakket past daarbij. Zijn jullie met meer mensen, dan heb je meer water nodig. Water zit niet in het pakket. Je vult de jerrycan zelf met kraanwater.

**Bron:** Denk Vooruit, stel je noodpakket samen; Voedingscentrum, noodvoorraad (https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/boodschappen-doen/moet-ik-een-noodpakket-met-eten-en-drinken-in-huis-hebben.aspx). Gelezen op 1 december 2026.
**Eigenaar beslist:** De homepage zegt nu "Eén doos voor je hele huishouden". De inhoud (twee fleecedekens, drie reddingsdekens, drie gascassettes, één jerrycan van 10 liter) past bij één of twee personen. Beslis of je schrijft "voor 1 à 2 personen", of dat je dit weg laat. Vul daarna dit antwoord aan met de zin: "Dit pakket is bedoeld voor [aantal] personen."

### 6. Hoe blijf ik warm zonder verwarming?

**Antwoord:** Houd ramen en deuren dicht. Blijf met elkaar in de kleinste ruimte in huis, dan wordt die sneller warm. Trek meerdere lagen aan en gebruik dekens. Gebruik nooit een gasstel of barbecue om te verwarmen. Daar komt koolmonoxide van, dat je niet ruikt en niet ziet.

**Bron:** Denk Vooruit, Geen stroom; Veiligheidsregio Amsterdam-Amstelland, stroomuitval Amsterdam-West (https://veiligheidsregioaa.nl/organisatie/incidentenindex/stroomuitval-amsterdam-west/); Brandweer, koolmonoxide (https://www.brandweer.nl/onderwerpen/koolmonoxide/). Gelezen op 1 december 2026.
**Koppel aan:** gids 3.

### 7. Werkt een radio bij stroomuitval, en welke zender moet ik zoeken?

**Antwoord:** Ja, met een radio op batterijen, zonne-energie of een slinger. Bij een storing zonder stroom en internet blijft de regionale omroep vaak uitzenden. Zoek van tevoren de zender van jouw regio op denkvooruit.nl. Een radio met DAB kiest je regionale omroep zelf. Onze noodradio werkt met slinger en zonnepaneel.

**Bron:** Denk Vooruit, de juiste radiozender (https://www.denkvooruit.nl/bereid-je-voor/zo-krijg-je-een-waarschuwing/radio). Gelezen op 1 december 2026.
**Controleer:** Of de noodradio in het pakket DAB heeft en welke banden hij ontvangt. Dat staat niet in mijn bronnen. Haal de zin over DAB weg als het niet klopt.

### 8. Wat zit er niet in het pakket en wat moet ik zelf kopen?

**Antwoord:** Er zitten geen eten en water in. Ook ontbreken een EHBO-doos, hygiëne-spullen, een CO-melder, contant geld en kopieën van je papieren. Denk ook aan medicijnen, babyvoeding en voer voor huisdieren als dat voor jou geldt. Bij Denk Vooruit staat de volledige lijst.

**Bron:** Denk Vooruit, stel je noodpakket samen. Gelezen op 1 december 2026.
**Koppel aan:** gids 4.

## Volgorde

Mijn voorstel voor de nieuwe volgorde in `faq-data.ts`. De eerste vier komen op de homepage:

1. Wat zit er in het pakket? (bestaand)
2. Voor hoeveel mensen is het pakket, en hoeveel water heb ik nodig? (nieuw, vraag 5, zodra de eigenaar heeft gekozen)
3. Zitten eten en water erin? (bestaand)
4. Mag ik het gasstel binnen gebruiken? (bestaand, aangepast)
5. Wat kost verzenden? (bestaand)
6. Hoe lang doe ik met het gas? (bestaand)
7. Kan ik mijn bestelling terugsturen? (bestaand)
8. Hoe bereik ik jullie? (bestaand)
9. De nieuwe vragen 1, 2, 3, 4, 6, 7 en 8.

Zo blijft de homepage dicht bij wat nu staat en komen de nieuwe informatieve vragen op `/faq`.

## Bestaande vraag aanpassen: "Mag ik het gasstel binnen gebruiken?"

**Nu staat er:** "Alleen bij een wijd open raam of buiten, nooit als verwarming. Een gasstel maakt koolmonoxide (CO): onzichtbaar, reukloos en gevaarlijk."

**Voorstel (strenger en voorzichtiger):** "Gebruik het gasstel het liefst buiten. Binnen alleen als er veel buitenlucht doorheen stroomt, bijvoorbeeld met een open raam en een open deur. Nooit in een afgesloten ruimte of tent, nooit als verwarming en nooit zonder dat je erbij blijft. Een gasstel maakt koolmonoxide (CO): onzichtbaar, reukloos en gevaarlijk. Een CO-melder zit niet in het pakket. De brandweer adviseert er een bij apparaten op gas. Voel je hoofdpijn, duizeligheid of misselijkheid, zet het gasstel dan uit, ga naar buiten en bel 112."

**Bron:** Brandweer, kamperen en koolmonoxide (https://www.brandweer.nl/onderwerpen/kamperen/, https://www.brandweer.nl/onderwerpen/koolmonoxide/); Gezondheid.be (https://www.gezondheid.be/artikel/veiligheid/voorzichtig-met-koffergastoestellen-16269).
**Let op:** Controleer eerst het punt "Veiligheid gasstel" in `technisch.md`.
