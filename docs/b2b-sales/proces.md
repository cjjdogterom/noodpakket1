# Zakelijke bestelling afhandelen

## Wat moet de eigenaar doen?
1. Vul eerst de bedrijfsgegevens in (KvK, btw-nummer, adres, IBAN) in `web/src/config/site.ts`. Zonder die gegevens kunt u geen factuur sturen.
2. Houd een eenvoudige lijst bij van zakelijke aanvragen en offertes (nummer, klant, aantal, status). Zet daar geen privégegevens van particulieren in.
3. Volg de stappen hieronder bij de eerste zakelijke bestelling. Test het eerst met een kleine order.
4. Bespreek later met de ontwikkelaar welke onderdelen in de site moeten (laatste sectie).

## Hoe het nu werkt
De webshop verkoopt één pakket aan particulieren, met afrekenen via Mollie. Er is al een formulier voor zakelijke aanvragen (`POST /api/b2b-lead`: bedrijf, naam, e-mail, telefoon, aantal medewerkers, bericht), dat in admin onder Leads verschijnt. Prijzen per aantal staan nog niet in de site. Dus voor nu gaat de zakelijke bestelling met de hand.

## Stappen
1. **Aanvraag of reactie binnen.** Via het formulier, mail of telefoon. Noteer bedrijf, contactpersoon, aantal en afleveradres.
2. **Offerte.** Gebruik `offerte-sjabloon.md` en de prijzen uit `staffel.md`. Stuur de offerte zelf, met nummer en geldigheidsdatum.
3. **Voorraadcheck vóór akkoord.** Controleer of de onderdelen er zijn bij de leveranciers (zie risico's in `staffel.md`: Action en Gamma zijn winkels). Bevestig de levertijd.
4. **Akkoord.** De klant mailt "akkoord", factuuradres en btw-nummer. Bewaar die mail.
5. **Betaling.** Maak in het Mollie-dashboard een **betaallink** (Payment Link) voor het totaalbedrag incl. btw, of stuur een factuur met betaaltermijn. Voor nieuwe klanten: eerst betaling, dan inkoop en levering. Controleer in Mollie of de betaling binnen is.
6. **Factuur.** Maak een factuur met o.a. uw naam, adres, KvK- en btw-nummer, factuurnummer, datum, omschrijving, aantal, prijs excl. btw, btw 21% en totaal. Bij btw-verlegging of levering aan een bedrijf in België: vraag uw boekhouder wat u moet vermelden.
7. **Inkoop.** Bestel de onderdelen volgens `web/src/data/admin/sourcing.ts` en de inkoopregels (levertijd tot 4 werkdagen). Koop bij Action en Gamma nooit meer dan beschikbaar is; spreid zo nodig.
8. **Samenstellen en verzenden.** Pak per pakket de 14 onderdelen in. Controleer de gasbussen en de verzendvoorwaarden van de vervoerder (gas is een gevaarlijke stof). Verstuur en stuur de trackinformatie naar de klant.
9. **Administratie.** Bewaar offerte, akkoord, factuur, betaling en inkoopbonnen. Zet de order in uw lijst. Reken btw af in uw aangifte.
10. **Opvolging.** Vraag na ongeveer twee weken of alles klopt. Vraag pas daarna om een referentie, en alleen met toestemming van de klant. Verzin nooit een review.

## Wat later in de site moet (voor de ontwikkelaar)
- Zakelijke prijzen per aantal (staffel) in de berekening, zonder kortingscodes te laten stapelen.
- Prijzen excl. en incl. btw tonen, met velden voor bedrijfsnaam, KvK en btw-nummer bij het afrekenen.
- Een zakelijke offerte-aanvraag met het aantal en een automatische bevestigingsmail (Resend) naar de aanvrager.
- Een pdf-offerte en pdf-factuur met factuurnummer, gegenereerd vanuit de admin.
- Een betaallink per bestelling die de admin kan aanmaken (via Mollie), met status in de admin.
- Een veld "zakelijk" bij een bestelling en een lijst met zakelijke orders in de admin.
- Een afmeldlijst (niet mailen) die voorkomt dat dezelfde persoon opnieuw wordt gemaild.
- Een controle op voorraad per onderdeel bij grote aantallen.
