import { redirect } from "next/navigation";

// Oude adres (vier niveaus) → het ene pakket.
export default function OldPakkettenPage() {
  redirect("/admin/pakket");
}
