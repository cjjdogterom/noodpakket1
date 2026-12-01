import data from "@/data/admin/agents.generated.json";
import { Badge, card, formatDate, PageTitle } from "../_components/ui";

export const metadata = { title: "Agents" };

type ActiveAgent = (typeof data.active)[number];
/** Voorgestelde agents; expliciet getypeerd omdat de lijst leeg kan zijn (dan leidt TypeScript `never[]` af). */
interface ProposedAgent {
  name: string;
  description: string;
  why: string;
  status: string;
}
const proposed = data.proposed as ProposedAgent[];

function AgentCard({ agent }: { agent: ActiveAgent }) {
  return (
    <article className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-lg font-bold">{agent.name}</h2>
        <Badge tone="good">{agent.status}</Badge>
        <Badge>{agent.model}</Badge>
      </div>
      <p className="mt-2 text-sm">{agent.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {agent.tools.map((t) => (
          <span key={t} className="rounded bg-paper px-1.5 py-0.5 font-mono text-[11px] text-muted">
            {t.replace(/^mcp__Claude_Browser__/, "browser:")}
          </span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-pine">Instructies bekijken</summary>
        <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-paper p-3 font-mono text-xs leading-relaxed">
          {agent.instructions}
        </pre>
      </details>
      <p className="mt-3 font-mono text-[11px] text-muted">{agent.file}</p>
    </article>
  );
}

export default function AdminAgents() {
  return (
    <>
      <PageTitle
        sub={
          <>
            Agent-definities uit <code>.claude/agents/</code>. Bijgewerkt op {formatDate(data.generatedAt, true)}. Ververs met{" "}
            <code>npm run sync:agents</code>. Agents start je vanuit Claude Code, bijvoorbeeld: &ldquo;laat de flyer-ontwerper flyers maken&rdquo;.
          </>
        }
      >
        Agents
      </PageTitle>

      <section className="grid gap-4 md:grid-cols-2">
        {data.active.map((a) => (
          <AgentCard key={a.name} agent={a} />
        ))}
      </section>

      {proposed.length > 0 ? (
        <>
      <h2 className="mb-3 mt-10 font-display text-xl font-bold">Voorgesteld ({proposed.length})</h2>
      <p className="mb-4 text-sm text-muted">Nog niet aangemaakt. Vraag Claude om een van deze agents toe te voegen.</p>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {proposed.map((p) => (
          <article key={p.name} className="rounded-xl border border-dashed border-line bg-surface p-4">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{p.name}</h3>
              <Badge tone="warn">{p.status}</Badge>
            </div>
            <p className="mt-1.5 text-sm">{p.description}</p>
            <p className="mt-1.5 text-xs text-muted">{p.why}</p>
          </article>
        ))}
      </section>
        </>
      ) : null}
    </>
  );
}
