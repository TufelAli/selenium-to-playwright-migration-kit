import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { PaymentsPage } from "../pages/PaymentsPage";

type CashFixtures = {
  loginPage: LoginPage;
  paymentsPage: PaymentsPage;
  authenticatedPaymentsPage: PaymentsPage;
};

export const test = base.extend<CashFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  paymentsPage: async ({ page }, use) => {
    await use(new PaymentsPage(page));
  },
  authenticatedPaymentsPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.open();
    await login.signIn("operator01", "CashOps!2026");
    const payments = new PaymentsPage(page);
    await payments.expectDashboardAccounts();
    await use(payments);
  },
});

export { expect } from "@playwright/test";
