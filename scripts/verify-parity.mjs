import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const parityMapPath = path.join(rootDir, "ai-migration", "scenario-parity-map.json");
const legacyReportPath = path.join(rootDir, "legacy-selenium", "baseline-report.json");
const playwrightReportPath = path.join(rootDir, "playwright-migrated", "test-results", "results.json");
const outputReportPath = path.join(rootDir, "parity-report.md");

if (!fs.existsSync(playwrightReportPath)) {
  console.error(`Missing Playwright JSON report at ${playwrightReportPath}. Run 'npm test' in playwright-migrated first.`);
  process.exit(1);
}

const parityMap = JSON.parse(fs.readFileSync(parityMapPath, "utf8"));
const legacyReport = JSON.parse(fs.readFileSync(legacyReportPath, "utf8"));
const playwrightReport = JSON.parse(fs.readFileSync(playwrightReportPath, "utf8"));

function collectSpecs(suite, out = []) {
  for (const spec of suite.specs || []) {
    const passed = (spec.tests || []).every((t) =>
      (t.results || []).some((r) => r.status === "passed")
    );
    const durationMs = (spec.tests || []).reduce(
      (acc, t) => acc + (t.results || []).reduce((s, r) => s + (r.duration || 0), 0),
      0
    );
    out.push({ title: spec.title, ok: Boolean(spec.ok) && passed, durationMs });
  }
  for (const child of suite.suites || []) {
    collectSpecs(child, out);
  }
  return out;
}

const specs = [];
for (const suite of playwrightReport.suites || []) {
  collectSpecs(suite, specs);
}

const legacyById = new Map(legacyReport.scenarios.map((s) => [s.id, s]));
let missingOrFailed = 0;
const rows = [];

for (const entry of parityMap.scenarios) {
  const matched = specs.find((s) => s.title.includes(entry.playwrightTitlePattern));
  const legacy = legacyById.get(entry.legacyId);
  const status = matched && matched.ok ? "PARITY_PASS" : "PARITY_FAIL";
  if (status !== "PARITY_PASS") {
    missingOrFailed += 1;
  }
  rows.push({
    id: entry.legacyId,
    legacyTitle: entry.legacyTitle,
    legacyMs: legacy ? legacy.durationMs : 0,
    pwMs: matched ? Math.round(matched.durationMs) : 0,
    status,
  });
}

const legacyTotalMs = legacyReport.totalDurationMs;
const pwTotalMs = Math.round(playwrightReport.stats?.duration || rows.reduce((a, r) => a + r.pwMs, 0));
const speedupPct = legacyTotalMs > 0 ? (((legacyTotalMs - pwTotalMs) / legacyTotalMs) * 100).toFixed(1) : "0.0";

const lines = [
  "# Selenium-to-Playwright Parity & Runtime Report",
  "",
  `- **Legacy baseline (sequential Selenium):** ${legacyTotalMs} ms`,
  `- **Migrated Playwright (parallel workers):** ${pwTotalMs} ms`,
  `- **Wall-clock runtime reduction:** ${speedupPct}%`,
  `- **Coverage parity:** ${rows.length - missingOrFailed}/${rows.length} scenarios matched & passed`,
  "",
  "| Scenario | Legacy Title | Legacy (ms) | Playwright (ms) | Status |",
  "|---|---|---:|---:|---|",
  ...rows.map((r) => `| ${r.id} | ${r.legacyTitle} | ${r.legacyMs} | ${r.pwMs} | ${r.status} |`),
  "",
];

fs.writeFileSync(outputReportPath, lines.join("\n"), "utf8");
console.log(lines.join("\n"));

if (missingOrFailed > 0) {
  console.error(`Parity verification failed: ${missingOrFailed} scenario(s) missing or failed.`);
  process.exit(1);
}
