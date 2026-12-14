import { test, expect } from "../fixtures/auth.fixture";

test.describe("CIB Cash Management - Migrated Playwright Suite", () => {
  test("[SM-01] Valid operator login displays Nostro balances", async ({ loginPage, paymentsPage }) => {
    await loginPage.open();
    await loginPage.signIn("operator01", "CashOps!2026");
    await paymentsPage.expectDashboardAccounts();
  });

  test("[SM-02] Invalid operator credentials show inline alert", async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.signIn("operator01", "WrongPass");
    await loginPage.expectLoginError("Invalid operator credentials");
  });

  test("[SM-03] Submit USD wire payment transitions to PENDING_RELEASE", async ({
    authenticatedPaymentsPage,
  }, testInfo) => {
    const beneficiary = `Northwind Clearing ${testInfo.workerIndex}-${Date.now()}`;
    await authenticatedPaymentsPage.openNewWireForm();
    await authenticatedPaymentsPage.submitWire("USD-NOSTRO-01", beneficiary, "15000.00");
    await authenticatedPaymentsPage.expectSubmittedStatus("PENDING_RELEASE");
    await authenticatedPaymentsPage.returnToDashboardAndVerifyBeneficiary(beneficiary);
  });

  test("[SM-04] Reject wire payment exceeding single-wire limit", async ({
    authenticatedPaymentsPage,
  }) => {
    await authenticatedPaymentsPage.openNewWireForm();
    await authenticatedPaymentsPage.submitWire("USD-NOSTRO-01", "Oversized Wire Corp", "6000000.00");
    await authenticatedPaymentsPage.expectWireError("single-wire limit");
  });

  test("[SM-05] Payments API returns valid JSON contract and created status", async ({ request }) => {
    const accountsRes = await request.get("/api/accounts");
    expect(accountsRes.status()).toBe(200);
    const accountsBody = await accountsRes.json();
    expect(accountsBody.accounts.length).toBeGreaterThanOrEqual(2);

    const createRes = await request.post("/api/payments", {
      data: {
        sourceAccount: "EUR-NOSTRO-02",
        beneficiary: `Euro Clearing AG ${Date.now()}`,
        amount: 42000.5,
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.status).toBe("PENDING_RELEASE");
    expect(created.currency).toBe("EUR");
  });
});
