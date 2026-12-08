/**
 * Page Object Model for Authentication & Role Onboarding
 */
export class AuthPage {
  constructor(page) {
    this.page = page;
    this.loginTab = page.getByRole("button", { name: /Ingresar|Sign In|Entrar/i });
    this.registerTab = page.getByRole("button", { name: /Registrarse|Register|Cadastrar/i });
    this.teacherRoleBtn = page.getByRole("button", { name: /Docente|Teacher|Professor/i });
    this.courierRoleBtn = page.getByRole("button", { name: /Domiciliario|Courier|Entregador/i });
    this.fullNameInput = page.locator('input[name="full_name"]');
    this.documentInput = page.locator('input[name="document_id"]');
    this.phoneInput = page.locator('input[name="phone"]');
    this.addressInput = page.locator('input[name="school_or_address"]');
    this.vehicleSelect = page.locator('select[name="vehicle"]');
    this.thermalBagCheckbox = page.locator('input[name="has_thermal_bag"]');
    this.emailInput = page.locator('input[name="email"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.submitBtn = page.locator('button[type="submit"]');
  }

  async goto() {
    await this.page.goto("/login");
  }

  async switchLanguage(code) {
    await this.page.getByRole("button", { name: code, exact: true }).click();
  }

  async registerTeacher({ fullName, documentId, phone, address, email, password }) {
    await this.registerTab.click();
    await this.teacherRoleBtn.click();
    await this.fullNameInput.fill(fullName);
    await this.documentInput.fill(documentId);
    await this.phoneInput.fill(phone);
    await this.addressInput.fill(address);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitBtn.click();
  }

  async registerCourier({
    fullName,
    documentId,
    phone,
    address,
    vehicle = "motorcycle",
    hasThermalBag = true,
    email,
    password,
  }) {
    await this.registerTab.click();
    await this.courierRoleBtn.click();
    await this.fullNameInput.fill(fullName);
    await this.documentInput.fill(documentId);
    await this.phoneInput.fill(phone);
    await this.addressInput.fill(address);
    await this.vehicleSelect.selectOption(vehicle);
    if (hasThermalBag) {
      await this.thermalBagCheckbox.check();
    }
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitBtn.click();
  }

  async login(email, password) {
    await this.loginTab.click();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitBtn.click();
  }
}
