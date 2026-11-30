// Catalogus: bron van waarheid totdat Supabase gevuld is (de backend seedt hieruit).
// Opzet (30-11-2026): vier niveaus voor THUIS overleven ZONDER GAS EN STROOM (je blijft thuis; licht, warmte,
//   koken, opladen en water moeten zonder net werken).
//   Basis ⊂ Lite ⊂ Pro ⊂ Max: elk niveau bevat alles van het vorige, met meer stuks en extra's.
//   Alle pakketten zijn voor 2 personen, 72 uur. Meer personen: add-on "Extra persoon".
//   Tussenvormen bouwt de klant zelf in de configurator (start bij een niveau, haal weg of voeg toe).
// Prijzen zijn VOORLOPIG; marges in docs/prijzen-en-marges.md, inkoop in de admin (Leveranciers / Inkoop).
import type { AddOn, Bundle, Product } from "@/lib/types";

export const products: Product[] = [
  // Water
  { id: "water-pakje-500", name: "Houdbaar drinkwater 0,5 L (5 jaar)", category: "water", description: "Steriel verpakt drinkwater, 5 jaar houdbaar.", why: "Als de stroom uitvalt, kan na een tijd ook de kraan droogvallen. Dit water ligt altijd klaar.", priceCents: 295, vatRate: 9, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "jerrycan-10l", name: "Opvouwbare jerrycan 10 L met kraantje", category: "water", description: "Plat op te bergen, met tapkraantje. Vul hem met kraanwater zodra een storing dreigt.", why: "Het advies is 3 liter per persoon per dag. Kraanwater opslaan is gratis en verreweg de goedkoopste manier om daaraan te komen.", priceCents: 1695, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "waterzuivering-tabletten", name: "Waterzuiveringstabletten (10 st.)", category: "water", description: "Maakt helder water veilig om te drinken; 1 tablet per liter.", why: "Na een lange storing kan kraanwater vervuild raken. Hiermee maak je opgeslagen water weer veilig.", priceCents: 395, vatRate: 21, shelfLifeMonths: 60, optionalInConfigurator: true },

  // Eten
  { id: "noodrantsoen-3600", name: "Noodrantsoen 500 g (2.430 kcal)", category: "voedsel", description: "9 compacte repen, 5 jaar houdbaar, zonder koken te eten.", why: "Eten dat niet gekookt of gekoeld hoeft te worden. Vul aan met houdbaar eten uit je eigen voorraadkast.", priceCents: 795, vatRate: 9, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "maaltijd-gevriesdroogd", name: "Gevriesdroogde maaltijd", category: "voedsel", description: "Warme maaltijd: alleen heet water toevoegen. 7 jaar houdbaar.", why: "Een warme maaltijd doet veel voor de moraal, zeker in een koud huis.", priceCents: 1695, vatRate: 9, shelfLifeMonths: 84, optionalInConfigurator: true },

  // Licht
  { id: "led-lantaarn", name: "LED-lantaarn voor binnen", category: "licht", description: "Verlicht een hele kamer, op batterijen, tot 40 uur.", why: "Eén lamp midden op tafel geeft het hele gezin licht. Veiliger dan kaarsen.", priceCents: 1495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "hoofdlamp-led", name: "LED-hoofdlamp + batterijen", category: "licht", description: "Handen vrij, inclusief 2 sets AAA-batterijen.", why: "Om veilig de trap op te gaan of in de meterkast te kijken.", priceCents: 995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "kaarsen-aansteker", name: "10 waxinelichtjes + aansteker", category: "licht", description: "Langbranders en een aansteker.", why: "Licht dat geen batterij nodig heeft. Nooit onbeheerd laten branden.", priceCents: 595, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },

  // Informatie & stroom
  { id: "noodradio-slinger", name: "Noodradio (slinger + zonne + USB)", category: "communicatie", description: "FM-radio (87,5–108 MHz) met slinger, zonnepaneel, lamp en USB-powerbank. CE-gekeurd.", why: "Als internet en mobiel netwerk uitvallen, informeert de overheid via de radio.", priceCents: 2995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "powerbank-10000", name: "Powerbank 10.000 mAh", category: "stroom", description: "Laadt een telefoon 2–3 keer op. USB-C en USB-A.", why: "Zonder stroom is je telefoon binnen een dag leeg. Hiermee blijf je bereikbaar en kun je berichten van de overheid lezen.", priceCents: 1995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "batterijen-set", name: "Batterijen-set (12× AA + 12× AAA)", category: "stroom", description: "Alkaline, minimaal 7 jaar houdbaar.", why: "Lantaarns, hoofdlampen en de CO-melder werken op batterijen. Reserve houdt alles aan.", priceCents: 1295, vatRate: 21, shelfLifeMonths: 84, optionalInConfigurator: true },
  { id: "powerbank-solar-20000", name: "Powerbank 20.000 mAh + zonnepaneel", category: "stroom", description: "Laadt een telefoon 4–5 keer op; het zonnepaneel laadt hem weer bij.", why: "Je telefoon blijft je lijn naar familie en hulpdiensten, ook als de storing langer duurt.", priceCents: 3495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },

  { id: "zonnepaneel-60w", name: "Opvouwbaar zonnepaneel 60 W", category: "stroom", description: "Laadt een powerstation of meerdere telefoons tegelijk op, ook bij bewolking (langzamer).", why: "Duurt de storing langer, dan wek je zelf stroom op vanaf je balkon of in de tuin.", priceCents: 13795, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "powerstation-300", name: "Powerstation 300 Wh met stopcontact", category: "stroom", description: "Draagbare accu met 230V-stopcontact, USB en 12V. Op te laden via het zonnepaneel.", why: "Houdt een lamp, telefoons, een laptop of een klein medisch apparaat (bijv. CPAP) dagenlang aan de gang.", priceCents: 39495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },

  // Warmte
  { id: "nooddeken", name: "Nooddeken (thermisch)", category: "warmte", description: "Houdt tot 90% van je lichaamswarmte vast.", why: "Zonder gas en stroom koelt een huis binnen 1 à 2 dagen sterk af.", priceCents: 295, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: false },
  { id: "fleece-deken", name: "Fleecedeken", category: "warmte", description: "Warme, lichte deken (130 × 170 cm).", why: "Samen met de nooddeken houd je het op de bank of in bed warm als de verwarming uitvalt.", priceCents: 995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "slaapzak", name: "Slaapzak (comfort 0 °C)", category: "warmte", description: "Warme dekenslaapzak, ook te gebruiken als dekbed.", why: "Zonder verwarming is de nacht het koudst. In een goede slaapzak blijf je warm in je eigen bed.", priceCents: 6995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "handwarmers", name: "Handwarmers (5 paar)", category: "warmte", description: "Tot 8 uur warmte per paar.", why: "Snel warm zonder vuur of stroom.", priceCents: 695, vatRate: 21, shelfLifeMonths: 36, optionalInConfigurator: true },

  // Koken & veiligheid in huis
  { id: "kooktoestel-cartouche", name: "Mobiel gasstel (1 pit) in koffer", category: "koken", description: "Tafelkookstel op butaan-gascassettes, met piëzo-ontsteking. Gascassettes niet meegeleverd vanwege verzendregels; ze zijn overal te koop (supermarkt, Action, bouwmarkt).", why: "Koken en water opwarmen als je gasfornuis of inductieplaat het niet doet. Let op het koolmonoxidegevaar: gebruik het alleen bij een open raam.", priceCents: 6995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "waterketel", name: "Fluitketel 1,5 L (ook voor gasstel)", category: "koken", description: "RVS-ketel, past op het gasstel en op elk fornuis.", why: "Heet water voor de gevriesdroogde maaltijden, thee en een warme kruik.", priceCents: 2095, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "thermosfles", name: "Thermosfles 1 L", category: "koken", description: "Houdt water 12 uur heet.", why: "Kook één keer water en gebruik het de hele dag: dat spaart gas.", priceCents: 1495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "co-melder", name: "Koolmonoxidemelder", category: "koken", description: "Waarschuwt bij gevaarlijke CO-waarden. Op batterijen.", why: "Onmisbaar als je binnen een brander, kaarsen of een kachel gebruikt.", priceCents: 1995, vatRate: 21, shelfLifeMonths: 120, optionalInConfigurator: true },
  { id: "brandblusdeken", name: "Blusdeken 120 × 120 cm", category: "koken", description: "Dooft een kleine brand in de keuken of een pan met vet.", why: "Met kaarsen en een brander in huis neemt de kans op brand toe, terwijl de brandweer misschien moeilijk bereikbaar is.", priceCents: 1495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },

  // EHBO & hygiëne
  { id: "ehbo-compact", name: "EHBO-set", category: "ehbo", description: "Pleisters, verband, gaasjes, schaar, handschoenen.", why: "Huisartsen en de 112-lijnen zijn in een crisis overbelast.", priceCents: 995, vatRate: 21, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "noodtoilet-zakken", name: "Noodtoiletzakken met absorbeerpoeder (5 st.)", category: "hygiene", description: "Past op je eigen toiletpot.", why: "Zonder water spoelt je toilet niet door. Dit wordt het vaakst vergeten.", priceCents: 895, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "hygiene-set", name: "Hygiëneset (handgel, doekjes, vuilniszakken)", category: "hygiene", description: "Basishygiëne zonder stromend water.", why: "Ziekte voorkomen als je je handen niet kunt wassen.", priceCents: 795, vatRate: 21, shelfLifeMonths: 36, optionalInConfigurator: true },

  // Huis & papieren
  { id: "multitool-ducttape", name: "Ducttape (25 m)", category: "gereedschap", description: "Sterke tape voor noodreparaties.", why: "Een kapot raam afplakken, een lekkende slang dichten, vuilniszakken afsluiten.", priceCents: 495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "documentenmap", name: "Waterdichte documentenmap + geldenvelop", category: "documenten", description: "Voor kopieën van ID, polissen en contant geld.", why: "Het advies is €70 contant per volwassene, omdat pinautomaten uitvallen.", priceCents: 895, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "tas-noodpakket", name: "Stevige opbergtas", category: "verpakking", description: "Alles bij elkaar, op één plek in huis.", why: "In het donker wil je niet zoeken: alles zit in één tas in de gangkast.", priceCents: 0, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: false },
];

// Cumulatief: elk niveau bevat alles van het vorige niveau (zelfde producten, meer stuks + extra's).
// Basis = het overheidsadvies voor thuis zonder stroom/gas; Lite = koken zonder gas; Pro = langer warm en opladen;
// Max = eigen stroom (powerstation + zonnepaneel) en slapen zonder verwarming.
const basisItems = [
  { productId: "water-pakje-500", quantity: 6 },
  { productId: "jerrycan-10l", quantity: 1 },
  { productId: "waterzuivering-tabletten", quantity: 1 },
  { productId: "noodrantsoen-3600", quantity: 4 },
  { productId: "noodradio-slinger", quantity: 1 },
  { productId: "powerbank-10000", quantity: 1 },
  { productId: "led-lantaarn", quantity: 1 },
  { productId: "kaarsen-aansteker", quantity: 1 },
  { productId: "nooddeken", quantity: 2 },
  { productId: "ehbo-compact", quantity: 1 },
  { productId: "noodtoilet-zakken", quantity: 1 },
  { productId: "documentenmap", quantity: 1 },
  { productId: "tas-noodpakket", quantity: 1 },
];

function upgrade(base: Bundle["items"], changes: Record<string, number>): Bundle["items"] {
  const items = base.map((i) => ({ ...i, quantity: changes[i.productId] ?? i.quantity }));
  for (const [productId, quantity] of Object.entries(changes)) {
    if (!items.some((i) => i.productId === productId)) items.push({ productId, quantity });
  }
  return items;
}

const liteItems = upgrade(basisItems, {
  "water-pakje-500": 12,
  "noodrantsoen-3600": 6,
  "kooktoestel-cartouche": 1,
  "waterketel": 1,
  "co-melder": 1,
  "maaltijd-gevriesdroogd": 2,
  "hoofdlamp-led": 2,
  "batterijen-set": 1,
  "fleece-deken": 1,
  "noodtoilet-zakken": 2,
  "hygiene-set": 1,
  "multitool-ducttape": 1,
});

const proItems = upgrade(liteItems, {
  "water-pakje-500": 18,
  "jerrycan-10l": 2,
  "powerbank-solar-20000": 1,
  "maaltijd-gevriesdroogd": 6,
  "thermosfles": 1,
  "led-lantaarn": 2,
  "fleece-deken": 2,
  "handwarmers": 1,
});

const maxItems = upgrade(proItems, {
  "water-pakje-500": 24,
  "noodrantsoen-3600": 8,
  "maaltijd-gevriesdroogd": 10,
  "powerstation-300": 1,
  "zonnepaneel-60w": 1,
  "slaapzak": 2,
  "handwarmers": 2,
  "ehbo-compact": 2,
  "noodtoilet-zakken": 3,
  "hygiene-set": 2,
  "brandblusdeken": 1,
});

export const bundles: Bundle[] = [
  { slug: "basis", name: "Basis", subtitle: "Het overheidsadvies voor thuis zonder stroom: water, eten, licht, radio, een powerbank en de dingen die je vergeet.", persons: "2 personen · 72 uur", priceCents: 13495, items: basisItems },
  { slug: "lite", name: "Lite", subtitle: "Basis plus koken zonder gas: een mobiel gasstel, warme maaltijden, een CO-melder, hoofdlampen en reservebatterijen.", persons: "2 personen · 72 uur", priceCents: 33495, items: liteItems },
  { slug: "pro", name: "Pro", subtitle: "Lite plus langer volhouden: een solar-powerbank, meer warme maaltijden, een thermosfles en extra warmte en licht.", persons: "2 personen · 72 uur", priceCents: 48995, items: proItems, highlight: true },
  { slug: "max", name: "Max", subtitle: "Pro plus je eigen stroom: een powerstation met stopcontact en zonnepaneel, slaapzakken en een blusdeken.", persons: "2 personen · 72 uur", priceCents: 124995, items: maxItems },
];

export const addOns: AddOn[] = [
  { id: "extra-persoon", name: "Extra persoon", description: "Water (3 L), 2 noodrantsoenen en een nooddeken voor nog één persoon.", priceCents: 2995, vatRate: 9 },
  { id: "module-huisdier", name: "Huisdier-module", description: "Voer voor 3 dagen, opvouwbare waterbak en een extra deken.", priceCents: 1900, vatRate: 21 },
  { id: "module-baby", name: "Baby/peuter-module", description: "Luiers, doekjes en een houdbaar voedingspakket.", priceCents: 2900, vatRate: 21 },
  { id: "medicijn-organizer", name: "Medicijn-organizer + noodkaart", description: "Voor je eigen medicijnen voor 3 dagen.", priceCents: 900, vatRate: 21 },
];

export const subscriptionPlans = [
  { id: "altijd-vers-maand", name: "Altijd vers (maandelijks)", priceCents: 399, interval: "1 month" },
  { id: "altijd-vers-jaar", name: "Altijd vers (jaarlijks)", priceCents: 3900, interval: "12 months" },
] as const;
