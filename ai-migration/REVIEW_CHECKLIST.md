# AI-Migrated Script Review Checklist

Before marking a migrated Playwright module ready for release parity:

- [ ] Scenario ID tag (`[SM-XX]`) matches `ai-migration/scenario-parity-map.json`.
- [ ] All legacy assertions from the Selenium/BDD step definitions are preserved in Playwright.
- [ ] Zero `page.waitForTimeout(...)` or fixed sleeps introduced by the AI assistant.
- [ ] Locators use `getByRole`, `getByLabel`, or `getByTestId` inside Page Objects (no raw XPath in specs).
- [ ] Negative/error-path assertions verify exact role/alert visibility and error message text.
- [ ] Test passes reliably in parallel (`--workers=4`) and passes `node scripts/verify-parity.mjs`.
