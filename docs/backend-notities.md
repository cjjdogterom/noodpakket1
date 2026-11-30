# Backend-notities

> **In het kort:** Dit document beschrijft wat er "achter de schermen" van de webshop gebeurt: de database, de betalingen, de prijsberekening, de automatische taken en de bekende beperkingen. Het is in de eerste plaats een naslag voor ontwikkelaars en agents, maar elk onderdeel begint met een uitleg in gewone taal. De belangrijkste conclusie: de backend is klaar om te testen, maar de koppelingen met Monta (fulfilment) en Moneybird (boekhouding) zijn nog niet af, en de database is nog nooit op een echt Supabase-project gedraaid. Wat jij concreet moet doen staat hieronder; de volledige installatie staat in `docs/setup.md`.

## Wat moet jij doen?

Deze stappen vullen `docs/setup.md` aan. Per stap staat wat je waar invult of controleert.

1. **Zet de database eerst op een testproject.**
   - Waar: Supabase, nieuw project (zie `docs/setup.md` stap 1).
   - Wat: draai de migratie `web/supabase/migrations/20261130000001_schema.sql` en daarna de seed.
   - Waarom: de functies voor voorraad (FEFO) en de vervolgstappen zijn nog nooit op een echte database getest.
2. **Controleer de vlag "gevaarlijke goederen" per product.**
   - Waar: in de admin, pagina `/admin/voorraad`.
   - Wat: nu gemarkeerd zijn aansteker, beide powerbanks, powerstation, noodradio (Li-ion-accu) en CO-melder.
     - Vraag bij de leverancier na of de CO-melder echt als gevaarlijk goed geldt, en pas de vlag aan.
     - Laat de vervoerder bevestigen of en hoe hij het powerstation (300 Wh) vervoert. Boven 100 Wh gelden strengere regels.
3. **Beslis over verzendkosten.**
   - Nu: verzending is gratis (`SHIPPING_CENTS = 0` in `web/src/lib/pricing/quote.ts`).
   - Wil je verzendkosten rekenen? Laat een ontwikkelaar of agent dat getal aanpassen. Je vult dit niet zelf in een scherm in.
4. **Vul inkoopprijzen in.**
   - Waar: `/admin/voorraad` (standaardprijs per product) en bij het inboeken van een batch (prijs per levering).
   - Wat: prijs **zonder** btw. De admin rekent dan de marge uit.
5. **Weet wat je handmatig moet doen bij een gepauzeerd abonnement.** Hervatten is nog niet gebouwd. Zie "Bekende beperkingen" onderaan.
6. **Laat later Monta en Moneybird afmaken**, zodra je contracten en accounts hebt (zie `docs/setup.md` stap 4 en 5).

## Begrippen in dit document

| Begrip | Uitleg |
|---|---|
| **Backend** | Het deel van de webshop dat je niet ziet: database, betalingen, mails en automatische taken. |
| **API / route** | Een adres op de site waar een programma (niet een mens) iets opvraagt of doorgeeft, bijv. `/api/checkout`. |
| **POST / GET** | Soorten verzoeken: GET = iets opvragen, POST = iets versturen. |
| **Statuscode (200, 201, 400, 500, 502, 503)** | Het antwoord van de server in een getal. 200/201 = gelukt. 400 = fout in de aanvraag. 500 = fout op de server. 502 = een andere dienst (Mollie) gaf een fout. 503 = dienst niet ingesteld of niet beschikbaar. |
| **Webhook** | Een automatisch bericht van een dienst aan de webshop, bijv. Mollie die meldt dat een betaling is gelukt. |
| **Supabase / Postgres** | De database. Postgres is het type database dat Supabase gebruikt. |
| **Migratie / schema** | Het bestand dat alle tabellen en regels in de database aanmaakt. |
| **Seed** | De database vullen met de producten uit de catalogus. |
| **RLS (Row Level Security)** | Beveiliging in de database: bezoekers mogen alleen lezen wat publiek is. |
| **Service-role** | De supersleutel van de database. Alleen de server gebruikt die. |
| **Idempotentie** | Iets twee keer uitvoeren heeft hetzelfde effect als één keer. Zo wordt een betaling nooit dubbel verwerkt, ook niet als Mollie hetzelfde bericht twee keer stuurt. |
| **Idempotency key** | Een vast kenmerk dat met een verzoek meegaat, zodat de andere dienst een herhaling herkent en negeert. |
| **FEFO** | *First expired, first out*: wat het eerst verloopt, gaat het eerst de deur uit. |
| **THT** | Ten minste houdbaar tot: de houdbaarheidsdatum. |
| **Batch** | Eén binnengekomen levering van een product, met eigen houdbaarheidsdatum en lotcode (partijnummer). |
| **Backorder** | Een bestelling waarvoor op dat moment te weinig voorraad is. |
| **Mandaat** | Een machtiging van de klant voor automatische incasso (nodig voor het abonnement). |
| **Cron-job** | Een taak die automatisch op een vast tijdstip draait. |
| **Stub** | Een koppeling die is voorbereid, maar nog niets echt verstuurt. |
| **Adapter** | Het stukje code dat de webshop met één specifieke dienst verbindt (bijv. Monta of Moneybird). Wissel je van dienst, dan wissel je alleen de adapter. |
| **Honeypot** | Een verborgen formulierveld. Mensen zien het niet, spamrobots vullen het wel in. Zo herken je spam. |
| **Rate-limit** | Een maximum aantal verzoeken per tijdseenheid, tegen misbruik. |
| **Admin-login** | Een eigen inlogpagina op `/admin/login` met **alleen een wachtwoord** (`ADMIN_PASSWORD`). Na inloggen onthoudt de browser je 7 dagen via een beveiligde cookie. |
| **Server component** | Een pagina die volledig op de server wordt opgebouwd. Gegevens zoals inkoopprijzen komen daardoor nooit in de browser van een bezoeker terecht. |

---

## 1. Waar staat wat (mappen)

**In gewone taal:** de backend-code staat in de map `web/`. Hieronder staat per map of bestand wat het doet. Dit heb je alleen nodig als je een ontwikkelaar iets wilt laten aanpassen.

| Pad | Wat staat erin |
|---|---|
| `web/supabase/migrations/20261130000001_schema.sql` | Het volledige databaseschema, de beveiliging (RLS) en de SQL-functies. |
| `web/supabase/seed.ts` → `seed.sql` | Het script dat de seed maakt uit `src/data/catalog.ts` (via `npm run seed`). |
| `web/src/lib/pricing/quote.ts` | De prijsberekening op de server: configurator, btw-splitsing en korting. |
| `web/src/lib/payments/` | Betalingen: `gateway.ts` (algemene betaalkoppeling), `mollie.ts` (Mollie-adapter), `process-payment.ts` (verwerkt de webhook), `post-payment.ts` (vervolgstappen na betaling). |
| `web/src/lib/orders/` | Opslag van bestellingen: `store.ts` (algemene koppeling), `supabase-store.ts` (echte database), `memory-store.ts` (alleen voor tests). |
| `web/src/lib/checkout/create-checkout.ts` | Regelt het afrekenen van begin tot eind. |
| `web/src/lib/fulfilment/` | Fulfilment: `FulfilmentAdapter`, `ConsoleFulfilment` (alleen logboek) en `MontaFulfilment` (stub). |
| `web/src/lib/invoicing/` | Facturen: `InvoicingAdapter`, `ConsoleInvoicing` (alleen logboek) en `MoneybirdInvoicing` (stub). |
| `web/src/lib/email/send.ts` + `web/src/emails/` | E-mail via Resend. Zonder Resend gaat de mail naar het logboek. De sjablonen bestaan als HTML en als platte tekst. |
| `web/src/lib/jobs/` | De logica achter de automatische taken (cron-jobs). |
| `web/src/app/api/**` | De API-routes. |
| `web/src/app/admin/**` | De admin: overzicht, orders, voorraad en batches, plus de acties die je daar uitvoert (server actions). |
| `web/src/middleware.ts` + `src/lib/admin-auth.ts` | De inlog voor `/admin`: alleen een wachtwoord, daarna een ondertekende sessie-cookie (HMAC, 7 dagen). Inlogpagina: `src/app/admin/login/`. |

## 2. De API-routes

**In gewone taal:** dit zijn de adressen waar de webshop, Mollie, je fulfilmentpartner en de automatische taken met de backend praten. Je hoeft hier zelf niets in te vullen.

| Methode en route | Wat gebeurt er |
|---|---|
| `POST /api/checkout` | Start het afrekenen. Krijgt de bestelling binnen (`CheckoutRequest`) en geeft 201 terug met `{ orderId, checkoutUrl }` (het bestelnummer en de link naar de Mollie-betaalpagina). Bij een fout in de gegevens of de prijs: 400, met uitleg in `details`. Als Mollie faalt: 502. Als er geen instellingen zijn: 503. |
| `POST /api/webhooks/mollie` | Mollie meldt een betaling, met formulierveld `id=tr_...`. De backend vertrouwt het bericht niet blind, maar vraagt de status altijd zelf op bij Mollie. Antwoord 200 = verwerkt of genegeerd. Antwoord 500 = een vervolgstap faalde; Mollie probeert het dan later opnieuw. |
| `GET /api/orders/[id]/status` | Geeft de betaalstatus van een bestelling: `open`, `paid`, `failed`, `expired` of `canceled`. Geeft geen persoonsgegevens terug. Staat de status op `open`, dan vraagt de route het zelf na bij Mollie. Dat is een vangnet voor testen op je eigen computer (localhost), waar Mollie de webhook niet kan bereiken. |
| `POST /api/b2b-lead` | Het formulier voor zakelijke aanvragen. Velden: `{ company, name, email, phone?, employees, message, website? }`. `phone` is niet verplicht. `website` is de honeypot tegen spam. Maximaal 5 aanvragen per uur per IP-adres. Het IP-adres wordt niet zelf opgeslagen, maar als onherkenbaar gemaakte code (IP-hash), in het geheugen en in de database. Gelukt: 201 met `{ ok: true }`. |
| `POST /api/webhooks/fulfilment` | Een statusbericht van je fulfilmentpartner, bijv. "verzonden". Moet de geheime code bevatten in de kop `x-webhook-secret`. |
| `GET /api/cron/*` | De automatische taken: `voorraad`, `houdbaarheid`, `abonnementen`, `mislukte-betalingen` en `review-uitnodigingen`. Werkt alleen met de kop `Authorization: Bearer CRON_SECRET`. |

De gedeelde gegevenstypes zijn toegevoegd aan `src/lib/types.ts` zonder bestaande types te wijzigen: `OrderPaymentStatus`, `OrderStatusResponse`, `B2BLeadRequest` en `ApiErrorResponse`.

## 3. Prijsregels (`lib/pricing/quote.ts`)

**In gewone taal:** de prijs die de klant ziet, is precies de prijs die hij betaalt. De server rekent alles opnieuw uit, zodat niemand met de prijs kan knoeien.

- **Eén bron voor prijzen.** De prijzen komen uit `src/data/catalog.ts`. De voorkant van de site gebruikt dezelfde bron. Zo is de getoonde prijs altijd de afgerekende prijs. De database wordt hieruit gevuld voor voorraad en admin. Wil je prijzen ooit in de database beheren, dan moeten voorkant en backend tegelijk worden omgezet.
- **Configurator ("Heb je al?").** Als de klant artikelen weglaat die hij al heeft, wordt de prijs:
  - pakketprijs − (som van losse prijs × aantal in het pakket, voor alle weggelaten producten) × 0,85;
  - met als ondergrens `ceil(0,4 × pakketprijs)`. Dat is 40% van de pakketprijs, naar boven afgerond.
  - Een product met `optionalInConfigurator=false` mag niet weg. Probeert iemand dat toch, dan volgt een 400-fout (`PRODUCT_NOT_OPTIONAL`).
  - Extra producten toevoegen ("zelf bouwen") komt bovenop deze prijs. Zie hoofdstuk 3a.
- **Btw per regel.**
  - Een pakketprijs wordt verdeeld over 9% en 21% btw, naar verhouding van de losse prijzen van de inhoud. Dat gebeurt met de grootste-rest-methode, zodat er geen cent verloren gaat bij het afronden.
  - Add-ons (extra modules) gebruiken hun eigen btw-tarief.
  - Het abonnement valt onder 21%.
  - Korting geldt alleen voor goederen en wordt naar verhouding over de btw-tarieven verdeeld.
  - Verzending: `SHIPPING_CENTS = 0`, dus gratis. Aanpassen gebeurt in `quote.ts`.
- **Abonnement.**
  - Alleen samen met een pakket te koop, en maximaal één per bestelling.
  - De eerste termijn zit in de eerste betaling (`sequenceType: first` + een Mollie-klant).
  - Na de betaling maakt de webhook het Mollie-abonnement (subscription) aan, met als startdatum (`startDate`) de betaaldatum plus de looptijd van één termijn.

## 3a. Niveaus en zelf bouwen

**In gewone taal:** er zijn vier pakketten: Basis, Lite, Pro en Max. Elk pakket is voor 2 personen en 72 uur, en elk niveau bevat alles van het vorige. Een klant kan bij elk niveau dingen weghalen die hij al heeft, én losse producten toevoegen. Wat hij toevoegt, betaalt hij tegen de losse prijs. Op de bestelling, de factuur en de pakbon staat elk extra product als eigen regel, zodat de voorraad en de verzending kloppen.

- **Niveaus.** De slugs zijn `basis`, `lite`, `pro` en `max`. De oude slugs (`basis-72`, `gezin-72`, `zonder-stroom-gas`, `thuisblijf-7-dagen`) worden geweigerd met een 400-fout.
- **Meer personen.** Daarvoor is de add-on `extra-persoon` (€ 29,95, 9% btw). Voor voorraad en verzending bevat die 6 × water-pakje-500, 2 × noodrantsoen-3600 en 1 × nooddeken.
- **Prijs van een samengesteld pakket:**
  - pakketdeel = pakketprijs − (som van losse prijs × aantal van de weggelaten producten) × 0,85;
  - het pakketdeel wordt nooit lager dan 40% van de pakketprijs;
  - daar komt bij: losse prijs × aantal van elk extra product. De 40%-ondergrens geldt dus alleen voor het pakketdeel.
- **Wat mag als extra?**
  - Elk bestaand product, behalve de opbergtas (`tas-noodpakket`).
  - Ook een product dat al in het pakket zit. Die stuks komen er dan bovenop.
  - Niet een product dat de klant in hetzelfde pakket heeft weggehaald. Dat geeft een 400-fout.
  - Maximaal 30 verschillende producten per pakketregel, en per product 1 t/m 50 stuks.
  - Staat hetzelfde product twee keer in de lijst, dan telt de server de aantallen op.
- **Aantallen gelden per pakket.** Bestelt iemand 2 × hetzelfde samengestelde pakket, dan krijgt hij ook de extra's twee keer.
- **Btw.** Het pakketdeel wordt verdeeld zoals altijd (naar verhouding van de inhoud). Elk extra product krijgt het btw-tarief van het product zelf.
- **Naam op de bestelling.** Is er iets weggehaald of toegevoegd, dan heet de pakketregel "{Niveau} (op maat)", bijv. "Pro (op maat)". Elk extra product staat er direct onder als eigen regel (`line_type = 'product'`), met de naam "{product} (extra bij {Niveau})".
- **Voorraad en verzending.** De voorraadafboeking (FEFO) en de fulfilment-opdracht tellen per product alle regels bij elkaar op: pakketinhoud, add-ons en extra's. De vlag voor gevaarlijke goederen gaat dus ook mee voor extra's, bijv. een extra powerbank.
- **Gevaarlijke goederen in het nieuwe assortiment.**
  - Gevaarlijk: aansteker, powerbank 10.000, solar-powerbank 20.000, powerstation 300 Wh (vervoerder moet bevestigen), noodradio en CO-melder (controleren).
  - Niet gevaarlijk: o.a. lantaarn, batterijen-set (alkaline), zonnepaneel, jerrycan, dekens, slaapzak, blusdeken, ketel en thermosfles.
  - Het mobiele gasstel is zelf geen gevaarlijk goed, omdat het zonder gascassettes geleverd wordt. Het heeft de notitie "Gascassettes niet meesturen". Die staat in de database en komt als notitie op de fulfilment-opdracht.
- **Vervallen producten en pakketten.** De seed zet producten, pakketten en add-ons die niet meer in de catalogus staan op `active = false`. Ze worden niet verwijderd, omdat oude bestellingen ernaar kunnen verwijzen. Een aparte migratie is daarvoor niet nodig.
- **Foutmeldingen voor de website.** Bij een fout in de gegevens geeft `POST /api/checkout` een 400 met `{ error: "Controleer je gegevens.", details: [{ path, message }] }`, bijv. `path: "lines.0.extraItems.0.productId"`. Bij een fout in de prijsregels: 400 met `{ error: "<uitleg>", details: { code } }`. De codes voor zelf bouwen zijn `PRODUCT_EXCLUDED_AND_EXTRA`, `PRODUCT_NOT_ADDABLE`, `UNKNOWN_PRODUCT`, `INVALID_QUANTITY` en `TOO_MANY_EXTRAS`.

## 4. Dubbele verwerking voorkomen (idempotentie)

**In gewone taal:** Mollie en andere diensten sturen soms hetzelfde bericht twee keer. De backend zorgt dat er dan niets dubbel gebeurt: geen dubbele voorraadafboeking, geen dubbele mail en geen dubbel abonnement.

- **Statusovergangen zijn voorwaardelijk** (`UPDATE ... WHERE payment_status IN (...)`). Een betaalde bestelling gaat nooit meer terug naar een andere status.
- **Vervolgstappen worden "geclaimd".** De stappen `stock` (voorraad), `invoice` (factuur), `fulfilment`, `confirmation_email` (bevestigingsmail) en `subscription` (abonnement) worden vastgelegd via `claim_order_step()` in de tabel `order_steps`.
  - Is een stap al gedaan, dan wordt hij overgeslagen.
  - Is een stap mislukt, of staat hij langer dan 5 minuten op "running" (bezig), dan wordt hij bij een nieuwe poging opnieuw opgepakt.
- **Voorraad afboeken.** `deduct_stock_fefo()` vergrendelt de bestelling en zet `stock_deducted_at`. Dubbel afboeken kan daardoor niet. Is er te weinig voorraad, dan wordt dat vastgelegd als `backorder`-mutatie en krijg jij een mail.
- **Mollie en Resend** krijgen vaste kenmerken mee (`order-<id>`, `subscription-<orderId>`), zodat zij een herhaling herkennen.
- **Abonnementsbetalingen** lopen via `record_subscription_payment()`. Die geeft de vorige status terug. Een dubbel bericht van Mollie stuurt daardoor geen tweede herinnering.

## 5. De database (datamodel)

**In gewone taal:** de database bestaat uit tabellen voor producten, pakketten, klanten, bestellingen, abonnementen, voorraad en zakelijke aanvragen. Je inkoopprijzen en leveranciers zijn afgeschermd: alleen de server en de admin kunnen ze zien.

**Tabellen:** `products`, `bundles`, `bundle_items`, `add_ons`, `add_on_items`, `subscription_plans`, `discount_codes`, `product_batches`, `customers`, `orders`, `order_items`, `order_steps`, `subscriptions`, `subscription_payments`, `shipments`, `inventory_movements` en `b2b_leads`. Daarnaast is er het overzicht (view) `stock_levels` met de actuele voorraad.

- **Beveiliging (RLS)** staat op alle tabellen aan.
  - Bezoekers (`anon` en `authenticated`) mogen alleen de actieve catalogus lezen.
  - In `products` zijn bepaalde kolommen niet leesbaar voor bezoekers, zoals `purchase_price_cents` (inkoopprijs), `supplier` (leverancier), `min_stock` (minimumvoorraad) en vergelijkbare kolommen.
  - `product_batches` (met de inkoopprijs per levering) is helemaal dicht voor bezoekers.
  - De server gebruikt de service-role.
- **Inkoopprijs (zonder btw).**
  - Standaard per product: `products.purchase_price_cents`.
  - Per levering: `product_batches.purchase_price_cents`.
  - Deze prijzen zie je alleen in de admin, samen met de marge (verkoopprijs zonder btw − inkoop). Ze komen niet in een publieke route en niet in de code die naar de browser gaat, omdat de admin-pagina's server components zijn.
- **Gevaarlijke goederen.**
  - Velden: `products.is_dangerous_goods` en `dangerous_goods_note`.
  - De beginwaarden staan in `src/lib/catalog/index.ts` (`dangerousGoods`), omdat `catalog.ts` dit veld niet heeft. Ze worden bij de eerste seed ingevuld. Daarna beheer je ze in `/admin/voorraad`.
  - Bij elke fulfilment-opdracht gaat per artikel `isDangerousGoods` mee, en voor de hele zending `containsDangerousGoods`.
  - Nu gemarkeerd: aansteker, powerbank 10.000, solar-powerbank 20.000, powerstation 300 Wh, noodradio (Li-ion-accu) en CO-melder. **Controleer de CO-melder bij de leverancier en het powerstation bij de vervoerder.**
  - Verzendnotities voor producten die níet gevaarlijk zijn, staan in `handlingNotes` (nu alleen het gasstel: "Gascassettes niet meesturen"). De seed zet die tekst in `dangerous_goods_note`, met de vlag uit.
- **Voorraad voor add-ons.**
  - Vastgelegd in `addOnComponents` in `src/lib/catalog/index.ts`.
  - `extra-persoon` gebruikt 6 × water-pakje-500, 2 × noodrantsoen-3600 en 1 × nooddeken.
  - De modules huisdier, baby en medicijn hebben nog geen voorraadproduct. Ze komen als notitie op de fulfilment-opdracht.

## 6. Automatische taken (cron-logica)

**In gewone taal:** elke dag draaien er automatisch vijf taken. Ze sturen jou een inkoopvoorstel, herinneren klanten aan houdbaarheid, maken vervangbestellingen voor abonnees en handelen mislukte incasso's af. De tijden staan in `docs/setup.md` stap 6.

- **Voorraad.**
  - Als de beschikbare voorraad onder het minimum komt (`available < min_stock`), krijg je een voorstel om `max(reorder_qty, 2 × min − voorraad)` stuks te bestellen. Dat is de bestelhoeveelheid, of meer als de voorraad erg laag is.
  - Batches die binnen 6 maanden verlopen, worden apart genoemd.
  - Er wordt **nooit** automatisch besteld.
- **Houdbaarheid.**
  - Kijkt naar verkochte artikelen waarvan de THT binnen 30 dagen valt, bij klanten zonder actief abonnement.
  - Per verkocht artikel gaat er maar één herinnering uit.
- **Abonnementen.**
  - Zodra de datum `next_replacement_at` voorbij is, maakt de taak een gratis vervangbestelling (`kind='replacement'`, totaal € 0).
  - Daarin zitten alle eerder geleverde artikelen die verlopen vóór de volgende controle plus 30 dagen.
  - Die artikelen worden gemarkeerd met `replaced_by_order_id`.
  - Daarna lopen voorraad, fulfilment en mail zoals bij een gewone bestelling, maar er komt geen factuur.
- **Mislukte incasso.**
  - Eerste mislukking: het abonnement gaat op `past_due` (achterstand) en de klant krijgt een mail.
  - Tweede mislukking, of 14 dagen zonder herstel: het abonnement gaat op `paused` (gepauzeerd). Het Mollie-abonnement wordt dan geannuleerd en de klant krijgt een mail.
  - Hervatten moet nu handmatig, omdat Mollie geen pauzeknop kent. Een nieuw abonnement op dezelfde machtiging (mandaat) is nog niet gebouwd.

## 7. Tests (`npm test`)

**In gewone taal:** er zijn automatische controles die nagaan of prijzen, afrekenen en betalingen goed werken. Daarvoor zijn geen echte sleutels of internet nodig.

- De tests staan in `src/lib/__tests__/`: `pricing.test.ts`, `checkout.test.ts`, `webhook.test.ts`, `extra-items.test.ts` (zelf bouwen, gevaarlijke goederen, add-on extra persoon) en `dates.test.ts`.
- Ze gebruiken een nagebootste Mollie (`fakes.ts`) en `MemoryOrderStore` (opslag in het geheugen in plaats van de database).
- Verwachte bedragen worden altijd uit `catalog.ts` berekend en nooit vast in de test gezet. Een prijswijziging breekt de tests dus niet.

## 8. Nog te doen en bekende beperkingen

| Onderwerp | Wat is de situatie | Wat betekent dat voor jou |
|---|---|---|
| Monta en Moneybird | `MontaFulfilment` en `MoneybirdInvoicing` zijn stubs. De gegevens worden al klaargezet, maar er wordt nog niets naar Monta of Moneybird gestuurd. | Facturen en verzendopdrachten komen voorlopig alleen in het logboek. |
| Database niet getest | De SQL-functies (FEFO, claims) zijn nog niet op een echte Postgres-database gedraaid. Er is nog geen Supabase-project. | Draai de migratie eerst op een lokale database (`supabase start`) of op een nieuw testproject. |
| Abonnement hervatten | Een gepauzeerd abonnement hervatten is nog niet gebouwd. | Dat moet je nu handmatig regelen. |
| Terugbetalen per orderregel | Terugbetalingen via de webhook per orderregel zijn nog niet gebouwd. Terugbetalingen worden nu alleen als totaalbedrag bijgehouden. | Je ziet per bestelling hoeveel is terugbetaald, niet voor welk artikel. |
| Spambeveiliging | De rate-limit in het geheugen geldt per serverinstantie. Vercel start er soms meerdere tegelijk. | Voor betere bescherming: Vercel Firewall of Upstash. |
| Inloggen admin | De admin gebruikt één gedeeld wachtwoord (geen gebruikersnaam). | Wil je meerdere gebruikers, dan is Supabase Auth de logische volgende stap. |
| Bouwen op één computer | Lokaal faalde `next build` af en toe, omdat andere agents tegelijk in dezelfde `.next`-map bouwden. In een schone kopie slaagt de build, ook zonder `.env`. | Geen gevolgen voor de live site. |
