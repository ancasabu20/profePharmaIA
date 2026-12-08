/**
 * Page Object Model for Teacher Prescriptions & INVIMA Open Data Portal
 */
export class TeacherPage {
  constructor(page) {
    this.page = page;
    this.dispensaryInput = page.locator('form input[type="text"]');
    this.prescriptionTextarea = page.locator("form textarea");
    this.analyzeSubmitBtn = page.locator('form button[type="submit"]');
  }

  async submitPrescription({ dispensary, medicationsText }) {
    if (dispensary) {
      await this.dispensaryInput.fill(dispensary);
    }
    await this.prescriptionTextarea.fill(medicationsText);
    await this.analyzeSubmitBtn.click();
  }

  async goToTracking() {
    await this.page.getByRole("link", { name: /Rastreo|Tracking|Rastreamento/i }).first().click();
  }
}
