// Catalogus: bron van waarheid totdat Supabase gevuld is (de backend seedt hieruit).
// Opzet (30-11-2026): één noodpakket voor THUIS zonder gas en stroom. De klant kiest het aantal personen;
//   bij de kassa worden losse extra's aangeboden. Samenstelling en prijzen: package.json (admin: /admin/pakket).
// Prijzen zijn VOORLOPIG; marges in docs/prijzen-en-marges.md, inkoop in de admin (Leveranciers / Inkoop).
import type { PackageDef, Product } from "@/lib/types";
import packageData from "./package.json";

export const products: Product[] = [
  // Water
  { id: "water-pakje-500", name: "Houdbaar drinkwater 0,5 L (5 jaar)", category: "water", description: "Steriel verpakt drinkwater, 5 jaar houdbaar.", why: "Als de stroom uitvalt, kan na een tijd ook de kraan droogvallen. Dit water ligt altijd klaar.", priceCents: 495, vatRate: 9, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "jerrycan-10l", name: "Opvouwbare jerrycan 10 L met kraantje", category: "water", description: "Plat op te bergen, met tapkraantje. Vul hem met kraanwater zodra een storing dreigt.", why: "Het advies is 3 liter per persoon per dag. Kraanwater opslaan is gratis en verreweg de goedkoopste manier om daaraan te komen.", priceCents: 1295, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "waterzuivering-tabletten", name: "Waterzuiveringstabletten (10 st.)", category: "water", description: "Maakt helder water veilig om te drinken; 1 tablet per liter.", why: "Na een lange storing kan kraanwater vervuild raken. Hiermee maak je opgeslagen water weer veilig.", priceCents: 395, vatRate: 21, shelfLifeMonths: 60, optionalInConfigurator: true },

  // Eten
  { id: "noodrantsoen-3600", name: "Noodrantsoen 500 g (2.430 kcal)", category: "voedsel", description: "9 compacte repen, 5 jaar houdbaar, zonder koken te eten.", why: "Eten dat niet gekookt of gekoeld hoeft te worden. Vul aan met houdbaar eten uit je eigen voorraadkast.", priceCents: 995, vatRate: 9, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "maaltijd-gevriesdroogd", name: "Gevriesdroogde maaltijd", category: "voedsel", description: "Warme maaltijd: alleen heet water toevoegen. 7 jaar houdbaar.", why: "Een warme maaltijd doet veel voor de moraal, zeker in een koud huis.", priceCents: 1695, vatRate: 9, shelfLifeMonths: 84, optionalInConfigurator: true },

  // Licht
  { id: "led-lantaarn", name: "Sfeervolle LED-lantaarn (oplaadbaar)", category: "licht", description: "Warm, dimbaar licht voor op tafel. Oplaadbaar via USB of de powerbank, tot ± 50 uur op de laagste stand.", why: "Gezellig licht in de woonkamer als de stroom uitvalt, zonder kaarslucht of brandgevaar.", priceCents: 1995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "hoofdlamp-led", name: "LED-hoofdlamp + batterijen", category: "licht", description: "Handen vrij, inclusief 2 sets AAA-batterijen.", why: "Om veilig de trap op te gaan of in de meterkast te kijken.", priceCents: 995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "kaarsen-aansteker", name: "100 waxinelichtjes + aansteker", category: "licht", description: "100 langbranders (± 4 uur per stuk) en een aansteker.", why: "Licht dat geen batterij nodig heeft, voor dagen achter elkaar. Nooit onbeheerd laten branden en altijd met de CO-melder in de buurt.", priceCents: 895, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },

  // Informatie & stroom
  { id: "noodradio-slinger", name: "Noodradio (slinger + zonne + USB)", category: "communicatie", description: "FM-radio (87,5–108 MHz) met slinger, zonnepaneel, lamp en USB-powerbank. CE-gekeurd.", why: "Als internet en mobiel netwerk uitvallen, informeert de overheid via de radio.", priceCents: 2995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "powerbank-10000", name: "Powerbank 10.000 mAh", category: "stroom", description: "Laadt een telefoon 2–3 keer op. USB-C en USB-A.", why: "Zonder stroom is je telefoon binnen een dag leeg. Hiermee blijf je bereikbaar en kun je berichten van de overheid lezen.", priceCents: 1995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "batterijen-set", name: "Batterijen-set (12× AA + 12× AAA)", category: "stroom", description: "Alkaline, minimaal 7 jaar houdbaar.", why: "Lantaarns, hoofdlampen en de CO-melder werken op batterijen. Reserve houdt alles aan.", priceCents: 1295, vatRate: 21, shelfLifeMonths: 84, optionalInConfigurator: true },
  { id: "powerbank-solar-20000", name: "Powerbank 20.000 mAh + zonnepaneel", category: "stroom", description: "Laadt een telefoon 4–5 keer op; het zonnepaneel laadt hem weer bij.", why: "Je telefoon blijft je lijn naar familie en hulpdiensten, ook als de storing langer duurt.", priceCents: 3495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },


  // Warmte
  { id: "nooddeken", name: "Nooddeken (thermisch)", category: "warmte", description: "Houdt tot 90% van je lichaamswarmte vast.", why: "Zonder gas en stroom koelt een huis binnen 1 à 2 dagen sterk af.", priceCents: 395, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: false },
  { id: "fleece-deken", name: "Fleecedeken", category: "warmte", description: "Warme, lichte deken (130 × 170 cm).", why: "Samen met de nooddeken houd je het op de bank of in bed warm als de verwarming uitvalt.", priceCents: 995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "slaapzak", name: "Slaapzak (comfort 0 °C)", category: "warmte", description: "Warme dekenslaapzak, ook te gebruiken als dekbed.", why: "Zonder verwarming is de nacht het koudst. In een goede slaapzak blijf je warm in je eigen bed.", priceCents: 8395, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "handwarmers", name: "Handwarmers (5 paar)", category: "warmte", description: "Tot 8 uur warmte per paar.", why: "Snel warm zonder vuur of stroom.", priceCents: 495, vatRate: 21, shelfLifeMonths: 36, optionalInConfigurator: true },

  // Koken & veiligheid in huis
  { id: "kooktoestel-cartouche", name: "Mobiel gasstel (1 pit) in koffer", category: "koken", description: "Tafelkookstel op butaan-gascassettes (227 g), met piëzo-ontsteking, in een koffer.", why: "Koken en water opwarmen als je gasfornuis of inductieplaat het niet doet. Let op het koolmonoxidegevaar: gebruik het alleen bij een open raam.", priceCents: 2495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "gascassettes-3", name: "3 butaan-gascassettes (227 g)", category: "koken", description: "Standaard butaancassettes voor het mobiele gasstel. Eén cassette brandt ± 1,5 à 2 uur op vol vermogen.", why: "Genoeg om 3 dagen water te koken en warm te eten zonder gasaansluiting. Bewaar ze koel en droog, nooit naast de kachel.", priceCents: 595, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "waterketel", name: "Fluitketel 1,5 L (ook voor gasstel)", category: "koken", description: "RVS-ketel, past op het gasstel en op elk fornuis.", why: "Heet water voor de gevriesdroogde maaltijden, thee en een warme kruik.", priceCents: 1995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "thermosfles", name: "Thermosfles 1 L", category: "koken", description: "Houdt water 12 uur heet.", why: "Kook één keer water en gebruik het de hele dag: dat spaart gas.", priceCents: 1295, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "co-melder", name: "Koolmonoxidemelder", category: "koken", description: "Waarschuwt bij gevaarlijke CO-waarden. Op batterijen.", why: "Onmisbaar als je binnen een brander, kaarsen of een kachel gebruikt.", priceCents: 1995, vatRate: 21, shelfLifeMonths: 120, optionalInConfigurator: true },
  { id: "brandblusdeken", name: "Blusdeken 180 × 120 cm", category: "koken", description: "Dooft een kleine brand in de keuken of een pan met vet.", why: "Met kaarsen en een brander in huis neemt de kans op brand toe, terwijl de brandweer misschien moeilijk bereikbaar is.", priceCents: 2495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },

  // Vermaak & gezelligheid (zonder stroom)
  { id: "kaartspel", name: "Kaartspellen (2 sets)", category: "vermaak", description: "Twee pakjes speelkaarten met een boekje met kaartspellen.", why: "Pesten, klaverjassen, toepen: urenlang samen vermaak zonder stroom.", priceCents: 495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "gezelschapsspel", name: "Reis-gezelschapsspel", category: "vermaak", description: "Compact spel voor het hele gezin, bijv. dobbel- of bordspel in reisformaat.", why: "Geen tv of internet? Dan is een spel op tafel bij de lantaarn de avond waard.", priceCents: 995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "puzzelboek", name: "Puzzelboek (sudoku en kruiswoord)", category: "vermaak", description: "Dik puzzelboek met pen.", why: "Rustig bezig zijn als het lang duurt.", priceCents: 495, vatRate: 9, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "kleurboek-potloden", name: "Kleurboek + kleurpotloden", category: "vermaak", description: "Voor kinderen (en volwassenen).", why: "Houdt kinderen bezig en rustig als alles anders is dan normaal.", priceCents: 595, vatRate: 9, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "lichtsnoer-batterij", name: "LED-lichtsnoer op batterijen", category: "vermaak", description: "Warm wit lichtsnoer van ± 3 m, met timer.", why: "Maakt een donker huis meteen gezelliger en minder eng voor kinderen.", priceCents: 695, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },

  // EHBO & hygiëne
  { id: "ehbo-compact", name: "EHBO-set", category: "ehbo", description: "Pleisters, verband, gaasjes, schaar, handschoenen.", why: "Huisartsen en de 112-lijnen zijn in een crisis overbelast.", priceCents: 995, vatRate: 21, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "noodtoilet-zakken", name: "Noodtoiletzakken met absorbeerpoeder (5 st.)", category: "hygiene", description: "Past op je eigen toiletpot.", why: "Zonder water spoelt je toilet niet door. Dit wordt het vaakst vergeten.", priceCents: 895, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "hygiene-set", name: "Hygiëneset (handgel, doekjes, vuilniszakken)", category: "hygiene", description: "Basishygiëne zonder stromend water.", why: "Ziekte voorkomen als je je handen niet kunt wassen.", priceCents: 795, vatRate: 21, shelfLifeMonths: 36, optionalInConfigurator: true },

  // Huis & papieren
  { id: "multitool-ducttape", name: "Ducttape (25 m)", category: "gereedschap", description: "Sterke tape voor noodreparaties.", why: "Een kapot raam afplakken, een lekkende slang dichten, vuilniszakken afsluiten.", priceCents: 295, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "documentenmap", name: "Waterdichte documentenmap + geldenvelop", category: "documenten", description: "Voor kopieën van ID, polissen en contant geld.", why: "Het advies is €70 contant per volwassene, omdat pinautomaten uitvallen.", priceCents: 895, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "tas-noodpakket", name: "Stevige opbergtas", category: "verpakking", description: "Alles bij elkaar, op één plek in huis.", why: "In het donker wil je niet zoeken: alles zit in één tas in de gangkast.", priceCents: 0, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: false },
];

// Het ene noodpakket: inhoud per persoon / per huishouden, prijzen en de extra's bij de kassa.
// Staat in package.json en wordt beheerd via de admin: /admin/pakket. Niet hier met de hand aanpassen.
export const pkg: PackageDef = packageData.package;
export const packageUpdatedAt: string = packageData.updatedAt;

export const subscriptionPlans = [
  { id: "altijd-vers-maand", name: "Altijd vers (maandelijks)", priceCents: 399, interval: "1 month" },
  { id: "altijd-vers-jaar", name: "Altijd vers (jaarlijks)", priceCents: 3900, interval: "12 months" },
] as const;
