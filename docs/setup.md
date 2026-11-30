# Setup: van code naar draaiende webshop

> **In het kort:** Deze handleiding legt stap voor stap uit hoe je de webshop live zet. De code is klaar, maar de site werkt pas echt als jij zelf de accounts aanmaakt (database, betalingen, e-mail, hosting) en de sleutels invult. De agents hebben **geen** accounts aangemaakt en **geen** echte betalingen gedaan. Alles draait als **één site** op Vercel: de webshop voor klanten, met op `/admin` een afgeschermde beheeromgeving voor jou (link "Beheer" onderin elke pagina). Werk de stappen in volgorde af en zet de echte betaalsleutel van Mollie pas als allerlaatste aan.

## Wat moet jij doen?

1. Regel eerst de zakelijke basis: KvK, btw-nummer, zakelijke rekening, fulfilment en afspraken met je vervoerder (stap 0).
2. Maak een Supabase-project aan en zet de database klaar (stap 1).
3. Maak een Mollie-account aan en vul de testsleutel in (stap 2).
4. Maak een Resend-account aan voor e-mail en verifieer je domein (stap 3).
5. Vul de sleutels in bij het Vercel-project "noodpakket-shop" (stap 6).
6. Stel zelf het admin-wachtwoord in bij datzelfde project (stap 7).
7. Loop de checklist onderaan af. Zet pas daarna de live-sleutel van Mollie aan.
8. Moneybird (boekhouding) en de fulfilmentkoppeling komen later (stap 4 en 5).

## Begrippen in deze handleiding

| Begrip | Uitleg |
|---|---|
| **Sleutel (API key)** | Een lange geheime code waarmee de webshop met een dienst (bijv. Mollie) mag praten. Behandel hem als een wachtwoord. |
| **Omgevingsvariabele (environment variable)** | Een instelling met een naam en een waarde, bijv. `MOLLIE_API_KEY` = jouw sleutel. Zo krijgt de site zijn sleutels zonder dat ze in de code staan. |
| **Vercel** | De dienst die de website host (online zet). Bij elke wijziging in de code bouwt Vercel de site opnieuw. |
| **Redeploy** | De site op Vercel opnieuw laten bouwen en publiceren. Nodig na het wijzigen van een omgevingsvariabele. |
| **Supabase** | De database: hier staan producten, voorraad, bestellingen en klanten. |
| **RLS (Row Level Security)** | Een beveiliging in de database. Bezoekers kunnen alleen lezen wat publiek is (de catalogus), niet je inkoopprijzen of klantgegevens. |
| **Migratie / schema** | Het bestand dat de tabellen in de database aanmaakt. |
| **Seed** | Het vullen van de database met de beginproducten uit de catalogus. |
| **Mollie** | De betaaldienst voor iDEAL, Bancontact en automatische incasso. |
| **KYC** | *Know your customer*: de verificatie van jou als ondernemer door Mollie (KvK, bankrekening, identiteit). |
| **Webhook** | Een automatisch bericht van een dienst aan de webshop, bijv. Mollie die meldt "deze bestelling is betaald". |
| **Tunnel (bijv. ngrok)** | Een hulpmiddel om je eigen computer tijdelijk bereikbaar te maken vanaf internet, zodat Mollie je webhook kan bereiken tijdens het testen. |
| **DNS-records (SPF, DKIM)** | Instellingen bij de partij waar je domeinnaam staat. Ze bewijzen dat mail van jouw domein echt van jou komt, zodat hij niet in de spam belandt. |
| **Stub** | Een koppeling die al voorbereid is, maar nog niets echt verstuurt. |
| **Cron-job** | Een taak die automatisch op een vast tijdstip draait, bijv. elke ochtend de voorraad controleren. |
| **THT** | Ten minste houdbaar tot: de houdbaarheidsdatum. |
| **FEFO** | *First expired, first out*: wat het eerst verloopt, gaat het eerst de deur uit. |
| **Gevaarlijke goederen** | Artikelen met extra verzendregels, zoals aanstekers en lithiumbatterijen. |
| **Admin-login** | Een eigen inlogpagina op `/admin/login` met **alleen een wachtwoord** (`ADMIN_PASSWORD`). Na inloggen onthoudt de browser je 7 dagen via een beveiligde cookie. |

## Hoe je sleutels invult

- Alle instellingen staan met uitleg in het bestand `web/.env.example`.
- **Lokaal (op je eigen computer):** kopieer dat bestand naar `web/.env.local` en vul daar de waarden in.
- **Op Vercel:** vul ze in bij Project → **Settings** → **Environment Variables**. Doe dat per project (shop én admin, zie stap 6 en 7).
- Zet **nooit** een echte sleutel of een echt wachtwoord in `.env.example` of in een document. Dat bestand gaat mee in de code.

> **Zonder sleutels werkt de site ook al een beetje.** De site bouwt gewoon (`npm run build`). Pagina's die een dienst nodig hebben, geven dan een nette melding "503" (dienst niet beschikbaar). Mails worden dan niet verstuurd, maar alleen in het serverlogboek gezet.

---

## Stap 0. Vooraf regelen (kan niet automatisch)

Dit moet je zelf regelen. Geen agent kan het voor je doen.

1. **KvK-inschrijving, btw-nummer en een zakelijke bankrekening.** Mollie vraagt hierom bij de verificatie van jou als ondernemer (KYC).
2. **Fulfilment:** sluit een contract met een fulfilmentpartner (die opslaat en verstuurt), of kies ervoor om zelf te versturen.
3. **Gevaarlijke goederen:** maak afspraken met je vervoerder over de aansteker en over lithium in de powerbank en de radio. In `docs/leveranciers.md` §5 staat waarom: aanstekers, brandstoftabletten, lucifers en lithiumbatterijen zijn gevaarlijke goederen. PostNL en DHL staan ze vaak niet toe, of alleen met een speciaal contract (*Limited Quantities*, beperkte hoeveelheden).

## Stap 1. Supabase (de database), in de EU

| Wat | Waar |
|---|---|
| Website | <https://supabase.com> |
| Je vult in | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |

1. Maak een account aan op <https://supabase.com>.
2. Maak een **nieuw project** aan. Kies als regio **Central EU (Frankfurt)** of **West EU (Ireland)**. Zo blijven klantgegevens in de EU.
3. Supabase vraagt een databasewachtwoord. Bewaar dat in je wachtwoordmanager. Zet het nergens in een document.
4. Ga naar **Project Settings → API** en neem drie waarden over:

   | In Supabase heet het | Vul het in bij | Geheim? |
   |---|---|---|
   | `Project URL` | `NEXT_PUBLIC_SUPABASE_URL` | Nee |
   | `anon public` | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Nee (is bedoeld voor publiek gebruik) |
   | `service_role` | `SUPABASE_SERVICE_ROLE_KEY` | **Ja, strikt geheim.** Hiermee kun je alles in de database lezen en wijzigen. |

5. **Maak de tabellen aan (het schema).** Kies één van de twee manieren:
   - **Makkelijk:** open in Supabase de **SQL Editor**. Plak de inhoud van het bestand `web/supabase/migrations/20261130000001_schema.sql` en klik op **Run**.
   - **Met de opdrachtregel (CLI):** voer `npm i -g supabase` uit. Daarna in de map `web/`: `supabase init` (alleen de eerste keer), `supabase link --project-ref <ref>` en `supabase db push`. `<ref>` is de code van je project uit de Supabase-URL.
6. **Vul de catalogus (de seed).**
   - Voer in de map `web/` uit: `npm run seed`. Dit maakt het bestand `web/supabase/seed.sql` aan, op basis van de productlijst in `src/data/catalog.ts`.
   - Plak de inhoud van `seed.sql` in de SQL Editor en klik op **Run**.
   - Dit kun je na elke prijswijziging opnieuw doen. Je minimumvoorraad, inkoopprijzen en leveranciers die je in de admin hebt ingesteld, blijven gewoon staan.
7. **Controleer de beveiliging.** Ga naar **Authentication → Policies** en kijk of RLS overal aan staat. De migratie uit stap 5 regelt dat al; dit is alleen een controle.

## Stap 2. Mollie (betalingen)

| Wat | Waar |
|---|---|
| Website | <https://www.mollie.com/nl> |
| Je vult in | `MOLLIE_API_KEY` en later `MOLLIE_ALLOW_LIVE` |

1. Maak een account aan op <https://www.mollie.com/nl>. Doorloop de verificatie: KvK, bankrekening en identiteit.
2. Ga naar **Betaalmethoden** en zet in elk geval aan:
   - **iDEAL**
   - **Bancontact**
   - **SEPA-incasso**, voor het abonnement "Altijd vers". Terugkerende betalingen lopen via een machtiging (mandaat) van de klant.
3. Ga naar **Developers → API keys**. Kopieer de **Test API key** (begint met `test_...`) naar `MOLLIE_API_KEY`.
4. **Testen.** In testmodus kies je op de betaalpagina van Mollie zelf de uitkomst: betaald, mislukt of verlopen.
   - Op je eigen computer kan Mollie de webhook (het automatische betaalbericht) niet bereiken. Daarom vraagt de site de status zelf op bij Mollie zodra de bedankpagina hem nodig heeft (via `GET /api/orders/[id]/status`).
   - Wil je de webhook zelf ook testen? Gebruik dan een tunnel (bijvoorbeeld `ngrok http 3000`) en zet `NEXT_PUBLIC_SITE_URL` op het adres van de tunnel.
5. **Livegang (pas als allerlaatste).**
   - Zet de **Live API key** (begint met `live_...`) alleen in Vercel bij de omgeving **Production**. Doe dat in het shopproject, en ook in het adminproject als je vanuit de admin echte betalingen wilt kunnen terugbetalen.
   - Zet daar ook `MOLLIE_ALLOW_LIVE` op `true`.
   - Zonder die instelling weigert de code een live-sleutel. Zo voorkom je dat er per ongeluk echte betalingen vanaf je laptop gebeuren.

## Stap 3. Resend (e-mail)

| Wat | Waar |
|---|---|
| Website | <https://resend.com> |
| Je vult in | `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL` |

1. Maak een account aan op <https://resend.com>.
2. Ga naar **Domains** en voeg je domein toe. Resend geeft je DNS-records (SPF en DKIM). Zet die bij de partij waar je domeinnaam geregistreerd is. Wacht tot het domein in Resend op *Verified* (geverifieerd) staat.
3. Ga naar **API Keys** en maak een sleutel aan met de rechten "Sending access" (mag versturen). Vul die in bij `RESEND_API_KEY`.
4. Vul `EMAIL_FROM` in: de afzender die klanten zien, bijvoorbeeld `Noodpakket72 <bestellingen@jouwdomein.nl>`.
5. Vul `OWNER_EMAIL` in: jouw eigen e-mailadres. Hier komen inkoopvoorstellen, voorraadmeldingen en zakelijke aanvragen binnen.

Zonder Resend-sleutel worden alle mails alleen in het serverlogboek gezet. Dat is handig om lokaal te testen.

## Stap 4. Moneybird (boekhouding), later

De koppeling met Moneybird is nog een **stub**: de factuurregels per btw-tarief worden al klaargezet, maar er gaat nog niets naar Moneybird. Tot die tijd staat `INVOICING_PROVIDER` op `console` (alleen in het logboek).

1. Maak een account aan op <https://www.moneybird.nl>. Richt je administratie in met de btw-tarieven 9% en 21%.
2. Maak via **Instellingen → Ontwikkelaars** een API-token aan.
   - Vul het token in bij `MONEYBIRD_API_TOKEN`.
   - Vul het administratie-ID in bij `MONEYBIRD_ADMINISTRATION_ID`. Dat nummer staat in de adresbalk van je browser als je in Moneybird bent.
3. Laat daarna de backend-agent het bestand `src/lib/invoicing/moneybird.ts` afmaken. Zet pas dan `INVOICING_PROVIDER` op `moneybird`.

## Stap 5. Fulfilment, later

Ook de fulfilmentkoppeling (met Monta) is nog een **stub**. Met `FULFILMENT_PROVIDER` op `console` wordt elke betaalde bestelling in het logboek gezet, met:
- wat er de deur uit moet;
- naar welk adres;
- welke artikelen gevaarlijke goederen zijn.

Zodra je een contract met een fulfilmentpartner hebt:
1. Laat de koppeling in `src/lib/fulfilment/` afmaken.
2. Vul `FULFILMENT_WEBHOOK_SECRET` in met een lange willekeurige code. Geef dezelfde code aan je fulfilmentpartner.
3. De partner stuurt statusberichten ("verzonden" of "geleverd") naar `POST /api/webhooks/fulfilment`, met in de kop van het bericht `x-webhook-secret: <FULFILMENT_WEBHOOK_SECRET>`.
4. Daarop gaat automatisch de track-and-trace-mail naar de klant. 7 dagen na levering volgt een uitnodiging voor een review, als `REVIEW_URL` is ingevuld.

## Stap 6. Vercel: de site (webshop + admin)

De webshop en de admin zijn **één site** op Vercel. Klanten zien de webshop; jij beheert alles via `/admin` op hetzelfde adres. Onderin elke pagina staat een kleine link **"Beheer"** die daarheen gaat.

| Wat | Waar |
|---|---|
| Website | <https://vercel.com> |
| Vercel-project | **"noodpakket-shop"** |
| Adres | <https://noodpakket-shop-chris356.vercel.app> (admin: `/admin`) |
| Je vult in | Alle variabelen uit `.env.example` |

> **Al gedaan (30-11-2026):** het project "noodpakket-shop" bestaat, is gekoppeld aan de GitHub-repo cjjdogterom/noodpakket1 met Root Directory `web`, en elke push naar `main` zet automatisch een nieuwe versie online. Ingesteld zijn: `SITE_MODE=all` (webshop en admin samen) en `NEXT_PUBLIC_ADMIN_URL=/admin`. (`ADMIN_USER` staat er ook nog, maar wordt niet meer gebruikt; die mag je verwijderen.)
>
> De site is nog **afgeschermd met Vercel Authentication**: alleen wie met jouw Vercel-account is ingelogd kan hem zien. Die afscherming zet je pas uit (Settings → Deployment Protection) als betalen en de voorwaarden klaar zijn.

1. Ga naar **Settings → Environment Variables** en vul de overige variabelen uit `.env.example` in (Supabase, Mollie, Resend, enzovoort).
   - `NEXT_PUBLIC_SITE_URL` vul je pas in als je een eigen domein hebt (`https://...`, zonder `/` aan het eind). Tot die tijd gebruikt de site vanzelf het Vercel-adres.
2. Maak een sterke, willekeurige `CRON_SECRET` aan, bijvoorbeeld met de opdracht `openssl rand -hex 32` in de Terminal. Zonder `CRON_SECRET` doen de automatische taken niets.
3. **Automatische taken (cron-jobs).** Ze staan in `web/vercel.json` en draaien elke dag. De tijden zijn in UTC (Nederlandse wintertijd is UTC + 1 uur, zomertijd UTC + 2 uur).

   | Tijd (UTC) | Route | Wat gebeurt er |
   |---|---|---|
   | 05:00 | `/api/cron/voorraad` | Je krijgt een inkoopvoorstel per mail als de voorraad onder het minimum komt. **De site bestelt nooit zelf.** |
   | 05:15 | `/api/cron/houdbaarheid` | De klant krijgt 30 dagen vóór de houdbaarheidsdatum (THT) een herinnering. Alleen klanten zonder abonnement. |
   | 05:30 | `/api/cron/abonnementen` | Elke 6 maanden een vervangbestelling voor abonnees van Altijd vers. |
   | 05:45 | `/api/cron/mislukte-betalingen` | Het abonnement wordt gepauzeerd na 14 dagen betalingsachterstand. |
   | 08:00 | `/api/cron/review-uitnodigingen` | Uitnodiging voor een review, 7 dagen na levering. |

   Vercel stuurt `CRON_SECRET` automatisch mee. Handmatig testen kan zo: `curl -H "Authorization: Bearer $CRON_SECRET" https://jouwdomein.nl/api/cron/voorraad`.
4. Koppel je eigen domein onder **Settings → Domains**.
5. De server staat in regio `fra1` (Frankfurt), dicht bij de Supabase-database in de EU. Dat is al ingesteld.

> **Oud project "noodpakket-admin":** eerder stond de admin op een aparte site. Dat is niet meer nodig. Dat project kun je verwijderen in Vercel (project → Settings → onderaan **Delete Project**). Tot die tijd bouwt het bij elke push mee, maar het doet verder niets.

## Stap 7. De admin-login instellen

Ga in Vercel naar het project **noodpakket-shop** → **Settings** → **Environment Variables** en vul in:

| Variabele | Wat vul je in |
|---|---|
| `ADMIN_PASSWORD` | Een lang, willekeurig wachtwoord dat **jij zelf** kiest, bijvoorbeeld gemaakt met je wachtwoordmanager. |

**Belangrijk over het wachtwoord:**
- Stel `ADMIN_PASSWORD` zelf in, direct in Vercel. Bewaar het in je wachtwoordmanager.
- Zet het **nooit** in een document, in `.env.example`, in een e-mail of in de code.
- Zonder `ADMIN_PASSWORD` is de admin helemaal dicht (melding 503). De webshop werkt dan gewoon.

**Na het invullen: redeploy.** Een gewijzigde variabele werkt pas na een nieuwe publicatie. Ga in het project naar **Deployments**, open het menu (…) bij de bovenste publicatie en kies **Redeploy**.

### 7b. Pakketten aanpassen vanuit de admin (live)

In de admin onder **Pakketten** stel je per niveau samen welke producten erin zitten, hoeveel, en voor welke prijs. Lokaal slaat de admin dat direct op. Op de live site werkt opslaan via GitHub: de admin zet de wijziging in de repository, en Vercel zet de nieuwe versie binnen 1 à 2 minuten online. Daarvoor heeft de site een sleutel (token) nodig, die je één keer zelf aanmaakt:

1. Ga op GitHub naar **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Kies bij **Repository access** alleen de repository **noodpakket1**.
3. Kies bij **Permissions → Repository permissions → Contents** de optie **Read and write**. Verder niets.
4. Kopieer de token. Je ziet hem maar één keer.
5. Ga in Vercel naar het project **noodpakket-shop** → **Settings** → **Environment Variables** en voeg toe: `GITHUB_TOKEN` = de token, voor Production.
6. Kies **Redeploy**.

Zonder `GITHUB_TOKEN` toont de admin bij opslaan een melding en verandert er niets. Zet de token nooit in een document of in de code.

### Technisch: de instelling SITE_MODE

De code kan de admin en de webshop ook als twee losse sites draaien. Dat gebruiken we nu niet.

| `SITE_MODE` | Wat je krijgt |
|---|---|
| `all` of leeg | **Eén site: webshop + `/admin`** (zo staat het nu). |
| `shop` | Alleen de webshop; `/admin` geeft "niet gevonden". |
| `admin` | Alleen de admin; alle shoppagina's sturen door naar `/admin`. |

### Inloggen en werken in de admin

Ga naar `/admin` op het adres van de site (of klik onderin op **Beheer**). Je ziet een inlogpagina met **alleen een wachtwoordveld**: vul `ADMIN_PASSWORD` in. Je blijft 7 dagen ingelogd op dat apparaat; rechtsboven in het admin-menu staat **Uitloggen**. Na 10 foute pogingen moet je een kwartier wachten. Verander je het wachtwoord in Vercel (en redeploy), dan wordt iedereen automatisch uitgelogd.

- **Voorraad:** stel per product in:
  - minimumvoorraad;
  - bestelhoeveelheid;
  - leverancier;
  - inkoopprijs (zonder btw);
  - de vlag "gevaarlijke goederen".

  Inkoopprijzen en marges zie je alleen in de admin, nooit op de publieke site.
- **Batches:** boek elke binnengekomen levering in, met partijnummer (lotcode) en houdbaarheidsdatum (THT). Wat het eerst verloopt, gaat automatisch het eerst de deur uit (FEFO). Verlopen partijen schrijf je hier af.
- **Orders:** per bestelling zie je de status en de vervolgstappen (voorraad, factuur, fulfilment, mail, abonnement). Je kunt een mislukte stap opnieuw proberen en een bestelling terugbetalen via Mollie.

## Stap 8. Lokaal draaien (alleen voor ontwikkelaars)

Wil je de site op je eigen computer bekijken? Open de Terminal en voer uit:

```bash
cd web
cp .env.example .env.local   # en vul in (minimaal Supabase + Mollie test-sleutel)
npm install
npm run seed                 # maakt supabase/seed.sql
npm run dev                  # http://localhost:3000
npm test                     # unit-tests (geen sleutels nodig)
```

---

## Checklist livegang

- [ ] Supabase-project in de EU aangemaakt, migratie en seed gedraaid
- [ ] Minimumvoorraad en inkoopprijzen ingevuld in de admin, eerste batches ingeboekt
- [ ] Mollie geverifieerd, iDEAL, Bancontact en SEPA-incasso actief, testbestelling in testmodus gelukt
- [ ] Resend-domein geverifieerd, testmail ontvangen
- [ ] Vercel "noodpakket-shop": alle variabelen gezet, `SITE_MODE=all`, sterke `CRON_SECRET`
- [ ] Admin: sterk `ADMIN_PASSWORD` zelf ingesteld in "noodpakket-shop", redeploy gedaan, inloggen via "Beheer" gelukt
- [ ] Oud project "noodpakket-admin" verwijderd
- [ ] Vervoerder akkoord over gevaarlijke goederen (aansteker, lithium)
- [ ] Pas als laatste: live-sleutel van Mollie plus `MOLLIE_ALLOW_LIVE=true` in Production (shop, en admin als je daar wilt terugbetalen)
