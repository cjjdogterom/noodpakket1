import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Algemene voorwaarden" };

export default function VoorwaardenPage() {
  return (
    <LegalPage title="Algemene voorwaarden" updated="30 november 2026">
      <p>
        Deze voorwaarden gelden voor elke bestelling bij {site.name}. Door te bestellen ga je ermee akkoord.
      </p>
      <h2>1. Wie wij zijn</h2>
      <p>
        {site.name} verkoopt noodpakketten en losse aanvullingen online. Bedrijfsgegevens: [KvK-nummer], [btw-nummer],
        [vestigingsadres]. E-mail: {site.email}.
      </p>
      <h2>2. Aanbod en prijzen</h2>
      <ul>
        <li>Alle prijzen zijn in euro&apos;s en inclusief btw (9% voor voedsel en water, 21% voor overige producten).</li>
        <li>Met &lsquo;Heb je al?&rsquo; kun je items uit een pakket weglaten. De prijs die je op de betaalpagina ziet, is leidend.</li>
        <li>Kennelijke vergissingen of fouten in het aanbod binden ons niet.</li>
      </ul>
      <h2>3. Bestellen en betalen</h2>
      <p>
        De overeenkomst komt tot stand zodra je betaling is ontvangen. Je ontvangt daarvan een bevestiging per e-mail. Betalen
        gaat via een externe betaaldienst.
      </p>
      <h2>4. Levering</h2>
      <ul>
        <li>We leveren in Nederland en België.</li>
        <li>
          Het mobiele gasstel wordt zonder gascassettes geleverd, vanwege de verzendregels voor gevaarlijke stoffen. Producten met
          lithiumbatterijen worden volgens de geldende regels verzonden.
        </li>
      </ul>
      <h2>5. Bedenktijd en retour</h2>
      <p>
        Je hebt 14 dagen bedenktijd. Zie <Link href="/retour" className="text-pine underline">Retourneren</Link> voor de
        voorwaarden en uitzonderingen.
      </p>
      <h2>6. Abonnement Altijd vers</h2>
      <p>
        [Nog in te vullen: looptijd, opzegtermijn, welke producten worden vervangen, verzendkosten van vervangingen,
        prijswijzigingen.]
      </p>
      <h2>7. Veilig gebruik</h2>
      <p>
        Gebruik een gasstel nooit binnen in een dichte ruimte: er is gevaar op koolmonoxidevergiftiging. Volg altijd de
        gebruiksaanwijzing en de meegeleverde veiligheidskaart.
      </p>
      <h2>8. Garantie en klachten</h2>
      <p>
        Je hebt recht op een product dat doet wat je ervan mag verwachten. Klachten kun je mailen naar {site.email}. We
        reageren binnen 14 dagen.
      </p>
    </LegalPage>
  );
}
