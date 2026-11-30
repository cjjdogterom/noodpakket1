import { company, site } from "@/config/site";

/** Toont een bedrijfsgegeven, of een gemarkeerd "[invullen]" als het nog ontbreekt. */
export function Fill({ value, label }: { value: string; label: string }) {
  return value ? <>{value}</> : <mark className="rounded bg-lamp-soft px-1 text-ink">[invullen: {label}]</mark>;
}

/** Blok met alle bedrijfsgegevens. */
export function CompanyDetails() {
  return (
    <ul className="!list-none !ml-0 space-y-1 [&_li]:!ml-0 [&_li]:!list-none [&_li]:!pl-0">
      <li>
        <strong>
          <Fill value={company.legalName} label="bedrijfsnaam" />
        </strong>{" "}
        (handelend onder de naam {site.name})
      </li>
      <li>
        <Fill value={company.street} label="straat en huisnummer" />, <Fill value={company.postalCode} label="postcode" />{" "}
        <Fill value={company.city} label="plaats" />, {company.country}
      </li>
      <li>
        KvK-nummer: <Fill value={company.kvk} label="KvK-nummer" />
      </li>
      <li>
        Btw-nummer: <Fill value={company.vat} label="btw-nummer" />
      </li>
      <li>
        E-mail: <a href={`mailto:${company.email}`}>{company.email}</a>
      </li>
      <li>
        Telefoon: <Fill value={company.phone} label="telefoonnummer" />
      </li>
    </ul>
  );
}
