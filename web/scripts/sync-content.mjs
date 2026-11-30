// Leest de agent-definities (../.claude/agents/*.md), de voorgestelde agents (../docs/extra-agents.md)
// en alle documenten (../docs/**/*.md) en schrijft ze naar src/data/admin/*.generated.json,
// zodat de admin ze kan tonen. De JSON wordt mee-gecommit, zodat het ook werkt als ../ bij de build ontbreekt.
// Gebruik: npm run sync:content (draait ook automatisch vóór elke build)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootDir = path.resolve(webDir, "..");
const agentsDir = path.join(rootDir, ".claude", "agents");
const extraFile = path.join(rootDir, "docs", "extra-agents.md");
const outFile = path.join(webDir, "src", "data", "admin", "agents.generated.json");
const docsDir = path.join(rootDir, "docs");
const docsOutFile = path.join(webDir, "src", "data", "admin", "docs.generated.json");

// Indeling van de documenten in de admin (onbekende bestanden komen onder "Overig").
const CATEGORIES = {
  "README.md": ["Start", 0],
  "open-punten.md": ["Start", 1],
  "onderzoek-en-pakketten.md": ["Strategie", 1],
  "prijzen-en-marges.md": ["Strategie", 2],
  "automatisering.md": ["Strategie", 3],
  "leveranciers.md": ["Inkoop", 1],
  "inkoop-action.md": ["Inkoop", 2],
  "inkoop-one-stop.md": ["Inkoop", 3],
  "offerte-aanvragen/one-stop-groothandel.md": ["Inkoop", 4],
  "setup.md": ["Techniek", 1],
  "backend-notities.md": ["Techniek", 2],
  "frontend-notities.md": ["Techniek", 3],
  "design-referenties.md": ["Marketing", 1],
  "flyer-briefing.md": ["Marketing", 2],
  "extra-agents.md": ["Marketing", 3],
};

function listMarkdown(dir, prefix = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listMarkdown(path.join(dir, e.name), `${prefix}${e.name}/`) : e.name.endsWith(".md") ? [`${prefix}${e.name}`] : [],
  );
}

function syncDocs() {
  if (!fs.existsSync(docsDir)) {
    console.warn(`[sync-docs] ${docsDir} niet gevonden; bestaande JSON blijft staan.`);
    return;
  }
  const docs = listMarkdown(docsDir).map((file) => {
    const content = fs.readFileSync(path.join(docsDir, file), "utf8");
    const title = content.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? file;
    // "> **In het kort:** ..." (mag over meerdere >-regels lopen)
    const quote = content.match(/^>\s*\*\*In het kort:?\*\*:?\s*([\s\S]*?)(?:\n(?!>)|$)/m);
    const firstPara = content.replace(/^#.*$/m, "").trim().split(/\n\s*\n/).find((p) => p && !p.startsWith("#") && !p.startsWith("|"));
    const summary = (quote?.[1] ?? firstPara ?? "").replace(/^>\s?/gm, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim().slice(0, 400);
    const [category, order] = CATEGORIES[file] ?? ["Overig", 99];
    const slug = file.replace(/\.md$/, "").replace(/\//g, "--");
    const updatedAt = fs.statSync(path.join(docsDir, file)).mtime.toISOString();
    return { slug, file: `docs/${file}`, title, summary, category, order, updatedAt, content };
  });
  docs.sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order);
  fs.mkdirSync(path.dirname(docsOutFile), { recursive: true });
  fs.writeFileSync(docsOutFile, JSON.stringify({ generatedAt: new Date().toISOString(), docs }, null, 2) + "\n");
  console.log(`[sync-docs] ${docs.length} documenten → ${path.relative(webDir, docsOutFile)}`);
}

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

syncDocs();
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
