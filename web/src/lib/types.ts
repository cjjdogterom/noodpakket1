// Gedeeld contract tussen frontend (website-bouwer) en backend (backend-betalingen).
// Wijzigingen hier altijd in beide kanten doorvoeren.

/** Bedragen altijd in centen (integer), inclusief btw. */
export type Cents = number;

export type VatRate = 9 | 21; // 9% voedsel/water, 21% overig

export type ProductCategory =
  | "water"
  | "voedsel"
  | "licht"
  | "communicatie"
  | "stroom"
  | "ehbo"
  | "warmte"
  | "koken"
  | "hygiene"
  | "gereedschap"
  | "documenten"
  | "verpakking";

export interface Product {
  id: string; // slug, bijv. "noodradio-slinger"
  name: string;
  category: ProductCategory;
  description: string;
  /** Waarom dit in het pakket zit (getoond op de site). */
  why: string;
  priceCents: Cents; // losse verkoopprijs incl. btw
  vatRate: VatRate;
  /** Houdbaarheid in maanden, null = onbeperkt. */
  shelfLifeMonths: number | null;
  /** Kan de klant dit al in huis hebben en dus weglaten in de configurator? */
  optionalInConfigurator: boolean;
  image?: string;
}

export interface BundleItem {
  productId: string;
  quantity: number;
}

/** Niveaus, oplopend. Elk niveau bevat alles van het vorige. */
export type BundleSlug = "basis" | "lite" | "pro" | "max";

/** Extra losse producten bovenop een pakket ("zelf bouwen"), tegen de losse prijs. */
export interface ExtraItem {
  productId: string;
  quantity: number;
}

export interface Bundle {
  slug: BundleSlug;
  name: string;
  subtitle: string;
  persons: string; // "1 persoon", "2–4 personen"
  priceCents: Cents; // pakketprijs incl. btw (goedkoper dan los)
  items: BundleItem[];
  highlight?: boolean;
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  priceCents: Cents;
  vatRate: VatRate;
}

/** Wat de frontend naar POST /api/checkout stuurt. Prijzen berekent de server zelf. */
export interface CheckoutRequest {
  lines: Array<
    | { type: "bundle"; slug: BundleSlug; quantity: number; excludeProductIds: string[]; extraItems?: ExtraItem[] }
    | { type: "addon"; id: string; quantity: number }
    | { type: "subscription"; plan: "altijd-vers-maand" | "altijd-vers-jaar" }
  >;
  customer: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    street: string;
    houseNumber: string;
    postalCode: string;
    city: string;
    country: "NL" | "BE";
  };
  discountCode?: string;
}

export interface CheckoutResponse {
  orderId: string;
  checkoutUrl: string; // Mollie-betaalpagina
}

// ---------------------------------------------------------------------------
// Toegevoegd door backend (additief).
// ---------------------------------------------------------------------------

/** Betaalstatus zoals GET /api/orders/[id]/status die teruggeeft. */
export type OrderPaymentStatus = "open" | "paid" | "failed" | "expired" | "canceled";

export interface OrderStatusResponse {
  status: OrderPaymentStatus;
}

/** Body voor POST /api/b2b-lead. `website` is een honeypot: onzichtbaar veld, altijd leeg laten. */
export interface B2BLeadRequest {
  company: string;
  name: string;
  email: string;
  phone?: string;
  employees: string | number;
  message: string;
  website?: string;
}

/** Foutformaat van alle API-routes. `details` bevat bij 400 o.a. veldfouten [{ path, message }]. */
export interface ApiErrorResponse {
  error: string;
  details?: unknown;
}
