# QA-rapport bestelroute zonderstroomengas.nl

Datum: 1 december 2026. Getest: code in `web/` (HEAD 13f5bc0 plus lokale wijzigingen) en de live site met GET, `POST /api/discount` en `POST /api/checkout` met alleen ongeldige invoer. Er is geen bestelling of betaling aangemaakt.

## Wat moet de eigenaar doen?
1. **Zorg dat `tsc` weer slaagt voordat je pusht.** Er zijn 6 typefouten (zie bevinding 1). `next build` breekt hier waarschijnlijk op. Ik kon de Vercel-deployments niet inzien (geen toegang tot het team), dus controleer in Vercel of de laatste deploy groen is.
2. **Zet `CRON_SECRET` in Vercel.** Nu geven alle cron-routes 503 (bevinding 2).
3. Laat de knop "Doorgaan naar betalen" geblokkeerd blijven tijdens het doorsturen (bevinding 3).
4. Voeg `robots.txt` en `sitemap.xml` toe (bevinding 5).

## Uitkomst van de controles
| Controle | Uitkomst |
|---|---|
| `npx tsc --noEmit -p .` | **Mislukt, 6 fouten** (bevinding 1) |
| `npx eslint src` | Geslaagd, geen meldingen |
| `npx vitest run` | Geslaagd: 14 bestanden, 114 tests (101 bestaand + 13 nieuw) |

Live (GET): `/`, `/pakket`, `/winkelwagen`, `/afrekenen`, `/faq`, `/zakelijk`, `/contact`, `/voorwaarden`, `/privacy`, `/retour` geven allemaal 200. `/admin` en `/admin/leads` sturen door (307) naar `/admin/login`. Oude adressen (`/pakketten`, `/abonnement`) geven 308 naar `/pakket`. `/api/discount` met BAARSJES10 geeft 10% = € 13,00 (totaal € 116,95 op € 129,95); hoofdletters en spaties maken niet uit; "ONZIN" geeft 404 met nette melding. `/api/checkout` met ongeldige invoer geeft overal 400 met veldfouten; twee pakketten en alleen-abonnement geven 400 met code. Niet getest in de browser (alleen code gelezen): winkelwagen- en kassa-gedrag op desktop en mobiel.

## Bevindingen, op ernst

### 1. HOOG: typecontrole faalt, build kan breken
Stappen: `cd web && npx tsc --noEmit -p .`
Werkelijk: 6 fouten.
- `src/app/admin/agents/page.tsx` (regels 59-65): `data.proposed` is in `agents.generated.json` een lege lijst, dus het type is `never[]` en `p.name`, `p.status`, `p.description`, `p.why` bestaan niet. Dit staat ook in de gecommitte versie (HEAD heeft 0 voorgestelde agents). Het bestand wordt bij elke build opnieuw gemaakt door `scripts/sync-content.mjs`.
- `src/app/admin/leads/page.tsx` regel 4: importeert `@/data/admin/prospects.json`. Dat bestand bestaat niet, en de map `admin/leads/` en `outreach.ts` zijn nog niet gecommit.
Verwacht: 0 fouten. `next build` voert de typecontrole uit; een push met deze fouten kan de Vercel-build laten falen. De live site draait dan nog op een oudere deploy.
Fix (voor een developer): type `proposed` expliciet (bijv. `as Array<{name: string; ...}>`), en maak `prospects.json` aan of haal de import weg.

### 2. MIDDEL: alle cron-routes staan uit
Stappen: `curl -i https://zonderstroomengas.nl/api/cron/voorraad`
Werkelijk: 503 ("CRON_SECRET is niet ingesteld", zie `src/lib/cron.ts` regel 18). Geldt voor `abonnementen`, `houdbaarheid`, `mislukte-betalingen`, `review-uitnodigingen` en `voorraad`.
Gevolg: geen herinneringen bij mislukte betalingen, geen voorraad- of houdbaarheidscontrole, geen review-uitnodigingen. Verwacht: secret staat in Vercel.

### 3. MIDDEL: dubbele bestelling mogelijk door dubbelklik na verzenden
Waar: `src/components/checkout/CheckoutForm.tsx`, `onSubmit`. Na succes wordt `window.location.href = checkoutUrl` gezet, maar `finally { setSubmitting(false) }` loopt meteen daarna. De knop is dan weer actief terwijl de browser nog naar Mollie navigeert.
Stappen: op "Doorgaan naar betalen" klikken en direct nog eens klikken (vooral bij trage verbinding).
Verwacht: knop blijft uit tot de pagina wegnavigeert. Werkelijk: tweede POST maakt een tweede order en een tweede Mollie-betaling (de idempotency-key is per order, dus beschermt hier niet). De klant betaalt meestal maar één van de twee; de ander blijft "open" staan.
Idem bij terugknop vanaf Mollie: het formulier staat dan nog gevuld met een volle winkelwagen, een nieuwe klik maakt een nieuwe order (acceptabel).

### 4. MIDDEL/LAAG: abonnement is nog via de API te bestellen
Waar: `src/lib/validation/checkout.ts` (`subscriptionLine`) en `quote.ts`. Het abonnement "Altijd vers" is uit de winkelwagen gehaald (`useCart.sanitize` negeert het, `/abonnement` stuurt door), maar de server accepteert nog `{"type":"subscription","plan":"altijd-vers-maand"}` samen met het pakket.
Bewijs (alleen prijsberekening, niets aangemaakt): `POST /api/discount` met pakket + abonnement geeft subtotaal € 133,94 in plaats van € 129,95.
Gevolg: iemand kan handmatig een order met een terugkerend abonnement en Mollie-mandaat aanmaken. Test `qa-randgevallen.test.ts` legt dit vast. Beslis: blokkeren of bewust laten staan.

### 5. LAAG: `robots.txt`, `sitemap.xml` en `favicon.ico` geven 404
Stappen: `curl -I https://zonderstroomengas.nl/robots.txt` (idem sitemap en favicon.ico). `icon.svg` bestaat wel. Slecht voor vindbaarheid; zoekmachines krijgen geen sitemap.

### 6. LAAG: misleidende melding bij kortingscode als de winkelwagen niet meer klopt
Waar: `src/app/api/discount/route.ts`, `bodySchema.safeParse` faalt ook als `lines` ongeldig is, maar de melding is altijd "Vul een kortingscode in."
Stappen: `POST /api/discount` met `{"code":"BAARSJES10","lines":[{"type":"package","persons":1,"removedItems":["x"]}]}`.
Praktisch geval: de eigenaar past in de admin de weglaatbare onderdelen of upsells aan terwijl een klant een oude winkelwagen heeft. De klant ziet dan "Vul een kortingscode in" terwijl er een code staat. Hetzelfde bij ongeldige JSON.

### 7. LAAG: Engelse foutmeldingen van de server onder kassa-velden
Waar: `validation/checkout.ts` gebruikt standaard zod-teksten. Het formulier controleert vooraf zelf, dus je ziet het alleen als de client-controle iets doorlaat: e-mail zoals `a@b..nl`, telefoon langer dan 30 tekens, namen langer dan 80 tekens. Werkelijk: "Invalid email address", "Too big: expected string to have <=30 characters". Verwacht: Nederlandse melding. Vastgelegd in test.

### 8. LAAG: 500 bij kortingscode met " OR ... = ..."
Stappen: `POST /api/discount` met code `A OR 1=1` of `' OR 1=1--`. Werkelijk: 500 "Er ging iets mis". Codes zonder " OR " of zonder "=" geven netjes 404. Waarschijnlijk blokkeert een filter vóór of in Supabase dit patroon; er lijkt geen injectie, maar de route hoort 404 te geven. Controleer de Vercel/Supabase-logs op `[discount]`.

### 9. LAAG: postcodes SA, SD en SS worden geaccepteerd
Nederlandse postcodes gebruiken die lettercombinaties niet. Gevolg: onbezorgbaar adres kan door. Vastgelegd in test.

### 10. LAAG: kleine punten
- Als er twee pakketregels of een onbekende regel in localStorage staan, gooit `sanitize` de hele winkelwagen weg (`useCart.ts`). Bewust, maar de klant krijgt geen uitleg.
- Weglaatbare onderdelen die de eigenaar later uit de lijst haalt, verdwijnen stil uit de winkelwagen van de klant; de prijs verandert zonder melding.
- `applyDiscount` heeft geen bescherming tegen antwoorden die in de verkeerde volgorde binnenkomen (snel wijzigen van de winkelwagen met een code actief).
- Alleen HSTS wordt als beveiligingsheader meegestuurd; geen `X-Content-Type-Options`, `X-Frame-Options` of CSP.
- Klantkeuze: als je 13 van 14 onderdelen weglaat, is het pakket € 50,95 voor alleen de gascassettes; de kortingen tellen niet op tot de prijs van wat overblijft. Geen bug, wel een prijsvraag voor de eigenaar.

## Wat werkt goed
- Prijs wordt volledig op de server berekend; prijzen uit de client worden genegeerd.
- Personen buiten bereik (0, 99, 2,5), onbekende of niet-weglaatbare onderdelen, te veel extra's (>50 stuks, ook samengeteld) en lege bestellingen geven 400.
- BAARSJES10 rekent correct op het pakket na weglaten en extra's; korting is nooit hoger dan de goederen; totaal onder € 1 wordt geweigerd.
- Belgische postcodes (4 cijfers) en Nederlandse (4 cijfers + 2 letters) worden gecontroleerd en genormaliseerd.
- `/admin`, `/admin/*` en de cron-routes zijn afgeschermd; webhook en andere API-routes geven 405 op GET.

## Nieuwe tests
`web/src/lib/__tests__/qa-randgevallen.test.ts` (13 tests, alleen nieuw bestand): postcode en land, klantvelden, korting (cap, 100%, hoofdletters, afronding) en regels (dubbel pakket, abonnement nog accepteerd). Draait groen; de tests bij bevindingen 4, 7 en 9 leggen het huidige gedrag vast en moeten worden aangepast als je dat gedrag verandert.
