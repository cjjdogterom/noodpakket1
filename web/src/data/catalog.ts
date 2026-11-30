// Catalogus: bron van waarheid totdat Supabase gevuld is (de backend seedt hieruit).
// Prijzen 30-11-2026 bijgesteld op basis van docs/leveranciers.md; marges in docs/prijzen-en-marges.md.
// Water: pakket bevat 3 L p.p. + zuiveringstabletten/filter; de site adviseert de rest (tot 9 L p.p.) zelf op te slaan.
import type { AddOn, Bundle, Product } from "@/lib/types";

export const products: Product[] = [
  { id: "noodradio-slinger", name: "Noodradio (slinger + zonne + USB)", category: "communicatie", description: "FM-radio (87,5–108 MHz) met slinger, zonnepaneel, lamp en USB-powerbank. CE-gekeurd.", why: "Als internet en mobiel netwerk uitvallen, informeert de overheid via de radio.", priceCents: 2995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "water-pakje-500", name: "Houdbaar drinkwater 0,5 L (5 jaar)", category: "water", description: "Steriel verpakt drinkwater, 5 jaar houdbaar.", why: "Het advies is 3 liter per persoon per dag; zonder stroom kan de kraan droogvallen.", priceCents: 249, vatRate: 9, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "waterzuivering-tabletten", name: "Waterzuiveringstabletten (50 st.)", category: "water", description: "Maakt helder water veilig om te drinken.", why: "Back-up als je flessenwater op is.", priceCents: 895, vatRate: 21, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "noodrantsoen-3600", name: "Noodrantsoen 500 g (2.430 kcal)", category: "voedsel", description: "9 compacte repen, 5 jaar houdbaar, zonder koken te eten.", why: "Eten dat niet hoeft te worden gekookt of gekoeld.", priceCents: 795, vatRate: 9, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "maaltijd-gevriesdroogd", name: "Gevriesdroogde maaltijd", category: "voedsel", description: "Warme maaltijd: alleen heet water toevoegen.", why: "Een warme maaltijd doet veel voor de moraal, zeker in de winter.", priceCents: 1095, vatRate: 9, shelfLifeMonths: 84, optionalInConfigurator: true },
  { id: "hoofdlamp-led", name: "LED-hoofdlamp + batterijen", category: "licht", description: "Handen vrij, inclusief 2 sets AAA-batterijen.", why: "Veiliger dan kaarsen, en je hebt je handen vrij.", priceCents: 995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "kaarsen-aansteker", name: "10 waxinelichtjes + stormaansteker", category: "licht", description: "Langbranders en een aansteker die tegen wind kan.", why: "Sfeer- en noodlicht dat geen batterij nodig heeft.", priceCents: 595, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "powerbank-solar-20000", name: "Powerbank 20.000 mAh met zonnepaneel", category: "stroom", description: "Laadt je telefoon 4–5 keer op en kan bijladen met zonlicht.", why: "Je telefoon blijft je lijn naar familie en hulpdiensten.", priceCents: 3495, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "ehbo-compact", name: "EHBO-set compact", category: "ehbo", description: "Pleisters, verband, gaasjes, schaar, handschoenen.", why: "Huisartsen en de 112-lijnen zijn in een crisis overbelast.", priceCents: 995, vatRate: 21, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "ehbo-gezin", name: "EHBO-set gezin", category: "ehbo", description: "Uitgebreide set voor 4 personen.", why: "Meer mensen betekent meer kans op kleine ongelukjes.", priceCents: 2495, vatRate: 21, shelfLifeMonths: 60, optionalInConfigurator: true },
  { id: "nooddeken", name: "Nooddeken (thermisch)", category: "warmte", description: "Houdt tot 90% van je lichaamswarmte vast.", why: "Zonder gas en stroom koelt een huis binnen 1 à 2 dagen sterk af.", priceCents: 295, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: false },
  { id: "handwarmers", name: "Handwarmers (5 paar)", category: "warmte", description: "Tot 8 uur warmte per paar.", why: "Snel warm zonder vuur of stroom.", priceCents: 695, vatRate: 21, shelfLifeMonths: 36, optionalInConfigurator: true },
  { id: "kooktoestel-cartouche", name: "Compacte gasbrander + windscherm", category: "koken", description: "Opvouwbare brander voor standaard schroefcartouches. Cartouche niet meegeleverd vanwege verzendregels; verkrijgbaar bij bouwmarkt of outdoorwinkel.", why: "Water koken en warm eten zonder gas of stroom. Let op het koolmonoxidegevaar: gebruik het alleen bij een open raam.", priceCents: 1995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "waterfilter", name: "Waterfilter (persoonlijk)", category: "water", description: "Filtert tot 1.500 liter.", why: "Langdurige back-up voor drinkwater.", priceCents: 1995, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "fluitje", name: "Noodfluitje", category: "gereedschap", description: "Hoorbaar tot op 1 km.", why: "Aandacht trekken zonder je stem te verliezen.", priceCents: 195, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: false },
  { id: "noodtoilet-zakken", name: "Noodtoiletzakken met absorbeerpoeder (5 st.)", category: "hygiene", description: "Past op je eigen toiletpot.", why: "Zonder water spoelt je toilet niet door. Dit wordt het vaakst vergeten.", priceCents: 895, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "hygiene-set", name: "Hygiëneset (handgel, doekjes, vuilniszakken)", category: "hygiene", description: "Basishygiëne zonder stromend water.", why: "Ziekte voorkomen als je je handen niet kunt wassen.", priceCents: 795, vatRate: 21, shelfLifeMonths: 36, optionalInConfigurator: true },
  { id: "multitool-ducttape", name: "Multitool + ducttape", category: "gereedschap", description: "Voor kleine reparaties.", why: "Handig voor van alles, van het afplakken van een raam tot het openen van blikken.", priceCents: 1295, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "documentenmap", name: "Waterdichte documentenmap + geldenvelop", category: "documenten", description: "Voor kopieën van ID, polissen en contant geld.", why: "Het advies is €70 contant per volwassene, omdat pinautomaten uitvallen.", priceCents: 695, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: true },
  { id: "co-melder", name: "Koolmonoxidemelder", category: "koken", description: "Waarschuwt bij gevaarlijke CO-waarden.", why: "Onmisbaar als je binnen een brander of kachel gebruikt.", priceCents: 1995, vatRate: 21, shelfLifeMonths: 120, optionalInConfigurator: true },
  { id: "tas-noodpakket", name: "Stevige opbergtas", category: "verpakking", description: "Waterafstotend en met handvatten.", why: "Alles bij elkaar en snel te pakken.", priceCents: 0, vatRate: 21, shelfLifeMonths: null, optionalInConfigurator: false },
];

export const bundles: Bundle[] = [
  {
    slug: "basis-72", name: "Basis 72", subtitle: "Alles wat de overheid adviseert, voor één persoon.", persons: "1 persoon", priceCents: 8995,
    items: [
      { productId: "noodradio-slinger", quantity: 1 }, { productId: "water-pakje-500", quantity: 6 }, { productId: "waterzuivering-tabletten", quantity: 1 },
      { productId: "noodrantsoen-3600", quantity: 3 }, { productId: "hoofdlamp-led", quantity: 1 }, { productId: "kaarsen-aansteker", quantity: 1 },
      { productId: "ehbo-compact", quantity: 1 }, { productId: "nooddeken", quantity: 1 }, { productId: "fluitje", quantity: 1 },
      { productId: "noodtoilet-zakken", quantity: 1 }, { productId: "documentenmap", quantity: 1 }, { productId: "tas-noodpakket", quantity: 1 },
    ],
  },
  {
    slug: "gezin-72", name: "Gezin 72", subtitle: "Voor het hele huishouden, 72 uur lang.", persons: "2–4 personen", priceCents: 18995, highlight: true,
    items: [
      { productId: "noodradio-slinger", quantity: 1 }, { productId: "water-pakje-500", quantity: 18 }, { productId: "waterzuivering-tabletten", quantity: 1 },
      { productId: "noodrantsoen-3600", quantity: 9 }, { productId: "hoofdlamp-led", quantity: 2 }, { productId: "kaarsen-aansteker", quantity: 2 },
      { productId: "ehbo-gezin", quantity: 1 }, { productId: "nooddeken", quantity: 4 }, { productId: "fluitje", quantity: 2 },
      { productId: "noodtoilet-zakken", quantity: 2 }, { productId: "hygiene-set", quantity: 1 }, { productId: "multitool-ducttape", quantity: 1 },
      { productId: "documentenmap", quantity: 1 }, { productId: "tas-noodpakket", quantity: 1 },
    ],
  },
  {
    slug: "zonder-stroom-gas", name: "Zonder stroom & gas", subtitle: "Koken, warm blijven en opladen als alles uitvalt.", persons: "1–2 personen", priceCents: 13995,
    items: [
      { productId: "noodradio-slinger", quantity: 1 }, { productId: "water-pakje-500", quantity: 6 }, { productId: "waterfilter", quantity: 1 },
      { productId: "noodrantsoen-3600", quantity: 2 }, { productId: "maaltijd-gevriesdroogd", quantity: 2 }, { productId: "hoofdlamp-led", quantity: 1 },
      { productId: "kaarsen-aansteker", quantity: 1 }, { productId: "powerbank-solar-20000", quantity: 1 }, { productId: "kooktoestel-cartouche", quantity: 1 },
      { productId: "ehbo-compact", quantity: 1 }, { productId: "nooddeken", quantity: 2 }, { productId: "handwarmers", quantity: 1 },
      { productId: "noodtoilet-zakken", quantity: 1 }, { productId: "documentenmap", quantity: 1 }, { productId: "tas-noodpakket", quantity: 1 },
    ],
  },
  {
    slug: "thuisblijf-7-dagen", name: "Thuisblijf 7 dagen", subtitle: "Voor wie verder wil kijken dan 72 uur.", persons: "2 personen", priceCents: 29995,
    items: [
      { productId: "noodradio-slinger", quantity: 1 }, { productId: "water-pakje-500", quantity: 12 }, { productId: "waterfilter", quantity: 1 },
      { productId: "noodrantsoen-3600", quantity: 10 }, { productId: "maaltijd-gevriesdroogd", quantity: 6 }, { productId: "hoofdlamp-led", quantity: 2 },
      { productId: "kaarsen-aansteker", quantity: 2 }, { productId: "powerbank-solar-20000", quantity: 1 }, { productId: "kooktoestel-cartouche", quantity: 1 },
      { productId: "co-melder", quantity: 1 }, { productId: "ehbo-gezin", quantity: 1 }, { productId: "nooddeken", quantity: 2 },
      { productId: "handwarmers", quantity: 2 }, { productId: "noodtoilet-zakken", quantity: 3 }, { productId: "hygiene-set", quantity: 2 },
      { productId: "multitool-ducttape", quantity: 1 }, { productId: "documentenmap", quantity: 1 }, { productId: "tas-noodpakket", quantity: 1 },
    ],
  },
];

export const addOns: AddOn[] = [
  { id: "module-huisdier", name: "Huisdier-module", description: "Voer voor 3 dagen, opvouwbare waterbak en een extra deken.", priceCents: 1900, vatRate: 21 },
  { id: "module-baby", name: "Baby/peuter-module", description: "Luiers, doekjes en een houdbaar voedingspakket.", priceCents: 2900, vatRate: 21 },
  { id: "medicijn-organizer", name: "Medicijn-organizer + noodkaart", description: "Voor je eigen medicijnen voor 3 dagen.", priceCents: 900, vatRate: 21 },
  { id: "extra-water-6l", name: "Extra water 3 liter", description: "6 pakjes van 0,5 L, 5 jaar houdbaar.", priceCents: 1495, vatRate: 9 },
  { id: "co-melder", name: "Koolmonoxidemelder", description: "Aanrader bij het pakket Zonder stroom & gas.", priceCents: 1900, vatRate: 21 },
];

export const subscriptionPlans = [
  { id: "altijd-vers-maand", name: "Altijd vers (maandelijks)", priceCents: 399, interval: "1 month" },
  { id: "altijd-vers-jaar", name: "Altijd vers (jaarlijks)", priceCents: 3900, interval: "12 months" },
] as const;
