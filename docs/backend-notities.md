# Backend-notities

Technisch overzicht voor ontwikkelaars en agents. De eigenaarshandleiding staat in `docs/setup.md`.

## Mappen

| Pad | Inhoud |
|---|---|
| `web/supabase/migrations/20261130000001_schema.sql` | Volledig schema, RLS en SQL-functies |
| `web/supabase/seed.ts` → `seed.sql` | Seed die uit `src/data/catalog.ts` wordt gegenereerd (`npm run seed`) |
| `web/src/lib/pricing/quote.ts` | Prijsberekening op de server: configurator, btw-splitsing en korting |
| `web/src/lib/payments/` | `gateway.ts` (poort), `mollie.ts` (adapter), `process-payment.ts` (webhook), `post-payment.ts` (vervolgstappen) |
| `web/src/lib/orders/` | `store.ts` (poort), `supabase-store.ts`, `memory-store.ts` (tests) |
| `web/src/lib/checkout/create-checkout.ts` | Checkout-orchestratie |
| `web/src/lib/fulfilment/` | `FulfilmentAdapter`, `ConsoleFulfilment` en `MontaFulfilment` (stub) |
| `web/src/lib/invoicing/` | `InvoicingAdapter`, `ConsoleInvoicing` en `MoneybirdInvoicing` (stub) |
| `web/src/lib/email/send.ts` + `web/src/emails/` | Resend, met fallback naar een console-log; templates als HTML en tekst |
| `web/src/lib/jobs/` | Logica achter de cron-jobs |
| `web/src/app/api/**` | Route handlers |
| `web/src/app/admin/**` | Admin: overzicht, orders, voorraad en batches, plus server actions |
| `web/src/middleware.ts` + `src/lib/admin-auth.ts` | Basic auth voor `/admin` |

## API

| Methode en route | Gedrag |
|---|---|
| `POST /api/checkout` | Body `CheckoutRequest` → 201 `{ orderId, checkoutUrl }`. 400 bij een validatie- of prijsfout (`details`), 502 als Mollie faalt, 503 zonder configuratie. |
| `POST /api/webhooks/mollie` | Form `id=tr_...`. Haalt de status altijd zelf op bij Mollie. 200 = verwerkt of genegeerd, 500 = Mollie probeert het opnieuw (een vervolgstap faalde). |
| `GET /api/orders/[id]/status` | `{ status }`, met een van `open`, `paid`, `failed`, `expired` of `canceled`. Geeft geen persoonsgegevens terug. Bij `open` haalt de route de status zelf op bij Mollie, als vangnet voor localhost. |
| `POST /api/b2b-lead` | `{ company, name, email, phone?, employees, message, website? }`. `website` is de honeypot. Rate-limit: 5 per uur per IP-hash, in het geheugen en in de database. Geeft 201 `{ ok: true }`. |
| `POST /api/webhooks/fulfilment` | Generiek statusbericht van de fulfilmentpartner. Header `x-webhook-secret`. |
| `GET /api/cron/*` | `voorraad`, `houdbaarheid`, `abonnementen`, `mislukte-betalingen`, `review-uitnodigingen`. Vereist `Authorization: Bearer CRON_SECRET`. |

De gedeelde types (additief toegevoegd aan `src/lib/types.ts`) zijn `OrderPaymentStatus`, `OrderStatusResponse`, `B2BLeadRequest` en `ApiErrorResponse`.

## Prijsregels (`lib/pricing/quote.ts`)

- De prijzen komen uit `src/data/catalog.ts`, dezelfde bron als de frontend. Zo is de getoonde prijs altijd de afgerekende prijs. De database wordt hieruit geseed voor voorraad en admin. Wil je prijzen ooit in de database beheren, schakel dan beide kanten tegelijk om.
- **Configurator:** pakketprijs − Σ(losse prijs × aantal in het pakket van de uitgesloten producten) × 0,85, met als ondergrens `ceil(0,4 × pakketprijs)`. Een product met `optionalInConfigurator=false` uitsluiten geeft een 400 (`PRODUCT_NOT_OPTIONAL`).
- **Btw per regel:** een pakketprijs wordt over 9% en 21% verdeeld naar rato van de losse prijzen van de inhoud (grootste-rest-methode, dus zonder afrondingsverlies). Add-ons gebruiken hun eigen tarief. Het abonnement valt onder 21%. De korting geldt alleen voor goederen en wordt naar rato over de tarieven verdeeld. Verzending: `SHIPPING_CENTS = 0` (gratis); pas dat aan in `quote.ts`.
- **Abonnement:** alleen samen met een pakket en maximaal één per order. De eerste termijn zit in de eerste betaling (`sequenceType: first` + Mollie-klant). In de webhook wordt daarna de Mollie-subscription aangemaakt met `startDate` = betaaldatum + interval.

## Idempotentie

- Statusovergangen zijn conditioneel (`UPDATE ... WHERE payment_status IN (...)`). Een betaalde order gaat nooit terug naar een andere status.
- Vervolgstappen (`stock`, `invoice`, `fulfilment`, `confirmation_email`, `subscription`) worden geclaimd via `claim_order_step()` in de tabel `order_steps`. Is een stap al gedaan, dan wordt hij overgeslagen. Een mislukte stap, of een stap die meer dan 5 minuten op "running" blijft staan, wordt bij een retry opnieuw geclaimd.
- `deduct_stock_fefo()` vergrendelt de orderrij en zet `stock_deducted_at`, zodat dubbel afboeken niet kan. Een tekort wordt als `backorder`-mutatie vastgelegd en de eigenaar krijgt een mail.
- Mollie-calls gebruiken idempotency keys (`order-<id>`, `subscription-<orderId>`). Resend-mails ook.
- Abonnementsbetalingen gaan via `record_subscription_payment()`, die de vorige status teruggeeft. Een dubbele webhook stuurt dus geen tweede herinnering.

## Datamodel

Tabellen: `products`, `bundles`, `bundle_items`, `add_ons`, `add_on_items`, `subscription_plans`, `discount_codes`, `product_batches`, `customers`, `orders`, `order_items`, `order_steps`, `subscriptions`, `subscription_payments`, `shipments`, `inventory_movements` en `b2b_leads`. Verder de view `stock_levels`.

- **RLS** staat op alle tabellen aan. `anon` en `authenticated` mogen alleen de actieve catalogus lezen. Voor `products` gelden kolomrechten: `purchase_price_cents`, `supplier`, `min_stock` en vergelijkbare kolommen zijn niet leesbaar. `product_batches` (met de inkoopprijs per batch) is helemaal dicht. De server gebruikt de service-role.
- **Inkoopprijs (excl. btw):** `products.purchase_price_cents` (standaard) en `product_batches.purchase_price_cents` (per batch). Deze prijzen worden alleen in de admin getoond, met marge = verkoop excl. btw − inkoop. Ze komen niet in een publieke route en niet in een client-bundle: de admin-pagina's zijn server components.
- **Gevaarlijke goederen:** `products.is_dangerous_goods` en `dangerous_goods_note`. De beginwaarden staan in `src/lib/catalog/index.ts` (`dangerousGoods`), omdat `catalog.ts` dit veld niet heeft, en worden bij de eerste seed gezet. Daarna beheer je ze in `/admin/voorraad`. Bij elke fulfilment-opdracht wordt per item `isDangerousGoods` meegegeven, plus `containsDangerousGoods` voor de hele zending. Gemarkeerd zijn nu: aansteker, powerbank, noodradio (Li-ion) en CO-melder. Controleer die laatste bij de leverancier.
- **Add-on-voorraad:** `addOnComponents` in `src/lib/catalog/index.ts`. `co-melder` gebruikt het product co-melder, `extra-water-6l` gebruikt 12 × water-pakje-500. De modules (huisdier, baby, medicijn) hebben nog geen voorraadproduct en staan als notitie op de fulfilment-opdracht.

## Cron-logica

- **Voorraad:** `available < min_stock` → voorstel van `max(reorder_qty, 2 × min − voorraad)`. Batches die binnen 6 maanden verlopen worden apart genoemd. Er wordt nooit automatisch besteld.
- **Houdbaarheid:** verkochte batchmutaties met een THT binnen 30 dagen, voor klanten zonder actief abonnement. Per mutatie gaat er maar één herinnering uit.
- **Abonnementen:** zodra `next_replacement_at` voorbij is, maakt de job een gratis vervangorder (`kind='replacement'`, totaal 0) met alle eerder geleverde items die vóór de volgende controle plus 30 dagen verlopen. Die mutaties worden gemarkeerd met `replaced_by_order_id`. Daarna lopen voorraad, fulfilment en mail, maar geen factuur.
- **Mislukte incasso:** de eerste mislukking zet het abonnement op `past_due` en stuurt een mail. Bij de tweede mislukking, of na 14 dagen zonder herstel, volgt `paused`: het Mollie-abonnement wordt geannuleerd en de klant krijgt een mail. Hervatten moet nu handmatig, want Mollie kent geen pauze. Een nieuw abonnement op hetzelfde mandaat is nog niet gebouwd.

## Tests (`npm test`)

De tests staan in `src/lib/__tests__/`: `pricing.test.ts`, `checkout.test.ts`, `webhook.test.ts` en `dates.test.ts`. Ze gebruiken een nep-Mollie (`fakes.ts`) en `MemoryOrderStore`, dus er zijn geen sleutels of netwerk nodig. Verwachte bedragen worden altijd uit `catalog.ts` afgeleid, nooit hardcoded.

## Nog te doen of bekende beperkingen

- `MontaFulfilment` en `MoneybirdInvoicing` zijn stubs. De payload-opbouw staat klaar, de API-calls nog niet.
- De SQL-functies (FEFO, claims) zijn nog niet tegen een echte Postgres-instantie gedraaid. Er is nog geen Supabase-project. Draai de migratie eerst op een lokaal (`supabase start`) of nieuw project.
- Hervatten van een gepauzeerd abonnement en refunds via de webhook op orderregelniveau zijn nog niet gebouwd. Refunds worden nu alleen als totaalbedrag bijgehouden.
- De in-memory rate-limit geldt per serverless-instantie. Voor meer bescherming: Vercel Firewall of Upstash.
- Admin-authenticatie is HTTP Basic Auth met één gedeeld wachtwoord. Voor meerdere gebruikers is Supabase Auth de logische volgende stap.
- Lokaal faalde `next build` af en toe doordat andere agents tegelijk in dezelfde `.next`-map bouwden. In een schone kopie slaagt de build zonder `.env`.
