/**
 * Page Object Model for Courier Dispatch & Delivery PIN Verification (/courier, /tracking).
 */
export class LogisticsPage {
  constructor(page) {
    this.page = page;
  }

  async acceptFirstAvailableOrder() {
    await this.page
      .getByRole("button", { name: /Aceptar Domicilio|Accept Delivery|Aceitar Entrega/i })
      .first()
      .click();
  }

  async confirmDeliveryWithPin(pin) {
    const pinInput = this.page.locator('input[maxlength="4"]').first();
    await pinInput.fill(pin);
    await this.page
      .getByRole("button", { name: /Confirmar Entrega|Confirm Delivery/i })
      .first()
      .click();
  }
}
