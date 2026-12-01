# Advies financieel analist

Stand: 1 december 2026. Alle cijfers komen uit `marge.md`, `break-even.md` en `kasstroom.md`. Basis: verzending € 7,45, inkoop € 72,93, Mollie € 0,32, verpakking € 1,50. Totale kosten per pakket: € 82,20.

## Wat moet de eigenaar doen?

1. **Eerst uitzoeken of PostNL of DHL het pakket mag vervoeren** (aanstekers, lucifers, butaangas, lithium). Dat is belangrijker dan elke prijsvraag. Zie advies 5.
2. **Pas BAARSJES10 aan** naar een vast bedrag van € 5, of laat de code alleen werken bij een bestelling vanaf € 129,95. Zie advies 4.
3. **Vraag twee offertes voor verzending** (Sendcloud/MyParcel en PostNL/DHL zakelijk). Elke € 1 korting levert € 1 per pakket op.
4. **Hou € 129,95 aan** tot je 10 pakketten hebt verkocht. Test dan € 134,95.
5. **Begin met 10 pakketten voorraad (± € 1.130)** en bouw pas op na 5 verkochte pakketten.

## Advies 1: Prijs. Hou € 129,95 en test € 134,95 na de eerste 10 verkopen

| Prijs incl. | Nettomarge zonder code | Marge % | Met BAARSJES10 (10%) | % |
|---|---|---|---|---|
| € 124,33 | € 20,55 | 20,0% | € 10,28 | 11,1% |
| **€ 129,95 (nu)** | **€ 25,20** | **23,5%** | **€ 14,46** | **15,0%** |
| € 134,95 | € 29,33 | 26,3% | € 18,18 | 18,1% |
| € 139,95 | € 33,46 | 28,9% | € 21,90 | 21,0% |

Dit is waarom: bij € 129,95 haal je 20% zonder code, ook bij hoge verzendkosten (20,5%). Er is dus geen reden om nu te verhogen. Maar de ruimte is klein (€ 5,62 boven de minimumprijs van € 124,33). Als verzending of inkoop 5% stijgt, is de marge weg.

Prijzen van concurrenten heb ik niet onderzocht. Kijk eerst wat vergelijkbare noodpakketten kosten voordat je verhoogt.

## Advies 2: Korting bij weglaten. Laat de bedragen staan

De korting per onderdeel is nu iets lager dan wat het onderdeel kost (verschil € 0,07 tot € 0,41 excl. btw per onderdeel, zie `marge.md`). Dat is goed: **elke bestelling levert ± € 25 op, ook als de klant veel weglaat.** De marge in euro daalt nooit onder het basisbedrag van € 25,20.

Wat je wel doet:

- **Maak "Heb ik al" extra aantrekkelijk bij de gevaarlijke onderdelen**: aanstekers (€ 4,00 korting), lucifers (€ 1,50) en cassettes (€ 4,00). Wie die al heeft, verlaagt jouw verzendrisico (advies 5). Zet dit bij de klant in de tekst, zonder meer korting te geven.
- **Zet de kortingen niet hoger.** Bij het gasstel (korting € 14,50 incl., inkoop € 14,90 incl.) zit er maar € 0,40 incl. verschil. Hoger betekent verlies op dat onderdeel.
- **Een minimaal bedrag is niet nodig voor je marge.** Wie bijna alles weglaat, betaalt € 46,95 en laat je nog steeds € 29,53 verdienen (marge 76%, maar kleine bestelling). Wil je dat niet, zet dan een minimum van bijvoorbeeld € 59,95 in de checkout. Dat vraagt een codewijziging in `web/src`; dat heb ik niet gedaan.

## Advies 3: Verzendkosten. Hou gratis in NL, maak BE niet automatisch gratis

- Gratis verzending kost nu € 7,45 per pakket (basis). Dat is 6,9% van de prijs incl. btw en 31% van je marge.
- **Elke € 1 lagere verzendprijs is € 1 extra marge.** Vraag Sendcloud en MyParcel naar hun tarief voor 5 tot 10 kg. De bronnen noemen € 6,12 (DHL via Sendcloud) tot € 10,59 (PostNL zakelijk). Het verschil is € 4,47 per pakket. Bij 25 pakketten per maand is dat € 112.
- **Belgie (BE):** de prijzen van PostNL en DHL naar BE heb ik niet gevonden. Die zijn waarschijnlijk hoger. Reken voor BE pas gratis verzending toe als je het tarief weet. Als BE € 12 kost (aanname, geen bron), dan is de marge in BE € 20,65 (19,2%) en met code € 9,91 (10,3%).
- **Rekenregel:** met verzending boven € 11,17 zakt de nettomarge zonder code onder 20%.
- Gratis verzending boven een grens is hier niet nuttig: er is één product.

## Advies 4: Kortingscode en staffels

**BAARSJES10 (10%) kost € 10,74 excl. per bestelling en haalt je marge naar 15%.** De ruimte die je hebt voor 20% is € 5,62 incl. btw (4,3%).

| Voorstel | Kosten voor jou excl. btw | Nettomarge | % |
|---|---|---|---|
| BAARSJES10 nu (10%, € 13,00 incl.) | 10,74 | 14,46 | 15,0% |
| **€ 5 korting vast (aanbevolen)** | 4,13 | 21,06 | 20,4% |
| € 7,50 korting vast | 6,20 | 19,00 | 18,8% |
| 5% korting (€ 6,50 incl.) | 5,37 | 19,82 | 19,4% |

- **Verander BAARSJES10 in "€ 5 korting"** of laat de code alleen gelden voor de eerste 20 gebruikers (buurtactie). Zo blijft de marge bij ± 20%.
- **Als de naam "10%" op een flyer staat:** laat die staan, maar zet er "voor de eerste 20 bestellingen" bij. 20 × € 10,74 = € 215 totale kosten van de actie. Dat is de reclamekost en moet je terugverdienen via de nieuwe klanten (zie `break-even.md`).
- **Staffel 2 pakketten (familie, buren):** € 254,95 in plaats van € 259,90 (− € 4,95). Nettomarge € 46,62 (22,1%). Verzending van twee pakketten is twee keer € 7,45: een pakket van 10+ kg valt in een duurdere klasse.
- **Staffel 10 of meer pakketten (buurtinitiatief, vereniging, bedrijf):** € 119,95 per pakket is alleen haalbaar als je 5% korting op de inkoop krijgt (€ 3,65 per pakket). Dan is de marge € 20,58 (20,8%). Vraag Action en 123inkt om een zakelijke staffelprijs voor 10, 25 en 50 stuks, vooral voor radio, powerbank en batterijen. Zonder inkoopkorting is € 119,95 te laag (16,9%).

## Advies 5: Eerst de verzendregels, dan de voorraad

PostNL zet aanstekers, gasbusjes en alle soorten lucifers op de lijst van verboden goederen voor binnenlandse post (postnl.nl, verboden goederen en stoffen binnenland, 1-12-2026). DHL Parcel zegt dat gevaarlijke stoffen alleen in kleine hoeveelheden (Limited Quantities) mogen, met registratie via de DHL-accountmanager (dhlparcel.nl, 1-12-2026). Aanstekers, lucifers en butaan worden daar niet bij naam genoemd. Voor lithium (powerbank, noodradio) vond ik geen duidelijke regel.

**Wat dit betekent in geld:**

- Als een vervoerder het niet vervoert, kun je het pakket niet verkopen zoals het nu is. Dan blijft er geen omzet, maar wel voorraad.
- Als het kan met een toeslag, zakt je marge € 1 per € 1 toeslag. Bij + € 3 is de marge € 22,20 (20,7%).
- De onderdelen die onder de regels vallen kosten samen € 9,49 excl. (aanstekers € 3,40, lucifers € 1,40, cassettes € 3,69). Lijkt weinig, maar ze bepalen of het pakket verzonden mag worden.

**Wat je doet voordat je voorraad koopt:**

1. Bel of mail DHL Parcel zakelijk en PostNL zakelijk (de eigenaar doet dit zelf). Vraag: mag ik 5 gasaanstekers, 4 doosjes lucifers, 3 butaancassettes (227 g) en een powerbank van 10.000 mAh in één pakket versturen, en wat kost dat?
2. Vraag of een gespecialiseerde vervoerder (ADR/Limited Quantities) goedkoper is.
3. Overweeg de lucifers en aanstekers weg te laten uit het standaardpakket en als aparte "optie bij afhalen" aan te bieden. Dat vraagt een keuze van jullie en een aanpassing in de webshop.
4. Neem in de tussentijd 10 pakketten voorraad en begin met afhalen in De Baarsjes (de gevaarlijke onderdelen reizen dan niet per post). Dat is een aanname: controleer of afhalen mag en past bij jullie.

## Overzicht van de getallen

| Onderwerp | Waarde |
|---|---|
| Nettomarge per pakket (€ 129,95, verzending € 7,45) | € 25,20 (23,5%) |
| Nettomarge met BAARSJES10 | € 14,46 (15,0%) |
| Minimumprijs voor 20% netto (zonder code) | € 124,33 incl. btw |
| Minimumprijs voor 20% netto (met 10%-code) | € 138,14 incl. btw |
| Break-even (vaste kosten € 42,40 per maand) | 2 pakketten zonder code, 3 met code |
| Startkapitaal voor 10 / 25 / 50 pakketten | ± € 1.130 / € 2.620 / € 5.090 |
| Verzendprijs waarbij marge onder 20% zakt (zonder code) | boven € 11,17 |

## Wat ik niet heb kunnen controleren

- Mollie-tarieven komen van derde partijen, niet van mollie.com.
- De PostNL-zakelijk-prijs (€ 10,59) komt uit een slecht uitgelezen PDF.
- DHL-tarief voor 5 tot 10 kg bij Sendcloud en MyParcel: alleen "vanaf"-prijzen gevonden.
- Prijzen van Vercel, Supabase en Resend komen van vergelijkingssites.
- Verzending naar Belgie, retourkosten en verzekering: niet opgezocht.
- Prijzen van concurrerende noodpakketten: niet onderzocht.
- Het gewicht van het pakket (5 tot 6 kg) is een schatting.
