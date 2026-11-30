// Leest de agent-definities uit ../.claude/agents/*.md en de voorgestelde agents uit
// ../docs/extra-agents.md, en schrijft ze naar src/data/admin/agents.generated.json
// zodat de admin ze kan tonen (ook op Vercel, waar ../.claude niet beschikbaar is).
// Gebruik: node scripts/sync-agents.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootDir = path.resolve(webDir, "..");
const agentsDir = path.join(rootDir, ".claude", "agents");
const extraFile = path.join(rootDir, "docs", "extra-agents.md");
const outFile = path.join(webDir, "src", "data", "admin", "agents.generated.json");

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2].trim() };
}

if (!fs.existsSync(agentsDir)) {
  console.warn(`[sync-agents] ${agentsDir} niet gevonden; bestaande JSON blijft staan.`);
  process.exit(0);
}

const active = fs
  .readdirSync(agentsDir)
  .filter((f) => f.endsWith(".md"))
  .sort()
  .map((file) => {
    const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(agentsDir, file), "utf8"));
    return {
      name: meta.name ?? file.replace(/\.md$/, ""),
      description: meta.description ?? "",
      model: meta.model ?? "standaard",
      tools: (meta.tools ?? "").split(",").map((t) => t.trim()).filter(Boolean),
      file: `.claude/agents/${file}`,
      instructions: body,
      status: "actief",
    };
  });

const proposed = [];
if (fs.existsSync(extraFile)) {
  for (const line of fs.readFileSync(extraFile, "utf8").split("\n")) {
    const cells = line.split("|").map((c) => c.trim());
    // | **naam** | wat | waarom |
    if (cells.length >= 5 && /^\*\*.+\*\*$/.test(cells[1])) {
      const name = cells[1].replace(/\*\*/g, "");
      if (active.some((a) => a.name === name)) continue;
      proposed.push({ name, description: cells[2], why: cells[3], status: "voorgesteld" });
    }
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ generatedAt: new Date().toISOString(), active, proposed }, null, 2) + "\n");
console.log(`[sync-agents] ${active.length} actieve en ${proposed.length} voorgestelde agents → ${path.relative(webDir, outFile)}`);
