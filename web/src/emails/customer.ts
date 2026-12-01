// E-mails aan klanten.
import { company, site } from "@/config/site";

/** Bedrijfsgegevens onder klantmails, zodra ze in site.ts zijn ingevuld. */
function companyLine(): string | null {
  const parts = [
    company.legalName,
    [company.street, `${company.postalCode} ${company.city}`.trim()].filter(Boolean).join(", "),
    company.kvk ? `KvK ${company.kvk}` : "",
    company.vat ? `btw ${company.vat}` : "",
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
import { formatEuro } from "@/lib/money";
import type { OrderRecord } from "@/lib/orders/store";
import { button, escapeHtml, layout, p, type RenderedEmail } from "./layout";

function itemsTable(order: OrderRecord) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${i.quantity}× ${escapeHtml(i.name)}</td><td align="right" style="padding:6px 0">${escapeHtml(formatEuro(i.totalCents))}</td></tr>`,
    )
    .join("");
  const extra = [
    order.discountCents ? ["Korting", `−${formatEuro(order.discountCents)}`] : null,
    ["Verzending", order.shippingCents ? formatEuro(order.shippingCents) : "Gratis"],
    ["Totaal (incl. btw)", formatEuro(order.totalCents)],
    order.vat9Cents ? ["Waarvan btw 9%", formatEuro(order.vat9Cents)] : null,
    order.vat21Cents ? ["Waarvan btw 21%", formatEuro(order.vat21Cents)] : null,
  ]
    .filter((r): r is string[] => !!r)
    .map(([k, v]) => `<tr><td style="padding:4px 0;color:#6b6b66">${escapeHtml(k)}</td><td align="right" style="padding:4px 0">${escapeHtml(v)}</td></tr>`)
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6e6e1;border-bottom:1px solid #e6e6e1;margin:8px 0 18px">${rows}${extra}</table>`;
}

function itemsText(order: OrderRecord) {
  return [
    ...order.items.map((i) => `- ${i.quantity}x ${i.name}: ${formatEuro(i.totalCents)}`),
    order.discountCents ? `Korting: -${formatEuro(order.discountCents)}` : "",
    `Totaal (incl. btw): ${formatEuro(order.totalCents)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function orderConfirmationEmail(order: OrderRecord): RenderedEmail {
  const subject = `Bedankt voor je bestelling #${order.orderNumber}`;
  const hasSubscription = !!order.subscriptionPlanId;
  const address = `${order.street} ${order.houseNumber}, ${order.postalCode} ${order.city}`;
  const html = layout(
    subject,
    [
      p(`Hoi ${order.firstName},`),
      p(`We hebben je betaling ontvangen. Je bestelling #${order.orderNumber} wordt zo snel mogelijk ingepakt en verstuurd naar ${address}.`),
      itemsTable(order),
      hasSubscription
        ? p("Je abonnement Altijd vers is actief. Wij houden de houdbaarheid van je pakket bij en sturen op tijd vervangende producten.")
        : "",
      p("Je ontvangt een e-mail met de track-and-trace-code zodra je pakket onderweg is."),
      p(
        `Bedenktijd: je mag de bestelling tot 14 dagen na ontvangst zonder reden ontbinden. Dat doe je op ${site.url.replace(/\/$/, "")}/ontbinden (daar staat ook het modelformulier) of door ons te mailen. Lees ook onze voorwaarden: ${site.url.replace(/\/$/, "")}/voorwaarden.`,
      ),
      p(`Vragen? Beantwoord deze mail of mail naar ${site.email}.`),
      companyLine() ? p(companyLine()!) : "",
    ].join(""),
  );
  const text = [
    `Hoi ${order.firstName},`,
    `We hebben je betaling ontvangen. Bestelling #${order.orderNumber} gaat naar ${address}.`,
    itemsText(order),
    hasSubscription ? "Je abonnement Altijd vers is actief." : "",
    `Bedenktijd: 14 dagen na ontvangst. Ontbinden: ${site.url.replace(/\/$/, "")}/ontbinden`,
    `Vragen? Mail naar ${site.email}.`,
    companyLine() ?? "",
  ]
    .filter(Boolean)
    .join("\n\n");
  return { subject, html, text };
}

export function replacementOrderEmail(order: OrderRecord): RenderedEmail {
  const subject = `Je vervangingspakket (Altijd vers) is onderweg naar je toe`;
  const list = order.items.map((i) => `${i.quantity}× ${i.name}`);
  const html = layout(
    subject,
    [
      p(`Hoi ${order.firstName},`),
      p("Een paar producten in je noodpakket naderen hun houdbaarheidsdatum. Via je abonnement Altijd vers sturen we deze kosteloos opnieuw:"),
      `<ul>${list.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`,
      p("Vervang de oude exemplaren als het pakket binnen is. Water en voedsel van vlak voor de datum kun je gewoon gebruiken."),
    ].join(""),
  );
  const text = `Hoi ${order.firstName},\n\nVia Altijd vers sturen we deze producten opnieuw:\n${list.map((l) => `- ${l}`).join("\n")}`;
  return { subject, html, text };
}

export function shipmentEmail(order: { firstName: string; orderNumber: number }, trackingUrl: string | null, carrier: string | null): RenderedEmail {
  const subject = `Je bestelling #${order.orderNumber} is onderweg`;
  const html = layout(
    subject,
    [
      p(`Hoi ${order.firstName},`),
      p(`Je pakket is verzonden${carrier ? ` met ${carrier}` : ""}.`),
      trackingUrl ? button(trackingUrl, "Volg je pakket") : "",
    ].join(""),
  );
  const text = `Hoi ${order.firstName},\n\nJe pakket is verzonden${carrier ? ` met ${carrier}` : ""}.${trackingUrl ? `\nVolg je pakket: ${trackingUrl}` : ""}`;
  return { subject, html, text };
}

export function reviewInviteEmail(firstName: string, reviewUrl: string): RenderedEmail {
  const subject = "Hoe bevalt je noodpakket?";
  const html = layout(
    subject,
    [
      p(`Hoi ${firstName},`),
      p("Je noodpakket is een week in huis. Zou je in een minuut willen laten weten wat je ervan vindt? Daar helpen we andere mensen mee."),
      button(reviewUrl, "Schrijf een review"),
    ].join(""),
  );
  return { subject, html, text: `Hoi ${firstName},\n\nHoe bevalt je noodpakket? Laat een review achter: ${reviewUrl}` };
}

export function expiryReminderEmail(
  firstName: string,
  items: Array<{ name: string; expiresOn: string; quantity: number }>,
): RenderedEmail {
  const subject = "Een paar producten in je noodpakket verlopen binnenkort";
  const fmt = (d: string) => new Date(d).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  const lines = items.map((i) => `${i.quantity}× ${i.name}: houdbaar tot ${fmt(i.expiresOn)}`);
  const html = layout(
    subject,
    [
      p(`Hoi ${firstName},`),
      p("Een noodpakket werkt alleen als alles nog goed is. Deze producten verlopen binnenkort:"),
      `<ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`,
      p("Bestel ze los bij, of neem het abonnement Altijd vers: dan vervangen wij ze automatisch."),
      button(site.url, "Naar de webshop"),
    ].join(""),
  );
  const text = `Hoi ${firstName},\n\nDeze producten verlopen binnenkort:\n${lines.map((l) => `- ${l}`).join("\n")}\n\n${site.url}`;
  return { subject, html, text };
}

export function subscriptionPaymentFailedEmail(firstName: string, attempt: number, willPause: boolean): RenderedEmail {
  const subject = "Je betaling voor Altijd vers is niet gelukt";
  const body = willPause
    ? "Ook deze incasso is niet gelukt. We hebben je abonnement daarom gepauzeerd. Wil je het weer starten? Beantwoord dan deze mail."
    : `Je automatische betaling voor Altijd vers is niet gelukt (poging ${attempt}). Zorg dat er voldoende saldo is: we proberen het bij de volgende termijn opnieuw. Klopt er iets niet? Beantwoord deze mail.`;
  const html = layout(subject, [p(`Hoi ${firstName},`), p(body)].join(""));
  return { subject, html, text: `Hoi ${firstName},\n\n${body}` };
}

export function subscriptionPausedEmail(firstName: string): RenderedEmail {
  return subscriptionPaymentFailedEmail(firstName, 0, true);
}

/** Antwoord van de eigenaar op een chatvraag, voor bezoekers die hun e-mailadres achterlieten. */
export function chatReplyEmail(name: string | null, reply: string): RenderedEmail {
  const subject = `Antwoord op je vraag aan ${site.name}`;
  const html = layout(
    subject,
    `${p(`Hoi${name ? ` ${name}` : ""},`)}${p("Je stelde een vraag via de chat op onze site. Dit is ons antwoord:")}
<blockquote style="margin:0 0 18px;padding-left:12px;border-left:3px solid #e6e6e1">${escapeHtml(reply).replace(/\n/g, "<br>")}</blockquote>
${p("Je kunt gewoon verder chatten op de site, of deze mail beantwoorden.")}
${button(site.url, `Naar ${site.name}`)}`,
  );
  const text = `Hoi${name ? ` ${name}` : ""},\n\nJe stelde een vraag via de chat. Ons antwoord:\n\n${reply}\n\n${site.url}`;
  return { subject, html, text };
}

/**
 * Ontvangstbevestiging van een ontbinding (herroeping) via de functie "Overeenkomst ontbinden".
 * De wet (art. 6:230oa BW) vraagt een bevestiging op een duurzame drager, met datum en tijd.
 */
export function withdrawalConfirmationEmail(w: {
  name: string;
  orderNumber: number;
  scope: string;
  receivedAt: string;
}): RenderedEmail {
  const subject = `Ontvangen: je ontbinding van bestelling #${w.orderNumber}`;
  const when = new Intl.DateTimeFormat("nl-NL", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Amsterdam" }).format(new Date(w.receivedAt));
  const html = layout(
    subject,
    `${p(`Hoi ${w.name},`)}${p(`We hebben op ${when} je verzoek ontvangen om de overeenkomst voor bestelling #${w.orderNumber} te ontbinden (${w.scope}).`)}
${p("Stuur de producten binnen 14 dagen terug. Hoe dat werkt en naar welk adres, lees je op onze retourpagina. We betalen je binnen 14 dagen na vandaag terug via dezelfde betaalmethode; we mogen wachten tot we de producten hebben ontvangen.")}
${button(`${site.url.replace(/\/$/, "")}/retour`, "Naar de retourpagina")}
${p(`Vragen? Mail ons op ${site.email}.`)}`,
  );
  const text = `Hoi ${w.name},\n\nWe hebben op ${when} je verzoek ontvangen om de overeenkomst voor bestelling #${w.orderNumber} te ontbinden (${w.scope}).\n\nStuur de producten binnen 14 dagen terug; zie ${site.url}/retour. We betalen binnen 14 dagen terug.\n\nVragen? ${site.email}`;
  return { subject, html, text };
}
