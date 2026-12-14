import { expect, type Page } from "@playwright/test";

export class PaymentsPage {
  constructor(private readonly page: Page) {}

  async expectDashboardAccounts(): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard/);
    await expect(this.page.getByTestId("account-card-USD-NOSTRO-01")).toBeVisible();
    await expect(this.page.getByTestId("account-card-EUR-NOSTRO-02")).toBeVisible();
  }

  async openNewWireForm(): Promise<void> {
    await this.page.getByRole("link", { name: "New Wire Payment" }).click();
    await expect(this.page).toHaveURL(/\/payments\/new/);
  }

  async submitWire(sourceAccount: string, beneficiary: string, amount: string): Promise<void> {
    await this.page.getByLabel("Source Account").selectOption(sourceAccount);
    await this.page.getByLabel("Beneficiary").fill(beneficiary);
    await this.page.getByLabel("Amount").fill(amount);
    await this.page.getByRole("button", { name: "Submit Wire" }).click();
  }

  async expectSubmittedStatus(expectedStatus: string): Promise<void> {
    const status = this.page.getByRole("status");
    await expect(status).toBeVisible();
    await expect(status).toContainText(expectedStatus);
  }

  async expectWireError(message: string): Promise<void> {
    const alert = this.page.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(message);
  }

  async returnToDashboardAndVerifyBeneficiary(beneficiary: string): Promise<void> {
    await this.page.getByRole("link", { name: "Back to Dashboard" }).click();
    await expect(this.page).toHaveURL(/\/dashboard/);
    await expect(this.page.locator("#payments-table-body")).toContainText(beneficiary);
  }
}
