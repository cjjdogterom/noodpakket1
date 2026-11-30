import { site } from "@/config/site";

export interface FaqItem {
  q: string;
  a: string;
}

export const faq: FaqItem[] = [
  {
    q: "Moet ik een noodpakket kopen van de overheid?",
    a: "Nee. De Rijksoverheid adviseert om zelf genoeg in huis te hebben voor 72 uur, maar zegt nergens dat je een kant-en-klaar pakket moet kopen. Je kunt alles ook zelf verzamelen; de lijst staat op rijksoverheid.nl. Wij bundelen het voor wie dat makkelijk vindt, en met 'Heb je al?' betaal je niet voor spullen die je al hebt.",
  },
  {
    q: "Hoe werkt 'Heb je al?'",
    a: "Kies een pakket en vink aan wat je al in huis hebt, bijvoorbeeld een zaklamp of een EHBO-doos. Dat item laten we weg en de prijs gaat direct omlaag: we trekken 85% van de losse prijs van dat item af. Het verschil dekt het samenstellen per bestelling.",
  },
  {
    q: "Waarom wordt de prijs niet nul als ik bijna alles afvink?",
    a: "Een pakket kost nooit minder dan 40% van de pakketprijs. De tas, het inpakken, de checklist en de verzending kosten ook geld, ook als er weinig in zit. Heb je bijna alles al? Dan zijn losse add-ons vaak handiger.",
  },
  {
    q: "Waarom zit er geen 9 liter water per persoon in?",
    a: "Het advies is 3 liter per persoon per dag, dus 9 liter voor drie dagen. Water is zwaar en duur om te versturen, terwijl je het grootste deel gratis zelf kunt opslaan. In onze pakketten zit daarom een startvoorraad houdbaar water (in Basis 72 is dat 3 liter), plus zuiveringstabletten of een waterfilter als back-up. Op elke pakketpagina staat precies hoeveel liter erin zit. Vul de rest aan met kraanwater in schone, goed afsluitbare flessen en ververs dat bij je halfjaarlijkse controle. Liever alles kant-en-klaar? Bestel dan de add-on Extra water.",
  },
  {
    q: "Hoe lang is alles houdbaar?",
    a: "Het drinkwater en de noodrantsoenen zijn 5 jaar houdbaar, de gevriesdroogde maaltijden ongeveer 7 jaar. De overheid raadt aan je noodvoorraad elke 6 maanden na te lopen. Met het abonnement 'Altijd vers' doen wij dat voor je en sturen we op tijd vervanging.",
  },
  {
    q: "Is de gasbrander veilig om binnen te gebruiken?",
    a: "Alleen bij een wijd open raam of buiten. Elke brander maakt koolmonoxide (CO): dat ruik en zie je niet, en het kan dodelijk zijn. Gebruik het toestel nooit in een kleine dichte ruimte en nooit als verwarming. Een CO-melder is een goede aanvulling.",
  },
  {
    q: "Waarom zitten contant geld en medicijnen er niet in?",
    a: "Die kunnen we niet voor je inpakken. Het advies is €70 contant per volwassene en €30 per kind, omdat pinautomaten uitvallen bij een stroomstoring. In elk pakket zit een waterdichte documentenmap met geldenvelop. Leg er ook je eigen medicijnen voor minstens 3 dagen bij.",
  },
  {
    q: "Zit er een gascartouche bij de brander?",
    a: "Nee. Gascartouches vallen onder de verzendregels voor gevaarlijke stoffen, daarom leveren we de brander zonder cartouche. Hij past op een standaard schroefcartouche, die je koopt bij de bouwmarkt of een outdoorwinkel. Bewaar die koel en buiten bereik van kinderen.",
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
