import { site } from "@/config/site";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Simpele, mailclient-vriendelijke HTML-opmaak. `bodyHtml` moet al ge-escaped zijn. */
export function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f2;font-family:Arial,Helvetica,sans-serif;color:#1d1d1b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:8px">
<tr><td style="padding:24px 28px;border-bottom:1px solid #e6e6e1;font-weight:bold;font-size:18px">${escapeHtml(site.name)}</td></tr>
<tr><td style="padding:24px 28px;font-size:15px;line-height:1.55">${bodyHtml}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #e6e6e1;font-size:12px;color:#6b6b66">${escapeHtml(site.name)} · ${escapeHtml(site.url)} · ${escapeHtml(site.email)}</td></tr>
</table></td></tr></table></body></html>`;
}

export const p = (text: string) => `<p style="margin:0 0 14px">${escapeHtml(text)}</p>`;
export const button = (href: string, label: string) =>
  `<p style="margin:20px 0"><a href="${escapeHtml(href)}" style="background:#1d1d1b;color:#ffffff;padding:12px 18px;border-radius:6px;text-decoration:none;display:inline-block">${escapeHtml(label)}</a></p>`;
