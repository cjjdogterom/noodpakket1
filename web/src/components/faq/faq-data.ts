import { site } from "@/config/site";
import { CO_ALARM_ID, availability, formatEuro, packagePrice, ruleFor } from "@/components/catalog/lookup";

export interface FaqItem {
  q: string;
  a: string;
}

// Bedragen en beschikbaarheid komen uit de pakketgegevens.
const coAlarm = availability(CO_ALARM_ID);
const hasCassettes = !!ruleFor("gascassettes-3");
const foodWaterExtra =
  availability("water-pakje-500") === "extra" ||
  availability("noodrantsoen-3600") === "extra" ||
  availability("maaltijd-gevriesdroogd") === "extra";

export const faq: FaqItem[] = [
  {
    q: "Wat zit er in het pakket?",
    a: `Alles om thuis te koken, licht te hebben, warm te blijven, nieuws te volgen en op te laden als stroom en gas wegvallen. Eén pakket voor thuis, ${formatEuro(packagePrice())} incl. btw. Eten en water zitten er niet in.`,
  },
  {
    q: "Wat kost verzenden?",
    a: "Niets. We versturen gratis naar adressen in Nederland en België. Je betaalt alleen de prijs van het pakket.",
  },
  {
    q: "Zitten eten en water erin?",
    a: `Nee. Die koop je zelf${foodWaterExtra ? ", of je voegt ze toe bij de kassa" : ""}. Reken op 3 liter water per persoon per dag.`,
  },
  {
    q: "Mag ik het gasstel binnen gebruiken?",
    a: `Alleen bij een wijd open raam of buiten, nooit als verwarming. Een gasstel maakt koolmonoxide (CO): onzichtbaar, reukloos en gevaarlijk.${
      coAlarm === "pakket" ? " Een CO-melder zit in het pakket." : coAlarm === "extra" ? " Een CO-melder voeg je toe bij de kassa." : ""
    }`,
  },
  {
    q: "Hoe lang doe ik met het gas?",
    a: `${hasCassettes ? "Er zitten 3 butaan-gascassettes bij. " : ""}Eén cassette brandt ongeveer 1,5 tot 2 uur op vol vermogen.`,
  },
  {
    q: "Kan ik mijn bestelling terugsturen?",
    a: "Ja, je hebt 14 dagen bedenktijd. Op de retourpagina staat hoe het werkt.",
  },
  {
    q: "Hoe bereik ik jullie?",
    a: `Mail naar ${site.email}. We antwoorden op werkdagen.`,
  },
];
