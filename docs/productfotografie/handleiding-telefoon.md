# Handleiding: productfoto's met je telefoon

## Wat moet de eigenaar doen?
1. Zoek een tafel naast een groot raam. Leg wit papier of karton neer en zet een wit stuk karton aan de andere kant van het product.
2. Maak elke foto 3 keer, kies de scherpste en zet de achtergrond bij op wit (gratis app, zie hieronder).
3. Sla op als `<product-id>.jpg` in `web/public/products/`, haal het oude bestand weg en doe een nieuwe build. De stappen staan onderaan.

## Wat heb je nodig
- Telefoon (alle recente modellen zijn goed genoeg). Maak de lens schoon met een zachte doek.
- Een groot raam met daglicht, liefst met bewolkte lucht of een raam zonder directe zon.
- Wit papier of karton als ondergrond: een groot vel A1, een rol pakpapier of een wit laken, plus een tweede wit karton als reflector.
- Statief of een stapel boeken om de telefoon stil te houden (niet verplicht).
- Doekje en pluisroller voor stof en vingerafdrukken.

## Opstelling
1. Zet de tafel dwars voor het raam, zodat het licht van de zijkant komt, niet van achter het product.
2. Leg het witte papier over de tafel en laat het omhoog lopen tegen een muur of tegen een stapel boeken, zonder scherpe knik (een zachte bocht). Zo heb je een witte achtergrond zonder horizon.
3. Zet het product ongeveer 20 cm van de bocht.
4. Zet het witte karton op de schaduwkant, tegen het product aan. Het kaatst licht terug en maakt schaduwen zachter.
5. Doe alle lampen binnen uit. Gele lamplicht en daglicht door elkaar geven een geel randje.
6. Geen flits en geen direct zonlicht: dat geeft harde schaduwen en glans.

## Camera-instellingen
- Zet het raster aan (instellingen camera, "Raster") en gebruik dat om recht te houden.
- Tik op het product om scherp te stellen. Sleep het zonnetje (belichting) omhoog tot de witte achtergrond wit lijkt. Niet te veel: de lichte delen van het product mogen niet uitbranden.
- Gebruik de standaardlens (1x). Niet digitaal zoomen. Voor kleine dingen: ga dichterbij of snij later bij.
- Telefoon recht op ooghoogte van het product, of recht boven voor flat-lays. Houd hem evenwijdig aan het product (geen scheve hoeken).
- Maak liefst in de hoogste resolutie en in het gewone formaat (JPG of HEIC is prima, zet HEIC later om naar JPG).
- Gebruik de timer (2 seconden) of de volumeknop, zodat de foto niet beweegt.

## Tips per type product
- **Glanzende dingen** (reddingsdekens, lantaarn, gasstel, folie): draai het product een paar graden tot de reflectie weg is. Zet het witte karton verder weg om reflecties kleiner te maken.
- **Zwarte dingen** (zaklamp, powerbank, hoofdlamp): zet ze op wit en laat het raam er van de zijkant op schijnen. Zo zie je de vorm en niet alleen een zwarte vlek.
- **Producten met licht aan** (lantaarn, hoofdlamp, brandende kaarsen): maak een tweede foto in de schemer en bewerk die los.
- **Veel kleine dingen** (batterijen, aanstekers, lucifers): leg ze neer in een nette rij of een waaier. Geen rommelhoop.
- **Gas en vuur**: alleen bij open raam, met afstand tot gordijnen en papier. Maak de foto snel, doe de vlam uit. Nooit een lege gasbus of aansteker bewaren op een warme plek.

## Nabewerken (gratis)
- **Snapseed** (Android en iPhone): "Gereedschap > Uitsnijden" (kies vierkant 1:1), "Perspectief" om scheve lijnen te corrigeren, "Gereedschap > Tuning" om helderheid en witbalans bij te stellen. "Selectieve aanpassing" om de achtergrond lichter te maken.
- **Foto's-app van de telefoon**: bijsnijden, helderheid en "Hooglichten" omlaag zetten en "Schaduwen" omhoog.
- **Photopea.com** (gratis in de browser) of **Remove.bg** (gratis voor lage resolutie): achtergrond helemaal wit maken. Controleer dat er geen rand overblijft. Gebruik dit alleen met foto's die van jou zijn.
- **Squoosh.app** (gratis, in de browser): verklein tot JPG met kwaliteit 82 tot 88, zodat het bestand onder 300 kB blijft.

De achtergrond hoeft niet perfect wit te zijn: de site verbergt dit met `mix-blend-multiply`. Maar een grijze of gele achtergrond ziet er op de lichte tegel vies uit. Streef naar bijna zuiver wit (waarde 245 tot 255).

## Eisen aan het bestand
| Eis | Waarde |
|---|---|
| Formaat | Vierkant 1:1 voor productfoto's |
| Pixels | Minimaal 1200 x 1200, liefst 2000 x 2000 |
| Bestandstype | JPG (PNG als er transparantie of heel scherpe tekst is) |
| Grootte | Onder 400 kB per foto |
| Achtergrond | Wit, geen schaduw tot aan de rand |
| Product | Vult 65 tot 75 procent van het vierkant, in het midden |

## Bestandsnamen zoals de site ze verwacht
De site zoekt in `web/public/products/` naar `<product-id>.png`, `.jpg`, `.jpeg`, `.webp` of `.svg`, **in die volgorde**. Het eerste bestand dat bestaat, wordt gebruikt.

| Product | Bestandsnaam |
|---|---|
| Jerrycan | `jerrycan-10l.jpg` |
| LED-lantaarn | `led-lantaarn.jpg` |
| Hoofdlamp | `hoofdlamp-led.jpg` |
| Zaklamp | `zaklamp-led.jpg` |
| Waxinelichtjes | `kaarsen-aansteker.jpg` |
| Aanstekers | `aanstekers.jpg` |
| Lucifers | `lucifers.jpg` |
| Noodradio | `noodradio-slinger.jpg` |
| Powerbank 10.000 | `powerbank-10000.jpg` |
| Batterijen | `batterijen-set.jpg` |
| Reddingsdekens | `nooddeken.jpg` |
| Fleecedekens | `fleece-deken.jpg` |
| Gasstel | `kooktoestel-cartouche.jpg` |
| Gascassettes | `gascassettes-3.jpg` |
| Hero | `web/public/hero/pakket.png` (let op: andere map) |

Let op de naam `kaarsen-aansteker`: dat is de id van de **waxinelichtjes**, niet van de aanstekers.

## Zo vervang je een beeld
1. Zet je nieuwe foto in `web/public/products/` met de naam uit de tabel.
2. **Controleer of er al een oud bestand met dezelfde naam in een ander type staat.** Voorbeeld: `hoofdlamp-led.png` bestaat al. Als je `hoofdlamp-led.jpg` toevoegt, wint de oude `.png`. Verplaats het oude bestand naar een map buiten `web/public/products/` (bijv. `docs/foto-archief/`), of sla je nieuwe foto ook op als `.png`.
3. Het oude `.svg` hoef je niet weg te halen: dat is de laatste keuze.
4. Zet de bron en datum van elke nieuwe foto in `docs/foto-bronnen.md` ("eigen foto, datum") en haal de oude regel weg.
5. Commit en push (volgens de vaste afspraak), zodat Vercel opnieuw bouwt. Zonder nieuwe build blijft het oude beeld staan.
6. Open de site en controleer de homepage en de configurator: staat het product in het midden, is de achtergrond licht, is het scherp op een telefoon?

## Controle voor je een foto neerzet
- Scherp tot in de tekst op de verpakking?
- Geen vingerafdrukken, prijsstickers of stof?
- Zelfde belichting en achtergrond als de vorige foto's?
- Staat er niets van een buurman of een merknaam van een andere winkel in de achtergrond?
- Is het het product dat de klant echt krijgt? (Zelfde model, kleur en aantal.)
