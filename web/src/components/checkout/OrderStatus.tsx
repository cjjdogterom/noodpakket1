"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CircleCheck, CircleX, LoaderCircle, TriangleAlert } from "lucide-react";
import { site } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { buttonClass } from "@/components/ui/styles";

type Status = "open" | "paid" | "failed" | "expired" | "canceled";
type State = { kind: "loading" } | { kind: "status"; status: Status } | { kind: "error"; message: string };

const POLL_MS = 3000;
const MAX_POLLS = 20;

export function OrderStatus({ orderId }: { orderId: string | null }) {
  const { clear, ready } = useCart();
  const [state, setState] = useState<State>(() =>
    orderId ? { kind: "loading" } : { kind: "error", message: "We weten niet om welke bestelling het gaat." },
  );
  const [orderNumber, setOrderNumber] = useState<number | null>(null);
  const polls = useRef(0);
  const cleared = useRef(false);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      polls.current += 1;
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId!)}/status`, { cache: "no-store" });
        if (res.status === 404) {
          if (!cancelled) setState({ kind: "error", message: "We kunnen deze bestelling niet vinden." });
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { status?: Status; orderNumber?: number };
        if (cancelled) return;
        if (typeof data.orderNumber === "number") setOrderNumber(data.orderNumber);
        const status = data.status ?? "open";
        setState({ kind: "status", status });
        if (status === "open" && polls.current < MAX_POLLS) timer = setTimeout(poll, POLL_MS);
      } catch {
        if (cancelled) return;
        if (polls.current < 3) timer = setTimeout(poll, POLL_MS);
        else setState({ kind: "error", message: "We konden de status van je betaling nu niet ophalen." });
      }
    }

    poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderId]);

  const paid = state.kind === "status" && state.status === "paid";
  useEffect(() => {
    if (paid && ready && !cleared.current) {
      cleared.current = true;
      clear();
    }
  }, [paid, ready, clear]);

  if (state.kind === "loading" || (state.kind === "status" && state.status === "open")) {
    const gaveUp = state.kind === "status" && polls.current >= MAX_POLLS;
    return (
      <Panel icon={<LoaderCircle className="size-7 animate-spin text-pine" aria-hidden="true" />} title="We controleren je betaling">
        <p>
          {gaveUp
            ? "Je betaling is nog niet bevestigd. Soms duurt dat even. Je krijgt een e-mail zodra hij binnen is."
            : "Dit duurt meestal maar een paar seconden. Je hoeft niets te doen."}
        </p>
      </Panel>
    );
  }

  if (state.kind === "error") {
    return (
      <Panel icon={<TriangleAlert className="size-7 text-lamp" aria-hidden="true" />} title="Status onbekend">
        <p>
          {state.message} Heb je betaald? Dan krijg je een bevestiging per e-mail. Vragen? Mail{" "}
          <a href={`mailto:${site.email}`} className="font-medium text-pine underline">
            {site.email}
          </a>
          {orderId ? ` en noem je bestelnummer ${orderNumber ? `#${orderNumber}` : orderId}.` : "."}
        </p>
      </Panel>
    );
  }

  if (state.status === "paid") {
    return (
      <Panel icon={<CircleCheck className="size-7 text-pine" aria-hidden="true" />} title="Bedankt, je betaling is gelukt">
        <p>
          Je ontvangt een bevestiging per e-mail. We pakken je bestelling zo snel mogelijk in. Bestelnummer:{" "}
          <span className="tabular font-semibold">{orderNumber ? `#${orderNumber}` : orderId}</span>.
        </p>
        <p className="mt-3">
          Tip: zet een herinnering in je agenda om je pakket over 6 maanden na te lopen: zijn de batterijen nog vol en de
          powerbank opgeladen?
        </p>
        <Link href="/" className={buttonClass("primary", "mt-6")}>
          Terug naar de homepage
        </Link>
      </Panel>
    );
  }

  const label = state.status === "canceled" ? "geannuleerd" : state.status === "expired" ? "verlopen" : "mislukt";
  return (
    <Panel icon={<CircleX className="size-7 text-co" aria-hidden="true" />} title={`Je betaling is ${label}`}>
      <p>Er is niets afgeschreven. Je winkelwagen staat nog klaar, dus je kunt het gewoon opnieuw proberen.</p>
      <Link href="/winkelwagen" className={buttonClass("primary", "mt-6")}>
        Terug naar je winkelwagen
      </Link>
    </Panel>
  );
}

function Panel({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="mt-10 max-w-2xl rounded-[20px] bg-surface p-7 sm:p-10" role="status" aria-live="polite">
      {icon}
      <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{title}</h2>
      <div className="mt-3 text-[16px] leading-relaxed text-ink/85">{children}</div>
    </div>
  );
}
