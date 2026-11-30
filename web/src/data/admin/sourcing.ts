import "server-only";
// Inkoopdata voor de admin. NOOIT importeren in client components of publieke API's:
// inkoopprijzen zijn vertrouwelijk. Bron: docs/leveranciers.md, docs/inkoop-action.md en docs/inkoop-one-stop.md.
// Prijzen in centen, EXCL. btw, per verpakkingseenheid (pack).

export type Confidence = "gezien" | "snippet" | "schatting";
export type SupplierType = "retail" | "groothandel" | "fabrikant" | "marktplaats";

export interface Supplier {
  id: string;
  name: string;
  url: string;
  type: SupplierType;
  country: string;
  minOrder?: string; // minimale ordergrootte
  shipping?: string;
  b2b?: string; // voorwaarden (KvK/btw nodig?)
  dropship: boolean;
  notes?: string;
  /** Wat de eigenaar nu concreet moet doen bij deze leverancier. */
  nextStep?: string;
}

export interface SourcingOption {
  /** Catalogus-product-id uit src/data/catalog.ts */
  productId: string;
  /** Onderdeel, als een catalogusproduct uit meerdere inkoopartikelen bestaat (bijv. lamp + batterijen). */
  component: string;
  /** Hoeveel van dit onderdeel nodig is per 1 catalogusproduct. */
  perProduct: number;
  supplierId: string;
  article: string;
  url: string;
  packSize: number; // stuks per verpakking
  packPriceCents: number; // excl. btw
  moq: number; // minimale afname in stuks
  leadTime?: string;
  confidence: Confidence;
  chosen: boolean; // gekozen bron voor dit onderdeel
  note?: string;
}

export const sourcingUpdatedAt = "2026-11-30";
export const sourcingStatus =
  "Regels: MOQ ≤ 100, Action als die goedkoper is, zo weinig mogelijk leveranciers. Action-prijzen komen uit zoeklijsten: controleer ze in de winkel. Groothandelsprijzen zijn deels schattingen tot er offertes zijn.";

export const suppliers: Supplier[] = [
  { id: "action", name: "Action", url: "https://www.action.com/nl-nl/", type: "retail", country: "NL", dropship: false, b2b: "Geen account nodig; btw-bon vragen", notes: "Assortiment wisselt; soms maximum per klant. Ophalen in winkel.", nextStep: "Koop 1 radio en 1 rugzak als test (FM, CE en kwaliteit controleren). Vraag bij afrekenen om een papieren btw-bon." },
  { id: "viking-life", name: "Viking Life (Seven Oceans)", url: "https://www.viking-life.com/", type: "groothandel", country: "DK/EU", dropship: false, b2b: "Zakelijk account", notes: "Maritieme veiligheid: noodwater en rantsoen per doos.", nextStep: "Vraag een offerte aan voor noodwater per doos van 30 (gebruik de conceptmail onder Documenten → Inkoop)." },
  { id: "birlin-muehle", name: "Birlin-Mühle", url: "https://shop.birlin-muehle.de/", type: "retail", country: "DE", dropship: false, notes: "Seven Oceans noodrantsoen per stuk.", nextStep: "Bestel een proefdoos rantsoenen; vraag daarna een staffelprijs." },
  { id: "rodastjarnan", name: "Rodastjärnan (Aquatabs)", url: "https://rodastjarnan.com/", type: "retail", country: "SE/EU", dropship: false, nextStep: "Kijk of er een 10-pack Aquatabs is: goedkoper per pakket dan het 50-pack." },
  { id: "urban-survival", name: "Urban Survival", url: "https://www.urbansurvival.nl/", type: "retail", country: "NL", dropship: false, notes: "Pro Ration gevriesdroogde maaltijden; zakelijke prijs op aanvraag.", nextStep: "Vraag zakelijke prijzen aan voor Pro Ration-maaltijden (doel ±€6,50 per stuk)." },
  { id: "123inkt", name: "123inkt (Varta Industrial)", url: "https://www.123inkt.nl/", type: "retail", country: "NL", dropship: false, b2b: "Zakelijke factuur mogelijk", nextStep: "Alleen als Action-batterijen te kort houdbaar blijken." },
  { id: "hidalgo", name: "Hidalgo", url: "https://hidalgo.nl/", type: "groothandel", country: "NL", dropship: false, b2b: "Promotionele artikelen, logo mogelijk", notes: "EHBO-kits vanaf ±25 stuks.", nextStep: "Vraag een offerte voor 25–50 EHBO-kits, eventueel met logo." },
  { id: "dicde", name: "Shenzhen Dongqiyuan (DICDE)", url: "https://www.made-in-china.com/", type: "fabrikant", country: "CN", dropship: false, notes: "Fluitjes; MOQ 100. Plus vracht en invoer.", nextStep: "Vraag een sample en de totale prijs inclusief verzending voor 100 fluitjes." },
  { id: "cn-stove", name: "Pocket-stove fabrikant (Made-in-China)", url: "https://www.made-in-china.com/products-search/hot-china-products/Solid_Fuel_Stove.html", type: "fabrikant", country: "CN", dropship: false, nextStep: "Bestel 2 samples en test op stabiliteit en veiligheid." },
  { id: "cn-filter", name: "Waterfilter-rietje OEM", url: "https://www.made-in-china.com/", type: "fabrikant", country: "CN", dropship: false, notes: "MOQ 100–500 [SNIPPET]; controleer.", nextStep: "Vraag naar MOQ 100 en certificaten voor de filterwerking." },
  { id: "gearpoint", name: "Gearpoint", url: "https://www.gearpoint.nl/", type: "retail", country: "NL", dropship: false, notes: "Seven Oceans 500 g €5,95 excl. btw, op voorraad [GEZIEN]. NL-alternatief voor het rantsoen.", nextStep: "Plan B voor het rantsoen als Birlin-Mühle niet levert." },
  { id: "military-eu", name: "military.eu (Mil-Tec)", url: "https://www.military.eu/", type: "groothandel", country: "PL", dropship: false, b2b: "B2B-registratie (KvK + btw)", notes: "Kandidaat one-stop-shop: dekt naar schatting ~65% van de artikelen. Prijzen en MOQ alleen na login (pagina gaf 403). Conceptofferte: docs/offerte-aanvragen/one-stop-groothandel.md", nextStep: "Registreer als dealer (KvK + btw nodig) om prijzen en MOQ te zien. Mogelijk één leverancier voor veel artikelen." },
  { id: "mbs", name: "MBS Medizintechnik", url: "https://www.mbs-medizintechnik.de/", type: "groothandel", country: "DE", dropship: false, notes: "Netto prijzen zichtbaar; EHBO + langhoudbare voeding (~50% dekking). Verzending naar NL nog onbekend.", nextStep: "Vraag verzendkosten naar NL op; mogelijk één adres voor EHBO en voeding." },
  { id: "noodrantsoen-nl", name: "Noodrantsoen.nl", url: "https://www.noodrantsoen.nl/", type: "groothandel", country: "NL", dropship: false, notes: "Complete kits per pallet (60 st.), prijs op aanvraag. Is ook een directe concurrent.", nextStep: "Alleen ter vergelijking: dit is ook een concurrent." },
  { id: "huanyu", name: "Huanyu (noodradio)", url: "https://www.made-in-china.com/products-search/hot-china-products/Hand_Crank_Radio.html", type: "fabrikant", country: "CN", dropship: false, notes: "Radio met MOQ ≤ 100; ca. €10,80 landed [SCHATTING].", nextStep: "Plan B als de Action-radio geen FM of CE heeft." },
  { id: "mertto",name: "Guangzhou Mertto", url: "https://www.made-in-china.com/products-search/hot-china-products/Survival_Backpack.html", type: "fabrikant", country: "CN", dropship: false, notes: "Rugzak, samples vanaf 5 stuks.", nextStep: "Plan B voor een rugzak met eigen logo (vanaf 5 stuks)." },
];

const c = (euro: number) => Math.round(euro * 100);
const exVat = (inclEuro: number) => c(inclEuro / 1.21);
const usd = (dollar: number) => c(dollar * 0.9 * 1.25); // ±25% landed (vracht + invoer)

export const sourcing: SourcingOption[] = [
  // Water & voedsel: alleen EU-leveranciers (NVWA / biocidentoelating)
  { productId: "water-pakje-500", component: "Noodwater 500 ml (5 jaar)", perProduct: 1, supplierId: "viking-life", article: "Seven Oceans 0,5 L (doos 30)", url: "https://www.viking-life.com/products/additional-lsa/polar-survival/emergency-drinking-water-seven-oceans-05-ltr-30-pcscarton/", packSize: 30, packPriceCents: c(57), moq: 30, confidence: "schatting", chosen: true, note: "Prijs alleen via 'Add to inquiry'" },
  { productId: "water-pakje-500", component: "Water 0,5 L (budget, ±1 jaar)", perProduct: 1, supplierId: "action", article: "Flessenwater 0,5 L", url: "https://www.action.com/nl-nl/search/?q=water", packSize: 1, packPriceCents: c(0.32), moq: 1, confidence: "snippet", chosen: false, note: "Kort houdbaar; past niet bij 5-jaarbelofte" },
  { productId: "waterzuivering-tabletten", component: "Aquatabs 50 st.", perProduct: 1, supplierId: "rodastjarnan", article: "Aquatabs 50 tabletten", url: "https://rodastjarnan.com/en/water-purification/water-purification-tablets/aquatabs-water-purification-tablets-50-pcs-48901", packSize: 1, packPriceCents: exVat(7.5), moq: 1, confidence: "snippet", chosen: true },
  { productId: "noodrantsoen-3600", component: "Noodrantsoen 500 g", perProduct: 1, supplierId: "birlin-muehle", article: "Seven Oceans 500 g", url: "https://shop.birlin-muehle.de/am/oxid-oxid-9/7008415.html", packSize: 1, packPriceCents: c(5.14), moq: 1, confidence: "gezien", chosen: true, note: "Groothandel naar schatting €3,50–4,25" },
  { productId: "noodrantsoen-3600", component: "Noodrantsoen 500 g", perProduct: 1, supplierId: "gearpoint", article: "Seven Oceans 500 g", url: "https://www.gearpoint.nl/", packSize: 1, packPriceCents: c(5.95), moq: 1, confidence: "gezien", chosen: false, note: "NL-alternatief, op voorraad" },
  { productId: "maaltijd-gevriesdroogd", component: "Gevriesdroogde maaltijd", perProduct: 1, supplierId: "urban-survival", article: "Pro Ration maaltijd", url: "https://www.urbansurvival.nl/en/brands/pro-ration/?mode=list", packSize: 1, packPriceCents: c(10.55), moq: 1, confidence: "gezien", chosen: true, note: "Retail; zakelijke prijs (~€6–7) aanvragen" },

  // Action waar goedkoper (regel eigenaar)
  { productId: "noodradio-slinger", component: "Noodradio 4-in-1", perProduct: 1, supplierId: "action", article: "4-in-1 noodradio met zaklamp en powerbank (3222519)", url: "https://www.action.com/nl-nl/p/3222519/4-in-1-noodradio-met-zaklamp-en-powerbank/", packSize: 1, packPriceCents: exVat(9.95), moq: 1, confidence: "snippet", chosen: true, note: "Eerst 1 kopen: FM 87,5–108 MHz en CE controleren" },
  { productId: "noodradio-slinger", component: "Noodradio", perProduct: 1, supplierId: "huanyu", article: "Slingerradio (private label)", url: "https://www.made-in-china.com/products-search/hot-china-products/Hand_Crank_Radio.html", packSize: 1, packPriceCents: c(10.8), moq: 100, confidence: "schatting", chosen: false, note: "Plan B als Action-radio geen FM/CE heeft" },
  { productId: "hoofdlamp-led", component: "Hoofdlamp", perProduct: 1, supplierId: "action", article: "Grundig LED-hoofdlamp (3224850)", url: "https://www.action.com/nl-nl/search/?q=hoofdlamp", packSize: 1, packPriceCents: c(2.44), moq: 1, confidence: "snippet", chosen: true },
  { productId: "hoofdlamp-led", component: "AAA-batterijen (6)", perProduct: 6, supplierId: "action", article: "A-Force AAA", url: "https://www.action.com/nl-nl/search/?q=batterijen%20aaa", packSize: 6, packPriceCents: c(0.74), moq: 1, confidence: "snippet", chosen: true, note: "Houdbaarheid controleren" },
  { productId: "hoofdlamp-led", component: "AAA-batterijen (6)", perProduct: 6, supplierId: "123inkt", article: "Varta Industrial Pro AAA (10 st.)", url: "https://www.123inkt.nl/", packSize: 10, packPriceCents: c(4.55), moq: 10, confidence: "snippet", chosen: false, note: "7–10 jaar houdbaar" },
  { productId: "kaarsen-aansteker", component: "Waxinelichtjes (10)", perProduct: 10, supplierId: "action", article: "Theelichten 100 st.", url: "https://www.action.com/nl-nl/search/?q=waxinelichtjes", packSize: 100, packPriceCents: exVat(2.79), moq: 1, confidence: "gezien", chosen: true },
  { productId: "kaarsen-aansteker", component: "Aansteker", perProduct: 1, supplierId: "action", article: "Gasaansteker", url: "https://www.action.com/nl-nl/search/?q=aansteker", packSize: 1, packPriceCents: exVat(0.82), moq: 1, confidence: "gezien", chosen: true, note: "Geen stormaansteker bij Action. Gevaarlijke stof bij verzending" },
  { productId: "powerbank-solar-20000", component: "Powerbank 20.000 mAh", perProduct: 1, supplierId: "action", article: "Philips powerbank 20.000 mAh", url: "https://www.action.com/nl-nl/search/?q=powerbank", packSize: 1, packPriceCents: c(14.0), moq: 1, confidence: "snippet", chosen: true, note: "Lithium: verzendregels" },
  { productId: "powerbank-solar-20000", component: "Zonnepaneel 10 W", perProduct: 1, supplierId: "action", article: "Re-load zonnepaneel 10 W", url: "https://www.action.com/nl-nl/search/?q=zonnepaneel", packSize: 1, packPriceCents: c(5.77), moq: 1, confidence: "snippet", chosen: true },
  { productId: "handwarmers", component: "Handwarmers (5 paar)", perProduct: 1, supplierId: "action", article: "Thermofect handwarmers", url: "https://www.action.com/nl-nl/search/?q=handwarmers", packSize: 1, packPriceCents: c(2.45), moq: 1, confidence: "snippet", chosen: true, note: "THT controleren" },
  { productId: "hygiene-set", component: "Handgel + doekjes + vuilniszakken", perProduct: 1, supplierId: "action", article: "Hygiëneset (losse Action-artikelen)", url: "https://www.action.com/nl-nl/search/?q=handgel", packSize: 1, packPriceCents: c(2.71), moq: 1, confidence: "snippet", chosen: true },
  { productId: "multitool-ducttape", component: "Ducttape", perProduct: 1, supplierId: "action", article: "Ducttape 25 m", url: "https://www.action.com/nl-nl/search/?q=duct%20tape", packSize: 1, packPriceCents: c(1.21), moq: 1, confidence: "gezien", chosen: true },
  { productId: "co-melder", component: "CO-melder", perProduct: 1, supplierId: "action", article: "Smartwares FGA-1311", url: "https://www.action.com/nl-nl/search/?q=koolmonoxidemelder", packSize: 1, packPriceCents: c(10.55), moq: 1, confidence: "snippet", chosen: true, note: "EN 50291 controleren" },
  { productId: "tas-noodpakket", component: "Rugzak", perProduct: 1, supplierId: "action", article: "Rugzak (3223415)", url: "https://www.action.com/nl-nl/search/?q=rugzak", packSize: 1, packPriceCents: c(2.47), moq: 1, confidence: "snippet", chosen: true, note: "Eerst fysiek op kwaliteit checken" },
  { productId: "tas-noodpakket", component: "Rugzak met logo", perProduct: 1, supplierId: "mertto", article: "Survival backpack", url: "https://www.made-in-china.com/products-search/hot-china-products/Survival_Backpack.html", packSize: 1, packPriceCents: c(6.35), moq: 5, confidence: "gezien", chosen: false, note: "Plan B / met eigen logo" },

  // Overige leveranciers (goedkoper dan Action of niet bij Action)
  { productId: "ehbo-compact", component: "EHBO-set compact", perProduct: 1, supplierId: "hidalgo", article: "EHBO-kit 10–15 delig", url: "https://hidalgo.nl/product-category/4719-promotionele-artikelen/4722-gezondheid/4803-ehbo-kits/page/2", packSize: 1, packPriceCents: c(2.05), moq: 25, confidence: "gezien", chosen: true },
  { productId: "ehbo-compact", component: "EHBO-set compact", perProduct: 1, supplierId: "action", article: "EHBO-set", url: "https://www.action.com/nl-nl/search/?q=ehbo", packSize: 1, packPriceCents: c(3.3), moq: 1, confidence: "snippet", chosen: false, note: "Plan B zonder MOQ" },
  { productId: "fluitje", component: "Noodfluitje", perProduct: 1, supplierId: "dicde", article: "Survival whistle", url: "https://www.made-in-china.com/products-search/hot-china-products/Survival_Whistle.html", packSize: 1, packPriceCents: usd(0.34), moq: 100, confidence: "gezien", chosen: true },
  { productId: "kooktoestel-cartouche", component: "Opvouwbare brander", perProduct: 1, supplierId: "cn-stove", article: "Pocket stove", url: "https://www.made-in-china.com/products-search/hot-china-products/Solid_Fuel_Stove.html", packSize: 1, packPriceCents: usd(5.5), moq: 1, confidence: "gezien", chosen: true },
  { productId: "waterfilter", component: "Waterfilter-rietje", perProduct: 1, supplierId: "cn-filter", article: "Ultrafiltratie-rietje", url: "https://www.made-in-china.com/", packSize: 1, packPriceCents: usd(3.86), moq: 100, confidence: "snippet", chosen: true },
];

/** Catalogusproducten waarvoor nog geen bron met MOQ ≤ 100 is gevonden. */
export const openGaps = ["nooddeken", "noodtoilet-zakken", "multitool (MOQ ≥ 240 overal)", "ehbo-gezin", "documentenmap (waterdicht)"];
