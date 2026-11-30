# Leveranciersonderzoek noodpakketten (72 uur, 1 persoon)

## Nieuwe regels 30-11

**Regels:** levertijd ≤ 4 werkdagen (Action = 0, ophalen), geen import uit China; MOQ ≤ 100, of MOQ × prijs (excl. btw) ≤ € 300; Action eerst; zo weinig mogelijk leveranciers. Bron: `web/src/data/admin/sourcing.ts` (veld `leadTimeWorkdays`). Alle Chinese opties zijn afgevallen (`chosen: false`, bewaard als "later, bij meer volume"). Eigenaar 30-11: waxinelichtjes nu 100 per pakket.

**Label levertijd:** *gezien* = op de pagina; *schatting* = niet gezien, eigen inschatting (staat ook in `note`). Actie: 0 = ophalen in de winkel. Prijzen excl. btw.

| Product | Gekozen bron | Prijs per stuk | MOQ | Min. bestelwaarde | Levertijd (werkdagen) |
|---|---|---|---|---|---|
| water-pakje-500 | Nootica (FR) 4Water 4×125 ml | € 2,74 | 1 | € 2,74 | 4 (schatting) |
| jerrycan-10l | Gamma | € 7,02 | 1 | € 7,02 | 2 (schatting) |
| waterzuivering-tabletten | Shotline24 (DE), strip van 10 uit 50-pack | € 1,65 | 1 pak (50) | € 8,26 | 3 (schatting, **open gat**) |
| noodrantsoen-3600 | Gearpoint | € 5,95 | 1 | € 5,95 | 2 (schatting) |
| maaltijd-gevriesdroogd | Urban Survival | € 10,55 | 1 | € 10,55 | 2 (schatting) |
| led-lantaarn | Gamma Penta + Action AA | € 7,60 + 3× € 0,12 | 1 | € 7,60 | 2 (schatting) |
| hoofdlamp-led | Action | € 2,44 + 6× AAA | 1 | € 2,44 | 0 |
| kaarsen-aansteker | Action theelichten 100 st. + aansteker | € 2,31 + € 0,68 | 1 pak | € 2,99 | 0 |
| noodradio-slinger | Action | € 8,22 | 1 | € 8,22 | 0 |
| powerbank-10000 | Action | € 8,22 | 1 | € 8,22 | 0 |
| batterijen-set | Action | € 2,97 per set | 1 | € 2,97 | 0 |
| powerbank-solar-20000 | Action | € 19,78 | 1 | € 19,78 | 0 |
| nooddeken | 123inkt FixFirst 160×210 (3 st.) | € 1,91 | 3 | € 5,74 | 1 (gezien: morgen in huis) |
| fleece-deken | Action | € 1,48 | 1 | € 1,48 | 0 |
| slaapzak | Decathlon Arpenaz 0° | € 49,58 | 1 | € 49,58 | 2 (schatting) |
| handwarmers | Action | € 2,45 | 1 | € 2,45 | 0 |
| kooktoestel-cartouche | ANWB (partner PimXL) | € 41,28 | 1 | € 41,28 | 3 (schatting) |
| waterketel | Kruidvat (marktplaats) | € 12,39 | 1 | € 12,39 | 3 (schatting) |
| thermosfles | Action | € 5,74 | 1 | € 5,74 | 0 |
| co-melder | Action | € 10,55 | 1 | € 10,55 | 0 |
| brandblusdeken | ANWB Mexxo 120×120 (Veiligheid Centraal) | € 18,14 | 1 | € 18,14 | 3 (schatting) |
| ehbo-compact | Action auto-EHBO-tas | € 3,30 | 1 | € 3,30 | 0 |
| noodtoilet-zakken | De Online Drogist (Carebag) | € 5,11 per 5 | 1 pak (12) | € 12,26 | 1 (schatting) |
| hygiene-set | Action | € 2,71 | 1 | € 2,71 | 0 |
| multitool-ducttape | Action | € 1,21 | 1 | € 1,21 | 0 |
| documentenmap | 123inkt Durable (5 st.) | € 4,88 | 1 | € 4,88 (pak: € 24,38) | 1 (schatting) |
| tas-noodpakket | Action | € 2,47 | 1 | € 2,47 | 0 |

**Leveranciers:** 11 (Action, Gamma, ANWB, 123inkt, Gearpoint, Urban Survival, Decathlon, De Online Drogist, Kruidvat-marktplaats, Nootica, Shotline24). Alle minimale bestelwaarden liggen ruim onder € 300.

**Wat veranderd is:** vervangen zijn Viking Life (water), Rodastjärnan (tabletten, SE), Birlin-Mühle (rantsoen, levertijd onbekend), Decathlon (lantaarn), Shop Apotheke (nooddeken, 4-6 dagen en geen NL), Inry (blusdeken, China), Hidalgo (EHBO, levertijd niet vermeld). **Geen NL-groothandel gevonden** die zonder login prijs en voorraad toont; kandidaten zonder opties: Van Os/Fosco (B2B, dealeraanvraag), DMJ Outdoor (2-4 dagen volgens snippet), military.eu (PL, login). Noodrantsoen.nl belooft "morgen in huis" en heeft een zakelijke pagina maar toont geen losse prijzen. Bronnen: gezien op 30-11-2026 op de pagina van Shop Apotheke, 123inkt, Nootica, Gearpoint, Milshed, ANWB (Mexxo, Rothenberger), Freezedried&Co.

**Open gaten:** waterzuivering (geen bevestigde levertijd), water (Nootica levertijd/houdbaarheid), blusdeken en nooddeken duurder dan voorheen, zie `sourcing.ts` > `openGaps`.

---

> **In het kort:** Dit document vergelijkt per artikel van het noodpakket waar je het het goedkoopst en betrouwbaarst kunt inkopen, met prijzen, minimale afnames en links. De conclusie: koop apparaten (radio, nooddeken, fluitje, multitool, rugzak) in China, gewone verbruiksartikelen (batterijen, kaarsen, vuilniszakken) bij Action of een Nederlandse groothandel, en voedsel, water, EHBO en waterzuiveringstabletten bij Europese merken. Een basispakket voor 1 persoon kost dan naar schatting ongeveer € 53 inkoop met een bedrukte doos, of ongeveer € 59 met een rugzak met logo. Een Nederlandse leverancier die complete noodpakketten voor je verstuurt, is niet gevonden. Alle prijzen zijn nog onderzoek of schatting: jij moet proefexemplaren en offertes aanvragen voordat je echt inkoopt.

*Onderzoeksdatum: 30 november 2026. Alleen openbaar onderzoek: er is geen contact opgenomen met leveranciers, er zijn geen accounts aangemaakt en er zijn geen formulieren ingevuld.*

## Actuele bronnen per product (update 30-11-2026, vier niveaus Basis/Lite/Pro/Max)

> **Dit blok vervangt de oudere aanbevelingen verderop** (fluitje, waterfilter en EHBO gezin zijn vervallen; multitool is nu alleen ducttape). De volledige data staat in `web/src/data/admin/sourcing.ts` en in de admin onder Leveranciers.

**Regels:** MOQ ≤ 100, Action als die goedkoper is, zo weinig mogelijk leveranciers. Prijzen per catalogusproduct, excl. btw. Labels: *gezien* = prijs op de pagina of in de Action-zoeklijst gelezen; *snippet* = uit een zoekresultaat, pagina niet bekeken; *schatting* = eigen schatting (zonder bron).

**Wat Action NIET heeft (gezocht 30-11-2026):** jerrycan, blusdeken, batterijlantaarn, gasstel, fluitketel, zonnepaneel van 60 W, powerstation, slaapzak met opgegeven comfort van 0 °C, waterdichte documentenmap, noodtoiletzakken, nooddeken.

| Product | Gekozen bron | Inkoop per stuk | MOQ | Label | Alternatieven |
|---|---|---|---|---|---|
| water-pakje-500 | Viking Life (Seven Oceans) | € 1,90 | 30 | schatting | Action |
| jerrycan-10l | Decathlon | € 9,88 | 1 | snippet | Gamma, Reimo |
| waterzuivering-tabletten | Rodastjärnan (Aquatabs) | € 1,24 | 1 | snippet | Rodastjärnan (Aquatabs) |
| noodrantsoen-3600 | Birlin-Mühle | € 5,14 | 1 | gezien | Gearpoint |
| maaltijd-gevriesdroogd | Urban Survival | € 10,55 | 1 | gezien | - |
| led-lantaarn | Decathlon + Action | € 8,63 | 1 | snippet/schatting | Gamma, Action, Chinese lantaarnfabriek (Global Sources) |
| hoofdlamp-led | Action | € 3,18 | 1 | gezien/snippet | 123inkt |
| kaarsen-aansteker | Action | € 0,91 | 1 | gezien | - |
| noodradio-slinger | Action | € 8,22 | 1 | snippet | Huanyu (noodradio) |
| powerbank-10000 | Action | € 8,22 | 1 | gezien | - |
| batterijen-set | Action | € 2,96 | 1 | snippet | 123inkt |
| powerbank-solar-20000 | Action | € 19,77 | 1 | gezien | - |
| zonnepaneel-60w | ANWB webwinkel | € 81,82 | 1 | snippet | Decathlon |
| powerstation-300 | Decathlon | € 234,70 | 1 | snippet | Decathlon, Chinese powerstation-fabrikanten (Newsmy, HKTDC) |
| nooddeken | Shop Apotheke (FAP nooddeken) | € 0,85 | 100 | snippet | MBS Medizintechnik, WuHan LanYuan Protective |
| fleece-deken | Action | € 1,48 | 1 | snippet | Action |
| slaapzak | Decathlon | € 41,31 | 1 | schatting | Action |
| handwarmers | Action | € 2,45 | 1 | snippet | - |
| kooktoestel-cartouche | ANWB webwinkel | € 41,28 | 1 | snippet | Chinese gasstel-fabriek (Alibaba), Decathlon |
| waterketel | Kruidvat (marktplaats) | € 12,39 | 1 | schatting | - |
| thermosfles | Action | € 5,74 | 1 | gezien | Action |
| co-melder | Action | € 10,55 | 1 | snippet | - |
| brandblusdeken | Zhengzhou Inry Industry (blusdeken) | € 1,89 | 10 | snippet | Hitex Insulation (Ningbo), ANWB webwinkel |
| ehbo-compact | Hidalgo | € 2,05 | 25 | gezien | Action |
| noodtoilet-zakken | De Online Drogist (Carebag) | € 5,11 | 1 | gezien | Vetro (Roemenië) |
| hygiene-set | Action | € 2,71 | 1 | snippet | - |
| multitool-ducttape | Action | € 1,21 | 1 | gezien | - |
| documentenmap | 123inkt | € 4,88 | 1 | snippet | Action, 123inkt |
| tas-noodpakket | Action | € 2,47 | 1 | snippet | Guangzhou Mertto |

**Leveranciers per niveau (gekozen bronnen):** Basis 9, Lite 12, Pro 12, Max 13. Action levert het meeste (radio, powerbanks, batterijen, kaarsen, hoofdlamp, fleece, handwarmers, thermosfles, hygiëne, tape, CO-melder, tas). Daarnaast Decathlon (jerrycan, lantaarn, powerstation, slaapzak), ANWB (gasstel, zonnepaneel), Viking Life, Birlin-Mühle, Urban Survival, Rodastjärnan, Hidalgo, Shop Apotheke, De Online Drogist, 123inkt, Kruidvat en één Chinese fabriek (blusdeken).

**Grootste open vragen:**
- **Blusdeken:** de Chinese deken (EN 1869 genoemd, testrapport niet gezien) is ~€ 1,89; de EU-fallback is ~€ 18–21 excl.
- **Gasstel in koffer:** € 41,28 excl. bij ANWB, terwijl de verkoopprijs € 20,62 excl. is. Alibaba-OEM ~€ 19,50 landed (importrisico).
- **Powerstation:** Jackery 300 Plus (288 Wh) € 234,70 excl. bij Decathlon BE; Anker 521 (256 Wh) € 197,52. Chinese fabrieken: geen UN38.3 bevestigd, dus niet doen.
- **Prijs niet gezien (schatting):** slaapzak Arpenaz 0° (€ 49,99 incl.) en fluitketel (€ 14,99 incl.).
- **Gascassettes** (niet meegestuurd): Action Butaangas navulling 227 g € 1,49 incl.; Dometic/Cadac 227 g € 1,57 incl. Controleer of het een cassette of een navulling is.
- **Zakelijke voedselprijzen** (offerte): water, rantsoen en maaltijd zijn nog winkelprijzen.

*Eerdere inhoud van dit document (onderzoek van 30-11-2026 voor het oude assortiment) staat hieronder en is op de bovenstaande punten achterhaald.*

---

## Wat moet jij doen?

Deze stappen zijn nog niet uitgevoerd. Ze zijn bedoeld als voorstel; jij beslist.

1. **Vraag proefexemplaren aan** bij leveranciers met een lage minimale afname (1 tot 50 stuks):
   - noodradio bij Huanyu, en bij HXY of Phoenix (met de eis: alleen FM, geen Amerikaanse weerband);
   - nooddeken bij WuHan LanYuan;
   - rugzak bij Guangzhou Mertto;
   - multitool bij Jiangsu Smile;
   - fluitje bij DICDE.
2. **Vraag offertes aan** bij:
   - Europese distributeurs van Seven Oceans (rantsoen en water) en Datrex;
   - Glockengold (waterpakken);
   - Medentech/Aquatabs (waterzuiveringstabletten);
   - Hidalgo (EHBO-sets met logo).
3. **Registreer je als zakelijke klant** bij Van Os (Fosco) en military.eu. Pas dan zie je hun echte groothandelsprijzen. Je hebt daarvoor een KvK-nummer en een btw-nummer nodig.
4. **Overleg met je vervoerder** (PostNL, DHL of Sendcloud) over het versturen van gevaarlijke stoffen. Doe dat **voordat** je aansteker, Esbit-brandstoftabletten en lithiumaccu's in het pakket opneemt.
5. **Regel de verplichte registraties:** bij Stichting OPEN (voor elektrische apparaten en batterijen) en bij de NVWA (voor voedsel en water). Leg ook de productveiligheidsdocumentatie aan die de GPSR vraagt (zie §5).
6. **Controleer de wisselkoers** en de prijzen met het label [SNIPPET] voordat je erop rekent.

## Begrippen in dit document

| Begrip | Uitleg |
|---|---|
| **MOQ** | Minimale afname (*minimum order quantity*): het kleinste aantal dat een leverancier per bestelling wil leveren. |
| **FOB** | *Free on board*: de prijs af Chinese haven. Vracht, invoerrecht, inklaring en btw zitten er nog niet in. |
| **EXW** | *Ex works*: de prijs af fabriek. Je regelt en betaalt zelf al het vervoer vanaf de fabriek. |
| **Landed** | De prijs als het product in Nederland is aangekomen: inclusief vracht, invoerrecht en inklaring, maar zonder btw. In dit document: FOB plus ongeveer 15–30 %, in de berekening FOB + ~20 %. |
| **LCL** | *Less than container load*: een kleine zending die een zeecontainer deelt met lading van anderen. Per stuk duurder dan een volle container. |
| **Incl. / excl.** | Inclusief of exclusief 21 % btw. |
| **THT** | Ten minste houdbaar tot: de houdbaarheidsdatum. |
| **Winkelprijs** | De prijs die een gewone consument in een (web)winkel betaalt. Groothandelsprijzen liggen meestal lager. |
| **Groothandel / zakelijk (B2B)** | Verkoop aan bedrijven in plaats van aan consumenten. Vaak alleen na registratie met KvK- en btw-nummer. |
| **Dropshipping** | De leverancier verstuurt de bestelling rechtstreeks naar jouw klant. Jij houdt zelf geen voorraad aan. |
| **Private label / OEM** | Een fabriek maakt het product en zet jouw merk of logo erop. OEM betekent: gemaakt door een fabrikant voor een ander merk. |
| **Proefserie / proefexemplaar** | Een kleine eerste bestelling om de kwaliteit te testen (in het Engels: *sample*). |
| **SOLAS** | Internationaal verdrag voor veiligheid op zee. Noodwater en noodrantsoen met SOLAS-keuring zijn bedoeld voor reddingsvlotten en zijn lang houdbaar. |
| **USCG, DNV, MED** | Keurmerken voor scheepvaartuitrusting: de Amerikaanse kustwacht (USCG), het Noorse keuringsbureau DNV en de Europese richtlijn voor scheepsuitrusting (MED). |
| **CE** | Het Europese teken waarmee de producent verklaart dat een product aan de EU-regels voldoet. |
| **RED** | *Radio Equipment Directive* (2014/53/EU): de EU-regels voor apparaten met een radio. Een noodradio moet hieraan voldoen. |
| **RoHS** | EU-regels die schadelijke stoffen in elektronica beperken. |
| **DoC** | *Declaration of Conformity*: de conformiteitsverklaring waarin de fabrikant schriftelijk verklaart dat het product aan de CE-regels voldoet. |
| **GPSR** | *General Product Safety Regulation* (EU 2023/988): de EU-regels voor veilige consumentenproducten, verplicht sinds 13-12-2024. |
| **WEEE** | De regels voor elektrisch en elektronisch afval. Wie elektrische apparaten op de Nederlandse markt brengt, moet zich registreren en meebetalen aan inzameling. |
| **Stichting OPEN** | De Nederlandse organisatie waar je je registreert voor WEEE en batterijen. |
| **UN38.3** | Een verplichte transporttest voor lithiumaccu's. Zonder dit testrapport mag een accu niet vervoerd worden. |
| **Li-ion** | Lithium-ionaccu, zoals in powerbanks en oplaadbare radio's. Geldt bij verzending als gevaarlijke stof. |
| **NVWA** | Nederlandse Voedsel- en Warenautoriteit. Houdt toezicht op wie voedsel en water verkoopt. |
| **Biocide, PT5, Ctgb** | Een biocide is een middel dat ziektekiemen doodt, zoals waterzuiveringstabletten (productsoort 5, PT5). In Nederland mag je het alleen verkopen met een toelating van het Ctgb (College voor de toelating van gewasbeschermingsmiddelen en biociden). |
| **MDR** | *Medical Device Regulation* (EU 2017/745): de EU-regels voor medische hulpmiddelen, zoals pleisters en verband. |
| **NOAA / WB** | Een Amerikaanse weerzender (*weather band*). Nutteloos in Nederland. |
| **DAB+** | Digitale radio. Wordt in Nederland naast FM gebruikt. |
| **ADR / Limited Quantities** | De regels voor het vervoer van gevaarlijke stoffen over de weg. *Limited Quantities* is een uitzondering voor kleine hoeveelheden, meestal alleen met een speciaal contract bij de vervoerder. |
| **Verpact** | De Nederlandse organisatie voor verpakkingsafval. Boven een bepaalde hoeveelheid verpakkingen betaal je een afvalbeheersbijdrage. |
| **Orderverwerking (pick & pack)** | Het uit het magazijn pakken en inpakken van een bestelling. |

## Hoe je dit document leest

Elke prijs heeft een label dat zegt hoe zeker hij is:

| Label | Betekenis |
|---|---|
| **[GEZIEN]** | Prijs zelf op de pagina gezien op 30-11-2026 (URL staat erbij). |
| **[SNIPPET]** | Prijs uit een samenvatting van zoekresultaten. De pagina is niet zelf geopend, dus controleer hem. |
| **[SCHATTING]** | Eigen inschatting, bijvoorbeeld een groothandelsprijs afgeleid van een winkelprijs, of een landed prijs. |

- **Valuta:** er is gerekend met 1 US$ ≈ € 0,90 en CN¥ 1 ≈ € 0,13. Dat is een aanname; controleer de actuele koers.
- **FOB-prijzen** (China) zijn zonder vracht, invoerrecht, inklaring en btw. Bij kleine LCL-zendingen (een gedeelde container) komt daar ongeveer **15–30 %** bij. De prijs inclusief die kosten heet hier *landed*.
- **"incl." / "excl."** gaat over 21 % btw. Een Action-prijs incl. btw deel je door 1,21 om de prijs excl. btw te krijgen.
- **Alibaba en Made-in-China** zijn online marktplaatsen voor Chinese fabrieken. De prijzen daar zijn advertentieprijzen van leveranciers. Er is niet over onderhandeld en ze zijn niet gecontroleerd. De definitieve prijs hoor je pas in een offerte.

---

## 1. Samenvattende tabel

Per artikel de beste goedkope optie, met een richtprijs per stuk en de minimale afname (MOQ).

| Artikel | Beste goedkope optie (aanbeveling) | Richtprijs per stuk | Minimale afname (MOQ) | Link |
|---|---|---|---|---|
| Drinkwater 500 ml, 5 jaar houdbaar | **EU:** Seven Oceans (GC Rieber, Noorwegen) of Datrex, via groothandels in scheepvaart- en survivalartikelen. **Goedkoopst:** Zhenjiang Matchau (China), SOLAS-water. | EU: ~€ 1,50–2,20 [SCHATTING]<br>China: US$ 0,50–0,60 FOB [GEZIEN] | EU: per doos (30 of 64 stuks)<br>China: 1.000 stuks | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Drinking_Water.html) · [Viking Life](https://www.viking-life.com/products/additional-lsa/polar-survival/emergency-drinking-water-seven-oceans-05-ltr-30-pcscarton/) |
| Waterzuiveringstabletten | Aquatabs (Medentech, Ierland). Heeft een EU-toelating als biocide. | ~€ 0,15 per tablet bij inkoop van een 50-pak [SNIPPET: winkelprijs € 7,50 per 50] | n.v.t. | [Rodastjärnan](https://rodastjarnan.com/en/water-purification/water-purification-tablets/aquatabs-water-purification-tablets-50-pcs-48901) |
| Waterfilter (rietje) | Rietje met ultrafiltratie uit China, gemaakt onder eigen merk (OEM). | US$ 2,38–3,86 [SNIPPET] | 100–500 stuks | [china.org.ru-mirror](https://china.org.ru/product/1600789783160) |
| Noodrantsoen (reep) | **Seven Oceans 500 g** (9 repen, ~2.430 kcal, 5 jaar houdbaar). | € 5,50 incl. btw, winkelprijs [GEZIEN]<br>groothandel ~€ 3,50–4,00 [SCHATTING] | per doos | [Birlin-Mühle](https://shop.birlin-muehle.de/am/oxid-oxid-9/7008415.html) |
| Noodrantsoen 3600 kcal | Datrex 3600 (VS, gekeurd door de Amerikaanse kustwacht en volgens SOLAS). | US$ 13,95–14,99 winkelprijs; doos van 20 stuks à US$ 169,95 (≈ US$ 8,50 per stuk) [SNIPPET] | 20 stuks | [Amnautical](https://www.amnautical.com/products/datrex-emergency-food-ration-3600-kcal-20-pack-case-dx3600f) |
| Gevriesdroogde maaltijd | Pro Ration via Urban Survival (NL). Alternatieven: Adventure Food (Nederlands merk) en Travellunch (Duitsland). | € 11,50–11,95 winkelprijs [GEZIEN]<br>groothandel ~€ 6–7 [SCHATTING] | op aanvraag | [Urban Survival](https://www.urbansurvival.nl/en/brands/pro-ration/?mode=list) |
| Noodradio (slinger, zonnepaneel, powerbank, lamp) | **Shenzhen HXY / Phoenix / Ningbo Yichen (China)**, met jouw eigen merk erop (private label). | US$ 7,50–9,00 FOB [GEZIEN]<br>landed ~€ 8,50–10,50 [SCHATTING] | 500–1.000 stuks | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Hand_Crank_Radio.html) |
| Hoofdlamp (AAA-batterijen) | Action/Grundig (als prijsvergelijking), of een Chinese fabriek. | € 2,95 incl. [GEZIEN]<br>China: US$ 3,15–3,20 FOB [GEZIEN] | China: 1.000 stuks | [Action](https://www.action.com/nl-nl/search/?q=hoofdlamp) |
| Batterijen AA/AAA | **Varta Industrial Pro** (7–10 jaar houdbaar) via 123inkt, RS of Cebeo. | € 0,455 per stuk excl. [SNIPPET]<br>Action A-Force € 0,15 incl. [GEZIEN] | 10 stuks | [123inkt](https://www.123inkt.nl/Varta-Industrial-Pro-AA-LR06-MN1500-Alkaline-Batterij-10-stuks-i115879.html) |
| Powerbank | Zit al in de noodradio. Een losse powerbank van 10.000 mAh uit China is optioneel. | ~US$ 3–6 FOB [SCHATTING] | 500+ stuks | Geen link. Zie §3.4 (radio's met ingebouwde powerbank) en §3.5 (losse powerbank). |
| Waxinelichtjes | Theelichten van Action. | € 0,03 per stuk incl. (100 stuks € 2,79) [GEZIEN] | geen | [Action](https://www.action.com/nl-nl/search/?q=waxinelichtjes) |
| Lucifers / aansteker | Action (lucifers € 0,99, gasaansteker € 0,82). | [GEZIEN] | geen | [Action](https://www.action.com/nl-nl/search/?q=stormaansteker) |
| EHBO-set (compact) | **Hidalgo (NL, relatiegeschenken, logo mogelijk)**, 10–15-delig. | vanaf € 1,29–2,05 [GEZIEN] | ~25 stuks | [Hidalgo](https://hidalgo.nl/product-category/4719-promotionele-artikelen/4722-gezondheid/4803-ehbo-kits/page/2) |
| Nooddeken (in het Duits: Rettungsdecke) | **Wellmien (China)** of **Yiwu Hengrui (China)**. | US$ 0,20–0,28 FOB [GEZIEN]<br>CN¥ 1,00 = ~€ 0,13 EXW [GEZIEN] | 5.000 stuks (Wellmien) of 1.000 stuks (Yiwu Hengrui) | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Blanket.html) · [Yiwugo](https://en.yiwugo.com/product/detail/970510342.html) |
| Brander (Esbit-type, opvouwbaar) | Opvouwbare zakbrander uit China, plus Esbit-brandstoftabletten uit de EU. | brander US$ 4,41–5,50 [GEZIEN]<br>Esbit 12×14 g € 4,95 winkelprijs [SNIPPET] | 1+ | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Solid_Fuel_Stove.html) |
| Fluitje | Shenzhen Dongqiyuan (DICDE, China). | US$ 0,08–0,34 [GEZIEN] | 100–500 stuks | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Survival_Whistle.html) |
| Multitool | Jiangsu Smile Tools (China). | US$ 3,25–3,80 [GEZIEN] | 240 stuks | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Multi_Tool_Pliers.html) |
| Ducttape | Action. | € 1,47 incl. per 25 m [GEZIEN] | geen | [Action](https://www.action.com/nl-nl/search/?q=duct%20tape) |
| Vuilniszakken | Action (Formidi/Dumil). | € 0,06–0,11 per stuk incl. [GEZIEN] | geen | [Action](https://www.action.com/nl-nl/search/?q=vuilniszakken) |
| Handgel, vochtige doekjes, toiletpapier | Action, of Makro of Hanos (daar heb je een zakelijk account nodig). | ~€ 0,30–0,80 per artikel [SCHATTING] | geen | Geen link. |
| Noodtoilet (zakken met gel) | Wellmien (China): zakken voor urine en zakken met gel. | US$ 0,14–0,30 [GEZIEN] | 10.000–30.000 stuks | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Toilet_Bag.html) |
| Rugzak met eigen bedrukking | Quanzhou Wuzhou Minstarbags of Xiamen Heanoo (China). | US$ 6,99–8,80 FOB [GEZIEN] | 500 stuks | [Made-in-China](https://www.made-in-china.com/products-search/hot-china-products/Survival_Backpack.html) |

**Geschatte inkoopprijs per basispakket (1 persoon, 72 uur, excl. btw, landed):**

| Variant | Prijs |
|---|---|
| Budget | **~€ 35** |
| Aanbevolen basis | **~€ 53** met bedrukte doos, **~€ 59** met rugzak met logo (bandbreedte € 45–65) |
| Luxe | **~€ 85** |

De berekening per onderdeel staat in §4 (Calculatie basispakket).

---

## 2. Belangrijkste bevindingen

1. **Koop apparaten in China, verbruiksartikelen in Nederland, en voedsel, water, EHBO en zuiveringstabletten bij Europese merken.**
   - Radio, nooddeken, fluitje, multitool, rugzak en noodtoiletzakken zijn via Made-in-China en Alibaba 50–90 % goedkoper dan bij een Europese groothandel. Als je zelf importeert, ben je wel zelf verantwoordelijk voor de CE-, GPSR-, WEEE- en batterijregels (zie §5).
   - Voedsel en water uit China zijn goedkoop (US$ 0,40–0,60). Maar voedsel in de EU invoeren betekent regels van de NVWA en Nederlandse etiketten. Voor een beginnende webshop is dat onverstandig.
2. **Action is voor kleine aantallen vaak goedkoper dan een groothandel.**
   - Voorbeelden: batterijen € 0,15 per stuk, theelichten € 0,03 per stuk, vuilniszakken € 0,06 per stuk, hoofdlamp € 2,95, en zelfs een 4-in-1 noodradio met 4.000 mAh voor **€ 9,95 incl.** [GEZIEN](https://www.action.com/nl-nl/p/3222519/4-in-1-noodradio-met-zaklamp-en-powerbank/).
   - Action is daarmee ook je concurrent: een consument kan bij Action zelf een basispakket samenstellen voor ~€ 40. Je onderscheidt je dus niet met de laagste prijs, maar met houdbaarheid (5 jaar water en voedsel, Varta Industrial-batterijen), compleetheid, gekeurde producten en gemak.
3. **Water is het duurste en zwaarste onderdeel.**
   - Het advies is 3 liter per persoon per dag. Voor 72 uur is dat 9 liter (ongeveer 9 kg). In noodwaterzakjes kost dat al € 15–25 inkoop.
   - Advies: doe 1,5–3 liter noodwater in het pakket, plus Aquatabs of een waterfilter. Leg de klant uit dat hij zelf flessenwater bewaart, of een waterzak vult met kraanwater. Noodrantsoen.nl verkoopt hiervoor een waterzak van 18 liter [SNIPPET](https://www.kruidvat.nl/noodrantsoennl-18-liter-waterzak/p/mp-00033519).
4. **Er is geen Nederlandse leverancier gevonden die complete noodpakketten rechtstreeks naar jouw klanten verstuurt (dropshipping).**
   - Er zijn wel groothandels voor bedrijven (Van Os/Fosco, military.eu, Highlander-trade) en online groothandelsmarktplaatsen (Ankorstore, Faire).
   - Echte dropshipping met een koppeling (API) biedt vooral BigBuy (Spanje), en dan alleen voor losse artikelen zoals EHBO-sets.
   - Noodrantsoen.nl levert aan bedrijven pallets met complete pakketten. De prijzen zijn alleen "op aanvraag", en het bedrijf is ook een directe concurrent.
5. **Noodradio: kies FM (eventueel ook DAB+), geen NOAA/WB-band.** NOAA is een Amerikaanse weerzender en heeft in Nederland geen nut. Toch adverteren veel Chinese aanbieders er juist mee. Laat in je bestelling "FM 87,5–108 MHz" opnemen en vraag een CE/RED-conformiteitsverklaring.

---

## 3. Details per artikel

### 3.1 Drinkwater (5+ jaar houdbaar)

| Leverancier | Product | Prijs | MOQ | Levertijd | Zakelijk / dropshipping | Betrouwbaarheid |
|---|---|---|---|---|---|---|
| **Zhenjiang Matchau Marine Equipment (China)** | 500 ml SOLAS-noodwater voor reddingsvlotten | US$ 0,50–0,60 FOB [GEZIEN] | 1.000 stuks | ~30–45 dagen productie plus 5–6 weken over zee [SCHATTING] | Via Made-in-China; je hebt een offerte nodig. | Middel. Beoordeling 5,0. Maar dit is voedselimport naar de EU: je hebt de NVWA, een Nederlands etiket en een laboratoriumonderzoek op verontreinigingen (contaminantenanalyse) nodig. **Niet aanbevolen voor de start.** [link](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Drinking_Water.html) |
| **Zhenjiang Nebula Marine (China)** | 500 ml of 4×125 ml SOLAS-water | US$ 0,50–1,00 FOB [GEZIEN] | 2.000 zakjes | Zelfde als Matchau. | Via Made-in-China. | Middel, met dezelfde kanttekening als Matchau. |
| **Seven Oceans (GC Rieber, Noorwegen)** via groothandels in scheepvaartartikelen (Viking Life, Ocean Safety) | 500 ml, 30 stuks per doos, SOLAS/DNV-gekeurd, 5 jaar houdbaar | winkelprijs £ 3,59 per 500 ml [SNIPPET](https://seamarknunn.com/products/ocean-safety-seven-oceans-sos-emergency-drinking-water-ration-500ml-med-approved)<br>groothandel ~€ 1,80–2,20 [SCHATTING] | doos van 30 stuks | Voorraad in de EU. | Zakelijk via distributeurs voor de scheepvaart. Het merk verkoopt via partners in 5 landen [SNIPPET](https://www.shipserv.com/brand/seven-oceans/2503). | **Hoog**: Europees merk, gekeurd voor de scheepvaart. |
| **Datrex (VS)** | Zakjes van 125 ml, 64 stuks per doos, 5 jaar houdbaar, USCG-gekeurd | US$ 33–42 per 64 stuks (≈ US$ 0,52–0,65 per 125 ml) [SNIPPET](https://www.rothco.com/product/datrex-emergency-water-64-case). Op eBay.de ca. € 47,79 per 64 stuks (advertentie die al was afgelopen). | doos van 64 | Import uit de VS, of via een Europese wederverkoper. | Zakelijk via onder andere Rothco en GovEts. | Hoog (het product zelf). Import uit de VS geeft extra kosten. |
| **Urban Survival (NL)** | Pro Ration Emergency Water 330 ml; Emergency Water Box met 47 zakjes | € 3,29 per 330 ml; € 149 per 47 stuks [GEZIEN] | geen | Voorraad in Nederland. | Winkelverkoop. Groothandelsprijs op aanvraag via telefoon of e-mail. | Hoog, maar dit is een winkelprijs. |
| **Noodrantsoen.nl (NL, zakelijk)** | Water "50 jaar houdbaar" in dozen van 8 liter; pallet van 72 dozen = 576 liter | prijs op aanvraag [GEZIEN](https://www.noodrantsoen.nl/zakelijk-organisaties/) | 45 dozen | Offerte binnen 24 uur (volgens de site). | Zakelijk: ja. Verkoop onder jouw eigen merk (private label) wordt niet genoemd. | Hoog, maar het is een concurrent. |
| **Glockengold "Krisenvorratswasser" (Duitsland)** | Pak van 1 liter (SIG-Combibloc), 60 maanden houdbaar bij 5–20 °C; pallet van 768 liter | ~€ 2,16 per liter (winkelprijs, uit een zoekresultaat). Op shop-apotheke.at "niet leverbaar" [GEZIEN](https://www.shop-apotheke.at/ernaehrung/upmE2FDYR/stilles-krisenvorratswasser.htm) | pallet | Onbekend. | De fabrikant is een sappenproducent: benader hem rechtstreeks. | Middel-hoog. Een pak is zwaarder, maar per liter goedkoper. |

**Aanbeveling:** begin met Seven Oceans of Datrex via een Europese distributeur voor de scheepvaart (dozen van 30–64 stuks). Vraag later een offerte aan voor een pallet Glockengold-pakken. Die kun je verkopen als extra product: een "waterbox" die klanten erbij kunnen kopen.

### 3.2 Waterzuivering

| Leverancier | Product | Prijs | MOQ | Opmerking |
|---|---|---|---|---|
| **Medentech (Ierland) – Aquatabs** via groothandel | 50 tabletten van 8,5 mg NaDCC (een chloorverbinding; 1 tablet per liter water) | € 7,50 per 50 (Rodastjärnan) [SNIPPET]; € 11,95 per 50 (Prisma, Finland) [SNIPPET] | geen | Dit is een biocide (productsoort PT5). **Een Europees merk met toelating is verplicht** (zie §5: in Nederland mag je alleen tabletten verkopen met een toelating of melding bij het Ctgb). Groothandelsprijs ~€ 0,10–0,15 per tablet [SCHATTING]. |
| **Katadyn Micropur** (Zwitserland/Duitsland) | Micropur Forte/Classic | niet onderzocht | geen | Alternatief. Wordt in Nederland verkocht via groothandels in outdoorartikelen. |
| **Chinees filterrietje onder eigen merk (OEM)** (Filterwell, Diercon en anderen) | Ultrafiltratiemembraan (UF), poriën van 0,01 µm | US$ 2,38–3,86 [SNIPPET](https://china.org.ru/product/1600789783160) | 100–500 stuks | Vraag een testrapport (NSF P231 of vergelijkbaar). Een filter haalt geen virussen weg; combineer het dus met tabletten. |

### 3.3 Noodvoedsel

| Leverancier | Product | Prijs | MOQ | Houdbaarheid | Betrouwbaarheid |
|---|---|---|---|---|---|
| **Seven Oceans (GC Rieber)**: verkocht door Birlin-Mühle GmbH (Duitsland); ook via military.eu en militaria.pl | Standard Emergency Ration 500 g = 9 repen × 270 kcal ≈ 2.430 kcal | **€ 5,50 incl.** (€ 11 per kg) [GEZIEN](https://shop.birlin-muehle.de/am/oxid-oxid-9/7008415.html) | Per stuk (winkelprijs); groothandelsprijs op aanvraag. | 5 jaar | **Hoog** (SOLAS-standaard, Europese producent). Beste prijs-kwaliteitverhouding die gevonden is. |
| **Datrex 3600 (VS)** | 18 repen × 200 kcal = 3.600 kcal | US$ 13,95 per stuk; doos van 20 = US$ 169,95 [SNIPPET](https://www.amnautical.com/products/datrex-emergency-food-ration-3600-kcal-20-pack-case-dx3600f) | 20 | 5 jaar (USCG-gekeurd) | Hoog. Je hebt een distributeur nodig om het in de EU in te voeren. |
| **SOS Food Lab / 72HOURS (VS/Canada)** | 3600 kcal, 9 × 400 kcal | doos van 20 via 72hours.ca [SNIPPET] | 20 | 5 jaar | Hoog. Geen Europese distributeur gevonden. |
| **Katadyn/Trek'n Eat NRG-5 / NRG-M (Duitsland)** | NRG-M 250 g (1.150 kcal; de pagina spreekt zichzelf tegen) | € 7,90 [GEZIEN](https://rodastjarnan.com/en/tents-and-cooking/meals-and-snacks/nrg-m-emergency-ration-46138) (uitverkocht) | onbekend | Lang (de pagina noemt 2032 of 2045). | Goed merk, maar duurder per kcal. |
| **Convar (EPa-rantsoenen, Duitsland)** | 72-uursrantsoenen of dagrantsoenen | niet gevonden | onbekend | onbekend | Zakelijk via CONVAR Europe GmbH, Pirmasens [SNIPPET](https://www.darkbull.eu/en/convar-72-stunden-notvorrat-eu-empfehlung.html). |
| **Qinhuangdao Ocean Food (China)** | 125 g "high energy bar" (BDH) | US$ 0,39–0,55 [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Food_Ration.html) | 108 stuks | De fabrikant claimt tot 20 jaar. | **Laag voor gebruik in de EU**: voedselimport, etikettering en voedselveiligheid zijn dan jouw risico. Beoordeling 3,0. |
| **Gevriesdroogd: Pro Ration via Urban Survival (NL)** | Maaltijden voor 1 persoon | € 11,50–11,95; Emergency Pack Menu € 36,90 [GEZIEN](https://www.urbansurvival.nl/en/brands/pro-ration/?mode=list) | onbekend | Tot 15 jaar (volgens de site). | Hoog. Groothandelsprijs via contact. |
| **Gevriesdroogd: Adventure Food (NL) / Travellunch (Duitsland, Simpert Reiter)** | Maaltijden | Travellunch € 8,59 per 125 g, winkelprijs [SNIPPET]; Adventure Food 48 maanden houdbaar [SNIPPET] | onbekend | 3–5 jaar | Hoog. De voorwaarden voor wederverkopers zijn niet openbaar. |

**Aanbeveling:** 2× Seven Oceans 500 g (~4.860 kcal) per 72-uurspakket is goedkoper dan 1× Datrex 3600 en levert meer kcal. Gevriesdroogde maaltijden zijn alleen zinvol in een luxe pakket met een brander om water te koken.

### 3.4 Noodradio (batterij, slinger, zonnepaneel, powerbank, zaklamp)

| Leverancier | Model | Prijs | MOQ | Levertijd | Betrouwbaarheid |
|---|---|---|---|---|---|
| **Shenzhen Phoenix Science Technology (China)** | AM/FM/WB (WB = Amerikaanse weerband), zonnepaneel en slinger, powerbank | US$ 7,50–8,00 FOB [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Hand_Crank_Radio.html) | 1.000 stuks | ~30–45 dagen [SCHATTING] | Middel-hoog. Heeft ook modellen met DAB+ voor US$ 25,50–27,85 (MOQ 3.000). Interessant voor Nederland. |
| **Shenzhen HXY Industrial (China)** | Radio met slinger en zonnepaneel, AM/FM, accu van 2.000 mAh, lamp | US$ 9,00 FOB [GEZIEN] | 500 sets | Zelfde als Phoenix. | Middel (beoordeling 3,0). |
| **Ningbo Yichen Electric (China)** | Opwindbare FM-radio met LED-lamp (geen powerbank) | US$ 3,50–5,99 FOB [GEZIEN] | 2.000 stuks | Zelfde als Phoenix. | Middel-hoog (beoordeling 5,0). Goedkoopste optie, maar zonder telefoonlader. |
| **Huanyu Electronics (China)** | Radio met slinger en zonnepaneel, accu van 2.000 mAh, powerbank | US$ 8,88–11,50 [GEZIEN] | **50 stuks** | onbekend | Goed voor een proefserie. |
| **Componex (via Global Sources)** | K-F03-0929, 2.600 mAh, CE/RoHS | US$ 12–18 FOB [SNIPPET](https://www.globalsources.com/knowledge/hand-crank-flashlight-with-fm-radio/) | 3.000 | 30–45 dagen | Middel-hoog. |
| **Lenco Benelux (NL, Kerkrade)** | MCR-113BK: slingerradio met lamp en powerbank | **€ 34,50 excl. btw** bij Bruneau (België, zakelijk) [SNIPPET](https://www.bruneau.be/en/product/emergency-radio-lenco-mcr-113bk/8503036) | 1 | 1–2 dagen | Hoog (Europees merk; CE en WEEE zijn geregeld). Duur. |
| **Action (ter vergelijking)** | 4-in-1 noodradio, 4.000 mAh, FM | **€ 9,95 incl.** (= € 8,22 excl.) [GEZIEN](https://www.action.com/nl-nl/p/3222519/4-in-1-noodradio-met-zaklamp-en-powerbank/) | geen | onbekend | Hoog (CE via Action). Laat zien wat de laagste prijs op de markt is. |

**Aanbeveling:** bestel eerst een proefserie van 50 stuks bij Huanyu, of 500 stuks bij HXY of Phoenix met je eigen logo. Stel in de offerteaanvraag deze eisen:
- FM 87,5–108 MHz (geen NOAA-weerband);
- een CE-conformiteitsverklaring volgens de RED, plus testrapporten EN 300 440/EN 301 489/EN 62368;
- een UN38.3-testrapport voor de accu;
- een Nederlandse handleiding.

### 3.5 Zaklampen, hoofdlampen, batterijen, powerbanks

| Leverancier | Product | Prijs | MOQ | Opmerking |
|---|---|---|---|---|
| **Action (Grundig)** | LED-hoofdlamp 200 lumen (op batterijen) | € 2,95 incl. [GEZIEN](https://www.action.com/nl-nl/search/?q=hoofdlamp) | geen | Bij kleine aantallen goedkoper dan een landed prijs uit China. |
| **Ninghai Sohot Electrical (China)** | LED-hoofdlamp met rood licht en SOS-stand | US$ 3,15–3,20 FOB [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Headlamp.html) | 1.000 | Kan met jouw eigen merk (private label). |
| **Market Union Co. (China)** | Mini-knijpzaklamp of slingerzaklamp, met zonnepaneel | US$ 0,50 FOB [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Hand_Crank_Flashlight.html) | 500 | Lamp die zonder batterij werkt. Goed als extra. |
| **Varta Industrial Pro AA (Duitsland)** via 123inkt (NL) | Pak van 10 | € 4,55 excl. = € 0,455 per stuk [SNIPPET](https://www.123inkt.nl/Varta-Industrial-Pro-AA-LR06-MN1500-Alkaline-Batterij-10-stuks-i115879.html) | 10 | Lang houdbaar. Bij RS Components: € 9,05 excl. per 10 [SNIPPET](https://nl.rs-online.com/web/p/aa-batteries/8038429). Cebeo (België) toont prijzen pas na inloggen. |
| **Action (A-Force/Varta/Philips)** | AA/AAA | € 0,15 (A-Force), € 0,20 (Varta), € 0,28 (Varta alkaline, 18-pak) incl. [GEZIEN](https://www.action.com/nl-nl/search/?q=batterijen%20AA) | geen | Goedkoopst. Controleer de houdbaarheidsdatum op de verpakking. |
| **Duracell Procell** (Europese groothandel, bijvoorbeeld Bürklin) | AA in grootverpakking | ~€ 0,50–0,68 per stuk [SNIPPET] | 10 | Professionele grootverpakking. |
| Powerbank (los) | 10.000 mAh, Chinees, onder eigen merk (OEM) | US$ 3–6 [SCHATTING] | 500+ | Overbodig als de radio al een powerbank heeft. Een Li-ion-accu loopt leeg als hij lang ligt. Adviseer de klant hem elk half jaar op te laden. |

### 3.6 Kaarsen, lucifers, aanstekers

| Leverancier | Product | Prijs | MOQ | Opmerking |
|---|---|---|---|---|
| **Action** | Theelichten wit, 100 stuks (~4 branduren) | € 2,79 = € 0,03 per stuk incl. [GEZIEN](https://www.action.com/nl-nl/search/?q=waxinelichtjes) | geen | Voor 8 branduren: Bolsius 8 uur (AH/Kruidvat), ca. € 0,15 per stuk winkelprijs [SNIPPET]. |
| **Action** | Lucifers € 0,99; gasaansteker € 0,82; BIC 2 stuks € 1,79 | [GEZIEN](https://www.action.com/nl-nl/search/?q=stormaansteker) | geen | Een echte stormaansteker is niet gevonden bij Action. |
| **Aoyin Xingtang Candle (China)** | Noodkaarsen (staafkaarsen) | US$ 0,02–0,15 [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Candle.html) | 1.000–15.000 | Niet de moeite waard. Action is goedkoper en voldoet aan de EU-regels. |
| Bolsius, Spaas (Europese fabrikanten) | Theelichten of noodkaars | op aanvraag | geen | Zakelijk rechtstreeks, of via Makro/Hanos. |
| Stormaansteker / stormlucifers | Bijvoorbeeld UCO Stormproof Matches, BIC | niet onderzocht | geen | **Alleen aanstekers die aan de EU-regels voldoen** (zie §5: kinderveiligheid volgens EU-besluit 2006/502/EG en EN ISO 9994). Niet uit China importeren. |

### 3.7 EHBO-set

| Leverancier | Product | Prijs | MOQ | Levertijd | Opmerking |
|---|---|---|---|---|---|
| **Hidalgo (NL, relatiegeschenken)** | EHBO-set Diana 10-delig € 1,29; Amina 15-delig € 2,05; Kairo-tas 17-delig € 2,31; Tiffany 16/17-delig € 2,87 | "vanaf"-prijzen [GEZIEN](https://hidalgo.nl/product-category/4719-promotionele-artikelen/4722-gezondheid/4803-ehbo-kits/page/2) | Het filter op de site staat op 25 stuks. | Onbedrukt 1–3 werkdagen; bedrukt 3–14 werkdagen. | **Aanbevolen voor de start**: Nederlandse leverancier, logo mogelijk. Er staat niet bij of de prijzen excl. btw zijn. Vraag de CE-documentatie van de inhoud op. |
| **PLANET (Anhui) International (China)** | Mini-EHBO-set voor op reis, "CE/ISO/FDA" | US$ 0,61–0,64 [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Mini_First_Aid_Kit.html) | 5.000 | onbekend | Goedkoopst. Controleer of de CE-claim klopt volgens de MDR. |
| **Tangshan Quark (China)** | Mini-EHBO-set | US$ 0,85–0,97 [GEZIEN] | 200 | onbekend | Lage minimale afname. |
| **Hangzhou Tuopusi Medical (China)** | Mini-set met "MDR CE" | US$ 3,68–3,85 [GEZIEN] | 500 | onbekend | Noemt de MDR uitdrukkelijk. |
| **Action (ter vergelijking)** | Auto-EHBO-tas, 41-delig | € 3,99 incl. [GEZIEN](https://www.action.com/nl-nl/search/?q=ehbo) | geen | onbekend | Laagste prijs op de markt. |
| **BigBuy (Spanje, dropshipping)** | Onder andere Michelin EHBO-set, 44-delig | prijs pas na inloggen [SNIPPET](https://bigbuy.eu/en/fist-aid-kit-michelin-9531-44-pieces_807382.html) | 1 | 24–72 uur | Dropshipping met een koppeling (API of productfeed). |
| **Ankorstore – FavorAid** | Reisset 110-delig, met nooddeken en tourniquet (knelverband) | minimum € 100 per merk [SNIPPET](https://www.ankorstore.com/brand/favoraid-50069) | € 100 | 3–5 dagen | Online groothandelsmarktplaats. |

### 3.8 Nooddeken (Rettungsdecke)

| Leverancier | Prijs | MOQ | Opmerking |
|---|---|---|---|
| **Hangzhou Tuopusi Medical (China)** | US$ 0,155 [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Blanket.html) | 10.000 | Goud/zilver mylar (dunne, glimmende folie). |
| **Wellmien Healthcare (Suzhou, China)** | US$ 0,20–0,28, als relatiegeschenk (bedrukking mogelijk) [GEZIEN] | 5.000 | Beoordeling 5,0. |
| **WuHan LanYuan Protective (China)** | US$ 0,17–0,42 [GEZIEN] | **1** | Goed voor proefexemplaren. |
| **Yiwu Hengrui Outdoor (China, via Yiwugo)** | 140×210 zilver CN¥ 1,00; 160×210 goud/zilver CN¥ 1,80, EXW [GEZIEN](https://en.yiwugo.com/product/detail/970510342.html) | 1.000 | Bedrukking wordt niet genoemd. |
| **EU: FAP / Medi-Inn / Leina / Holthaus** | € 0,85–1,17 per stuk in een pak van 100 (Shop Apotheke); MBS € 1,25–1,29 per stuk [SNIPPET](https://www.mbs-medizintechnik.com/TAC-MED/Waermeerhalt/Waermedecke/) | 100 | Vaak met CE als medisch hulpmiddel klasse I. |

### 3.9 Brander (kooktoestel zonder gas of stroom)

| Leverancier | Product | Prijs | MOQ | Opmerking |
|---|---|---|---|---|
| **Shenzhen Voda Tech (China)** | Opvouwbare zakbrander voor vaste brandstof | US$ 4,41–5,50 [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Solid_Fuel_Stove.html) | 1 | Namaak van de Esbit-brander. Koop de brandstof apart in de EU. |
| **Esbit Compagnie GmbH (Duitsland, Hamburg)** | Taschenkocher (zakbrander) plus tabletten; tabletten 12×14 g | € 4,95 winkelprijs (Fritz Berger) [SNIPPET](https://www.fritz-berger.de/artikel/esbit-trockenbrennstofftabletten-12-x-14g-fuer-taschenkocher-14422) | geen | Zakelijk rechtstreeks of via distributeurs van outdoorartikelen. **Gevaarlijke stof (brandbare vaste stof)**: zie §5 over verzending; veel vervoerders accepteren dit niet of alleen met een speciaal contract. |
| Mil-Tec (Sturm, Duitsland) via military.eu (zakelijk) | Hexabrander plus tabletten | Prijzen in het zakelijke klantportaal, na registratie [SNIPPET](https://military.eu/en/wholesale) | onbekend | Officiële Mil-Tec-distributeur, magazijn in Polen. |
| Brander met gascartouche | onbekend | onbekend | onbekend | **Afgeraden** voor verzending vanuit een webshop: valt onder de ADR-regels voor gevaarlijke stoffen, en PostNL accepteert het maar beperkt. |

### 3.10 Fluitje, multitool, ducttape, vuilniszakken, hygiëne, noodtoilet

| Artikel | Leverancier | Prijs | MOQ | Bron |
|---|---|---|---|---|
| Fluitje 120 dB met koord | Shenzhen Dongqiyuan (DICDE, China) | US$ 0,08–0,34 (logo mogelijk) | 100–500 | [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Survival_Whistle.html) |
| Fluitje | GLORIOUS PROMO (China) | US$ 0,20–0,30 (roestvrij staal, dubbele buis) | 100 | [GEZIEN] |
| Multitool met tang | Jiangsu Smile Tools (China) | US$ 3,25–3,80 | 240 | [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Multi_Tool_Pliers.html) |
| Multitool (sleutelhanger) | Jiangsu Smile Tools (China) | US$ 0,91–1,06 | 240 | [GEZIEN] |
| Multitool (betere kwaliteit) | Yangjiang Strongtool (China) | US$ 5,69–5,99 | 1.000 | [GEZIEN] |
| Multitool 16-in-1 | Leverancier op Global Sources | US$ 7,99–9,20, levertijd 25–35 dagen | 500 | [SNIPPET](https://www.globalsources.com/Multitool/multi-tools-1211577528p.htm) |
| Ducttape 50 mm × 25 m | Action | € 1,47 incl. | geen | [GEZIEN](https://www.action.com/nl-nl/search/?q=duct%20tape) |
| Vuilniszakken 60 L | Action (Formidi, 20 stuks € 1,18) | € 0,06 per stuk incl. | geen | [GEZIEN](https://www.action.com/nl-nl/search/?q=vuilniszakken) |
| Handgel, vochtige doekjes, toiletpapier | Action, Makro, Hanos, Sligro (account met KvK-nummer nodig) | ~€ 0,30–0,80 per artikel | geen | [SCHATTING] (niet per artikel gecontroleerd) |
| Noodtoilet: zakjes voor urine en met gel | Wellmien (China) | US$ 0,14–0,30 | 10.000–30.000 | [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Emergency_Toilet_Bag.html) |
| Noodtoilet: zakjes voor urine en met gel | Ningbo Multi Channel (China) | US$ 0,27–0,85 | 5.000 | [GEZIEN] |
| Noodtoilet: toiletzakken met absorberend kussen (EU) | Vetro (Roemenië, winkel) | € 14,72 per 20 stuks (≈ € 0,74 per stuk) | geen | [SNIPPET](https://www.vetro.ro/en/toilet-bowl-bag-with-absorbent-pad-20-pieces) |
| Noodtoilet: toiletzakken met absorberend kussen (EU) | Aidapt VS216CL (50 zakken plus kussens) | prijs niet gevonden | geen | [Kruidvat](https://www.kruidvat.nl/aidapt-vs216cl-zakken-voor-toiletemmers/p/mp-00019096) |

### 3.11 Verpakking: rugzak of doos met eigen bedrukking

| Leverancier | Product | Prijs | MOQ | Opmerking |
|---|---|---|---|---|
| **Quanzhou Wuzhou Minstarbags (China)** | "Ultimate outdoor survival backpack" | US$ 7,40–8,80 FOB [GEZIEN](https://www.made-in-china.com/products-search/hot-china-products/Survival_Backpack.html) | 500 | Logo mogelijk; prijs via offerte. |
| **Xiamen Heanoo Industry & Trade (China)** | Waterafstotende rugzak | US$ 6,99–8,99 FOB [GEZIEN] | 500 | Ook in camouflagekleur, voor US$ 8,80–10,60. |
| **Guangzhou Mertto Sports (China)** | "Customized tactical survival backpack" | US$ 5,88 [GEZIEN] | **5** | Geschikt voor proefexemplaren. |
| **Dongguan Zunwin Outdoor (China)** | Rugzak met eigen logo | US$ 15,90–16,80 [GEZIEN] | 100 | Lagere minimale afname, hogere prijs. |
| **Sunny Medical Equipment (China)** | "Earthquake survival kit backpack" (leeg of gevuld) | US$ 5,00–15,00 [GEZIEN] | 100 | Kan mogelijk ook gevulde rugzakken leveren. |
| **Made-in-China: noodtas met logo** | Eenvoudige tas met logo | US$ 2,3–3 FOB [SNIPPET](https://m.made-in-china.com/hot-china-products/Emergency_Bag.html) | 500 | Goedkoopste optie. |
| **Hidalgo / Nederlandse drukkers** (bijvoorbeeld Hidalgo, Helloprint) | Rugzak of tas met logo, of een bedrukte doos | Niet onderzocht. Een bedrukte doos kost naar schatting ~€ 1,50–3 [SCHATTING]. | 25–100 | Snelle levering in Nederland. |

Levertijd uit China: productie ~25–45 dagen, plus zeevracht ~35–45 dagen naar Rotterdam. Met luchtvracht ~7–10 dagen [SCHATTING].

---

## 4. Calculatie basispakket (1 persoon, 72 uur)

Alle bedragen zijn excl. btw. Chinese artikelen zijn gerekend als *landed* (FOB + ~20 %). Het gaat om de inkoopprijs per stuk bij 500–1.000 pakketten.

| # | Onderdeel | Budget | **Aanbevolen basis** | Bron en status |
|---|---|---|---|---|
| 1 | Noodwater 3 L (6 × 500 ml) | € 3,60 (Chinees SOLAS-water) | **€ 10,80** (Europees merk à ~€ 1,80) | [GEZIEN] China / [SCHATTING] EU |
| 2 | Aquatabs (≈ 20 tabletten) | € 2,00 | € 2,00 | [SCHATTING] op basis van € 7,50 per 50 |
| 3 | Noodrantsoen 2 × Seven Oceans 500 g (~4.860 kcal) | € 7,00 | € 7,50 | [GEZIEN] winkelprijs € 5,50 incl. → [SCHATTING] groothandel |
| 4 | Noodradio met zonnepaneel, slinger, 2.000 mAh en lamp (FM) | € 9,50 | € 10,00 | [GEZIEN] US$ 7,50–9 FOB |
| 5 | Hoofdlamp AAA | € 2,45 | € 3,00 | [GEZIEN] Action / China |
| 6 | 8 batterijen AA/AAA | € 1,20 (Action) | € 3,60 (Varta Industrial) | [GEZIEN] / [SNIPPET] |
| 7 | 10 theelichten + lucifers + aansteker | € 1,00 | € 1,50 | [GEZIEN] Action |
| 8 | EHBO-set compact | € 1,70 | € 2,50 | [GEZIEN] Hidalgo / China |
| 9 | 2 nooddekens | € 0,30 | € 0,60 | [GEZIEN] China |
| 10 | Fluitje | € 0,15 | € 0,30 | [GEZIEN] China |
| 11 | Multitool | € 1,20 (sleutelhanger) | € 3,50 | [GEZIEN] China |
| 12 | Ducttape (mini of 25 m) | € 0,80 | € 1,20 | [GEZIEN] Action |
| 13 | 3 vuilniszakken | € 0,20 | € 0,30 | [GEZIEN] Action |
| 14 | Handgel + vochtige doekjes | € 1,20 | € 1,50 | [SCHATTING] |
| 15 | Toiletpapier (1 rol, compact) | € 0,30 | € 0,30 | [SCHATTING] |
| 16 | Noodtoilet: 3 zakken met gel | € 0,60 | € 1,50 | [GEZIEN] China / [SNIPPET] EU |
| 17 | Verpakking | € 2,00 (bedrukte doos) | € 8,50 (rugzak met logo, China) | [SCHATTING] / [GEZIEN] |
| | **Totaal inkoop** | **≈ € 35** | **≈ € 59** | |

Nog niet meegerekend: orderverwerking (pick & pack, € 2–4), keurings- en testkosten (eenmalig), opslag en verzending.

Als je de rugzak vervangt door een bedrukte doos, komt de aanbevolen basis op **≈ € 53**.

**Luxe-opties** (samen ≈ +€ 25–30, totaal ~€ 85):
- brander + 12 Esbit-tabletten (€ 7–9)
- 2 gevriesdroogde maaltijden (€ 12–14)
- waterfilterrietje (€ 3–4)
- losse powerbank (€ 4–6)

**Wat de markt vraagt (verkoopprijzen):** Noodrantsoen.nl verkoopt een 3-daagse box voor € 99 en een noodpakket voor 1 persoon voor € 349 [GEZIEN](https://www.noodrantsoen.nl/). Action verkoopt de 4-in-1 noodradio voor € 9,95.

---

## 5. Keuringen en wettelijke regels (Nederland/EU)

Wie zelf uit China importeert, is volgens de wet **importeur of fabrikant**. Dan gelden de verplichtingen hieronder voor jou.

| Onderwerp | Wat moet je regelen |
|---|---|
| **GPSR (EU 2023/988, sinds 13-12-2024)** | Geldt voor alle consumentenproducten. Je moet de risico's beoordelen, en het product moet herleidbaar zijn: naam en adres van een verantwoordelijke in de EU op het product of de verpakking. Veiligheidsinformatie moet in het Nederlands. Dit geldt ook voor online verkoop. |
| **Noodradio** | CE volgens de Radio Equipment Directive 2014/53/EU (RED), plus RoHS. Vraag een conformiteitsverklaring (DoC) en testrapporten (EMC, veiligheid EN 62368-1, radio). Kies FM (en DAB+), niet NOAA. |
| **WEEE** | Radio's, lampen en powerbanks zijn elektrische apparaten. Je moet je in Nederland registreren als producent of importeur bij Stichting OPEN en bijdragen betalen. |
| **Batterijen (EU-Batterijverordening 2023/1542)** | Losse batterijen en ingebouwde accu's vallen onder de producentenverantwoordelijkheid: registratie en inzameling, in Nederland via Stichting OPEN. Voor Li-ion-accu's is een UN38.3-testrapport nodig om ze te mogen vervoeren. |
| **Voedsel (water en rantsoenen)** | Registratie bij de NVWA als levensmiddelenbedrijf (opslag en verkoop). Een Nederlands etiket volgens EU 1169/2011 (allergenen, houdbaarheidsdatum, partijnummer). Gebruik daarom Europese merken (Seven Oceans, Datrex via een Europese importeur) en **geen Chinees voedsel of water**. |
| **Waterzuiveringstabletten** | Dit zijn biociden (BPR 528/2012, productsoort 5). Alleen producten met een geldige toelating of melding voor Nederland (bij het Ctgb) mogen verkocht worden, bijvoorbeeld Aquatabs of Micropur. **Geen ongeteste Chinese tabletten.** |
| **EHBO-set** | Pleisters, verband en dergelijke zijn medische hulpmiddelen (MDR 2017/745, meestal klasse I met CE). Wie zelf een set samenstelt, maakt een "procedure pack" (MDR artikel 22) en moet daarvoor een verklaring opstellen. Er bestaat geen wettelijke norm voor de inhoud van een EHBO-set voor thuis. Als richtlijn kun je DIN 13164 (de norm voor auto-EHBO-sets) of de richtlijnen van het Oranje Kruis gebruiken. |
| **Nooddeken** | Verkoop je de deken als medisch hulpmiddel, dan heb je CE klasse I nodig. Anders valt hij onder de GPSR. |
| **Aanstekers** | Kinderveiligheid volgens EU-besluit 2006/502/EG en EN ISO 9994. Koop alleen merken die aan de EU-regels voldoen (BIC en dergelijke). |
| **Lucifers en kaarsen** | Lucifers: norm EN 1783. Kaarsen: veiligheidsetiket volgens EN 15494. |
| **Verzending van gevaarlijke stoffen** | Aanstekers (gas), Esbit- of hexatabletten (brandbare vaste stof), lucifers en lithiumbatterijen zijn gevaarlijke goederen. PostNL en DHL accepteren ze vaak niet, of alleen met een speciaal contract (Limited Quantities). **Gascartouches worden afgeraden.** Controleer de voorwaarden van je vervoerder voordat je vastlegt wat er in het pakket zit. |
| **Verpakking** | Registratie of melding bij Verpact voor verpakkingen die je in Nederland op de markt brengt. Boven een bepaalde drempel betaal je een afvalbeheersbijdrage. |
| **Houdbaarheid** | Houd de houdbaarheidsdatum bij van water (5 jaar), rantsoen (5 jaar), batterijen (Varta Industrial ~7–10 jaar) en EHBO-inhoud (steriel 3–5 jaar). Stuur klanten automatisch een herinnering om te vervangen. Dat kan ook extra verkoop opleveren. |

---

## 6. Groothandels en dropshipkanalen (overzicht)

| Kanaal | Soort bedrijf | Waarvoor bruikbaar | Bron |
|---|---|---|---|
| **Van Os Imports B.V. / Fosco Industries** (NL, Beesd) | Groothandel voor bedrijven in militaire en outdoorartikelen. Je registreert je als dealer met een btw-nummer. Tel. 0348-451219. | Nooddekens, vuurstarters, kompassen, survivalartikelen. Prijzen zie je pas na registratie. | [GEZIEN](https://www.vanosimports.com/foscoindustries) · [dealer](https://www.vanosimports.com/become-dealer) |
| **MILITARY.EU** (Polen) | Officiële distributeur van Mil-Tec. Zakelijk klantportaal, 24 uur per dag open. Meer dan 100.000 producten, magazijn in Polen. E-mail: b2b@military.eu | Mil-Tec, Esbit, Highlander, Seven Oceans, Trek'n Eat, Adventure Food. | [SNIPPET](https://military.eu/en/wholesale) (de pagina gaf foutcode 403 bij automatisch ophalen) |
| **Highlander Outdoor (VK, met een EU-vestiging in Ierland)** | Handelsportaal voor zakelijke klanten. Highlander EU Ltd zegt dat EU-klanten geen invoerrechten betalen ("no duties"). | Survivalsets, lampen, kookspullen. | [SNIPPET](https://images.nuernbergmesse.de/files/4fc09551-a668-ba92-1d3f-6a0ced3efdf1.pdf) |
| **Koopman International (Amsterdam)** | Importeur van non-food met meer dan 30.000 artikelen. Levert aan winkels. | Kaarsen, verlichting, huishoudartikelen. Showroom en zakelijke verkoop. | [SNIPPET](https://www.koopmanint.com/en/) |
| **Noodrantsoen.nl (Zwolle)** | Fabrikant en verkoper. Levert zakelijk pallets met water, rantsoenen en complete pakketten. | Prijzen op aanvraag. **Concurrent.** | [GEZIEN](https://www.noodrantsoen.nl/zakelijk-organisaties/) |
| **Urban Survival (NL)** | Winkel voor Pro Ration, noodwater en verwarmers. | Groothandelsprijs op aanvraag. | [GEZIEN](https://www.urbansurvival.nl/en/brands/pro-ration/?mode=list) |
| **Lenco Benelux (Kerkrade)** | Nederlands merk van noodradio's. | Voorwaarden voor dealers niet gevonden. | [SNIPPET](https://www.bruneau.be/en/product/emergency-radio-lenco-mcr-113bk/8503036) |
| **Hidalgo (NL)** | Relatiegeschenken met bedrukking. | EHBO-sets, tassen. | [GEZIEN](https://hidalgo.nl/product-category/4719-promotionele-artikelen/4722-gezondheid/4803-ehbo-kits/page/2) |
| **BigBuy (Spanje)** | Dropshipping met een koppeling (API of productfeed). | Losse EHBO-sets. Geen complete noodpakketten gevonden. | [SNIPPET](https://bigbuy.eu/en/fist-aid-kit-michelin-9531-44-pieces_807382.html) |
| **Ankorstore / Faire** | Online groothandelsmarktplaats (minimaal € 100 per merk). | FavorAid EHBO, Solar Brother, Highlander. | [SNIPPET](https://www.ankorstore.com/brand/favoraid-50069) |
| **Makro / Hanos / Sligro** | Groothandel waar je zelf afhaalt (account met KvK-nummer nodig). | Hygiëneartikelen, batterijen, kaarsen. | Prijzen niet openbaar. |
| **Bol.com / Amazon Business** | Noodoplossing. | Snel voorraad aanvullen. | Niet in detail onderzocht. |
| **Made-in-China / Alibaba / Yiwugo / Global Sources** | Online marktplaatsen voor Chinese fabrieken en handelshuizen. | Radio, dekens, fluitjes, multitools, rugzakken, toiletzakken. | [GEZIEN] (zie de tabellen in §3) |
