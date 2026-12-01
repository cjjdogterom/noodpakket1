import Link from "next/link";
import type { Metadata } from "next";
import { company } from "@/config/site";
import { CompanyDetails, Fill } from "@/components/legal/CompanyDetails";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Retourneren" };

export default function RetourPage() {
  return (
    <LegalPage title="Retourneren" updated="30 november 2026">
      <p>Toch niet nodig? Je hebt 14 dagen bedenktijd na ontvangst, zonder dat je een reden hoeft te geven.</p>
      <p>
        <Link href="/ontbinden" className="font-semibold">
          Overeenkomst hier ontbinden →
        </Link>
      </p>

      <h2>Zo werkt het</h2>
      <ul>
        <li>
          Meld je retour binnen 14 dagen na ontvangst via <Link href="/ontbinden">Overeenkomst ontbinden</Link>, of per e-mail aan{" "}
          <a href={`mailto:${company.email}`}>{company.email}</a> met je bestelnummer. Je mag hiervoor ook het modelformulier hieronder
          gebruiken.
        </li>
        <li>Stuur de producten binnen 14 dagen na je melding terug, ongebruikt en zo veel mogelijk in de originele verpakking.</li>
        <li>De kosten van het terugsturen zijn voor jou.</li>
        <li>
          We betalen het aankoopbedrag, inclusief de oorspronkelijke verzendkosten, binnen 14 dagen na je melding terug via
          dezelfde betaalmethode. We mogen wachten met terugbetalen tot we de producten hebben ontvangen.
        </li>
        <li>Stuur je maar een deel terug, dan betalen we het deel terug dat bij die producten hoort.</li>
      </ul>

      <h2>Retouradres</h2>
      <p>
        <Fill value={company.legalName} label="bedrijfsnaam" />
        <br />
        <Fill value={company.street} label="straat en huisnummer" />
        <br />
        <Fill value={company.postalCode} label="postcode" /> <Fill value={company.city} label="plaats" />
      </p>

      <h2>Uitzonderingen</h2>
      <ul>
        <li>
          Butaan-gascassettes, aanstekers en lucifers zijn gevaarlijke stoffen. Die mag je niet zomaar met de post terugsturen: mail ons
          eerst, dan spreken we samen af hoe ze terugkomen.
        </li>
        <li>
          Heb je een product meer gebruikt dan nodig was om het te bekijken, dan kunnen we een vergoeding voor de waardevermindering
          inhouden.
        </li>
      </ul>

      <h2>Kapot of iets vergeten?</h2>
      <p>Mail ons binnen 14 dagen met een foto. We sturen het ontbrekende of beschadigde product kosteloos na.</p>

      <h2>Modelformulier voor herroeping</h2>
      <p>(Alleen invullen en terugsturen als je de overeenkomst wilt herroepen.)</p>
      <ul>
        <li>
          Aan: <Fill value={company.legalName} label="bedrijfsnaam" />, {company.email}
        </li>
        <li>Ik deel hierbij mee dat ik onze overeenkomst betreffende de verkoop van de volgende producten herroep: …</li>
        <li>Besteld op / ontvangen op: …</li>
        <li>Bestelnummer: …</li>
        <li>Naam en adres: …</li>
        <li>Datum: …</li>
      </ul>

      <h2>Onze gegevens</h2>
      <CompanyDetails />
    </LegalPage>
  );
}
