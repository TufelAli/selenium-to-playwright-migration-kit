import { expect, type Page } from "@playwright/test";

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto("/login");
  }

  async signIn(operatorId: string, passcode: string): Promise<void> {
    await this.page.getByLabel("Operator ID").fill(operatorId);
    await this.page.getByLabel("Passcode").fill(passcode);
    await this.page.getByRole("button", { name: "Sign In" }).click();
  }

  async expectLoginError(message: string): Promise<void> {
    const alert = this.page.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(message);
  }
}
