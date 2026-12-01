# Standaardantwoorden per e-mail

> **Wat moet de eigenaar doen?**
> 1. Vul eerst de bedrijfsgegevens in `web/src/config/site.ts` (zie `ontbrekend.md`). Meerdere antwoorden hieronder hebben een retouradres of telefoonnummer nodig.
> 2. Kopieer het juiste antwoord, vul de [plaatshouders] in en verstuur het zelf vanuit info@zonderstroomengas.nl. Deze teksten zijn concepten: er is niets verstuurd.
> 3. Beslis de punten die met **[BESLISSING]** zijn gemarkeerd (o.a. retourkosten gascassettes, verzending in delen). Tot die tijd: gebruik de neutrale tekst.
> 4. Pas de handtekening aan met je eigen naam. Controleer een antwoord altijd tegen de order in `/admin/orders` voordat je het verstuurt.

## Afspraken voor alle antwoorden

- Toon: vriendelijk, kort, B1. Geen emoji. Geen beloftes die de voorwaarden niet geven.
- Reactietermijn: de voorwaarden (art. 8) beloven een reactie binnen **5 werkdagen**, de contactpagina belooft **1 werkdag**. Houd 1 werkdag aan.
- Plaatshouders: `[voornaam]`, `[ordernummer]`, `[datum]`, `[track-en-trace-link]`, `[bedrag]`, `[retouradres]`, `[jouw naam]`.
- Vaste handtekening:

```
Groet,
[jouw naam]
zonderstroomengas.nl
info@zonderstroomengas.nl
```

## Overzicht

| # | Situatie |
|---|---|
| 1 | Waar is mijn pakket? |
| 2 | Pakket is beschadigd aangekomen |
| 3 | Er ontbreekt een onderdeel |
| 4 | Ik wil retourneren (aanmelding) |
| 5 | Retour ontvangen, terugbetaling gedaan |
| 6 | Terugbetaling nog niet binnen |
| 7 | Kortingscode werkt niet |
| 8 | Onderdeel weglaten na bestelling |
| 9 | Ik heb een factuur nodig |
| 10 | Zakelijke bestelling of grotere aantallen |
| 11 | Bezorgen in België |
| 12 | Hoe gebruik ik het gasstel veilig? |
| 13 | Hoe lang zijn de batterijen en de rest houdbaar? |
| 14 | Adres wijzigen |
| 15 | Bestelling annuleren (nog niet verzonden) |
| 16 | Klacht |
| 17 | Betaling gelukt, maar geen bevestigingsmail |
| 18 | Er zitten geen eten en water in het pakket |
| 19 | Gascassettes komen apart of later |
| 20 | Kan ik ook een andere inhoud of extra's kiezen? |

---

## 1. Waar is mijn pakket?

**Eerst checken:** `/admin/orders` > order zoeken op e-mail. Staat de order op "Betaald · inpakken", "Ingepakt" of "Verzonden"? Is er een zending met track-and-trace-link?

**Onderwerp:** Je bestelling #[ordernummer]

**Als de order nog niet verzonden is:**

> Hoi [voornaam],
>
> Bedankt voor je bericht. Je bestelling #[ordernummer] is bij ons binnen en wordt ingepakt. We streven ernaar je pakket binnen 5 werkdagen te leveren. Je krijgt een mail met een track-and-trace-link zodra het pakket onderweg is.
>
> Duurt het langer dan 30 dagen na je bestelling? Dan mag je kosteloos annuleren.
>
> [handtekening]

**Als de order verzonden is:**

> Hoi [voornaam],
>
> Je pakket is op [datum] verzonden met [vervoerder]. Je kunt het volgen via deze link: [track-en-trace-link].
>
> Is het pakket meer dan 3 werkdagen na verzending nog niet bij je? Laat het ons dan weten, dan zoeken we het uit met de vervoerder.
>
> [handtekening]

*Let op:* "3 werkdagen" is een praktische richtlijn, geen belofte uit de voorwaarden. Pas aan op de vervoerder die je gebruikt.

## 2. Pakket is beschadigd aangekomen

**Eerst checken:** Vraag om foto's van de doos en het kapotte onderdeel. Het risico gaat pas over op de klant bij aflevering (voorwaarden art. 6), dus bij transportschade los jij het op.

**Onderwerp:** Beschadigd pakket #[ordernummer]

> Hoi [voornaam],
>
> Wat vervelend dat je pakket beschadigd is aangekomen. Dank dat je het meldt.
>
> Kun je ons een foto sturen van de doos en van het onderdeel dat kapot is? Dan sturen we het onderdeel kosteloos opnieuw, of we betalen het terug als jij dat liever wilt.
>
> Welk onderdeel is het? En werkt de rest van het pakket nog?
>
> [handtekening]

**Vervolg na de foto:**

> Bedankt voor de foto. We sturen je [onderdeel] nog deze week kosteloos opnieuw. Je hoeft het kapotte exemplaar niet terug te sturen. [OF: We hebben [bedrag] aan je terugbetaald. Je ziet het binnen enkele dagen op je rekening.]
>
> [handtekening]

*Let op:* "Je hoeft het niet terug te sturen" is een keuze van de eigenaar, niet van de voorwaarden. **[BESLISSING]**

## 3. Er ontbreekt een onderdeel

**Eerst checken:** In `/admin/orders/[id]` staat de pakbon ("dit moet in de doos"). Controleer welk onderdeel de klant mist. De standaardinhoud (14 onderdelen) staat hieronder. Let op: het pakket heeft **geen** eten, water, EHBO-set of CO-melder.

**Onderwerp:** Ontbrekend onderdeel bestelling #[ordernummer]

> Hoi [voornaam],
>
> Sorry dat er iets ontbreekt in je pakket. We sturen het ontbrekende onderdeel kosteloos na.
>
> Kun je ons laten weten welk onderdeel je mist? Een foto van de inhoud van de doos helpt ons om te zien wat er misging. Op je pakbon staat wat erin hoort te zitten.
>
> Het pakket moet bevatten: opvouwbare jerrycan 10 L, VARTA LED-lantaarn, LED-hoofdlamp, LED-zaklamp, 100 waxinelichtjes, 5 gasaanstekers, lucifers (4 doosjes), noodradio met slinger en zonnepaneel, powerbank 10.000 mAh, batterijen (20x AA en 20x AAA), 3 reddingsdekens, 2 fleecedekens, mobiel gasstel in koffer en 3 butaan-gascassettes.
>
> [handtekening]

*Let op:* Heeft de klant onderdelen weggelaten bij de bestelling ("Heb ik al"), dan hoort die niet in de doos. Kijk in de orderregel kolom "Weggelaten". In dat geval gebruik je antwoord 8.

## 4. Ik wil retourneren (aanmelding)

**Eerst checken:** Is het pakket minder dan 14 dagen geleden ontvangen? (Ontvangstdatum: track-and-trace of `/admin/orders/[id]` > zending.) Zie ook `retourproces.md`.

**Onderwerp:** Je retour voor bestelling #[ordernummer]

**Binnen 14 dagen:**

> Hoi [voornaam],
>
> Jammer dat het pakket niet bevalt. Je hebt 14 dagen bedenktijd, dus retourneren kan. Je hoeft geen reden te geven.
>
> Zo gaat het:
> 1. Deze mail is je aanmelding. Je bent op tijd.
> 2. Stuur de producten binnen 14 dagen terug, ongebruikt en zo veel mogelijk in de originele verpakking. Stuur ze naar: [retouradres].
> 3. De kosten van het terugsturen zijn voor jou. Bewaar je verzendbewijs.
> 4. Zodra we het pakket hebben, betalen we het aankoopbedrag (inclusief de oorspronkelijke verzendkosten, die waren gratis) terug via dezelfde betaalmethode. Uiterlijk 14 dagen na je aanmelding.
>
> Vermeld je ordernummer #[ordernummer] in of op het pakket.
>
> [handtekening]

**Buiten 14 dagen:**

> Hoi [voornaam],
>
> Bedankt voor je bericht. Je bestelling is op [datum] bezorgd. Dat is meer dan 14 dagen geleden. Daarom kunnen we het pakket niet meer als bedenktijd-retour aannemen.
>
> Is er iets kapot of klopt er iets niet met het pakket? Mail ons dan met een foto. Dan kijken we naar herstel, vervanging of terugbetaling.
>
> [handtekening]

*Let op:* [BESLISSING] Gascassettes en producten met een accu (powerbank, radio) zijn gevaarlijke stoffen bij verzending. Retour per post kan lastig zijn. De retourpagina zegt hier niets over. Zie `ontbrekend.md`.

## 5. Retour ontvangen, terugbetaling gedaan

**Eerst doen:** Terugbetaling aanmaken in `/admin/orders/[id]` (zie `retourproces.md`).

**Onderwerp:** We hebben je retour ontvangen, bestelling #[ordernummer]

> Hoi [voornaam],
>
> We hebben je retour ontvangen. We hebben [bedrag] teruggestuurd via dezelfde betaalmethode waarmee je hebt betaald. Dit staat meestal binnen enkele werkdagen op je rekening. Hoe snel het precies gaat, hangt van je bank af.
>
> Bedankt dat je het bij ons hebt geprobeerd.
>
> [handtekening]

**Bij gedeeltelijke terugbetaling (waardevermindering of deel retour):**

> ...We hebben [bedrag] teruggestuurd. Het is minder dan het totaalbedrag omdat [reden: we hebben alleen de producten teruggekregen die je hebt opgestuurd / een of meer producten zijn gebruikt en minder waard geworden].
>
> [handtekening]

## 6. Terugbetaling nog niet binnen

**Eerst checken:** In `/admin/orders/[id]` staat bij Bedragen "Terugbetaald". Is het bedrag 0? Dan is er nog geen terugbetaling gedaan. Is het gevuld? Dan is het bij Mollie aangemaakt.

**Onderwerp:** Je terugbetaling, bestelling #[ordernummer]

> Hoi [voornaam],
>
> Je terugbetaling van [bedrag] is op [datum] bij ons klaargezet. Banken hebben soms enkele werkdagen nodig om het te verwerken. Zie je het na 5 werkdagen nog niet? Laat het ons dan weten, dan zoeken we het uit.
>
> [handtekening]

*Let op:* "5 werkdagen" is een richtlijn van ons, niet van Mollie. Controleer de actuele termijn bij Mollie voordat je een exacte termijn noemt.

## 7. Kortingscode werkt niet

**Eerst checken:** `/admin/kortingscodes`: is de code actief, niet verlopen en nog niet "op"? Typfout? Of is het pakket al zo laag geprijsd dat de korting 0 is? De code geldt voor het pakket en de extra's, niet voor verzending (die is gratis) en niet voor het abonnement.

**Onderwerp:** Je kortingscode

> Hoi [voornaam],
>
> Dank voor je bericht. Ik heb de code [code] bekeken. [Kies:]
> - De code werkt niet meer, want [de geldigheid is verlopen / de code is al het maximale aantal keer gebruikt].
> - De code staat wel actief. Vul hem in bij het afrekenen, in het veld voor de kortingscode, en klik op toepassen. Je ziet de korting dan in je overzicht.
> - Er is een typfout. De juiste code is [code].
>
> Lukt het nog niet? Stuur ons een schermafbeelding van wat je ziet, dan kijken we mee.
>
> [handtekening]

**Als de klant al besteld heeft zonder de code:**

> Je bestelling #[ordernummer] is al betaald. We kunnen de korting niet in de bestelling aanpassen. Wel betalen we het verschil terug: [bedrag].
>
> [handtekening]

*Let op:* [BESLISSING] Achteraf korting terugbetalen is geen standaardregel. Het kan technisch via een gedeeltelijke terugbetaling in de admin. Beslis of je dat doet.

## 8. Onderdeel weglaten na bestelling

**Eerst checken:** Is de order al ingepakt of verzonden? (Stap in `/admin/orders`.) De site laat de klant na de betaling niets meer wijzigen. De waarde per weggelaten onderdeel staat in `web/src/data/package.json` (veld `removeCreditCents`). Voorbeeld: radio € 9,50, gasstel € 14,50, jerrycan € 8,00.

**Onderwerp:** Onderdeel weglaten, bestelling #[ordernummer]

**Als de order nog niet is ingepakt:**

> Hoi [voornaam],
>
> Dat kan nog. Je bestelling is nog niet ingepakt. We laten [onderdeel] weg en betalen [bedrag] aan je terug. Je ziet dat bedrag binnen enkele werkdagen terug op je rekening.
>
> Klopt dit zo? Laat het weten, dan regelen we het.
>
> [handtekening]

**Als de order al is ingepakt of verzonden:**

> Hoi [voornaam],
>
> Je pakket is al ingepakt [of: onderweg], dus we kunnen [onderdeel] er niet meer uithalen. Je kunt het pakket binnen 14 dagen na ontvangst retourneren. Dan krijg je het volledige bedrag terug. Wil je dat? Dan stuur ik je de stappen.
>
> [handtekening]

*Let op:* Dit is geen regel uit de voorwaarden. Het is een kulantieregeling. **[BESLISSING]** Het bedrag is de "weglaat-korting" per onderdeel. Is een kortingscode gebruikt, dan is het juiste bedrag onduidelijk (zie `ontbrekend.md`).

## 9. Ik heb een factuur nodig

**Eerst checken:** In `/admin/orders/[id]` staat "Factuur: ..." (invoiceRef). Is dat leeg? Dan is de factuurstap niet gelukt of het factuurprogramma staat op "console". Zie `ontbrekend.md`.

**Onderwerp:** Factuur bestelling #[ordernummer]

> Hoi [voornaam],
>
> Bijgevoegd vind je de factuur voor bestelling #[ordernummer]. Het totaalbedrag is [bedrag] inclusief btw.
>
> Moet de factuur op een bedrijfsnaam staan, of met een btw-nummer? Stuur ons dan de gegevens: bedrijfsnaam, adres en btw-nummer. We maken een nieuwe factuur.
>
> [handtekening]

*Let op:* De orderbevestigingsmail is geen factuur: er staat geen bedrijfsnaam, KvK of btw-nummer op. Totdat die gegevens in `site.ts` staan, kun je geen geldige factuur versturen.

## 10. Zakelijke bestelling of grotere aantallen

**Eerst checken:** Is er een aanvraag via `/zakelijk` (`/admin/leads`)? Een zakelijk pakket kan niet via de normale checkout met aangepaste inhoud.

**Onderwerp:** Je aanvraag voor noodpakketten

> Hoi [voornaam],
>
> Dank voor je interesse in noodpakketten voor [organisatie]. We denken graag mee.
>
> Dit hebben we nodig om een offerte te maken:
> - Hoeveel pakketten wil je?
> - Moet de inhoud hetzelfde zijn als het Noodpakket thuis, of heb je wensen (bijvoorbeeld extra's of eigen logo)?
> - Naar welk adres moeten we leveren? Wanneer wil je het hebben?
> - Wat zijn de gegevens voor de factuur: bedrijfsnaam, adres, btw-nummer?
>
> Je krijgt van ons een offerte met een prijs per pakket. Betalen kan met een betaallink of op factuur [BESLISSING].
>
> Ter info: het Noodpakket thuis kost € 129,95 incl. btw per stuk, met gratis verzending in Nederland en België. Voor grotere aantallen kijken we naar een lagere prijs.
>
> [handtekening]

*Let op:* Beloof geen vaste staffel. Die staat nog niet vast. Zie het werk van de B2B-verkoper.

## 11. Bezorgen in België

> Hoi [voornaam],
>
> Ja, we leveren ook in België. De verzending is gratis, net als in Nederland. Je betaalt alleen de prijs van het pakket: € 129,95 incl. btw. Je vult je Belgische adres in bij het afrekenen. Betalen kan met bijvoorbeeld Bancontact of een creditcard [CONTROLEER: welke betaalmethoden aan staan in Mollie].
>
> Meestal is het pakket binnen 5 werkdagen bij je. Voor Belgische adressen kan dat iets langer duren [BESLISSING: is er een andere termijn?]. Uiterlijk leveren we binnen 30 dagen. Je hebt ook in België 14 dagen bedenktijd. Terugsturen vanuit België is voor jouw rekening.
>
> [handtekening]

*Let op:* Het btw-tarief voor België is niet apart ingericht in de bestanden die ik heb gelezen. Zie `ontbrekend.md`.

## 12. Hoe gebruik ik het gasstel veilig?

> Hoi [voornaam],
>
> Goede vraag. Zo gebruik je het mobiele gasstel veilig:
>
> - Gebruik het alleen buiten of bij een wijd open raam. Nooit in een kleine, dichte ruimte.
> - Gebruik het nooit als verwarming. Een gasstel maakt koolmonoxide (CO). Dat is onzichtbaar, je ruikt het niet en het is gevaarlijk.
> - Volg altijd de gebruiksaanwijzing van de fabrikant die bij het gasstel zit.
> - Bewaar de gascassettes koel en droog, uit de zon en weg van warmtebronnen.
> - Één cassette brandt ongeveer 1,5 tot 2 uur op vol vermogen. Er zitten 3 cassettes bij.
> - Laat kaarsen en waxinelichtjes nooit onbeheerd branden en houd ze buiten bereik van kinderen.
>
> Heb je een CO-melder? Plaats die dan in de buurt. Een CO-melder zit niet in het pakket.
>
> Het pakket helpt je bij een stroom- of gasstoring. Volg altijd de aanwijzingen van de overheid en de hulpdiensten.
>
> [handtekening]

*Let op:* "Een CO-melder zit niet in het pakket" klopt voor de huidige inhoud (14 onderdelen). De FAQ van de site spreekt over een CO-melder als die in het pakket zit of extra is. Controleer dit voor je het verstuurt.

## 13. Hoe lang zijn de batterijen en de rest houdbaar?

> Hoi [voornaam],
>
> In het pakket zitten alkaline-batterijen (20x AA en 20x AAA). Die zijn volgens onze productgegevens minimaal 7 jaar houdbaar. De exacte datum staat op de verpakking van de batterijen.
>
> Voor de andere onderdelen:
> - Gascassettes: bewaar ze koel en droog. Controleer af en toe of ze niet roesten of lekken.
> - Waxinelichtjes, lampen, deken, jerrycan, radio: hebben in onze gegevens geen vaste houdbaarheidsdatum.
> - De powerbank: laad hem af en toe op. [CONTROLEER: geen advies in de bestanden. Zie fabrikantinformatie.]
>
> Tip: zet een herinnering in je agenda om het pakket elk jaar even te controleren.
>
> [handtekening]

*Let op:* Alleen de batterijen hebben een houdbaarheid in de catalogus (84 maanden). Over de levensduur van gascassettes en powerbank staat niets in de bestanden. Verzin hier geen jaren. Het advies "elk jaar controleren" is een algemene tip, geen regel.

## 14. Adres wijzigen

**Eerst checken:** Staat de order nog op "Betaald · inpakken"? Dan kun je het adres nog aanpassen (in de database; er is geen knop in de admin voor adreswijziging, zie `ontbrekend.md`). Is het pakket verzonden? Dan moet de klant bij de vervoerder het adres wijzigen of het pakket ophalen.

**Onderwerp:** Adreswijziging bestelling #[ordernummer]

**Nog niet verzonden:**

> Hoi [voornaam],
>
> Je pakket is nog niet verzonden, dus dat lukt. Het nieuwe adres is: [straat huisnummer, postcode plaats, land]. Klopt dat? Dan passen we het aan en laten we het je weten.
>
> [handtekening]

**Al verzonden:**

> Hoi [voornaam],
>
> Je pakket is al onderweg naar het oude adres. Dan kunnen we het adres niet meer zelf aanpassen. Je kunt het wijzigen via de track-and-trace-link: [link]. Lukt dat niet? Laat het ons weten, dan kijken we wat we kunnen doen.
>
> [handtekening]

## 15. Bestelling annuleren (nog niet verzonden)

**Eerst checken:** Order-stap in `/admin/orders`. Zie `retourproces.md`, deel "Annuleren voor verzending".

**Onderwerp:** Annuleren bestelling #[ordernummer]

> Hoi [voornaam],
>
> We hebben je bestelling #[ordernummer] geannuleerd. Het pakket was nog niet verzonden. We betalen [bedrag] terug via dezelfde betaalmethode. Dat staat binnen enkele werkdagen op je rekening, uiterlijk binnen 14 dagen.
>
> [handtekening]

**Als het pakket al verzonden is:**

> Je pakket is al onderweg. Je kunt het binnen 14 dagen na ontvangst retourneren. Dan krijg je het volledige bedrag terug. Wil je dat? Dan stuur ik je de stappen.
>
> [handtekening]

## 16. Klacht

**Eerst doen:** Reageer snel en erken het probleem. Bewaar de mail. Verplichte info bij een klacht: reageren binnen 5 werkdagen (voorwaarden), je mag verwijzen naar ConsuWijzer.

**Onderwerp:** Je klacht over bestelling #[ordernummer]

> Hoi [voornaam],
>
> Dank dat je het ons laat weten. Het spijt ons dat het niet goed is gegaan. We nemen je klacht serieus.
>
> Kun je ons helpen met een paar dingen?
> - Wat is er precies gebeurd?
> - Een foto of schermafbeelding, als dat kan.
> - Wat zou je graag zien als oplossing: herstel, een nieuw onderdeel of terugbetaling?
>
> We reageren binnen 5 werkdagen met een voorstel. Komen we er samen niet uit? Dan kun je een klacht indienen bij ConsuWijzer (www.consuwijzer.nl) of je geschil voorleggen aan de bevoegde rechter.
>
> [handtekening]

## 17. Betaling gelukt, maar geen bevestigingsmail

**Eerst checken:** `/admin/orders` op e-mail. Staat de order op "paid"? Zo ja: zie bij "Vervolgstappen" of de stap `confirmation_email` mislukt is, en gebruik "Mislukte stappen opnieuw proberen". Geen order gevonden? Vraag de klant om het bedrag en de datum van de betaling. Staat de order op "open", dan is de betaling niet afgerond.

**Onderwerp:** Je bestelling

> Hoi [voornaam],
>
> Dank voor je bericht. Ik heb je bestelling gevonden: #[ordernummer], betaald op [datum]. De bevestigingsmail is waarschijnlijk in je spam terechtgekomen. Kijk daar even. Is hij er niet? Dan sturen we hem opnieuw.
>
> Je pakket wordt zo snel mogelijk ingepakt. We streven naar levering binnen 5 werkdagen.
>
> [handtekening]

**Geen order gevonden:**

> We vinden geen betaalde bestelling bij dit e-mailadres. Kun je ons de datum, het bedrag en de bank of betaalmethode sturen? Dan zoeken we het na bij onze betaalprovider Mollie.
>
> [handtekening]

## 18. Er zitten geen eten en water in het pakket

> Hoi [voornaam],
>
> Klopt: het Noodpakket thuis bevat geen eten en water. Dat hebben we bewust zo gedaan. Het pakket is er voor licht, warmte, koken, nieuws en opladen als stroom en gas uitvallen.
>
> Water kun je zelf opslaan: in de opvouwbare jerrycan van 10 liter die in het pakket zit. Vul hem met kraanwater als er een storing dreigt. Reken op 3 liter water per persoon per dag. Voor eten kun je houdbaar eten uit je eigen voorraadkast gebruiken. Met het gasstel kun je dat warm maken.
>
> Had je dit anders verwacht? Dan kun je het pakket binnen 14 dagen na ontvangst retourneren. Laat het ons weten.
>
> [handtekening]

## 19. Gascassettes komen apart of later

**Eerst checken:** Voorwaarden art. 6: butaan-gascassettes en producten met een lithiumaccu kunnen apart of met een andere vervoerder worden verzonden.

> Hoi [voornaam],
>
> Dat klopt. Butaan-gascassettes en producten met een lithiumaccu vallen onder de regels voor gevaarlijke stoffen. Daarom kunnen ze apart of met een andere vervoerder worden verzonden. Het kan dus dat je twee pakketten krijgt, op een ander moment.
>
> Je bestelling #[ordernummer] is in dat geval onderweg in delen. [Het eerste deel heeft track-and-trace-code [code].] Mist er na [aantal] werkdagen nog iets? Laat het ons weten.
>
> [handtekening]

*Let op:* [BESLISSING] Het systeem stuurt nu één verzendmail per order. Of er twee pakketten gaan, hangt af van je vervoerder/fulfilment. Controleer dat voor je dit verstuurt.

## 20. Kan ik ook een andere inhoud of extra's kiezen?

> Hoi [voornaam],
>
> Je kunt het Noodpakket thuis aanpassen door onderdelen weg te laten die je al hebt ("Heb ik al"). De prijs gaat dan omlaag. Extra's toevoegen kan op dit moment niet via de site. [CONTROLEER: `showUpsells` staat op `false` in `site.ts`.]
>
> Zoek je iets anders, bijvoorbeeld voor meer personen of voor je bedrijf? Stuur ons je wens. Voor zakelijke aanvragen kijk op /zakelijk.
>
> [handtekening]
