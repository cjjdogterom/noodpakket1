# Break-even

Stand: 1 december 2026. Bedragen in euro. Dollars omgerekend tegen $ 1 = € 0,92 (aanname, controleer de koers).

## Wat moet de eigenaar doen?

1. **Zet Vercel op het Pro-plan voordat je echt verkoopt.** Het gratis Hobby-plan is bedoeld voor niet-commercieel gebruik (bronnen: vendr.com, makerkit.dev, 1-12-2026). Pro kost $ 20 per maand (€ 18,40). Controleer op vercel.com/pricing of dit per persoon of per team is.
2. **Neem Supabase Pro ($ 25 per maand) zodra er klanten zijn.** Het gratis plan pauzeert je project na een week zonder activiteit en heeft geen back-ups. Een gepauzeerde database betekent een webshop die niet werkt. Dat is niet te veel gevraagd van € 23.
3. **Houd Resend op het gratis plan** tot je dicht bij 100 mails per dag komt.
4. **Reken met ± 2 pakketten per maand** om de techniek te betalen (zonder code). Dat is niets. De echte kosten zijn reclame en jouw tijd. Zie onderaan.

## Vaste kosten per maand

| Post | Gratis plan | Betaald plan | Grens waarop je moet betalen | Bron (gezocht 1-12-2026) |
|---|---|---|---|---|
| Vercel (hosting) | Hobby: gratis, maar alleen voor niet-commercieel gebruik | Pro: $ 20 per maand (€ 18,40), met $ 20 gebruikstegoed | Direct, zodra je een betaalde webshop draait | vendr.com/marketplace/vercel, makerkit.dev/blog/saas/vercel-cost, costbench.com (noemt Pro $ 20, gecontroleerd tegen Vercel op 21-11-2026) |
| Supabase (database) | Free: 500 MB database, 50.000 maandelijkse gebruikers, 5 GB verkeer, pauzeert na 7 dagen weinig activiteit, geen back-ups | Pro: $ 25 per maand (€ 23,00), inclusief $ 10 rekentegoed, geen pauzeren, back-ups | Zodra je live bent; de pauze is het echte risico | makerkit.dev/blog/saas/supabase-pricing, fastero.com/blog/supabase-pricing |
| Resend (e-mail) | Free: 3.000 mails per maand, max. 100 per dag | Pro: $ 20 per maand (€ 18,40) voor 50.000 mails, geen daglimiet | Meer dan 100 mails per dag. Elk pakket stuurt ± 3 mails (bevestiging, verzending, eventueel factuur): dat is ± 33 bestellingen per dag. | resend.com/docs/knowledge-base/what-is-resend-pricing, nuntly.com/resend-pricing |
| Mollie | Geen maandabonnement gevonden in de bronnen; alleen € 0,32 per iDEAL-betaling | n.v.t. | n.v.t. | bedrijfssoftwaregids.nl (derde partij; Mollie zelf niet gecontroleerd) |
| Domein zonderstroomengas.nl | n.v.t. | ± € 1 per maand (± € 12 per jaar, aanname, niet opgezocht) | n.v.t. | eigen schatting |
| Sendcloud (verzendlabels) | Gratis pakket: alleen Sendcloud-tarieven, max. 2 webshopkoppelingen | Betaald plan niet nodig voor dit volume | Niet bij dit volume | support.sendcloud.com, webwinkelsucces.nl |

**Niet opgezocht en dus niet meegerekend:** KvK-inschrijving, boekhoudprogramma, bedrijfs- en productaansprakelijkheidsverzekering (bij gas en lithium is die belangrijk), kosten van de zakelijke bankrekening. Vraag hiervoor offertes aan. Dit zijn de grootste "vergeten" vaste kosten.

## Drie scenario's voor de vaste kosten

| Scenario | Wat zit erin | Per maand |
|---|---|---|
| A. Minimaal | Vercel Pro + Supabase Free + Resend Free + domein | **€ 19,40** (18,40 + 1,00) |
| **B. Aanbevolen** | Vercel Pro + Supabase Pro + Resend Free + domein | **€ 42,40** (18,40 + 23,00 + 1,00) |
| C. Volledig | Vercel Pro + Supabase Pro + Resend Pro + domein | **€ 60,80** (18,40 + 23,00 + 18,40 + 1,00) |

## Hoeveel pakketten per maand?

Dekkingsbijdrage per pakket = nettomarge uit `marge.md` (basisverzending € 7,45).

- Zonder code: **€ 25,20** per pakket.
- Met BAARSJES10: **€ 14,46** per pakket.

Formule: vaste kosten per maand ÷ nettomarge per pakket, naar boven afgerond.

| Scenario | Vaste kosten | Zonder code | Met BAARSJES10 |
|---|---|---|---|
| A. Minimaal | € 19,40 | 0,77 → **1 pakket** | 1,34 → **2 pakketten** |
| **B. Aanbevolen** | € 42,40 | 1,68 → **2 pakketten** | 2,93 → **3 pakketten** |
| C. Volledig | € 60,80 | 2,41 → **3 pakketten** | 4,21 → **5 pakketten** |

Gevoeligheid (scenario B): bij hoge verzendkosten (marge € 22,06) zijn het 2 pakketten zonder code en 4 met code (€ 11,32 per pakket: 3,75 → 4).

## De echte break-even: reclamebudget en je eigen tijd

De techniek is bijna gratis. Wat je moet terugverdienen is het bedrag dat je uitgeeft om klanten te krijgen.

| Maandbudget voor reclame (aanname) | Totaal per maand (scenario B + reclame) | Pakketten nodig zonder code | Met code |
|---|---|---|---|
| € 0 (flyers, eigen buurt) | € 42,40 | 2 | 3 |
| € 100 | € 142,40 | 6 (5,65) | 10 (9,85) |
| € 250 | € 292,40 | 12 (11,6) | 21 (20,2) |
| € 500 | € 542,40 | 22 (21,5) | 38 (37,5) |

**Kosten per klant (CAC) die je maximaal mag betalen:** je verdient ± € 25 per pakket zonder code en ± € 14 met code. Geef nooit meer dan dat uit om één klant te winnen, anders verlies je geld op de eerste bestelling. Het gaat hier om een product dat je maar één keer koopt, dus herhaalverkoop telt weinig mee.

## Eenmalige kosten (niet in de maandcijfers)

| Post | Bedrag | Opmerking |
|---|---|---|
| Voorraad en dozen | zie `kasstroom.md` | grootste post |
| Sample gasstel (bol.com) en een sample van elk onderdeel dat nog "snippet" is | ± € 15 tot € 90 | nodig voor CE- en EN 521-controle en om te testen of cassette en stel passen (zie `sourcing.ts`) |
| KvK, verzekering, boekhouding | niet opgezocht | zie boven |

## Bronnen

Zie de tabel hierboven. Allemaal derde partijen (prijsvergelijkers en blogs), gezocht op 1-12-2026. Controleer de bedragen op de eigen prijspagina's van Vercel, Supabase en Resend voor je een abonnement afsluit.
