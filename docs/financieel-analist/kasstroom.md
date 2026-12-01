# Kasstroom en startkapitaal

Stand: 1 december 2026. Bedragen in euro.

## Wat moet de eigenaar doen?

1. **Begin met 10 pakketten voorraad (± € 1.130 startkapitaal).** Pas bij 5 verkochte pakketten naar 25. Zie de tabel hieronder.
2. **Vraag Mollie om uitbetaling per werkdag** (of zo vaak als kan). Een derde partij zegt dat nieuwe accounts in het begin een langere uitbetalingstermijn kunnen krijgen en dat Mollie een "rolling reserve" kan inhouden. Dat is niet officieel bevestigd. Reken zekerheidshalve op ± 1 week vertraging.
3. **Zet een btw-pot apart.** Je betaalt btw bij de inkoop en krijgt die terug via de aangifte. Het geld komt pas na de aangifte (meestal per kwartaal). Dat vraagt tijdelijk meer kapitaal.
4. **Koop de eerste voorraad in kleine delen** bij Action, AH, Gamma, Amazon en bol.com. Action-voorraad in de winkel is beperkt: of 50 radio's en 50 powerbanks tegelijk te krijgen zijn, is niet gecontroleerd.

## Wanneer komt geld binnen?

| Moment | Wat gebeurt er | Bron |
|---|---|---|
| Dag 0 | Klant betaalt € 129,95 met iDEAL | n.v.t. |
| Dag 0 tot 1 werkdag | Het bedrag staat bij Mollie als saldo. iDEAL is de volgende werkdag beschikbaar. | help.mollie.com (Mollie: "Why is some of my balance pending?"), 1-12-2026 |
| Daarna | Uitbetaling naar je bankrekening. Opties: elke werkdag, wekelijks, maandelijks. Een derde partij noemt "wekelijks op woensdag" als standaard (niet officieel bevestigd). Uitbetaling pas boven € 5 (zelfde derde partij). | docs.mollie.com/docs/payouts; bedrijfssoftwaregids.nl/blog/mollie-instellen-handleiding |
| Mogelijk | Rolling reserve: Mollie houdt een percentage tijdelijk vast bij een hoger risicoprofiel. Niet instelbaar door jou. | help.mollie.com (rolling reserve) |
| Per kwartaal | Btw-aangifte: betaalde inkoop-btw terug, ontvangen verkoop-btw af te dragen | Belastingdienst (niet opgezocht) |

**Gevolg:** je geld komt dus ± 2 tot 8 dagen na de verkoop op je rekening. Je betaalt de inkoop vooraf. Daarom is de vraag hoeveel je voorfinanciert.

## Wanneer gaat geld uit?

| Post | Moment | Bedrag per pakket |
|---|---|---|
| Inkoop onderdelen | Vooraf, bij het bestellen in de winkel (consumentenprijs incl. btw) | € 88,24 incl. (€ 72,93 excl.) |
| Doos, tape, vulling | Vooraf, bij de dozenleverancier | € 1,50 excl. (€ 1,82 incl.) |
| Verzendlabel | Bij het maken van het label (Sendcloud/MyParcel: vooraf of op maandfactuur, niet gecontroleerd) | € 7,45 (basis) |
| Mollie | Wordt automatisch van het saldo afgehouden | € 0,32 |
| Vaste kosten (Vercel, Supabase, enz.) | Maandelijks | € 42,40 (scenario B, zie `break-even.md`) |

Het verzendlabel betaal je pas als er een bestelling is. Dat bedrag komt uit de betaling van de klant. Het hoort dus niet bij het startkapitaal, behalve voor de allereerste bestelling.

## Startkapitaal voor 10, 25 en 50 pakketten voorraad

Berekening: voorraad incl. btw + dozen incl. btw + 3 maanden vaste kosten (scenario B, € 127,20) + 10% buffer voor retouren, kapotte producten en prijsstijgingen. Alles wordt eerst betaald, voordat de eerste klant betaalt.

| | 10 pakketten | 25 pakketten | 50 pakketten |
|---|---|---|---|
| Inkoop onderdelen incl. btw (€ 88,24 per pakket) | 882,40 | 2.206,00 | 4.412,00 |
| Dozen, tape en vulling incl. btw (€ 1,82 per pakket) | 18,15 | 45,38 | 90,75 |
| 3 maanden vaste kosten (€ 42,40 × 3) | 127,20 | 127,20 | 127,20 |
| Subtotaal | 1.027,75 | 2.378,58 | 4.629,95 |
| Buffer 10% | 102,78 | 237,86 | 463,00 |
| **Startkapitaal (afgerond)** | **± € 1.130** | **± € 2.620** | **± € 5.090** |
| Waarvan btw die je later terugkrijgt | 153,10 + 3,15 dozen | 382,75 + 7,88 | 765,50 + 15,75 |

Wat je terugkrijgt als alles verkocht is (zonder code, € 129,95 per pakket):

| | 10 | 25 | 50 |
|---|---|---|---|
| Omzet incl. btw | 1.299,50 | 3.248,75 | 6.497,50 |
| Omzet excl. btw | 1.074,00 | 2.685,01 | 5.370,00 |
| Nettomarge (€ 25,20 × aantal) | 252,00 | 630,00 | 1.260,00 |

**Hoe snel loopt het kapitaal terug?** Elk verkocht pakket brengt € 129,95 binnen. Daarvan is € 22,55 btw die je moet afdragen. Houd die apart. Van de rest dekt € 74,43 de inkoop en doos (€ 72,93 + € 1,50), € 0,32 gaat naar Mollie en € 7,45 naar verzending. De overige € 25,20 is je nettomarge. Je voorraad van 10 pakketten (€ 1.027,75 met vaste kosten) is dus terug na ± 10 verkochte pakketten, omdat de inkoop-btw (€ 156,25) via de aangifte terugkomt.

## Wat als alles tegenzit?

| Risico | Effect | Aanname |
|---|---|---|
| Mollie houdt 10% van de omzet 90 dagen vast (rolling reserve) | Bij 25 pakketten per maand: ± € 325 tijdelijk niet beschikbaar | aanname; percentage en duur niet bekend |
| Voorraad ligt maanden stil (geen verkoop) | Bij 25 pakketten staat € 2.206 in je schuur. Batterijen en gas hebben een houdbaarheid. | zie `sourcing.ts` over THT |
| Gasstel afgekeurd (EN 521 ontbreekt) | 10 stellen × € 14,90 = € 149 moeilijk terug te verkopen | `sourcing.ts` meldt: EN 521 niet vermeld, 3,6 van 5 sterren |
| Verzending blijkt € 10,59 | Nettomarge − € 3,14 per pakket | `marge.md` |
| Gevaarlijke stoffen niet toegestaan met PostNL/DHL | Je moet anders versturen of onderdelen schrappen; voorraad aanstekers en cassettes blijft staan | `marge.md` |

## Mijn advies voor de voorraad

1. **Week 1: 5 tot 10 pakketten.** Koop 1 pakket volledig als sample (controleer CE, THT, past de cassette op het stel, past alles in de doos van 40×30×20).
2. **Pas naar 25 als je 5 pakketten zonder problemen hebt verkocht én verstuurd.** Dat is de eerste echte test van de verzending van gevaarlijke stoffen.
3. **Naar 50 alleen met een afspraak met leverancier** (de inkoopregels van de eigenaar: levertijd maximaal 4 werkdagen en een MOQ-regel met € 300). Bij 50 stuks loont een staffelprijs bij Action of een groothandel voor radio, powerbank en batterijen.
4. **Alternatief zonder voorraad:** bestel pas na de klantbestelling. Dat kan niet binnen de belofte "meestal binnen 5 werkdagen" als een leverancier 4 werkdagen nodig heeft. Daarom blijft een kleine voorraad nodig.

## Bronnen

help.mollie.com (saldo, rolling reserve), docs.mollie.com/docs/payouts, bedrijfssoftwaregids.nl/blog/mollie-instellen-handleiding (derde partij), cijfers uit `marge.md` en `break-even.md` (gezocht 1-12-2026).
