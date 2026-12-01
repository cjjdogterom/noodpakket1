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

/** Een product met een aantal (bijv. de uitgerekende inhoud van het pakket). */
export interface ItemQuantity {
  productId: string;
  quantity: number;
}

/**
 * Het ene noodpakket (opzet 30-11-2026). De eigenaar stelt het samen in /admin/pakket.
 * De klant kiest het aantal personen; de inhoud en de prijs schalen mee.
 * Bij de kassa worden losse extra's (upsells) aangeboden tegen de losse productprijs.
 */
export interface PackageItem {
  productId: string;
  /** Aantal per persoon (wordt vermenigvuldigd met het aantal personen). */
  perPerson: number;
  /** Vast aantal per huishouden, ongeacht het aantal personen. */
  perHousehold: number;
  /**
   * Hoeveel de pakketprijs (incl. btw) zakt als de klant dit onderdeel weglaat ("heb ik al").
   * 0 of leeg = dit onderdeel kan niet worden weggelaten. In te stellen in admin → Pakket.
   */
  removeCreditCents?: Cents;
}

export interface Upsell {
  productId: string;
  /** Korte verkoopzin bij de kassa, bijv. "Warm eten zonder gas". */
  pitch: string;
}

export interface PackageDef {
  name: string;
  subtitle: string;
  minPersons: number; // 1
  maxPersons: number; // 10
  defaultPersons: number; // 2
  /** Prijs incl. btw voor 1 persoon. */
  basePriceCents: Cents;
  /** Prijs incl. btw per extra persoon (vanaf de 2e). */
  perPersonPriceCents: Cents;
  items: PackageItem[];
  upsells: Upsell[];
}

/** Losse extra producten bij een bestelling (upsells), tegen de losse prijs. */
export interface ExtraItem {
  productId: string;
  quantity: number;
}

/** Wat de frontend naar POST /api/checkout stuurt. Prijzen berekent de server zelf. */
export interface CheckoutRequest {
  lines: Array<
    | { type: "package"; persons: number; extraItems?: ExtraItem[]; removedItems?: string[] }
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
  /** Kort bestelnummer (bijv. 10001), geen persoonsgegevens. */
  orderNumber?: number;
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
