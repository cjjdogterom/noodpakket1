import { env } from "@/lib/env";
import { ConsoleFulfilment } from "./console";
import { MontaFulfilment } from "./monta";
import type { FulfilmentAdapter } from "./types";

export type { FulfilmentAdapter, FulfilmentOrder } from "./types";
export { toFulfilmentOrder } from "./types";

/** Kies de fulfilmentpartner via FULFILMENT_PROVIDER (console | monta). */
export function getFulfilmentAdapter(): FulfilmentAdapter {
  switch (env.fulfilmentProvider()) {
    case "monta":
      return new MontaFulfilment();
    default:
      return new ConsoleFulfilment();
  }
}
