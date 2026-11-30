import type { Metadata } from "next";
import { site } from "@/config/site";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Retourneren" };

export default function RetourPage() {
  return (
    <LegalPage title="Retourneren" updated="30 november 2026">
      <p>Niet tevreden of toch niet nodig? Je hebt 14 dagen bedenktijd na ontvangst, zonder dat je een reden hoeft te geven.</p>
      <h2>Zo werkt het</h2>
      <ul>
        <li>Mail binnen 14 dagen na ontvangst naar {site.email} met je bestelnummer.</li>
        <li>Stuur de producten daarna binnen 14 dagen terug, ongebruikt en zo veel mogelijk in de originele verpakking.</li>
        <li>We betalen het aankoopbedrag binnen 14 dagen na je melding terug, via dezelfde betaalmethode.</li>
        <li>[Nog bepalen: wie de retourkosten betaalt.]</li>
      </ul>
      <h2>Uitzonderingen</h2>
      <ul>
        <li>
          Levensmiddelen en drinkwater waarvan de verzegeling na levering is verbroken, nemen we om hygiënische redenen niet
          terug.
        </li>
        <li>Gebruikte EHBO-materialen en hygiëneproducten kunnen we niet terugnemen.</li>
      </ul>
      <h2>Kapot of iets vergeten?</h2>
      <p>Mail ons met een foto. We sturen het ontbrekende of beschadigde product kosteloos na.</p>
    </LegalPage>
  );
}
