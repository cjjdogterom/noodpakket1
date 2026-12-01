import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { WithdrawalForm } from "@/components/legal/WithdrawalForm";

export const metadata: Metadata = { title: "Overeenkomst ontbinden" };

export default function OntbindenPage() {
  return (
    <LegalPage title="Overeenkomst hier ontbinden" updated="1 december 2026">
      <p>
        Je hebt 14 dagen bedenktijd na ontvangst. Wil je je bestelling (of een deel ervan) ontbinden? Vul dit formulier in. Je krijgt
        direct een bevestiging per e-mail, met datum en tijd. Je hoeft geen reden te geven.
      </p>
      <div className="not-prose mt-8">
        <WithdrawalForm />
      </div>
    </LegalPage>
  );
}
