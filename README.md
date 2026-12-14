# Selenium-to-Playwright Migration Kit (AI-Assisted + Parity Validation)

A runnable reference kit demonstrating how to migrate legacy **Selenium / Cucumber** UI & API test suites to **Playwright TypeScript** with **AI skill guardrails**, **parallel execution**, **auto-waiting**, and **automated coverage parity verification**.

> All applications, accounts, and wire transactions in this repository are synthetic.

## Architecture

```
legacy-selenium/          # Sequential Selenium + Cucumber reference suite & baseline timings
playwright-migrated/      # Parallel Playwright TS framework (POM, fixtures, web-first assertions)
ai-migration/             # Reusable AI migration skill, review checklist & 1:1 parity map
app/                      # Self-contained synthetic Cash Management Portal (Node.js)
scripts/verify-parity.mjs # Enforces 100% scenario parity and computes runtime speedup
```

## Key Engineering Practices Highlighted

1. **Standardized AI Migration (`ai-migration/MIGRATION_SKILL.md`):** Constrains AI coding assistants (Claude, Copilot, Cursor) to emit `getByRole`/`getByLabel`/`getByTestId` Page Objects, eliminate `Thread.sleep`, and preserve scenario IDs.
2. **Human Review Checklist (`ai-migration/REVIEW_CHECKLIST.md`):** Guards against weakened assertions and unsafe shared state before parallel runs.
3. **Automated Parity Gate (`scripts/verify-parity.mjs`):** Parses Playwright JSON results against `scenario-parity-map.json` and `legacy-selenium/baseline-report.json`, failing CI if any legacy scenario is missing or fails.

## Quick Start

```bash
# 1. Verify legacy Java/Selenium reference compiles
mvn -f legacy-selenium/pom.xml test-compile

# 2. Install and run the migrated Playwright suite (auto-starts app/server.js)
cd playwright-migrated
npm install
npx playwright install chromium
npm test

# 3. Verify 100% scenario parity and generate runtime comparison report
cd ..
node scripts/verify-parity.mjs
```
