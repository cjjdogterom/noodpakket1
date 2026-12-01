import { Resend } from "resend";
import { env } from "@/lib/env";
import { site } from "@/config/site";

export interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Voorkomt dubbele mails bij retries (Resend idempotency key). */
  idempotencyKey?: string;
}

export type Mailer = (message: EmailMessage) => Promise<{ id: string | null; delivered: boolean }>;

let resend: Resend | null = null;

/** Verstuurt via Resend; zonder RESEND_API_KEY wordt de mail alleen gelogd. */
export const sendEmail: Mailer = async (message) => {
  const apiKey = env.resendApiKey();
  if (!apiKey) {
    console.info(`[e-mail:console] aan ${[message.to].flat().join(", ")}: ${message.subject}\n${message.text}`);
    return { id: null, delivered: false };
  }
  resend ??= new Resend(apiKey);
  const { data, error } = await resend.emails.send(
    {
      from: env.emailFrom(),
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      // Antwoorden op klantmails komen in de gewone mailbox van de winkel terecht.
      replyTo: message.replyTo ?? site.email,
    },
    message.idempotencyKey ? { idempotencyKey: message.idempotencyKey } : undefined,
  );
  if (error) throw new Error(`Resend: ${error.message}`);
  return { id: data?.id ?? null, delivered: true };
};

/** Mail naar de eigenaar (OWNER_EMAIL). Zonder adres: alleen loggen. */
export async function sendOwnerEmail(message: Omit<EmailMessage, "to">, mailer: Mailer = sendEmail) {
  const owner = env.ownerEmail();
  if (!owner) {
    console.warn(`[e-mail:eigenaar] OWNER_EMAIL ontbreekt; alleen gelogd: ${message.subject}\n${message.text}`);
    return { id: null, delivered: false };
  }
  return mailer({ ...message, to: owner });
}
