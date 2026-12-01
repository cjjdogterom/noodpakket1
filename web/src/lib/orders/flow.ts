/**
 * Orderverwerking zoals de eigenaar die ziet: Betaald -> Ingepakt -> Verzonden.
 * 'unfulfilled' en 'sent' (doorgezet naar de fulfilment-stub) betekenen allebei: betaald, nog inpakken.
 */
export type OrderStage = "open" | "paid" | "packed" | "shipped" | "delivered" | "canceled";

export const FLOW_STEPS: Array<{ stage: "paid" | "packed" | "shipped"; label: string }> = [
  { stage: "paid", label: "Betaald" },
  { stage: "packed", label: "Ingepakt" },
  { stage: "shipped", label: "Verzonden" },
];

export function orderStage(paymentStatus: string, fulfilmentStatus: string): OrderStage {
  if (fulfilmentStatus === "canceled" || ["failed", "expired", "canceled"].includes(paymentStatus)) return "canceled";
  if (paymentStatus !== "paid") return "open";
  if (fulfilmentStatus === "delivered") return "delivered";
  if (fulfilmentStatus === "shipped") return "shipped";
  if (fulfilmentStatus === "packed") return "packed";
  return "paid";
}

export const STAGE_LABEL: Record<OrderStage, string> = {
  open: "Wacht op betaling",
  paid: "Betaald · inpakken",
  packed: "Ingepakt · verzenden",
  shipped: "Verzonden",
  delivered: "Geleverd",
  canceled: "Geannuleerd / mislukt",
};

/** Index in FLOW_STEPS van de laatst afgeronde stap (-1 = nog niets). */
export function completedStepIndex(stage: OrderStage): number {
  if (stage === "shipped" || stage === "delivered") return 2;
  if (stage === "packed") return 1;
  if (stage === "paid") return 0;
  return -1;
}

/** Filterwaarden voor de orderlijst, vertaald naar database-statussen. */
export const STAGE_FILTERS: Record<string, { label: string; fulfilment: string[] }> = {
  inpakken: { label: "Te inpakken", fulfilment: ["unfulfilled", "sent"] },
  ingepakt: { label: "Ingepakt, nog verzenden", fulfilment: ["packed"] },
  verzonden: { label: "Verzonden", fulfilment: ["shipped", "delivered"] },
};
