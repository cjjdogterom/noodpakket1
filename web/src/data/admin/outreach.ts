import "server-only";
import { company } from "@/config/site";

/** Een bedrijf in het getroffen gebied, met een openbaar zakelijk e-mailadres (zie prospects.json). */
export interface Prospect {
  name: string;
  category: string;
  address: string;
  postcode: string;
  website: string;
  email: string;
  emailSource: string;
  phone: string | null;
  legalForm: string;
  legalFormSource: string | null;
  note: string | null;
}

/**
 * Mag je dit bedrijf zonder voorafgaande toestemming mailen?
 * Telecommunicatiewet art. 11.7: rechtspersonen (B.V., N.V., stichting, vereniging) wel, mits met afmeldmogelijkheid.
 * Eenmanszaak, vof en maatschap gelden als natuurlijke personen: eerst toestemming nodig. Onbekend = niet aannemen.
 */
export function mayEmail(legalForm: string): boolean {
  return /^(b\.?v\.?|n\.?v\.?|stichting|vereniging|coöperatie|cooperatie)$/i.test(legalForm.trim());
}

export const OUTREACH_CODE = "BAARSJES10";

export function outreachEmail(p: Pick<Prospect, "name">): { subject: string; body: string } {
  const subject = "Na de stroomstoring van 30 november: noodpakketten voor de buurt";
  const body = [
    `Beste team van ${p.name},`,
    "",
    "Op 30 november zat een groot deel van De Baarsjes en Bos en Lommer urenlang zonder stroom. Wij zijn twee jongens uit de buurt en hebben daarna een noodpakket samengesteld voor als stroom en gas uitvallen: koken, licht, warmte, radio en opladen, in één doos.",
    "",
    `Voor bedrijven en organisaties in de buurt geven we 10% korting met de code ${OUTREACH_CODE} op https://zonderstroomengas.nl. Wilt u er meerdere, bijvoorbeeld voor uw locatie of uw personeel, dan maken we graag een voorstel.`,
    "",
    "Met vriendelijke groet,",
    "[jouw naam]",
    company.legalName || "[bedrijfsnaam zoals bij de KvK]",
    [company.street, `${company.postalCode} ${company.city}`.trim()].filter(Boolean).join(", ") || "[adres]",
    company.kvk ? `KvK ${company.kvk}` : "[KvK-nummer]",
    "https://zonderstroomengas.nl",
    "",
    "Wilt u geen e-mail meer van ons ontvangen? Antwoord dan met 'afmelden', dan mailen we u niet meer.",
  ].join("\n");
  return { subject, body };
}
