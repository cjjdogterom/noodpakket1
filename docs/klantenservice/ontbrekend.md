# Wat de klantenservice mist, en wat niet klopt

> **Wat moet de eigenaar doen?** (op volgorde van belang)
> 1. **Vul de bedrijfsgegevens in** in `web/src/config/site.ts`: `legalName`, `kvk`, `vat`, `street`, `postalCode`, `city`, `phone` (optioneel). Nu zijn ze leeg en toont de site "[invullen]" op de voorwaarden-, retour- en contactpagina. Zonder dit is er geen retouradres en geen geldige factuur. (Dit bestand heb ik niet aangepast.)
> 2. **Zet bij de bevestigingsmail een reply-adres en een afzender** (zie punt 3 hieronder). Anders komen antwoorden van klanten niet aan.
> 3. **Beslis** over retour van gascassettes, reactietermijn en wat je belooft bij beschadiging.
> 4. **Maak de teksten gelijk** op de plekken uit het tweede deel van dit bestand.
> 5. Neem de standaardantwoorden en kennisbank pas in gebruik als punt 1 klaar is.

## Deel 1. Wat ontbreekt

### Bedrijfsgegevens en contact
| Wat | Waar nu | Gevolg |
|---|---|---|
| Bedrijfsnaam, KvK, btw-nummer | `site.ts`: leeg | Voorwaarden, retour en contact tonen "[invullen]". Factuur kan niet kloppen. In de voorwaarden is "Wij" nog niet ingevuld. |
| Retouradres | `site.ts` (street, postalCode, city): leeg | Klant kan niet terugsturen. Retourpagina toont "[invullen]". |
| Telefoonnummer | `site.ts` (phone): leeg | Klanten in een storing kunnen niet bellen. Een chatbot mag geen nummer noemen. |
| Openingstijden/ bereikbaarheid | nergens | Alleen "op werkdagen" en "binnen 1 werkdag". |

### Mail en bereikbaarheid
| Wat | Detail |
|---|---|
| **Reply-to op klantmails** | `sendEmail` ondersteunt `replyTo`, maar de orderbevestiging en verzendmail zetten het niet. De mail zegt "Beantwoord deze mail". Antwoorden gaan naar het afzenderadres. In `.env.example` is dat `bestellingen@zonderstroomengas.nl`; zonder `EMAIL_FROM` valt de code terug op `onboarding@resend.dev`, een testadres. **Zorg dat `EMAIL_FROM` in Vercel goed staat en dat dat postvak gelezen wordt, of voeg een `replyTo` toe aan info@zonderstroomengas.nl.** |
| Gedeelde postbus | Geen aanwijzing voor een ticketsysteem of gedeelde inbox. Bij twee eigenaren: spreek af wie wat beantwoordt. |
| Eigen notificatie | Er is een mail naar de eigenaar bij een nieuwe order (`ORDER_NOTIFY_EMAIL`, in `.env.example` leeg). Vul in, anders mis je bestellingen. |
| Contactformulier | Bestaat niet. Alleen een mailto-link. Voor zakelijk: `/zakelijk`. |

### Proces en admin
| Wat | Detail |
|---|---|
| Orders annuleren | Er is geen knop. Een volledig terugbetaalde order blijft "paid". |
| Adres wijzigen | Geen knop in de admin (alleen via de database). |
| Retourstatus en notities | Geen veld. Houd een eigen lijst bij. |
| Voorraad na retour | Geen automatische terugboeking gevonden in de code. |
| Verzendmail | Wordt alleen verstuurd als de eigenaar het vinkje aanzet. Track-and-trace-link is optioneel. De bevestigingsmail belooft wel een track-and-trace-mail. |
| Factuur naar klant | De factuurstap maakt een factuur (boekhouding Moneybird of "console"). Niet gevonden dat de klant hem krijgt. Controleer `INVOICING_PROVIDER` en of Moneybird de factuur mailt. |
| Vervoerder | Niet vastgelegd. Bij handmatige verzending kiest de eigenaar zelf. Voor gascassettes en lithium-powerbanks gelden vervoersregels voor gevaarlijke stoffen. Welke vervoerder dat toelaat, is nog niet geregeld. |
| Ontvangstdatum | Admin toont geen ontvangstdatum, alleen verzenddatum. De bedenktijd van 14 dagen start bij ontvangst. |
| Retour van gevaarlijke goederen | Niets geregeld. Zie `retourproces.md`. |
| Beschadigd/ontbrekend | Geen manier in de admin om één onderdeel gratis na te sturen. Doe het handmatig. |

### Beleid dat nog ontbreekt
- Wat doe je bij transportschade: nasturen of terugbetalen, en moet het kapotte onderdeel terug?
- Welke kulantie bij "onderdeel weglaten na bestelling"?
- Termijn voor een eigen reactietijd (1 of 5 werkdagen).
- Welke betaalmethoden staan echt aan in Mollie?
- Levertijd en btw voor België.
- Wat doe je met een kortingscode die de klant vergeet?
- Prioriteit bij een grote storing: veel bestellingen tegelijk en dan een langere levertijd. Neem een noodtekst klaar (bijvoorbeeld op de bevestigingsmail).

### Gegevens die ik niet in de bestanden vond (verzin ze niet)
- Hoe lang de radio of de powerbank meegaat.
- Houdbaarheid of levensduur van gascassettes, aanstekers en powerbank.
- Hoeveel personen het pakket dekt.
- Of het abonnement "Altijd vers" nu te kiezen is in de webshop.
- Of kortingscode BAARSJES10 nu actief is en tot wanneer.

## Deel 2. Wat niet klopt of tegenstrijdig is in de site-teksten

| # | Wat | Waar | Waarom een probleem | Voorstel |
|---|---|---|---|---|
| 1 | **Reactietijd.** Contact: "binnen 1 werkdag". FAQ: "op werkdagen". Voorwaarden art. 8: "binnen 5 werkdagen". | `contact/page.tsx`, `faq-data.ts`, `voorwaarden/page.tsx` | Klant weet niet wat hij mag verwachten. | Kies één termijn en pas aan. 1 werkdag voor eerste reactie, 5 werkdagen voor oplossing. |
| 2 | **Melden van schade.** Retourpagina: "binnen 14 dagen met een foto". Voorwaarden: "binnen een redelijke termijn na ontdekking". | `retour/page.tsx`, `voorwaarden/page.tsx` | Twee termijnen. De wet geeft consumenten meer ruimte dan 14 dagen. | Noem op de retourpagina dat dit een afspraak voor snelle hulp is, en verwijs naar de garantie voor de rest. Laat dit door de jurist toetsen. |
| 3 | **Retourpagina noemt producten die niet in het pakket zitten.** "Drinkwater en levensmiddelen", "EHBO", "hygiëne". | `retour/page.tsx` | Het pakket heeft ze niet. Klanten raken in de war. Wat wél speelt (gascassettes, lucifers, aanstekers, accu) staat er niet. | Pas de uitzonderingen aan op de echte inhoud. |
| 4 | **Wat de retourkosten zijn bij verzonden gevaarlijke stoffen** staat nergens. | `voorwaarden`, `retour` | Zie `retourproces.md`. | Eigenaar beslist. |
| 5 | **Tagline "Het officiële 72-uursadvies, eerlijk samengesteld"** en de zakelijke pagina "volgens het 72-uursadvies". | `site.ts`, `zakelijk/page.tsx` | Kan als officiële goedkeuring of als belofte van 72 uur worden gelezen. Past niet bij "geen claims als officieel goedgekeurd" en bij voorwaarden art. 9 ("garandeert geen veiligheid"). Het huidige pakket heeft ook geen eten en water, dus past minder bij "72 uur". | Herformuleer, bijvoorbeeld "Een noodpakket voor als stroom en gas uitvallen." Laat dat de jurist beoordelen. |
| 6 | **FAQ en CO-melder.** De FAQ verwijst naar een CO-melder in het pakket of bij de kassa, afhankelijk van de data. De extra's staan uit (`showUpsells: false`) en de melder zit niet in het pakket. | `faq-data.ts`, `site.ts` | De FAQ zegt dus niets over de melder. Maar het gasstel is het gevaarlijkste onderdeel. | Voeg een zin toe aan de FAQ: "Een CO-melder zit niet in het pakket." Of voeg de CO-melder toe. |
| 7 | **FAQ "Wat zit er in het pakket?"** is vaag: "Alles om thuis te koken..." zonder lijst. | `faq-data.ts` | Klanten vragen om de lijst. | Voeg de 14 onderdelen toe. |
| 8 | **FAQ-tekst "Eén pakket voor je huishouden"** terwijl `maxPersons` op 1 staat. | `faq-data.ts`, `package.json` | Onduidelijk voor hoeveel mensen het is. | Zeg dit eerlijk op de pakketpagina. |
| 9 | **Fleecedeken: formaat.** Catalogus: 130 x 170 cm. Inkoopdocument: 130 x 160 cm (Action). | `catalog.ts`, `docs/open-punten.md` (punt 8) | Klant kan klagen over formaat. | Check het echte product en pas de catalogus aan. |
| 10 | **Productomschrijvingen tegenover het bronproduct.** Meerdere punten staan al in open-punten.md (lantaarn-batterijen, powerbank USB-C/CE, radio CE-keuring). | `catalog.ts` | De site noemt "CE-gekeurd" bij de radio. Niet bevestigd. Een klant kan daar later op terugkomen. | Controleer voor je het zegt. |
| 11 | **Orderbevestiging belooft track-and-trace.** | `customer.ts` | De verzendmail is handmatig en kan zonder link. | Vink altijd "mail klant" aan en vul de link in. |
| 12 | **Bevestigingsmail mist wettelijke informatie.** Geen bedrijfsnaam, geen retour/bedenktijd, geen link naar voorwaarden, geen adres. | `customer.ts` | Klant moet dit zelf op de site zoeken. | Voeg onderaan een regel toe met de links naar /voorwaarden en /retour, en de bedrijfsgegevens. (Aanbeveling; ik heb de code niet aangepast.) |
| 13 | **Reviewmail "Je noodpakket is een week in huis".** | `customer.ts` | Wordt na 7 dagen verstuurd, ook bij pakketten die nog niet zijn bezorgd (levertijd tot 30 dagen). | Controleer wanneer de review-cron draait. |
| 14 | **Abonnement-mails "kosteloos opnieuw".** | `customer.ts` | Het abonnement kost € 3,99 per maand of € 39,00 per jaar. "Kosteloos" kan misleidend zijn. | Voeg toe: "binnen je abonnement". |
| 15 | **Betaalmethoden in voorwaarden**: "iDEAL, creditcard of Bancontact". | `voorwaarden/page.tsx` | De code kiest geen methode. Dit hangt af van het Mollie-dashboard. | Controleer. |
| 16 | **"Levering uiterlijk 30 dagen"** versus **"meestal binnen 5 werkdagen"** op de homepage. | `voorwaarden`, `page.tsx` | Geen tegenstrijdigheid, maar klanten in een storing verwachten 5 dagen. | Zorg dat je 5 dagen echt haalt. |
| 17 | **Klachtenroute.** Voorwaarden noemt ConsuWijzer. Geen vermelding van het Europese ODR-platform of een klachtenprocedure. | `voorwaarden/page.tsx` | Kan nodig zijn. | Laat de jurist-agent toetsen. |
| 18 | **Zakelijk.** De contactpagina verwijst naar `/zakelijk`, maar voorwaarden en retour gaan uit van consumenten. | `contact`, `voorwaarden` | Zakelijke klanten hebben geen 14 dagen bedenktijd. | Laat de zakelijke offerte eigen voorwaarden hebben. |

## Samengevat: de vijf grootste gaten
1. Geen bedrijfsgegevens en geen retouradres.
2. Geen werkend antwoordadres op de klantmails.
3. Geen regel voor het retour van gascassettes en accu-producten.
4. Geen annuleer-, adres- of retourstatus in de admin.
5. Tegenstrijdige reactietermijnen en een tagline die meer belooft dan het pakket doet.
