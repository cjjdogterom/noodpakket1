import { site } from "@/config/site";
import { addOns, bundles } from "@/data/catalog";
import { levelTheme } from "@/components/catalog/levels";
import { formatEuro, quantityIn, stoveLevelNames, waterLiters } from "@/components/catalog/lookup";

export interface FaqItem {
  q: string;
  a: string;
}

// Waarden komen uit de catalogus, zodat de antwoorden meeveranderen met het assortiment.
const first = bundles[0];
const persons = first?.persons ?? "2 personen";
const personAddOn = addOns.find((a) => a.id === "extra-persoon");
const levelList = bundles.map((b) => `${b.name} (${levelTheme[b.slug].theme.toLowerCase()})`).join(", ");
const levelLines = bundles.map((b) => `${b.name}: ${levelTheme[b.slug].question}`).join(" ");
const powerstationLevel = bundles.find((b) => quantityIn(b, "powerstation-300") > 0);
const coLevel = bundles.find((b) => quantityIn(b, "co-melder") > 0);

export const faq: FaqItem[] = [
  {
    q: `Wat is het verschil tussen ${bundles.map((b) => b.name).join(", ").replace(/, ([^,]*)$/, " en $1")}?`,
    a: `Het zijn vier niveaus van hetzelfde pakket, allemaal voor ${persons}: ${levelList}. Elk niveau bevat alles van het vorige, plus meer. ${levelLines} Zit je ertussenin? Bouw dan je eigen pakket: start bij een niveau en voeg losse spullen toe.`,
  },
  {
    q: "Is dit een pakket om mee op pad te gaan?",
    a: "Nee. Onze pakketten zijn voor thuis. Bij een grote storing blijf je meestal gewoon binnen, terwijl stroom, gas en soms het kraanwater het niet doen. Daarom zitten er dingen in als een lantaarn voor de kamer, noodtoiletzakken voor je eigen toilet, een jerrycan voor kraanwater en dekens voor op de bank. Geen messen, kompassen of vuurstarters.",
  },
  {
    q: "We zijn met meer dan 2 personen. Wat nu?",
    a: personAddOn
      ? `Elk pakket is voor ${persons}. Voeg per extra persoon '${personAddOn.name}' toe (${formatEuro(personAddOn.priceCents)}): ${personAddOn.description.charAt(0).toLowerCase()}${personAddOn.description.slice(1)} In de configurator kies je gewoon het aantal personen; wij rekenen het aantal extra personen uit.`
      : `Elk pakket is voor ${persons}. Met meer mensen bestel je een tweede pakket of stel je er zelf een samen.`,
  },
  {
    q: "Waarom zit er geen 9 liter water per persoon in?",
    a: `Het advies is 3 liter per persoon per dag, dus 9 liter per persoon voor drie dagen. Water is zwaar en duur om te versturen, terwijl kraanwater gratis is. Daarom zit er in elk pakket een opvouwbare jerrycan van 10 liter met kraantje: vul hem met kraanwater zodra een storing dreigt, of meteen als de stroom uitvalt en er nog water uit de kraan komt. Daarnaast zit er houdbaar drinkwater in (in ${first?.name ?? "Basis"} ${waterLiters(first).toLocaleString("nl-NL")} liter) en zuiveringstabletten voor als het water langer moet staan. Op elke pakketpagina staat precies hoeveel liter erin zit.`,
  },
  {
    q: "Hoe werkt zelf samenstellen?",
    a: "Je kiest een startniveau en het aantal personen. Wat je al in huis hebt, vink je weg: daarvan gaat 85% van de losse prijs van de pakketprijs af. Het verschil dekt het samenstellen per bestelling. Wil je iets extra, bijvoorbeeld een spul uit een hoger niveau? Dat voeg je toe tegen de losse prijs. De prijs zie je meteen, en komt je samenstelling dicht bij een hoger niveau, dan laten we zien wat dat complete pakket kost.",
  },
  {
    q: "Mag ik het gasstel binnen gebruiken?",
    a: `Alleen bij een wijd open raam, en met een werkende CO-melder in dezelfde ruimte. Een gasstel maakt koolmonoxide (CO): dat ruik en zie je niet, en het kan dodelijk zijn. Gebruik het nooit in een kleine dichte ruimte en nooit om de kamer te verwarmen. Daarom zit er ${coLevel ? `vanaf ${coLevel.name}` : "in elk pakket met een gasstel"} een CO-melder bij het gasstel. Hoofdpijn, duizelig of misselijk? Zet het gasstel uit, ga naar buiten en bel bij twijfel 112.`,
  },
  {
    q: "Wat kan ik op het powerstation aansluiten?",
    a: `Het powerstation${powerstationLevel ? ` (vanaf ${powerstationLevel.name})` : ""} heeft een 230V-stopcontact, USB en 12V, en bewaart 300 Wh. Reken met wat een apparaat per uur verbruikt. Ongeveer: een telefoon opladen kost 10 à 15 Wh, een laptop 50 à 60 Wh en een ledlamp van 10 watt 10 Wh per uur. Je laadt een telefoon dus zo'n 15 keer op, of houdt een ledlamp een dag of twee aan. Ook een klein medisch apparaat zoals een CPAP kan, kijk dan wel naar het verbruik op het typeplaatje. Apparaten die warmte maken, zoals een waterkoker, föhn, magnetron of elektrische kachel, vragen veel te veel. Met het zonnepaneel laad je het powerstation overdag weer bij, op een bewolkte dag langzamer.`,
  },
  {
    q: "Moet ik een noodpakket kopen van de overheid?",
    a: "Nee. De Rijksoverheid adviseert om zelf genoeg in huis te hebben voor 72 uur, maar zegt nergens dat je een kant-en-klaar pakket moet kopen. Je kunt alles ook zelf verzamelen; de lijst staat op rijksoverheid.nl. Wij bundelen het voor wie dat makkelijk vindt, en wat je al hebt vink je weg.",
  },
  {
    q: "Waarom wordt de prijs niet nul als ik bijna alles wegvink?",
    a: "Een pakket kost nooit minder dan 40% van de pakketprijs. De tas, het inpakken, de checklist en de verzending kosten ook geld, ook als er weinig in zit. Heb je bijna alles al? Kies dan een lager startniveau en voeg alleen toe wat je mist.",
  },
  {
    q: "Zitten er gascassettes bij het gasstel?",
    a: `Nee. Gascassettes vallen onder de verzendregels voor gevaarlijke stoffen, daarom leveren we het gasstel zonder. Het werkt op standaard butaan-gascassettes, die je bij de supermarkt of de bouwmarkt koopt. Bewaar ze koel en buiten bereik van kinderen. Het gasstel zit in ${stoveLevelNames()}.`,
  },
  {
    q: "Hoe lang is alles houdbaar?",
    a: "Het drinkwater en de noodrantsoenen zijn 5 jaar houdbaar, de gevriesdroogde maaltijden ongeveer 7 jaar en de batterijen minstens 7 jaar. Kraanwater in de jerrycan ververs je bij je controle. De overheid raadt aan je noodvoorraad elke 6 maanden na te lopen. Met het abonnement 'Altijd vers' doen wij dat voor je en sturen we op tijd vervanging.",
  },
  {
    q: "Waarom zitten contant geld en medicijnen er niet in?",
    a: "Die kunnen we niet voor je inpakken. Het advies is €70 contant per volwassene en €30 per kind, omdat pinautomaten uitvallen bij een stroomstoring. In elk pakket zit een waterdichte documentenmap met geldenvelop. Leg er ook je eigen medicijnen voor minstens 3 dagen bij.",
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
