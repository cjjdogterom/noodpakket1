import type { Metadata } from "next";
import { company, site } from "@/config/site";
import { CompanyDetails } from "@/components/legal/CompanyDetails";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Privacyverklaring" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacyverklaring" updated="3 december 2026">
      <p>
        We gaan zorgvuldig om met je gegevens. We verzamelen alleen wat nodig is om je bestelling te leveren, en we verkopen
        niets door. Hieronder lees je wat we bewaren, waarom, en wat je rechten zijn.
      </p>

      <h2>Wie is verantwoordelijk</h2>
      <CompanyDetails />

      <h2>Welke gegevens en waarom</h2>
      <ul>
        <li>
          <strong>Bestellen:</strong> naam, adres, e-mailadres, telefoonnummer (optioneel), je bestelling en de betaalstatus. Nodig
          om je bestelling te leveren, je een bevestiging te sturen en klantenservice te geven (uitvoering van de overeenkomst).
        </li>
        <li>
          <strong>Betalen:</strong> dat regelt Mollie. Wij krijgen alleen te zien óf en hoe je hebt betaald, niet je bank- of
          kaartgegevens.
        </li>
        <li>
          <strong>Chat:</strong> je berichten, om je vraag te beantwoorden. Je browser bewaart een willekeurige code zodat je je eigen
          gesprek terugziet; wij bewaren alleen een versleutelde versie daarvan, en verder niets over wie je bent.
        </li>
        <li>
          <strong>Zakelijke aanvraag of e-mail:</strong> de gegevens die je zelf invult, om je vraag te beantwoorden.
        </li>
        <li>
          <strong>Boekhouding:</strong> facturen en betaalgegevens bewaren we omdat de wet dat verplicht (wettelijke plicht).
        </li>
      </ul>

      <h2>Hoe lang we het bewaren</h2>
      <ul>
        <li>Bestel- en factuurgegevens: 7 jaar, vanwege de fiscale bewaarplicht.</li>
        <li>Vragen, chatgesprekken en zakelijke aanvragen: maximaal 2 jaar na het laatste contact.</li>
      </ul>

      <h2>Met wie we gegevens delen</h2>
      <p>Alleen met partijen die we nodig hebben om de winkel te laten werken. Met hen hebben we afspraken over beveiliging:</p>
      <ul>
        <li>Mollie: betalingen.</li>
        <li>Vercel: hosting van de website.</li>
        <li>Supabase: opslag van bestellingen (database).</li>
        <li>Resend: versturen van e-mails zoals je orderbevestiging.</li>
        <li>Een vervoerder (bijvoorbeeld PostNL of DHL): je naam en adres, om het pakket te bezorgen.</li>
        <li>
          PDOK (Kadaster, Nederlandse overheid): bij het afrekenen zoekt je browser je adres op in de openbare
          adressendatabase, zodat je het niet helemaal hoeft te typen. Alleen wat je in het straatveld typt gaat daarheen; er
          wordt niets aan je bestelling of naam gekoppeld.
        </li>
      </ul>
      <p>Sommige van deze partijen kunnen gegevens buiten de EU verwerken; dat gebeurt dan op basis van de wettelijke waarborgen (zoals standaardcontractbepalingen).</p>

      <h2>Cookies en bezoekers tellen</h2>
      <p>
        We gebruiken geen reclame- of volgcookies. Je winkelwagen wordt alleen in je eigen browser bewaard. Daarvoor is geen
        toestemming nodig.
      </p>
      <p>
        We tellen hoeveel mensen de site bezoeken en welke pagina&apos;s ze bekijken, zonder cookies. Daarvoor maken we per dag een
        anonieme code van je IP-adres en browser, versleuteld met een geheime sleutel. Die code verandert elke dag en is niet terug
        te rekenen naar jou; je IP-adres slaan we niet op. We bewaren alleen de dag, de pagina, de anonieme code, de website
        waarvan je kwam (bijvoorbeeld google.com), het soort apparaat (telefoon, tablet of computer) en de stad en het land waaruit je
        ongeveer komt (geschat uit je IP-adres; dat adres zelf bewaren we niet), maximaal 13 maanden. We delen dit met niemand.
      </p>

      <h2>Jouw rechten</h2>
      <p>
        Je mag je gegevens inzien, laten verbeteren of laten verwijderen (voor zover we ze niet wettelijk moeten bewaren), en
        bezwaar maken tegen het gebruik ervan. Mail daarvoor naar <a href={`mailto:${company.email}`}>{company.email}</a>; we
        reageren binnen een maand. Ben je het niet eens met hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de{" "}
        <a href="https://autoriteitpersoonsgegevens.nl">Autoriteit Persoonsgegevens</a>.
      </p>

      <h2>Beveiliging</h2>
      <p>
        {site.name} gebruikt een beveiligde verbinding (https), en alleen de eigenaar heeft met een wachtwoord toegang tot de
        bestellingen.
      </p>
    </LegalPage>
  );
}
