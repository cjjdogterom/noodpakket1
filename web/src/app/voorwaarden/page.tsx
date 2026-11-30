import type { Metadata } from "next";
import Link from "next/link";
import { company, site } from "@/config/site";
import { CompanyDetails, Fill } from "@/components/legal/CompanyDetails";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Algemene voorwaarden" };

export default function VoorwaardenPage() {
  return (
    <LegalPage title="Algemene voorwaarden" updated="30 november 2026">
      <p>
        Deze voorwaarden gelden voor alle bestellingen bij {site.name}. Door te bestellen ga je ermee akkoord. Je kunt ze opslaan
        of printen; op verzoek sturen we ze je ook per e-mail.
      </p>

      <h2>1. Wie zijn wij</h2>
      <CompanyDetails />

      <h2>2. Definities</h2>
      <ul>
        <li>
          <strong>Wij</strong>: <Fill value={company.legalName} label="bedrijfsnaam" />, de verkoper.
        </li>
        <li>
          <strong>Jij</strong>: de klant die een bestelling plaatst. Bestel je als consument (niet voor je bedrijf), dan gelden ook
          alle rechten die de wet aan consumenten geeft.
        </li>
        <li>
          <strong>Bedenktijd</strong>: de termijn van 14 dagen waarin je een bestelling zonder reden kunt annuleren.
        </li>
      </ul>

      <h2>3. Aanbod en prijzen</h2>
      <ul>
        <li>Alle prijzen zijn in euro&apos;s en inclusief btw. Eventuele verzendkosten zie je vóór het betalen in je winkelwagen.</li>
        <li>
          We beschrijven de producten zo nauwkeurig mogelijk. Afbeeldingen zijn een indicatie; merk, kleur of uitvoering kan iets
          afwijken als een product tijdelijk niet leverbaar is. We vervangen het dan door een gelijkwaardig of beter product.
        </li>
        <li>Kennelijke fouten in prijs of omschrijving binden ons niet. We nemen dan contact met je op.</li>
      </ul>

      <h2>4. Bestellen en de overeenkomst</h2>
      <ul>
        <li>De overeenkomst komt tot stand zodra je de bestelling hebt betaald. Je ontvangt direct een orderbevestiging per e-mail.</li>
        <li>
          We mogen een bestelling weigeren of annuleren bij een gegronde reden, bijvoorbeeld bij misbruik of als een product niet
          meer leverbaar is. Je krijgt het betaalde bedrag dan binnen 14 dagen terug.
        </li>
      </ul>

      <h2>5. Betalen</h2>
      <p>
        Je betaalt vooraf via onze betaalprovider Mollie, bijvoorbeeld met iDEAL, creditcard of Bancontact. Wij zien en bewaren
        geen bank- of kaartgegevens.
      </p>

      <h2>6. Levering</h2>
      <ul>
        <li>We leveren in Nederland en België, op het adres dat je bij de bestelling opgeeft.</li>
        <li>
          We streven ernaar je bestelling binnen 5 werkdagen te leveren. Uiterlijk leveren we binnen 30 dagen. Lukt dat niet, dan
          laten we het je weten en mag je de bestelling kosteloos annuleren.
        </li>
        <li>Het risico voor beschadiging of verlies gaat op jou over op het moment dat het pakket bij je is afgeleverd.</li>
        <li>
          Butaan-gascassettes en producten met een lithiumaccu vallen onder vervoersregels voor gevaarlijke stoffen. Daarom kunnen
          deze apart of met een andere vervoerder worden verzonden.
        </li>
      </ul>

      <h2>7. Bedenktijd en retour</h2>
      <p>
        Als consument heb je 14 dagen bedenktijd na ontvangst. Hoe dat werkt en welke uitzonderingen er gelden, lees je op de
        pagina <Link href="/retour">Retourneren</Link>.
      </p>

      <h2>8. Garantie en klachten</h2>
      <ul>
        <li>
          Je hebt recht op een product dat doet wat je ervan mag verwachten (wettelijke garantie). Is iets kapot of klopt er iets
          niet, mail ons dan binnen een redelijke termijn na ontdekking met een foto via{" "}
          <a href={`mailto:${company.email}`}>{company.email}</a>.
        </li>
        <li>We reageren binnen 5 werkdagen en lossen het op met herstel, vervanging of terugbetaling.</li>
        <li>Garantie geldt niet bij verkeerd gebruik, eigen aanpassingen of normale slijtage.</li>
        <li>
          Komen we er samen niet uit, dan kun je het geschil voorleggen aan de bevoegde rechter. Je kunt ook een klacht indienen
          via <a href="https://www.consuwijzer.nl">ConsuWijzer</a> van de ACM.
        </li>
      </ul>

      <h2>9. Veilig gebruik</h2>
      <ul>
        <li>
          Gebruik het gasstel alleen buiten of bij een wijd open raam, nooit in een kleine dichte ruimte en nooit als verwarming:
          er is gevaar voor koolmonoxidevergiftiging. Volg altijd de gebruiksaanwijzing van de fabrikant.
        </li>
        <li>Laat kaarsen en waxinelichtjes nooit onbeheerd branden en houd ze buiten bereik van kinderen.</li>
        <li>Bewaar gascassettes koel en droog, uit de zon en weg van warmtebronnen.</li>
        <li>
          Het pakket is een hulpmiddel bij een stroom- of gasstoring. Het garandeert geen veiligheid in elke noodsituatie; volg
          altijd de aanwijzingen van de overheid en hulpdiensten.
        </li>
      </ul>

      <h2>10. Aansprakelijkheid</h2>
      <p>
        Onze aansprakelijkheid is beperkt tot het bedrag dat je voor de betreffende bestelling hebt betaald, behalve bij opzet of
        grove nalatigheid van onze kant. Deze beperking geldt niet als de wet dat voor consumenten niet toestaat.
      </p>

      <h2>11. Privacy</h2>
      <p>
        We gebruiken je gegevens alleen om je bestelling af te handelen. Lees meer in onze{" "}
        <Link href="/privacy">privacyverklaring</Link>.
      </p>

      <h2>12. Toepasselijk recht</h2>
      <p>
        Op deze voorwaarden en alle bestellingen is Nederlands recht van toepassing. Woon je als consument in België, dan behoud
        je de bescherming die het Belgische recht je biedt.
      </p>
    </LegalPage>
  );
}
