# Marge per pakket

Stand: 1 december 2026. Alle bedragen in euro. "Excl." is zonder btw, "incl." is met 21% btw.

## Wat moet de eigenaar doen?

1. **Check eerst of het pakket wel verstuurd mag worden.** PostNL verbiedt aanstekers, gasbusjes en lucifers in de binnenlandse post. In het pakket zitten 5 aanstekers, 4 doosjes lucifers en 3 butaan-cassettes. Ook de powerbank en de noodradio hebben een lithium-accu. Bel DHL of PostNL zakelijk en vraag of en hoe dit mag, en wat het kost. Alle cijfers hieronder gaan uit van een normaal pakket zonder toeslag.
2. **Houd € 129,95 aan, maar reken niet op BAARSJES10 zonder voorwaarde.** Zonder code blijft er ± € 25 per pakket over (23%). Met de code ± € 14 (15%). Dat is onder de 20% die je wilt.
3. **Wil je 20% netto ook met de code?** Dan moet de prijs ± € 138 zijn, of de code mag alleen gelden bij een minimumbedrag. Zie advies.md.
4. **Controleer de verzendprijs met een echte offerte** (Sendcloud, MyParcel of PostNL/DHL zakelijk). De verzending is de grootste onzekerheid: € 6,12 tot € 10,59 per pakket in de bronnen.

## Uitgangspunten

| Onderdeel | Waarde | Bron en datum |
|---|---|---|
| Prijs | € 129,95 incl. = € 107,40 excl. | `web/src/data/package.json` (1-12-2026) |
| Btw | 21% op alles in het pakket (geen eten of water) | aanname: alle 14 onderdelen zijn gewone goederen |
| Inkoop | € 72,93 excl. (€ 88,24 incl. betaald in de winkel) | `web/src/data/admin/sourcing.ts`, gekozen opties (`chosen: true`) |
| Mollie iDEAL | € 0,32 per geslaagde betaling, geen percentage | bedrijfssoftwaregids.nl/blog/mollie-kosten-2026 en veentjeragency.com (derde partijen, stand 2-10-2026). Mollie zelf niet rechtstreeks gecontroleerd. |
| Verzending (gratis voor klant, kost voor de shop) | basis € 7,45; bereik € 6,12 tot € 10,59 | zie tabel hieronder |
| Verpakking | € 1,50 (doos 40×30×20 dubbelgolf € 1,20 + tape en vulling € 0,30) | doos € 0,99 tot € 1,80 per stuk bij 15 tot 150+ stuks (lasentopack.be, verpakkingshop.nl, packagingdiscounter.nl; gezocht 1-12-2026). Tape en vulling is een eigen schatting. |

### Verzendkosten: wat zeggen de bronnen?

| Bron | Prijs | Opmerking |
|---|---|---|
| Sendcloud/MyParcel DHL (webwinkelsucces.nl, vergelijking pakketdiensten 2026) | € 5,59 naar een servicepunt, € 6,12 thuis | "vanaf"-prijs: niet duidelijk voor welke gewichtsklasse. Een pakket van ± 5 kg valt waarschijnlijk in een hogere klasse. Gebruik als laag scenario. |
| PostNL online gefrankeerd, tot 10 kg (kosteen.nl, parcelparcel.com; tarief sinds 12-7-2026) | € 6,95 naar PostNL-punt, € 7,45 thuis | Dit zijn consumententarieven. Gebruik als basis. |
| PostNL tarievenboekje 12 juli 2026, zakelijk, 0 tot 10 kg (code 3085) | € 10,59 | Tekst uit de PDF is rommelig uitgelezen. Het boekje van 1 januari 2027 noemt € 10,83. Gebruik als hoog scenario. |
| Piektoeslag DHL Express (Sendcloud, 1-10-2026 tot 5-2-2027) | + € 1,50 | Geldt voor DHL Express, niet voor gewoon DHL Parcel. Niet meegerekend. |

Het pakket weegt ± 5 tot 6 kg (jerrycan, 2 fleecedekens, gasstel in koffer, 3 cassettes van 227 g, 40 batterijen, radio, powerbank, 4 lampen). Dat is een eigen schatting, geen meting. Weeg het eerste pakket en pas dit aan.

**Niet meegerekend:** toeslag voor gevaarlijke stoffen (onbekend), retouren, kapotte of zoekgeraakte pakketten, de Mollie-btw over de transactiekosten (terug te vragen via de btw-aangifte), en de kosten van het eerste sample van het gasstel.

## Inkoop per onderdeel (excl. btw)

| Onderdeel | Leverancier | Prijs incl. | Inkoop excl. | Korting bij weglaten (incl.) | Korting excl. | Verschil met inkoop |
|---|---|---|---|---|---|---|
| Opvouwbare jerrycan 10 L | Gamma | 8,49 | 7,02 | 8,00 | 6,61 | + 0,41 voor de shop |
| VARTA LED-lantaarn | Amazon | 9,49 | 7,84 | 9,00 | 7,44 | + 0,40 |
| LED-hoofdlamp | Action | 2,95 | 2,44 | 2,50 | 2,07 | + 0,37 |
| LED-zaklamp 350 lm | Action | 2,95 | 2,44 | 2,50 | 2,07 | + 0,37 |
| 100 waxinelichtjes | Action | 2,79 | 2,31 | 2,50 | 2,07 | + 0,24 |
| 5 gasaanstekers | Action | 4,10 | 3,40 | 4,00 | 3,31 | + 0,09 |
| Lucifers (4 doosjes) | AH | 1,69 | 1,40 | 1,50 | 1,24 | + 0,16 |
| Noodradio 4-in-1 | Action | 9,95 | 8,22 | 9,50 | 7,85 | + 0,37 |
| Powerbank 10.000 mAh | Action | 9,95 | 8,22 | 9,50 | 7,85 | + 0,37 |
| Batterijen 20× AA + 20× AAA | Action | 5,98 | 4,94 | 5,50 | 4,55 | + 0,39 |
| 3 reddingsdekens | 123inkt | 6,95 | 5,74 | 6,50 | 5,37 | + 0,37 |
| 2 fleecedekens | Action | 3,58 | 2,96 | 3,50 | 2,89 | + 0,07 |
| Mobiel gasstel in koffer | bol.com (Lava) | 14,90 | 12,31 | 14,50 | 11,98 | + 0,33 |
| 3 butaan-cassettes | Action | 4,47 | 3,69 | 4,00 | 3,31 | + 0,38 |
| **Totaal** | | **88,24** | **72,93** | **83,00** | **68,60** | |

Let op: de kolom "Inkoop" is het bedrag zoals de data het geeft. Een deel van de prijzen is uit een zoekresultaat gelezen (label "snippet") en niet op de pagina zelf gezien. Dat geldt onder meer voor de jerrycan, de radio, de batterijen, de fleecedekens en de cassettes. Controleer die voor je bestelt.

## Nettomarge per pakket, zonder korting (€ 129,95)

| Post | Laag (verzending € 6,12) | **Basis (€ 7,45)** | Hoog (€ 10,59) |
|---|---|---|---|
| Omzet excl. btw | 107,40 | **107,40** | 107,40 |
| Inkoop | 72,93 | **72,93** | 72,93 |
| Mollie iDEAL | 0,32 | **0,32** | 0,32 |
| Verzending | 6,12 | **7,45** | 10,59 |
| Verpakking | 1,50 | **1,50** | 1,50 |
| **Nettomarge in euro** | 26,53 | **25,20** | 22,06 |
| **Nettomarge in % van omzet excl.** | 24,7% | **23,5%** | 20,5% |

"Nettomarge" betekent hier: wat overblijft na alle kosten per pakket. De vaste kosten (Vercel, Supabase enzovoort) zitten er nog niet in. Die staan in `break-even.md`.

## Met kortingscode BAARSJES10 (10%)

De code geeft € 13,00 korting incl. btw (€ 10,74 excl.). De prijs wordt € 116,96 incl. = € 96,66 excl. De kosten blijven gelijk. Mollie rekent een vast bedrag, dus de korting maakt de Mollie-kosten niet lager.

| Post | Laag | **Basis** | Hoog |
|---|---|---|---|
| Omzet excl. btw | 96,66 | **96,66** | 96,66 |
| Kosten (inkoop + Mollie + verzending + verpakking) | 80,87 | **82,20** | 85,34 |
| **Nettomarge in euro** | 15,79 | **14,46** | 11,32 |
| **Nettomarge in %** | 16,3% | **15,0%** | 11,7% |

De code kost dus ± € 10,74 per pakket en haalt de marge onder de 20%.

## Typische "Heb ik al"-combinaties (basisverzending € 7,45)

Per onderdeel dat een klant weglaat, krijgt hij iets minder korting dan het onderdeel de shop kost. Daardoor stijgt de marge in euro licht. De verzending (€ 7,45), de Mollie-kosten en de doos blijven gelijk, dus het percentage stijgt ook.

| Combinatie | Prijs incl. | Omzet excl. | Kosten | Nettomarge € | % | Met BAARSJES10: € | % |
|---|---|---|---|---|---|---|---|
| Geen onderdeel weggelaten | 129,95 | 107,40 | 82,20 | 25,20 | 23,5% | 14,46 | 15,0% |
| Heb al: aanstekers, lucifers, waxinelichtjes, batterijen (korting 13,50) | 116,45 | 96,24 | 70,15 | 26,09 | 27,1% | 16,47 | 19,0% |
| Heb al: alle drie de lampen (korting 14,00) | 115,95 | 95,83 | 69,48 | 26,35 | 27,5% | 16,76 | 19,4% |
| Zonder gasstel (korting 14,50) | 115,45 | 95,41 | 69,89 | 25,52 | 26,7% | 15,98 | 18,6% |
| Zonder gasstel en cassettes (korting 18,50) | 111,45 | 92,11 | 66,20 | 25,91 | 28,1% | 16,70 | 20,1% |
| Alleen radio, powerbank en gasstel (korting 49,50) | 80,45 | 66,49 | 38,02 | 28,47 | 42,8% | 21,82 | 36,5% |

Twee dingen vallen op:

- De marge in euro verandert nauwelijks (€ 25 tot € 28). Elke bestelling levert dus ± € 25 op, hoeveel de klant ook weglaat. Dat is gezond.
- Een klant die bijna alles weglaat, betaalt toch nog € 46,95 + verzending, en de shop heeft dan weinig voor dat bedrag te leveren. De marge in euro is wel positief, maar het gaat om veel werk voor een klein pakket. Stel eventueel een minimaal bestelbedrag in (zie advies.md).

## Is € 129,95 houdbaar?

**Ja, zonder code.** Bij € 129,95 is de nettomarge 23,5% (basis) en 20,5% (hoge verzendkosten). Dat haalt de 20% net.

**Nee, met BAARSJES10 niet.** Met de code is de marge 15%, en 11,7% bij hoge verzendkosten.

## Minimumprijs voor 20% nettomarge

Formule: prijs incl. = (inkoop + Mollie + verzending + verpakking) ÷ 0,80 × 1,21.

| Verzending | Minimumprijs incl. btw (zonder code) | Minimumprijs als de code (10%) gebruikt wordt |
|---|---|---|
| € 6,12 | € 122,32 | € 135,91 |
| **€ 7,45** | **€ 124,33** | **€ 138,14** |
| € 10,59 | € 129,08 | € 143,42 |

Dus: **minimaal ± € 124,33 incl. btw** bij 20% netto zonder code. Je zit er € 5,62 boven. Bij hoge verzendkosten is er nog maar € 0,87 ruimte.

## Gevoeligheid: wat als de verzending of inkoop verandert?

| Verandering | Effect op nettomarge per pakket |
|---|---|
| Verzending + € 1,00 | − € 1,00 (− 0,9 procentpunt) |
| Gevaarlijke-stoffentoeslag, bijv. + € 3,00 (aanname, geen bron) | − € 3,00; marge 20,7% |
| Inkoop + 5% (€ 3,65) | − € 3,65; marge 20,1% |
| Gasstel valt weg door afkeuring: vervangen door duurder stel (Outwell Etna Solo, € 24,75 excl. volgens `docs/prijzen-en-marges.md`) | − € 12,44; marge 11,9% |
| 5% retouren (aanname): per retour ± € 16,70 verlies (heen- en terugverzending, Mollie, doos), dus € 0,84 per pakket gemiddeld | − € 0,84 |

## Bronnen

- Mollie: bedrijfssoftwaregids.nl/blog/mollie-kosten-2026/ en veentjeragency.com/blog/mollie-kosten-betaalproviders-vergelijken (gezocht 1-12-2026).
- PostNL tarieven: postnl.nl tarievenboekje 12 juli 2026 en 1 januari 2027; kosteen.nl; parcelparcel.com (gezocht 1-12-2026).
- DHL via Sendcloud/MyParcel: webwinkelsucces.nl, myparcel.nl tarieven 2026, support.sendcloud.com (gezocht 1-12-2026).
- Verboden goederen: postnl.nl/zakelijke-oplossingen/post-versturen/postbezorging-en-aanlevering/verboden-goederen-en-stoffen-binnenland/ (gezocht 1-12-2026).
- Dozen: lasentopack.be, verpakkingshop.nl, packagingdiscounter.nl (gezocht 1-12-2026).
- Inkoop en korting: `web/src/data/package.json`, `web/src/data/admin/sourcing.ts` (1-12-2026).
