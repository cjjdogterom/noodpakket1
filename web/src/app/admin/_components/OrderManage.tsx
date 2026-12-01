import { cancelOrder, deleteOrder, updateOrderDetails } from "../actions";
import { ActionForm } from "./ActionForm";
import { card, input } from "./ui";

interface OrderBasics {
  id: string;
  orderNumber: number;
  paymentStatus: string;
  fulfilmentStatus: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  country: string;
}

/** Order beheren: gegevens aanpassen, annuleren of (alleen onbetaald) verwijderen. */
export function OrderManage({ order }: { order: OrderBasics }) {
  const paid = order.paymentStatus === "paid";
  const canceled = order.fulfilmentStatus === "canceled";
  const shipped = ["shipped", "delivered"].includes(order.fulfilmentStatus);
  const field = (name: keyof OrderBasics, label: string, opts: { type?: string; className?: string; required?: boolean } = {}) => (
    <label className={`flex flex-col gap-1 text-sm ${opts.className ?? ""}`}>
      {label}
      <input name={name} type={opts.type ?? "text"} defaultValue={(order[name] as string | null) ?? ""} required={opts.required ?? true} className={input} />
    </label>
  );

  return (
    <section className={`${card} mt-4`}>
      <h2 className="font-semibold">Order beheren</h2>

      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-semibold text-pine">Klant- en adresgegevens aanpassen</summary>
        <p className="mt-2 text-xs text-muted">
          Bijvoorbeeld een verkeerd huisnummer. Bedragen en inhoud blijven zoals betaald; daarvoor annuleer je en betaal je (deels) terug.
        </p>
        <ActionForm action={updateOrderDetails} submitLabel="Gegevens opslaan" className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="orderId" value={order.id} />
          {field("firstName", "Voornaam")}
          {field("lastName", "Achternaam")}
          {field("email", "E-mail", { type: "email", className: "lg:col-span-2" })}
          {field("phone", "Telefoon", { required: false })}
          {field("street", "Straat")}
          {field("houseNumber", "Huisnummer")}
          {field("postalCode", "Postcode")}
          {field("city", "Woonplaats")}
          <label className="flex flex-col gap-1 text-sm">
            Land
            <select name="country" defaultValue={order.country} className={input}>
              <option value="NL">Nederland</option>
              <option value="BE">België</option>
            </select>
          </label>
          <div className="sm:col-span-2 lg:col-span-4" />
        </ActionForm>
      </details>

      {paid ? (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="text-sm font-semibold">{canceled ? "Order is geannuleerd" : "Order annuleren"}</h3>
          {canceled ? (
            <ActionForm action={cancelOrder} submitLabel="Annulering terugdraaien" className="mt-2">
              <input type="hidden" name="orderId" value={order.id} />
              <input type="hidden" name="undo" value="ja" />
            </ActionForm>
          ) : shipped ? (
            <p className="mt-1 text-sm text-muted">Al verzonden: laat de klant retourneren en betaal terug via Mollie (hierboven).</p>
          ) : (
            <ActionForm action={cancelOrder} submitLabel="Order annuleren" className="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <input type="hidden" name="orderId" value={order.id} />
              <label className="flex items-center gap-2">
                <input type="checkbox" name="confirm" value="ja" /> Ja, niet versturen
              </label>
              <span className="w-full text-xs text-muted">
                Betaalde orders kun je niet verwijderen (bewaarplicht 7 jaar). Betaal na annuleren terug via &quot;Terugbetalen via Mollie&quot;.
              </span>
            </ActionForm>
          )}
        </div>
      ) : (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="text-sm font-semibold">Order verwijderen</h3>
          <p className="mt-1 text-xs text-muted">Deze order is niet betaald ({order.paymentStatus}), dus je mag hem helemaal verwijderen.</p>
          <ActionForm action={deleteOrder} submitLabel={`Order #${order.orderNumber} verwijderen`} className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <input type="hidden" name="orderId" value={order.id} />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="confirm" value="ja" /> Ja, definitief verwijderen
            </label>
          </ActionForm>
        </div>
      )}
    </section>
  );
}
