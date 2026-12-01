// E-mails aan de eigenaar.
import { site } from "@/config/site";
import { formatEuro } from "@/lib/money";
import type { OrderRecord } from "@/lib/orders/store";
import { button, escapeHtml, layout, p, type RenderedEmail } from "./layout";

export interface StockAlertLine {
  productId: string;
  name: string;
  available: number;
  minStock: number;
  suggestedOrderQty: number;
  expiring6m: number;
  firstExpiry: string | null;
  supplier: string | null;
}

/** Inkoopvoorstel. NOOIT automatisch bestellen: de eigenaar beslist. */
export function stockAlertEmail(lines: StockAlertLine[], expiringOnly: StockAlertLine[]): RenderedEmail {
  const subject = `Inkoopvoorstel: ${lines.length} product(en) onder minimumvoorraad`;
  const row = (l: StockAlertLine) =>
    `<tr><td style="padding:4px 8px 4px 0">${escapeHtml(l.name)}</td><td align="right">${l.available}</td><td align="right">${l.minStock}</td><td align="right"><b>${l.suggestedOrderQty}</b></td><td style="padding-left:8px">${escapeHtml(l.supplier ?? "-")}</td></tr>`;
  const table = (rows: StockAlertLine[]) =>
    `<table cellpadding="0" cellspacing="0" style="font-size:13px;width:100%"><tr style="color:#6b6b66"><td>Product</td><td align="right">Voorraad</td><td align="right">Min.</td><td align="right">Voorstel</td><td style="padding-left:8px">Leverancier</td></tr>${rows.map(row).join("")}</table>`;
  const expiringHtml = expiringOnly.length
    ? `<h3 style="font-size:15px">Verloopt binnen 6 maanden</h3><ul>${expiringOnly
        .map((l) => `<li>${escapeHtml(l.name)}: ${l.expiring6m} st. (eerste THT ${escapeHtml(l.firstExpiry ?? "-")})</li>`)
        .join("")}</ul>`
    : "";
  const html = layout(
    subject,
    [
      p("Dit is een voorstel. Er is niets besteld: bestel zelf bij de leverancier en boek de batch daarna in via /admin/batches."),
      lines.length ? table(lines) : p("Alle producten zitten boven de minimumvoorraad."),
      expiringHtml,
    ].join(""),
  );
  const text = [
    "Inkoopvoorstel (er is NIETS automatisch besteld):",
    ...lines.map((l) => `- ${l.name}: voorraad ${l.available}, min ${l.minStock}, voorstel ${l.suggestedOrderQty} (${l.supplier ?? "-"})`),
    expiringOnly.length ? "\nVerloopt binnen 6 maanden:" : "",
    ...expiringOnly.map((l) => `- ${l.name}: ${l.expiring6m} st. (eerste THT ${l.firstExpiry ?? "-"})`),
  ]
    .filter(Boolean)
    .join("\n");
  return { subject, html, text };
}

export function b2bLeadEmail(lead: {
  company: string;
  name: string;
  email: string;
  phone?: string;
  employees: string;
  message: string;
}): RenderedEmail {
  const subject = `Nieuwe zakelijke aanvraag: ${lead.company}`;
  const fields: Array<[string, string]> = [
    ["Bedrijf", lead.company],
    ["Naam", lead.name],
    ["E-mail", lead.email],
    ["Telefoon", lead.phone ?? "-"],
    ["Medewerkers", lead.employees],
  ];
  const html = layout(
    subject,
    `<table cellpadding="0" cellspacing="0" style="font-size:14px">${fields
      .map(([k, v]) => `<tr><td style="padding:3px 12px 3px 0;color:#6b6b66">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`)
      .join("")}</table>${p("Bericht:")}<blockquote style="margin:0;padding-left:12px;border-left:3px solid #e6e6e1">${escapeHtml(lead.message).replace(/\n/g, "<br>")}</blockquote>`,
  );
  const text = `${fields.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${lead.message}`;
  return { subject, html, text };
}

export function opsAlertEmail(title: string, lines: string[]): RenderedEmail {
  const subject = `[Actie nodig] ${title}`;
  const html = layout(subject, `<ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`);
  return { subject, html, text: lines.map((l) => `- ${l}`).join("\n") };
}


/** Melding aan de eigenaar: er is een bestelling betaald. */
export function newOrderOwnerEmail(order: OrderRecord): RenderedEmail {
  const subject = `Nieuwe bestelling #${order.orderNumber}: ${formatEuro(order.totalCents)}`;
  const adminUrl = `${site.url.replace(/\/$/, "")}/admin/orders/${order.id}`;
  const fields: Array<[string, string]> = [
    ["Klant", `${order.firstName} ${order.lastName}`],
    ["E-mail", order.email],
    ["Telefoon", order.phone ?? "-"],
    ["Adres", `${order.street} ${order.houseNumber}, ${order.postalCode} ${order.city} (${order.country})`],
    ["Totaal", formatEuro(order.totalCents)],
    ["Kortingscode", order.discountCode ? `${order.discountCode} (−${formatEuro(order.discountCents)})` : "-"],
  ];
  const items = order.items.map((i) => `${i.quantity}× ${i.name}: ${formatEuro(i.totalCents)}`);
  const html = layout(
    subject,
    `${p("Er is een bestelling betaald. Pak hem in en markeer hem in de admin als ingepakt en verzonden.")}
<table cellpadding="0" cellspacing="0" style="font-size:14px;margin:0 0 14px">${fields
      .map(([k, v]) => `<tr><td style="padding:3px 12px 3px 0;color:#6b6b66">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`)
      .join("")}</table>
<ul style="margin:0 0 18px;padding-left:18px">${items.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
${button(adminUrl, `Order #${order.orderNumber} openen`)}`,
  );
  const text = `Nieuwe bestelling #${order.orderNumber}\n\n${fields.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${items
    .map((l) => `- ${l}`)
    .join("\n")}\n\nOpenen: ${adminUrl}`;
  return { subject, html, text };
}

/** Melding aan de eigenaar: er is een chatbericht binnengekomen. */
export function chatOwnerEmail(chat: { id: string; name: string | null; email: string | null; message: string }): RenderedEmail {
  const who = chat.name ?? chat.email ?? "Een bezoeker";
  const subject = `Nieuw chatbericht van ${who}`;
  const adminUrl = `${site.url.replace(/\/$/, "")}/admin/chat/${chat.id}`;
  const html = layout(
    subject,
    `${p(`${who} stuurde een bericht via de chat op ${site.name}:`)}
<blockquote style="margin:0 0 18px;padding-left:12px;border-left:3px solid #e6e6e1">${escapeHtml(chat.message).replace(/\n/g, "<br>")}</blockquote>
${chat.email ? p(`E-mailadres van de bezoeker: ${chat.email}`) : p("De bezoeker heeft geen e-mailadres achtergelaten; antwoord in de chat.")}
${button(adminUrl, "Antwoorden in de admin")}`,
  );
  const text = `${who} stuurde een chatbericht:\n\n${chat.message}\n\n${chat.email ? `E-mail: ${chat.email}\n` : ""}Antwoorden: ${adminUrl}`;
  return { subject, html, text };
}

/** Melding aan de eigenaar: een klant heeft via de site de overeenkomst ontbonden. */
export function withdrawalOwnerEmail(w: {
  orderId: string;
  orderNumber: number;
  name: string;
  email: string;
  scope: string;
  note: string | null;
  receivedAt: string;
}): RenderedEmail {
  const subject = `[Actie nodig] Ontbinding bestelling #${w.orderNumber}`;
  const adminUrl = `${site.url.replace(/\/$/, "")}/admin/orders/${w.orderId}`;
  const lines: Array<[string, string]> = [
    ["Bestelling", `#${w.orderNumber}`],
    ["Klant", `${w.name} (${w.email})`],
    ["Wat", w.scope],
    ["Ontvangen", w.receivedAt],
    ["Toelichting", w.note ?? "-"],
  ];
  const html = layout(
    subject,
    `${p("Een klant heeft via de site de overeenkomst ontbonden. De klant heeft automatisch een ontvangstbevestiging gekregen. Betaal binnen 14 dagen terug (je mag wachten tot de producten binnen zijn).")}
<table cellpadding="0" cellspacing="0" style="font-size:14px;margin:0 0 14px">${lines
      .map(([k, v]) => `<tr><td style="padding:3px 12px 3px 0;color:#6b6b66">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`)
      .join("")}</table>
${button(adminUrl, `Order #${w.orderNumber} openen`)}`,
  );
  const text = `${lines.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpenen: ${adminUrl}`;
  return { subject, html, text };
}
