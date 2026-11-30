import { site } from "@/config/site";
import {
  CO_ALARM_ID,
  STOVE_ID,
  availability,
  findProduct,
  formatEuro,
  formatNumber,
  joinNl,
  lcFirst,
  packageStats,
  pkg,
  priceFor,
  ruleFor,
  ruleLabel,
  shortName,
  upsellOffers,
} from "@/components/catalog/lookup";

export interface FaqItem {
  q: string;
  a: string;
}

// Alle bedragen en aantallen komen uit de pakketgegevens, zodat de antwoorden meeveranderen
// met wat de eigenaar in de admin instelt.
const d = pkg.defaultPersons;
const perPersonNames = pkg.items
  .filter((i) => i.perPerson > 0)
  .flatMap((i) => {
    const p = findProduct(i.productId);
    return p ? [`${lcFirst(shortName(p))} (${ruleLabel({ perPerson: i.perPerson, perHousehold: i.perHousehold })})`] : [];
  });
const extraNames = upsellOffers()
  .slice(0, 4)
  .map((u) => lcFirst(shortName(u.product)));
const stove = availability(STOVE_ID);
const coAlarm = availability(CO_ALARM_ID);
const waterRule = ruleFor("water-pakje-500");
const litersPerPerson = waterRule ? packageStats(2).liters - packageStats(1).liters : 0;
const hasJerrycan = !!ruleFor("jerrycan-10l");
const solar = availability("powerbank-solar-20000");

const pricePerExtra =
  pkg.perPersonPriceCents > 0
    ? `Voor ${pkg.minPersons === 1 ? "1 persoon" : `${pkg.minPersons} personen`} betaal je ${formatEuro(priceFor(pkg.minPersons))}; elke persoon erbij kost ${formatEuro(pkg.perPersonPriceCents)}. Voor ${d} personen is dat ${formatEuro(priceFor(d))}.`
    : `De prijs is ${formatEuro(priceFor(pkg.minPersons))}, ongeacht het aantal personen.`;

export const faq: FaqItem[] = [
  {
    q: "Hoe werkt het: één pakket voor iedereen?",
    a: `Er is één noodpakket, gemaakt voor thuis zonder stroom, gas en kraanwater. Jij vult in voor hoeveel personen het is (${pkg.minPersons} tot ${pkg.maxPersons}). Wat iedereen zelf nodig heeft, zit er per persoon in${perPersonNames.length ? `: ${joinNl(perPersonNames)}` : ""}. Spullen die je samen deelt, zoals de radio en de lampen, zitten er één keer in voor het hele huishouden. ${pricePerExtra}`,
  },
  {
    q: "Hoeveel personen moet ik invullen?",
    a: `Iedereen die bij je in huis woont, ook kinderen. Twijfel je, bijvoorbeeld omdat er vaak iemand logeert? Kies dan één persoon meer. Je kunt het aantal tot het afrekenen nog aanpassen in je winkelwagen.`,
  },
  {
    q: "Wat zijn de extra's bij de kassa?",
    a: extraNames.length
      ? `In je winkelwagen bieden we een paar losse spullen aan die niet nodig zijn voor het 72-uursadvies, maar wel handig kunnen zijn, zoals ${joinNl(extraNames)}. Je betaalt daarvoor de gewone losse prijs per stuk. Er zit geen pakketkorting of tijdelijke aanbieding op, en je hoeft niets te nemen.`
      : "Op dit moment bieden we geen losse extra's aan. Het pakket zelf volgt het 72-uursadvies.",
  },
  {
    q: "Is dit een pakket om mee op pad te gaan?",
    a: "Nee. Het pakket is voor thuis. Bij een grote storing blijf je meestal gewoon binnen, terwijl stroom, gas en soms het kraanwater het niet doen. Daarom zitten er dingen in als een lantaarn voor de kamer, noodtoiletzakken voor je eigen toilet en dekens voor op de bank. Geen messen, kompassen of vuurstarters.",
  },
  {
    q: "Waarom zit er geen 9 liter water per persoon in?",
    a: `Het advies is 3 liter per persoon per dag, dus 9 liter per persoon voor drie dagen. Water is zwaar en duur om te versturen, terwijl kraanwater gratis is.${
      litersPerPerson > 0 ? ` In het pakket zit ${formatNumber(litersPerPerson)} liter houdbaar drinkwater per persoon.` : ""
    }${
      hasJerrycan
        ? " Daarnaast zit er een opvouwbare jerrycan van 10 liter in: vul hem met kraanwater zodra een storing dreigt, of meteen als de stroom uitvalt en er nog water uit de kraan komt."
        : " Vul daarnaast flessen en pannen met kraanwater zodra een storing dreigt."
    } Zuiveringstabletten zitten erbij voor als het water langer moet staan.`,
  },
  {
    q: "Mag ik het gasstel binnen gebruiken?",
    a: `${stove === "extra" ? "Het gasstel is een losse extra die je bij de kassa kunt toevoegen. " : ""}Gebruik het alleen buiten of bij een wijd open raam, en met een werkende CO-melder in dezelfde ruimte. Een gasstel maakt koolmonoxide (CO): dat ruik en zie je niet, en het kan dodelijk zijn. Gebruik het nooit in een kleine dichte ruimte en nooit om de kamer te verwarmen.${
      coAlarm === "pakket" ? " Een CO-melder zit in het pakket." : coAlarm === "extra" ? " Een CO-melder kun je bij de kassa als extra toevoegen." : ""
    } Hoofdpijn, duizelig of misselijk? Zet het gasstel uit, ga naar buiten en bel bij twijfel 112.`,
  },
  {
    q: "Zitten er gascassettes bij het gasstel?",
    a: "Nee. Gascassettes vallen onder de verzendregels voor gevaarlijke stoffen, daarom leveren we het gasstel zonder. Het werkt op standaard butaan-gascassettes, die je bij de supermarkt of de bouwmarkt koopt. Bewaar ze koel en buiten bereik van kinderen.",
  },
  {
    q: "Hoe laad ik mijn telefoon op zonder stroom?",
    a: `Met de powerbank uit het pakket: die laadt een telefoon 2 à 3 keer op.${
      solar === "extra" ? " Duurt de storing langer, dan kun je bij de kassa een powerbank met zonnepaneel toevoegen, die je overdag op de vensterbank weer bijlaadt." : ""
    } De noodradio heeft een slinger en een USB-uitgang, als laatste reserve. Tip: zet je telefoon op energiebesparing en vliegtuigmodus als je hem niet nodig hebt.`,
  },
  {
    q: "Moet ik een noodpakket kopen van de overheid?",
    a: "Nee. De Rijksoverheid adviseert om zelf genoeg in huis te hebben voor 72 uur, maar zegt nergens dat je een kant-en-klaar pakket moet kopen. Je kunt alles ook zelf verzamelen; de lijst staat op rijksoverheid.nl. Wij bundelen het voor wie dat makkelijk vindt, en bij elk item leggen we uit waarom het erin zit.",
  },
  {
    q: "Hoe lang is alles houdbaar?",
    a: "Het drinkwater en de noodrantsoenen zijn 5 jaar houdbaar en de batterijen minstens 7 jaar. Kraanwater in de jerrycan ververs je bij je controle. De overheid raadt aan je noodvoorraad elke 6 maanden na te lopen. Met het abonnement 'Altijd vers' doen wij dat voor je en sturen we op tijd vervanging.",
  },
  {
    q: "Waarom zitten contant geld en medicijnen er niet in?",
    a: "Die kunnen we niet voor je inpakken. Het advies is €70 contant per volwassene en €30 per kind, omdat pinautomaten uitvallen bij een stroomstoring. In het pakket zit een waterdichte documentenmap met geldenvelop. Leg er ook je eigen medicijnen voor minstens 3 dagen bij.",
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
    a: "Ja. Voor grotere aantallen maken we een offerte op maat, eventueel met je eigen logo op de tas. Vul het formulier op de pagina Zakelijk in.",
  },
  {
    q: "Ik heb een andere vraag. Hoe bereik ik jullie?",
    a: `Mail ons op ${site.email}. We antwoorden op werkdagen.`,
  },
];
