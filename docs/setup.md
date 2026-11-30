# Setup: van code naar draaiende webshop

Deze handleiding is voor de eigenaar. De code staat klaar in `web/`, maar draait pas echt als je de onderstaande accounts zelf aanmaakt en de sleutels invult. De agents hebben **geen** accounts aangemaakt en **geen** echte betalingen gedaan.

Alle variabelen staan met uitleg in `web/.env.example`. Lokaal kopieer je dat naar `web/.env.local`. Op Vercel vul je ze in onder Project → Settings → Environment Variables.

> Zonder sleutels bouwt de site gewoon (`npm run build`). Routes die een dienst nodig hebben, geven dan een nette 503-melding. Mails komen dan alleen in de serverlog.

---

## 0. Vooraf (kan niet worden geautomatiseerd)

- KvK-inschrijving, btw-nummer en een zakelijke rekening. Mollie vraagt hierom bij de verificatie (KYC).
- Contract met een fulfilmentpartner, of de keuze om zelf te versturen.
- Afspraken met je vervoerder over **gevaarlijke goederen** (aansteker, lithium in de powerbank en de radio): zie `docs/leveranciers.md` §5.

## 1. Supabase (database), EU-regio

1. Maak een account aan op <https://supabase.com> en maak een **nieuw project** aan. Kies als regio **Central EU (Frankfurt)** of **West EU (Ireland)**.
2. Bewaar het databasewachtwoord in je wachtwoordmanager.
3. Ga naar **Project Settings → API** en noteer:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` (**geheim**) → `SUPABASE_SERVICE_ROLE_KEY`
4. Maak het schema aan. Kies één van de twee manieren:
   - **Makkelijk:** open in Supabase de **SQL Editor**, plak de inhoud van `web/supabase/migrations/20261130000001_schema.sql` en klik op Run.
   - **Met de CLI:** `npm i -g supabase`, dan in `web/`: `supabase init` (alleen de eerste keer), `supabase link --project-ref <ref>` en `supabase db push`.
5. Vul de catalogus:
   - In `web/`: `npm run seed`. Dit maakt `web/supabase/seed.sql` aan vanuit `src/data/catalog.ts`.
   - Plak `seed.sql` in de SQL Editor en klik op Run. Dit kun je na elke prijswijziging opnieuw doen: je minimumvoorraad, inkoopprijzen en leveranciers blijven staan.
6. Controleer onder **Authentication → Policies** dat RLS overal aan staat. Dat regelt de migratie.

## 2. Mollie (betalingen)

1. Maak een account aan op <https://www.mollie.com/nl> en doorloop de verificatie: KvK, bankrekening, identiteit.
2. Activeer onder **Betaalmethoden** in elk geval **iDEAL** en **Bancontact**. Voor het abonnement Altijd vers ook **SEPA-incasso**, want terugkerende betalingen lopen via een mandaat.
3. Kopieer onder **Developers → API keys** de **Test API key** (`test_...`) naar `MOLLIE_API_KEY`.
4. Testen: in testmodus kies je op de Mollie-betaalpagina zelf de uitkomst (betaald, mislukt, verlopen).
   - Lokaal kan Mollie je webhook niet bereiken. De site haalt de status daarom zelf op zodra de bedankpagina hem opvraagt (`GET /api/orders/[id]/status`).
   - Gebruik een tunnel (bijv. `ngrok http 3000`) en zet `NEXT_PUBLIC_SITE_URL` op de tunnel-URL als je ook de webhook zelf wilt testen.
5. **Livegang:** zet de **Live API key** (`live_...`) alleen in Vercel bij de Production-omgeving, en zet daar ook `MOLLIE_ALLOW_LIVE=true`. Zonder die vlag weigert de code een live-sleutel. Dat voorkomt per ongeluk echte betalingen vanaf je laptop.

## 3. Resend (e-mail)

1. Maak een account aan op <https://resend.com>.
2. Voeg onder **Domains** je domein toe en zet de DNS-records (SPF, DKIM) bij je domeinregistrar. Wacht tot het domein op *Verified* staat.
3. Maak onder **API Keys** een sleutel aan met de rechten "Sending access" en vul die in bij `RESEND_API_KEY`.
4. Vul `EMAIL_FROM` in (bijv. `Noodpakket72 <bestellingen@jouwdomein.nl>`) en `OWNER_EMAIL` (jouw eigen adres voor inkoopvoorstellen en zakelijke aanvragen).

Zonder Resend-sleutel worden alle mails alleen in de serverlog gezet. Handig om lokaal te testen.

## 4. Moneybird (boekhouding), later

De koppeling is nog een **stub**: de factuurregels per btw-tarief worden al opgebouwd, maar er gaat nog niets naar Moneybird. Tot die tijd staat `INVOICING_PROVIDER=console`.

1. Maak een account aan op <https://www.moneybird.nl> en richt je administratie in, met btw-tarieven 9% en 21%.
2. Maak via **Instellingen → Ontwikkelaars** een API-token aan. Vul dat in bij `MONEYBIRD_API_TOKEN` en het administratie-ID (staat in de URL) bij `MONEYBIRD_ADMINISTRATION_ID`.
3. Laat de backend-agent daarna `src/lib/invoicing/moneybird.ts` afmaken. Zet pas dan `INVOICING_PROVIDER=moneybird`.

## 5. Fulfilment, later

Ook hier is de koppeling nog een **stub** (Monta). Met `FULFILMENT_PROVIDER=console` wordt elke betaalde order in de log gezet: wat er de deur uit moet, naar welk adres, en welke items gevaarlijke goederen zijn.

- Zodra je een contract hebt, laat je de adapter in `src/lib/fulfilment/` afmaken.
- Statusberichten ("verzonden" of "geleverd") komen binnen op `POST /api/webhooks/fulfilment` met header `x-webhook-secret: <FULFILMENT_WEBHOOK_SECRET>`. Daarop gaat de track-and-trace-mail automatisch de deur uit, en 7 dagen na levering de review-uitnodiging (als `REVIEW_URL` is ingevuld).

## 6. Vercel (hosting)

1. Maak een account aan op <https://vercel.com>. Importeer de Git-repository en zet **Root Directory** op `web`.
2. Vul alle variabelen uit `.env.example` in onder **Settings → Environment Variables**. Zet `NEXT_PUBLIC_SITE_URL` op je echte domein (`https://...`).
3. Genereer `CRON_SECRET` (bijv. `openssl rand -hex 32`) en `ADMIN_PASSWORD` (bijv. `openssl rand -base64 24`).
4. De cron-jobs staan in `web/vercel.json` en draaien dagelijks (UTC):

   | Tijd | Route | Wat |
   |---|---|---|
   | 05:00 | `/api/cron/voorraad` | Inkoopvoorstel per mail als de voorraad onder het minimum komt. **Bestelt nooit zelf.** |
   | 05:15 | `/api/cron/houdbaarheid` | Klant krijgt een herinnering 30 dagen vóór de THT (alleen klanten zonder abonnement). |
   | 05:30 | `/api/cron/abonnementen` | Vervangorder elke 6 maanden voor Altijd vers-abonnees. |
   | 05:45 | `/api/cron/mislukte-betalingen` | Abonnement pauzeren na 14 dagen achterstand. |
   | 08:00 | `/api/cron/review-uitnodigingen` | Review-uitnodiging 7 dagen na levering. |

   Vercel stuurt `CRON_SECRET` automatisch mee. Handmatig testen kan zo: `curl -H "Authorization: Bearer $CRON_SECRET" https://jouwdomein.nl/api/cron/voorraad`.
5. Koppel je domein onder **Settings → Domains**.
6. De serverregio staat op `fra1` (Frankfurt), vlak bij Supabase EU.

## 7. Admin

- Ga naar `https://jouwdomein.nl/admin` en log in met `ADMIN_USER` / `ADMIN_PASSWORD`.
- **Voorraad:** stel per product de minimumvoorraad, bestelhoeveelheid, leverancier, inkoopprijs (excl. btw) en de vlag "gevaarlijke goederen" in. Inkoopprijzen en marges zijn alleen in de admin zichtbaar, nooit in de publieke API.
- **Batches:** boek elke binnengekomen levering in met lotcode en THT. De oudste houdbaarheidsdatum gaat automatisch als eerste de deur uit (FEFO). Verlopen batches schrijf je hier af.
- **Orders:** status per order, de vervolgstappen (voorraad, factuur, fulfilment, mail, abonnement), opnieuw proberen als een stap mislukt is, en terugbetalen via Mollie.

## 8. Lokaal draaien

```bash
cd web
cp .env.example .env.local   # en vul in (minimaal Supabase + Mollie test-sleutel)
npm install
npm run seed                 # maakt supabase/seed.sql
npm run dev                  # http://localhost:3000
npm test                     # unit-tests (geen sleutels nodig)
```

## Checklist livegang

- [ ] Supabase-project in de EU, migratie en seed gedraaid
- [ ] Minimumvoorraad en inkoopprijzen ingevuld, eerste batches ingeboekt
- [ ] Mollie geverifieerd, iDEAL/Bancontact/SEPA actief, testbestelling in testmodus gelukt
- [ ] Resend-domein geverifieerd, testmail ontvangen
- [ ] Vercel: alle env-variabelen gezet, `CRON_SECRET` en `ADMIN_PASSWORD` sterk
- [ ] Vervoerder akkoord over gevaarlijke goederen (aansteker, lithium)
- [ ] Pas als laatste: live-sleutel van Mollie plus `MOLLIE_ALLOW_LIVE=true` in Production
