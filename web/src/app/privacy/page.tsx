import type { Metadata } from "next";
import { site } from "@/config/site";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Privacyverklaring" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacyverklaring" updated="30 november 2026">
      <p>
        {site.name} gaat zorgvuldig om met je persoonsgegevens en houdt zich aan de Algemene verordening gegevensbescherming
        (AVG). We verzamelen niet meer dan nodig is.
      </p>
      <h2>Welke gegevens</h2>
      <ul>
        <li>Naam, adres, e-mailadres en (optioneel) telefoonnummer: om je bestelling te leveren.</li>
        <li>Wat je bestelt en welke items je hebt weggelaten: om je pakket goed samen te stellen.</li>
        <li>Bij het abonnement: de houdbaarheidsdatums van je producten, om je op tijd te kunnen waarschuwen.</li>
        <li>Bij een zakelijke aanvraag: de gegevens die je in het formulier invult.</li>
      </ul>
      <h2>Met wie we gegevens delen</h2>
      <p>
        Alleen met partijen die we nodig hebben om je bestelling af te handelen: de betaaldienst, de vervoerder en onze
        hosting- en e-maildienst. [Namen van verwerkers nog aanvullen.] We verkopen je gegevens nooit.
      </p>
      <h2>Hoe lang</h2>
      <p>Bestelgegevens bewaren we 7 jaar vanwege de fiscale bewaarplicht. Overige gegevens niet langer dan nodig.</p>
      <h2>Cookies</h2>
      <p>
        We gebruiken alleen functionele opslag in je browser, bijvoorbeeld om je winkelwagen te onthouden. Geen
        advertentiecookies.
      </p>
      <h2>Je rechten</h2>
      <p>
        Je mag je gegevens inzien, laten corrigeren of laten verwijderen. Mail daarvoor naar {site.email}. Ben je niet
        tevreden over hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.
      </p>
    </LegalPage>
  );
}
