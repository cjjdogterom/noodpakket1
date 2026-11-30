# Zo draait de webshop (bijna) volledig automatisch

> **In het kort:** Dit document laat zien welke diensten samen de webshop vormen en wat er automatisch gebeurt zodra een klant betaalt. Een bestelling loopt vanzelf van betaling naar voorraad, factuur, verzending en e-mail. Dagelijkse taken bewaken de voorraad, de houdbaarheid en de abonnementen. Er wordt nooit automatisch ingekocht: je krijgt alleen een voorstel per mail. Een paar dingen kun je niet automatiseren, zoals je KvK-inschrijving, contracten en het invullen van de sleutels; die staan onderaan.

## Wat moet jij doen?

1. Schrijf je in bij de KvK, open een zakelijke rekening en maak een Mollie-account aan. Mollie controleert jou als ondernemer (KYC-verificatie: KvK, bankrekening, identiteit).
2. Sluit contracten met een fulfilmentpartner en met je leveranciers.
3. Vul de sleutels van alle diensten in. Hoe dat precies gaat, staat stap voor stap in `docs/setup.md`. De lijst met alle instellingen staat in `web/.env.example`.
4. Laat de juridische punten controleren: algemene voorwaarden, registratie bij de NVWA (de Nederlandse Voedsel- en Warenautoriteit) en de verzending van gevaarlijke stoffen. Meer daarover staat in `docs/onderzoek-en-pakketten.md` §4.

## Begrippen in dit document

| Begrip | Uitleg |
|---|---|
| **Fulfilment** | Een bedrijf slaat je voorraad op, pakt bestellingen in en verstuurt ze. Je raakt zelf geen doos aan. |
| **API** | Een koppeling waarmee twee computersystemen automatisch gegevens uitwisselen. |
| **Dropshipping** | De leverancier stuurt rechtstreeks naar je klant. Je hebt dan zelf geen voorraad. |
| **Webhook** | Een automatisch bericht van een dienst aan de webshop, bijv. Mollie die meldt "deze bestelling is betaald". |
| **Cron-job** | Een taak die automatisch op een vast tijdstip draait. |
| **FEFO** | *First expired, first out*: wat het eerst verloopt, gaat het eerst de deur uit. |
| **Batch** | Eén binnengekomen levering van een product, met een eigen houdbaarheidsdatum. |
| **KYC** | *Know your customer*: de verplichte controle van jou als ondernemer door de betaaldienst. |
| **AVG** | De Algemene verordening gegevensbescherming: de Europese privacywet. |

---

## 1. Welke diensten gebruiken we?

| Onderdeel | Keuze | Waarom |
|---|---|---|
| Website en winkel | **Next.js** (App Router) op **Vercel** | Snel en goedkoop, je kunt gratis beginnen, en elke wijziging in de code staat automatisch online. |
| Database, inloggen en opslag | **Supabase** (Postgres, EU-regio) | Bewaart producten, voorraad, bestellingen, klanten en abonnementen. Omdat de gegevens in de EU staan, past het bij de AVG. |
| Betalingen | **Mollie** | iDEAL (ongeveer 70% van de Nederlandse betalingen), Bancontact, creditcard en Klarna. Mollie kan ook **terugkerende betalingen** innen voor het abonnement. |
| Fulfilment | Eigen voorraad bij een **fulfilmentcentrum met API**, bijvoorbeeld Monta of Byrd, met Bol LVB als tweede verkoopkanaal. Of dropshipping per leverancier. | Je raakt zelf geen doos aan. |
| Verzending | **Sendcloud** of **MyParcel**, als je zelf verstuurt | Verzendlabels en track & trace gaan automatisch. |
| E-mail | **Resend** + React Email | Orderbevestiging, verzendbericht en herinneringen over houdbaarheid. |
| Boekhouding | **Moneybird** (via API) | Per bestelling automatisch een factuur, met btw 9% en 21% apart. |
| Reviews | Uitnodiging via Kiyoh of Trustpilot na levering | Beoordelingen van klanten verzamelen zonder handwerk. |
| Bezoekersstatistieken | Plausible of Vercel Analytics | Werkt zonder cookies. Voor deze statistieken is dus geen cookiebanner nodig. |

## 2. Wat gebeurt er bij een bestelling?

Stap voor stap, van keuze tot review:

1. De klant kiest een pakket, of stelt er een samen in de configurator.
2. De klant rekent af op de site (Next.js) en betaalt via Mollie, bijvoorbeeld met iDEAL.
3. Mollie stuurt een webhook naar de webshop, op het adres `/api/webhooks/mollie`. Daarna gebeurt automatisch:
   - de bestelling krijgt de status "betaald" in de database (Supabase);
   - de voorraad wordt afgeboekt, per artikel en per houdbaarheidsbatch;
   - er wordt een factuur gemaakt in Moneybird;
   - de bestelling gaat naar het fulfilmentcentrum (via de API), of bij dropshipping naar de leverancier (per mail of API);
   - de klant krijgt een bevestigingsmail (via Resend).
4. Het fulfilmentcentrum meldt "verzonden". De klant krijgt dan een mail met de track & trace-code.
5. 7 dagen na levering krijgt de klant een uitnodiging om een review te schrijven.
6. 30 dagen voordat iets uit het pakket over de houdbaarheidsdatum gaat, krijgt de klant een herinnering. Heeft de klant een abonnement, dan volgt automatisch een vervanging.

Schematisch:

```
Klant kiest pakket/configurator
   → Checkout (Next.js) → Mollie betaling (iDEAL)
   → Mollie webhook  → /api/webhooks/mollie
        ├─ order status = betaald (Supabase)
        ├─ voorraad afboeken (per item, per houdbaarheids-batch)
        ├─ factuur aanmaken in Moneybird
        ├─ order doorsturen naar fulfilment-API (of dropship-mail/API)
        └─ bevestigingsmail (Resend)
   → Fulfilment webhook "verzonden" → track & trace-mail
   → +7 dagen na levering → review-uitnodiging
   → houdbaarheid − 30 dagen → herinnering / auto-vervanging (abonnement)
```

## 3. Automatische achtergrondtaken

Deze taken draaien vanzelf, via Vercel Cron of Supabase Edge Functions (automatische taken op de server).

1. **Voorraadbewaking (dagelijks).** Komt de voorraad onder het minimum, dan krijg jij een inkoopvoorstel per mail. Er wordt nooit automatisch besteld zonder jouw akkoord.
2. **Houdbaarheid (FEFO).** De oudste batch gaat eerst de deur uit. Batches die binnen 6 maanden verlopen, worden gemarkeerd.
3. **Abonnement "Altijd vers".** Mollie Subscriptions int het abonnementsgeld maandelijks. Om de 6 maanden gaat er automatisch een vervangbestelling naar het fulfilmentcentrum.
4. **Mislukte betalingen.** De klant krijgt automatisch een herinnering. Lukt de betaling daarna nog niet, dan wordt het abonnement gepauzeerd.
5. **Prijsmonitor (optioneel).** Wekelijks de inkoopprijzen van leveranciers controleren en de marges rapporteren.

## 4. Wat je zelf moet doen (kan niet automatisch)

- KvK-inschrijving, zakelijke rekening en een Mollie-account, inclusief de KYC-verificatie.
- Contracten met een fulfilmentpartner en met leveranciers.
- De sleutels (API-sleutels) invullen in `.env`. De agents hebben een voorbeeldbestand `.env.example` gemaakt met alle instellingen en uitleg.
- Een juridische controle van de algemene voorwaarden, de NVWA-regels en de verzending van gevaarlijke stoffen. Dat zijn onder andere aanstekers, brandstoftabletten en lithiumbatterijen. Meer in `docs/onderzoek-en-pakketten.md` §4.
