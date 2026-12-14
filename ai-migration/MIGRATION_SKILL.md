# AI Migration Skill: Legacy Selenium / BDD -> Playwright TypeScript

This reusable AI skill specification standardizes how coding assistants (Claude, GitHub Copilot, Cursor) translate legacy Selenium/SmartSpecs/Cucumber test cases into idiomatic Playwright TypeScript tests without losing assertion parity.

## 1. Locator Translation Rules
- **Avoid** brittle positional XPaths (`/html/body/div[2]/form/input[1]`).
- **Prefer** in order:
  1. `page.getByRole(...)` with accessible name
  2. `page.getByLabel(...)` for form inputs
  3. `page.getByTestId(...)` (`data-testid`) when semantic roles are ambiguous
- Keep all selectors encapsulated inside `pages/*Page.ts` Page Objects.

## 2. Synchronization & Flake Elimination
- **Remove** every `Thread.sleep(...)` and static pause.
- **Replace** explicit `WebDriverWait` boilerplate with Playwright web-first assertions:
  - `await expect(locator).toBeVisible()`
  - `await expect(locator).toContainText(...)`
  - `await expect(page).toHaveURL(...)`

## 3. Parity Preservation Rules
- Every legacy scenario ID (`SM-01` .. `SM-05`) MUST appear in the Playwright test title (e.g. `[SM-01] Operator login and Nostro balance display`).
- Map every legacy assertion 1:1 in `ai-migration/scenario-parity-map.json`.
- Never weaken assertions (e.g. do not replace exact status/amount checks with `toBeTruthy()`).

## 4. Parallel Execution Safety
- Tests must be independent and safe for parallel workers (`fullyParallel: true`).
- Use unique beneficiary names or payment IDs per test rather than mutating shared global rows.
