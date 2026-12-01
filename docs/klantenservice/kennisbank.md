# Kennisbank voor een chatbot of vaste antwoorden

> **Wat moet de eigenaar doen?**
> 1. Lees de punten met **[ONZEKER]** en **[BESLISSING]**. Laat een chatbot die vragen niet zelf beantwoorden, tot jij ze hebt beslist.
> 2. Vul de bedrijfsgegevens in `web/src/config/site.ts`. Veel antwoorden verwijzen daarnaar.
> 3. Houd deze kennisbank gelijk aan de site. Wijzigt de prijs, de inhoud of de voorwaarden? Pas dan ook dit bestand aan.
> 4. Zet bij een chatbot altijd deze regel voorop: "Bij twijfel verwijs naar info@zonderstroomengas.nl. Verzin niets."

**Bronnen (stand 1 december 2026):** `web/src/app/voorwaarden/page.tsx` (bijgewerkt 30-11-2026), `web/src/app/retour/page.tsx` (30-11-2026), `web/src/components/faq/faq-data.ts`, `web/src/data/catalog.ts`, `web/src/data/package.json` (bijgewerkt 1-12-2026), `web/src/emails/customer.ts`, `web/src/config/site.ts`, `web/src/app/contact/page.tsx`.

**Gebruik:** elk paar heeft een vraag (V), antwoord (A) en bron (B). Antwoorden zijn B1 en kort.

---

## A. Het pakket en de prijs

**V1. Wat zit er in het pakket?**
A: Het Noodpakket thuis heeft 14 onderdelen: een opvouwbare jerrycan van 10 liter, een VARTA LED-lantaarn, een LED-hoofdlamp, een LED-zaklamp (350 lumen), 100 waxinelichtjes, 5 gasaanstekers, 4 doosjes lucifers, een noodradio met slinger en zonnepaneel, een powerbank van 10.000 mAh, batterijen (20x AA en 20x AAA), 3 reddingsdekens, 2 fleecedekens, een mobiel gasstel in koffer en 3 butaan-gascassettes.
B: `package.json`, `catalog.ts`.

**V2. Wat kost het pakket?**
A: € 129,95 inclusief btw. Verzenden is gratis in Nederland en België.
B: `package.json` (basePriceCents 12995), voorwaarden art. 3.

**V3. Zitten er eten en water bij?**
A: Nee. Eten en water zitten niet in het pakket. Je kunt kraanwater opslaan in de jerrycan. Reken op 3 liter water per persoon per dag.
B: `faq-data.ts`.

**V4. Is het pakket voor één persoon of voor een gezin?**
A: Het pakket is één pakket per huishouden. In de pakketinstellingen staat het aantal personen op 1 (minimaal 1, maximaal 1). Er is geen versie voor meer personen.
B: `package.json` (minPersons 1, maxPersons 1).
**[ONZEKER]** De FAQ zegt "Eén pakket voor je huishouden". Hoeveel mensen het pakket echt voldoende dekt, staat nergens. Beloof dat niet.

**V5. Kan ik onderdelen weglaten die ik al heb?**
A: Ja. Bij het bestellen kun je onderdelen weglaten die je al hebt ("Heb ik al"). De prijs gaat dan omlaag. Er moet minstens één onderdeel in het pakket blijven.
B: `quote.ts` (PACKAGE_EMPTY), prijsbeschrijving in de webshop.

**V6. Hoeveel korting krijg ik als ik een onderdeel weglaat?**
A: Dat verschilt per onderdeel. Voorbeelden: jerrycan € 8,00, lantaarn € 9,00, hoofdlamp € 2,50, zaklamp € 2,50, waxinelichtjes € 2,50, aanstekers € 4,00, lucifers € 1,50, radio € 9,50, powerbank € 9,50, batterijen € 5,50, reddingsdekens € 6,50, fleecedekens € 3,50, gasstel € 14,50, gascassettes € 4,00. Je ziet het bedrag bij het kiezen in de webshop.
B: `package.json` (removeCreditCents).
**[ONZEKER]** Of € 3,50 voor de fleecedekens voor beide dekens geldt of per deken, staat niet in de bestanden.

**V7. Kan ik extra producten bijbestellen?**
A: Dat kan op dit moment niet. De extra's staan tijdelijk uit op de site.
B: `site.ts` (`showUpsells: false`).
**[ONZEKER]** Dit kan veranderen. Controleer bij elke update.

**V8. Is dit pakket officieel goedgekeurd?**
A: Nee, dat zeggen we niet. Het pakket is een hulpmiddel bij een stroom- of gasstoring. Het garandeert geen veiligheid in elke noodsituatie. Volg altijd de aanwijzingen van de overheid en hulpdiensten.
B: voorwaarden art. 9.
**[ONZEKER]** De tagline op de site luidt "Het officiële 72-uursadvies, eerlijk samengesteld". Dat kan als "officieel goedgekeurd" worden gelezen. Zie `ontbrekend.md`.

**V9. Hoe lang kan ik met dit pakket vooruit?**
A: Dat hangt van je situatie af. Het pakket helpt je met licht, warmte, koken, nieuws en opladen. Over een vast aantal dagen doen we geen belofte.
B: afgeleid; er staat geen aantal dagen in de bestanden voor dit pakket (alleen: een gascassette brandt 1,5 tot 2 uur op vol vermogen).
**[ONZEKER]** De tagline noemt "72-uursadvies". Maak hier geen garantie van.

**V10. Heeft het pakket een CO-melder?**
A: Nee. Een CO-melder zit niet in het pakket van 14 onderdelen.
B: `package.json` (items), `faq-data.ts` (alleen als `co-melder` bij het pakket hoort).
**[ONZEKER]** De catalogus kent wel een CO-melder als product, maar die zit niet in het pakket en staat niet als extra aan.

**V11. Wat betekent "Heb ik al"?**
A: Dat is de keuze om een onderdeel niet mee te sturen omdat je het al thuis hebt. Zie V5.
B: zie V5.

---

## B. Bestellen en betalen

**V12. Hoe kan ik betalen?**
A: Je betaalt vooraf via onze betaalprovider Mollie, bijvoorbeeld met iDEAL, creditcard of Bancontact. Wij zien en bewaren geen bank- of kaartgegevens.
B: voorwaarden art. 5.
**[ONZEKER]** Welke betaalmethoden echt aanstaan, wordt in het Mollie-dashboard bepaald. De code kiest geen methode.

**V13. Wanneer is mijn bestelling definitief?**
A: Zodra je hebt betaald. Je krijgt direct een orderbevestiging per e-mail.
B: voorwaarden art. 4, `customer.ts`.

**V14. Hoe werkt een kortingscode?**
A: Je vult de code in bij het afrekenen. De korting geldt voor het pakket en eventuele extra's. Verzending is gratis. Een voorbeeld van een bestaande code is BAARSJES10 (10%).
B: `quote.ts`, `outreach.ts`, agent-instructie.
**[ONZEKER]** Of BAARSJES10 nu actief is en tot wanneer, staat in `/admin/kortingscodes` (database), niet in de bestanden. Noem een code alleen als je weet dat hij werkt.

**V15. Mijn kortingscode werkt niet. Wat nu?**
A: Controleer of je de code goed hebt overgetypt. Een code kan verlopen zijn of het maximale aantal keer zijn gebruikt. Mail ons de code en wat je ziet, dan kijken we mee.
B: `kortingscodes/page.tsx` (actief, verlopen, op), `api/discount/route.ts` (foutmeldingen).

**V16. Kan ik een bestelling nog wijzigen na betaling?**
A: Op de site kan dat niet. Mail ons zo snel mogelijk. Is het pakket nog niet ingepakt, dan kijken we wat kan.
B: geen wijzigknop in admin of site (code gecontroleerd).
**[BESLISSING]** Dit is geen regel uit de voorwaarden.

**V17. Kan ik een bestelling annuleren?**
A: Mail ons met je ordernummer. Je mag in elk geval binnen 14 dagen na ontvangst retourneren zonder reden. Is het pakket nog niet verzonden, dan helpen we je ook.
B: voorwaarden art. 7, retourpagina.
**[ONZEKER]** De voorwaarden zeggen niet apart hoe annuleren voor verzending gaat. Wij beschouwen het als herroeping.

**V18. Kan ik als bedrijf bestellen?**
A: Ja. Voor werkgevers, VvE's, scholen en zorginstellingen is er het zakelijke aanvraagformulier op /zakelijk. Je krijgt een offerte. Bestel je als bedrijf, dan gelden de rechten voor consumenten niet allemaal.
B: `zakelijk/page.tsx`, voorwaarden art. 2 ("Bestel je als consument ... dan gelden ook alle rechten die de wet aan consumenten geeft").

**V19. Krijg ik een factuur?**
A: Dat is de bedoeling: na betaling wordt een factuur aangemaakt in ons boekhoudsysteem. Heb je er nog een nodig, mail ons dan.
B: `post-payment.ts` (stap "invoice").
**[ONZEKER]** Of de klant de factuur automatisch toegestuurd krijgt, staat niet in de bestanden. De bevestigingsmail bevat het overzicht met btw maar noemt geen factuur. Controleer dit.

---

## C. Verzending en levering

**V20. Wat kost verzenden?**
A: Niets. We versturen gratis naar adressen in Nederland en België.
B: `faq-data.ts`, voorwaarden art. 3.

**V21. Hoe snel is mijn pakket er?**
A: Meestal binnen 5 werkdagen. Uiterlijk leveren we binnen 30 dagen. Lukt dat niet, dan laten we het je weten en mag je de bestelling kosteloos annuleren.
B: voorwaarden art. 6, homepage.

**V22. Leveren jullie in België?**
A: Ja, in Nederland en België, op het adres dat je bij de bestelling opgeeft.
B: voorwaarden art. 6.
**[ONZEKER]** Levertijd voor België en btw voor België zijn nergens apart beschreven.

**V23. Hoe weet ik wanneer mijn pakket onderweg is?**
A: Je krijgt een e-mail met een track-and-trace-code zodra het pakket onderweg is.
B: `customer.ts` (orderbevestiging en verzendmail).
**[ONZEKER]** De verzendmail wordt handmatig verstuurd door de eigenaar in de admin (vinkje "mail klant"), en de link is optioneel. Zorg dat dit gebeurt.

**V24. Welke vervoerder bezorgt?**
A: Dat weten we nog niet vooraf. In de verzendmail staat de vervoerder.
B: `customer.ts` (carrier is optioneel).
**[ONZEKER]** Er staat geen vaste vervoerder in de bestanden.

**V25. Waarom krijg ik soms twee pakketten of komt iets later?**
A: Butaan-gascassettes en producten met een lithiumaccu vallen onder vervoersregels voor gevaarlijke stoffen. Daarom kunnen ze apart of met een andere vervoerder worden verzonden.
B: voorwaarden art. 6.

**V26. Wie is verantwoordelijk als het pakket beschadigd of kwijt is?**
A: Het risico gaat naar jou over zodra het pakket bij je is afgeleverd. Tot dat moment is het ons risico. Is er iets beschadigd, mail ons dan met een foto.
B: voorwaarden art. 6 en 8.

**V27. Wat als ik niet thuis ben?**
A: Dat hangt af van de vervoerder. Dat staat niet in onze voorwaarden.
B: geen bron.
**[ONZEKER]** Antwoord alleen: "Kijk in de track-and-trace van de vervoerder."

---

## D. Retour, bedenktijd en terugbetaling

**V28. Kan ik mijn bestelling terugsturen?**
A: Ja. Je hebt 14 dagen bedenktijd na ontvangst, zonder dat je een reden hoeft te geven.
B: retourpagina, `faq-data.ts`.

**V29. Hoe meld ik een retour aan?**
A: Mail binnen 14 dagen na ontvangst naar info@zonderstroomengas.nl met je bestelnummer. Je mag ook het modelformulier op de retourpagina gebruiken.
B: retourpagina.

**V30. Wanneer moet ik het pakket terugsturen?**
A: Binnen 14 dagen na je melding. Stuur de producten ongebruikt en zo veel mogelijk in de originele verpakking.
B: retourpagina.

**V31. Wie betaalt de verzendkosten van het retour?**
A: Jij betaalt de kosten van het terugsturen.
B: retourpagina.

**V32. Wanneer krijg ik mijn geld terug?**
A: Binnen 14 dagen na je melding, via dezelfde betaalmethode. Wij mogen wachten met terugbetalen tot we de producten hebben ontvangen. Je krijgt het aankoopbedrag terug inclusief de oorspronkelijke verzendkosten (die waren gratis).
B: retourpagina.

**V33. Wat als ik maar een deel terugstuur?**
A: Dan betalen we het deel terug dat bij die producten hoort.
B: retourpagina.
**[ONZEKER]** Hoe dat deel precies wordt berekend (bij een pakket met een vaste prijs), staat niet beschreven. Gebruik de losse prijzen in de catalogus als richtlijn en beslis per geval.

**V34. Waar stuur ik het retour naartoe?**
A: Het retouradres staat op de retourpagina.
B: retourpagina.
**[ONZEKER / ONTBREEKT]** Het retouradres is nog niet ingevuld. De site toont "[invullen]". Een chatbot mag hier geen adres noemen tot het is ingevuld.

**V35. Zijn er producten die ik niet kan retourneren?**
A: Drinkwater en levensmiddelen waarvan de verzegeling is verbroken en geopende EHBO-materialen en hygiëneproducten nemen we niet terug. Heb je een product meer gebruikt dan nodig was om het te bekijken, dan kunnen we een vergoeding voor de waardevermindering inhouden.
B: retourpagina.
**[ONZEKER]** Het huidige pakket bevat geen eten, water, EHBO of hygiëne. Voor het huidige pakket speelt dit dus niet. Voor gascassettes, lucifers en aanstekers staat niets.

**V36. Kan ik gascassettes retourneren?**
A: Daarover staat niets in onze voorwaarden. Mail ons, dan zoeken we een oplossing.
B: geen bron.
**[BESLISSING]** Zie `ontbrekend.md`.

**V37. Wat als iets kapot is of ontbreekt?**
A: Mail ons binnen 14 dagen met een foto. We sturen het ontbrekende of beschadigde product kosteloos na.
B: retourpagina.
**[ONZEKER]** Voorwaarden art. 8 zegt: "binnen een redelijke termijn" en de reactietijd is 5 werkdagen. De retourpagina zegt 14 dagen. Zie `ontbrekend.md`.

---

## E. Garantie en klachten

**V38. Hoe lang heb ik garantie?**
A: Je hebt recht op een product dat doet wat je ervan mag verwachten (wettelijke garantie). Er staat geen vaste termijn in de voorwaarden. Garantie geldt niet bij verkeerd gebruik, eigen aanpassingen of normale slijtage.
B: voorwaarden art. 8.

**V39. Hoe snel reageren jullie?**
A: We beantwoorden e-mail op werkdagen, binnen 1 werkdag.
B: contactpagina ("binnen 1 werkdag"), `faq-data.ts` ("op werkdagen").
**[ONZEKER]** Voorwaarden art. 8 zegt 5 werkdagen voor klachten. Zie `ontbrekend.md`.

**V40. Waar kan ik een klacht indienen?**
A: Mail ons eerst via info@zonderstroomengas.nl. Komen we er samen niet uit, dan kun je een klacht indienen bij ConsuWijzer van de ACM (www.consuwijzer.nl) of het geschil voorleggen aan de bevoegde rechter.
B: voorwaarden art. 8.

**V41. Hoe kan ik jullie bereiken?**
A: Per e-mail: info@zonderstroomengas.nl.
B: `faq-data.ts`, contactpagina.
**[ONZEKER]** Een telefoonnummer is er niet (leeg in `site.ts`). Noem geen telefoonnummer.

---

## F. Veilig gebruik

**V42. Mag ik het gasstel binnen gebruiken?**
A: Alleen bij een wijd open raam of buiten. Nooit in een kleine dichte ruimte en nooit als verwarming. Een gasstel maakt koolmonoxide (CO), dat is onzichtbaar, reukloos en gevaarlijk. Volg altijd de gebruiksaanwijzing van de fabrikant.
B: voorwaarden art. 9, `faq-data.ts`.

**V43. Hoe lang doe ik met een gascassette?**
A: Eén butaan-gascassette brandt ongeveer 1,5 tot 2 uur op vol vermogen. Er zitten 3 cassettes bij.
B: `faq-data.ts`, `catalog.ts`.

**V44. Hoe bewaar ik de gascassettes?**
A: Koel en droog, uit de zon en weg van warmtebronnen. Niet naast de kachel.
B: voorwaarden art. 9, `catalog.ts`.

**V45. Kan ik de kaarsen veilig gebruiken?**
A: Laat kaarsen en waxinelichtjes nooit onbeheerd branden en houd ze buiten bereik van kinderen. Elk waxinelichtje geeft ongeveer 4 uur licht.
B: voorwaarden art. 9, `catalog.ts`.

**V46. Welke gascassettes passen op het gasstel?**
A: Het gasstel werkt op butaan-gascassettes van 227 gram. Die zitten erbij.
B: `catalog.ts`.

**V47. Hoe laad ik mijn telefoon op zonder stroom?**
A: Met de powerbank van 10.000 mAh (laadt een telefoon 2 tot 3 keer op, USB-C en USB-A) of met de noodradio (slinger, zonnepaneel, USB).
B: `catalog.ts`.

**V48. Welke batterijen heb ik nodig?**
A: In het pakket zitten 20x AA en 20x AAA alkaline-batterijen. De lantaarn werkt op 3 AA, de hoofdlamp op 3 AAA en de zaklamp op 3 batterijen uit de set.
B: `catalog.ts`.
**[ONZEKER]** Voor de zaklamp staat "3 batterijen uit de set" zonder type.

**V49. Hoe lang zijn de batterijen houdbaar?**
A: Volgens onze productgegevens minimaal 7 jaar. De datum staat op de verpakking.
B: `catalog.ts` (shelfLifeMonths 84, "minimaal 7 jaar houdbaar").

**V50. Hoe lang kan ik radio luisteren?**
A: De radio ontvangt FM (87,5 tot 108 MHz) en heeft een slinger, zonnepaneel, lamp en USB-powerbank. Hoe lang hij speelt, staat niet in onze gegevens.
B: `catalog.ts`.
**[ONZEKER]** Geen speelduur bekend. Verzin geen cijfer.

**V51. Hoe lang geeft de zaklamp licht?**
A: Ongeveer 3,5 uur op vol vermogen, en hij schijnt tot 100 meter.
B: `catalog.ts`.

---

## G. Over ons

**V52. Wie zijn jullie?**
A: Wij zijn twee jongens uit De Baarsjes in Amsterdam. Op de site staan onze bedrijfsgegevens.
B: agent-instructie.
**[ONZEKER]** De bedrijfsgegevens (naam, KvK, btw, adres) zijn nog niet ingevuld. Verwijs hier niet naar.

**V53. Waarom nu een noodpakket?**
A: Op 30 november 2026 viel door een brand in een hoogspanningsruimte de stroom uit bij ruim 6.700 huishoudens in Amsterdam-West. Dat raakte vooral De Baarsjes en Bos en Lommer. Een pakket helpt je om dan zelf licht, warmte en nieuws te hebben.
B: nhnieuws.nl/nieuws/366010 (30-11-2026), via agent-instructie.
**[ONZEKER]** Gebruik dit alleen als de klant ernaar vraagt. Geen bangmakerij.

**V54. Waar worden mijn gegevens voor gebruikt?**
A: We gebruiken je gegevens alleen om je bestelling af te handelen. Lees de privacyverklaring op de site.
B: voorwaarden art. 11.

**V55. Wat is "Altijd vers"?**
A: Een abonnement waarbij wij de houdbaarheid van je pakket bijhouden en op tijd vervangende producten sturen. Het kost € 3,99 per maand of € 39,00 per jaar.
B: `catalog.ts` (subscriptionPlans), `customer.ts`.
**[ONZEKER]** Het abonnement bestaat in de code, maar het is niet duidelijk dat de klant het nu in de webshop kan kiezen. De tekst in de bevestigingsmail zegt dat het abonnement "kosteloos" vervangt. Bij een klantvraag: eerst controleren of het actief is.

---

## Regels voor een chatbot

1. Beantwoord alleen vragen waarvoor hierboven een antwoord staat. Anders: "Dat weet ik niet zeker. Mail ons via info@zonderstroomengas.nl, dan helpen we je."
2. Geef nooit advies over wat je moet doen in een noodsituatie. Verwijs naar de overheid en 112.
3. Noem nooit een prijs, korting, telefoonnummer, adres of levertijd die hier niet staat.
4. Doe geen toezeggingen over terugbetalen. Een mens besluit. Zeg: "We kijken ernaar en komen binnen 1 werkdag bij je terug."
5. Laat nooit een klant bankgegevens, wachtwoorden of kaartnummers typen.
6. Eindig bij een klacht, schade of een veiligheidsvraag altijd met: "Een mens kijkt hier verder naar."
