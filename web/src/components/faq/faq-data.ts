import { site } from "@/config/site";
import {
  CO_ALARM_ID,
  availability,
  formatEuro,
  joinNl,
  lcFirst,
  packagePrice,
  ruleFor,
  shortName,
  upsellOffers,
} from "@/components/catalog/lookup";

export interface FaqItem {
  q: string;
  a: string;
}

// Alle bedragen en aantallen komen uit de pakketgegevens, zodat de antwoorden meeveranderen
// met wat de eigenaar in de admin instelt.
const extraNames = upsellOffers()
  .slice(0, 4)
  .map((u) => lcFirst(shortName(u.product)));
const coAlarm = availability(CO_ALARM_ID);
const hasJerrycan = !!ruleFor("jerrycan-10l");
const solar = availability("powerbank-solar-20000");
const waterExtra = availability("water-pakje-500") === "extra";
const foodExtra = availability("noodrantsoen-3600") === "extra" || availability("maaltijd-gevriesdroogd") === "extra";
const hasCassettes = !!ruleFor("gascassettes-3");

export const faq: FaqItem[] = [
  {
    q: "Wat zit er in het pakket?",
    a: `Eén pakket voor je hele huishouden, voor comfort en gezelligheid bij stroom- en gasuitval. Je komt samen de avond door met kaartspellen, een gezelschapsspel, een puzzelboek en een kleurboek, bij sfeervol licht van een oplaadbare lantaarn en een lichtsnoer. Met het mobiele gasstel${hasCassettes ? " en 3 butaan-gascassettes" : ""} maak je een warme maaltijd. Verder zitten er dekens, een powerbank, een slingerradio en de dingen die je vergeet in. De prijs is ${formatEuro(packagePrice())}, incl. btw.`,
  },
  {
    q: "Waarom zitten eten en water er niet in?",
    a: `Bewust. Water en houdbaar eten koop je goedkoper zelf, en vaak heb je al genoeg in huis. Reken op 3 liter water per persoon per dag.${
      hasJerrycan ? " De opvouwbare jerrycan zit in het pakket: vul hem met kraanwater zodra een storing dreigt." : ""
    } Voor eten pak je houdbare dingen uit je voorraadkast.${
      waterExtra || foodExtra ? " Liever kant-en-klaar? Houdbaar water en noodrantsoen kun je bij de kassa als extra toevoegen." : ""
    }`,
  },
  {
    q: "Wat zijn de extra's bij de kassa?",
    a: extraNames.length
      ? `In je winkelwagen bieden we losse spullen aan, zoals ${joinNl(extraNames)}. Je betaalt daarvoor de gewone losse prijs per stuk. Er zit geen pakketkorting of tijdelijke aanbieding op, en je hoeft niets te nemen.`
      : "Op dit moment bieden we geen losse extra's aan.",
  },
  {
    q: "Is dit een pakket om mee op pad te gaan?",
    a: "Nee. Het pakket is voor thuis. Bij een storing blijf je meestal gewoon binnen, terwijl stroom en gas het niet doen. Daarom zitten er dingen in als een lantaarn voor op tafel, spellen voor de avond en dekens voor op de bank. Geen survivalspullen als messen, kompassen of vuurstarters.",
  },
  {
    q: "Mag ik het gasstel binnen gebruiken?",
    a: `Gebruik het alleen buiten of bij een wijd open raam, en met een werkende CO-melder in dezelfde ruimte. Een gasstel maakt koolmonoxide (CO): dat ruik en zie je niet, en het kan dodelijk zijn. Gebruik het nooit in een kleine dichte ruimte en nooit om de kamer te verwarmen.${
      coAlarm === "pakket" ? " Een CO-melder zit in het pakket." : coAlarm === "extra" ? " Een CO-melder kun je bij de kassa als extra toevoegen." : ""
    } Hoofdpijn, duizelig of misselijk? Zet het gasstel uit, ga naar buiten en bel bij twijfel 112.`,
  },
  {
    q: "Zitten er gascassettes bij het gasstel?",
    a: `${hasCassettes ? "Ja, er zitten 3 butaan-gascassettes bij. " : ""}Eén cassette brandt ongeveer 1,5 à 2 uur op vol vermogen. Meer nodig? Losse cassettes vind je bij de supermarkt of de bouwmarkt${
      availability("gascassettes-3") === "extra" ? ", of je voegt ze bij de kassa als extra toe" : ""
    }. Bewaar ze koel en droog, en buiten bereik van kinderen.`,
  },
  {
    q: "Hoe laad ik mijn telefoon op zonder stroom?",
    a: `Met de powerbank uit het pakket: die laadt een telefoon 2 à 3 keer op.${
      solar === "extra" ? " Duurt de storing langer, dan kun je bij de kassa een powerbank met zonnepaneel toevoegen, die je overdag op de vensterbank weer bijlaadt." : ""
    } De noodradio heeft een slinger en een USB-uitgang, als laatste reserve. Tip: zet je telefoon op energiebesparing en vliegtuigmodus als je hem niet nodig hebt.`,
  },
  {
    q: "Moet ik een noodpakket kopen van de overheid?",
    a: "Nee. De Rijksoverheid adviseert om zelf genoeg in huis te hebben voor 72 uur, maar zegt nergens dat je een kant-en-klaar pakket moet kopen. Je kunt alles ook zelf verzamelen; de lijst staat op rijksoverheid.nl. Ons pakket richt zich op comfort en gezelligheid als stroom en gas uitvallen; bij elk item leggen we uit waarom het erin zit. Eten, water, contant geld en medicijnen regel je zelf.",
  },
  {
    q: "Hoe lang is alles houdbaar?",
    a: "De meeste spullen in het pakket bederven niet; de batterijen blijven jaren goed. Kraanwater in de jerrycan ververs je bij je controle. Neem je houdbaar water of noodrantsoen als extra, dan staat de houdbaarheid op de verpakking. De overheid raadt aan je noodvoorraad elke 6 maanden na te lopen. Met het abonnement 'Altijd vers' doen wij dat voor je en sturen we op tijd vervanging.",
  },
  {
    q: "Waarom zitten contant geld en medicijnen er niet in?",
    a: "Die kunnen we niet voor je inpakken. Het advies is €70 contant per volwassene en €30 per kind, omdat pinautomaten uitvallen bij een stroomstoring. Leg er ook je eigen medicijnen voor minstens 3 dagen bij.",
  },
  {
    q: "Kan ik mijn bestelling terugsturen?",
    a: "Ja, je hebt 14 dagen bedenktijd. Levensmiddelen en water waarvan de verzegeling is verbroken, kunnen we om hygiënische redenen niet terugnemen. Kijk op de retourpagina hoe het werkt.",
  },
  {
    q: "Leveren jullie ook in België?",
    a: "Ja, we leveren in Nederland en België.",
  },
  {
    q: "Kan ik als bedrijf, VvE of school bestellen?",
    a: "Ja. Voor grotere aantallen maken we een offerte op maat, eventueel met je eigen logo. Vul het formulier op de pagina Zakelijk in.",
  },
  {
    q: "Ik heb een andere vraag. Hoe bereik ik jullie?",
    a: `Mail ons op ${site.email}. We antwoorden op werkdagen.`,
  },
];
