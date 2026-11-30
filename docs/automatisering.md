# Zo draait de webshop (bijna) volledig automatisch

## Architectuur

| Onderdeel | Keuze | Waarom |
|---|---|---|
| Website + shop | **Next.js** (App Router) op **Vercel** | Snel, goedkoop, gratis start, deploy bij elke push |
| Database + auth + opslag | **Supabase** (Postgres, EU-regio) | Producten, voorraad, orders, klanten, abonnementen. AVG-proof in de EU |
| Betalingen | **Mollie** | iDEAL (±70% van NL-betalingen), Bancontact, creditcard, Klarna, en **terugkerende betalingen** voor het abonnement |
| Fulfilment | Eigen voorraad bij een **fulfilmentcentrum met API** (bijv. Monta, Byrd, Bol LVB als 2e kanaal) of dropship per leverancier | Je raakt geen doos aan |
| Verzending | **Sendcloud** of **MyParcel** (als je zelf verstuurt) | Labels + track & trace automatisch |
| E-mail | **Resend** + React Email | Orderbevestiging, verzending, houdbaarheidsherinneringen |
| Boekhouding | **Moneybird** (API) | Factuur per order automatisch, btw 9%/21% gesplitst |
| Reviews | Kiyoh / Trustpilot-uitnodiging na levering | Social proof zonder handwerk |
| Analytics | Plausible / Vercel Analytics | Cookievrij, dus geen cookiebanner nodig voor analytics |

## Orderflow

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

## Geautomatiseerde achtergrondtaken (Vercel Cron / Supabase Edge Functions)
1. **Voorraadbewaking:** dagelijks; onder het minimum → inkoopvoorstel per mail naar jou (geen automatische bestelling zonder akkoord).
2. **Houdbaarheid (FEFO):** oudste batch gaat eerst de deur uit; batches die binnen 6 maanden verlopen worden gemarkeerd.
3. **Abonnement "Altijd vers":** Mollie Subscriptions int maandelijks; om de 6 maanden gaat er automatisch een vervangorder naar fulfilment.
4. **Mislukte betalingen:** automatische herinnering en daarna pauze van het abonnement.
5. **Prijsmonitor (optioneel):** wekelijks de inkoopprijzen van leveranciers checken en marges rapporteren.

## Wat je zelf nog moet doen (kan niet geautomatiseerd)
- KvK-inschrijving, zakelijke rekening, Mollie-account (KYC-verificatie)
- Contract met fulfilmentpartner en leveranciers
- API-sleutels invullen in `.env` (de agents maken een `.env.example`)
- Juridische check: voorwaarden, NVWA, verzending van gevaarlijke stoffen (zie onderzoek-en-pakketten.md §4)
