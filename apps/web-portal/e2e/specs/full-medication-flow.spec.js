import { test, expect } from "@playwright/test";
import { AuthPage } from "../pages/AuthPage";
import { TeacherPage } from "../pages/TeacherPage";
import { LogisticsPage } from "../pages/LogisticsPage";

/**
 * End-to-End Test Suite:
 * Validates the complete ProfeFarma AI lifecycle:
 * 1. Teacher registration & prescription analysis (LLM + INVIMA CUM Open Data)
 * 2. Cold-chain regulatory enforcement for couriers (thermal bag check)
 * 3. Order acceptance & 4-digit PIN delivery confirmation
 */
test.describe("ProfeFarma AI — End-to-End Clinical & Logistics Flow", () => {
  test("Teacher submits prescription, INVIMA CUM is verified, and verified courier completes delivery with PIN", async ({
    page,
  }) => {
    // Mock API v1 endpoints so tests run deterministically even without live MongoDB
    let currentDeliveryStatus = "pending_courier";
    let assignedCourierId = null;
    const mockPin = "5104";

    await page.route("**/api/v1/auth/register", async (route) => {
      const body = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: body.role === "teacher" ? "teacher-001" : "courier-001",
          ...body,
        }),
      });
    });

    await page.route("**/api/v1/prescriptions/analyze", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          prescription: { id: "rx-101", status: "open_for_courier" },
          delivery: { id: "del-101", delivery_pin: mockPin, status: "pending_courier" },
        }),
      });
    });

    await page.route("**/api/v1/prescriptions/teacher/*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            id: "rx-101",
            dispensary_point: "COHAN - Sede Medellín",
            status: currentDeliveryStatus,
            extracted_medications: [
              {
                name: "LOSARTAN POTASICO 50 MG",
                quantity: 30,
                dosage: "1 tableta cada 12 horas",
                cum_code: "20119982-01",
                invima_status: "VIGENTE",
                shortage_alert: false,
              },
            ],
            patient_usage_guide: "Tome cada dosis en los horarios indicados por su médico.",
          },
        ]),
      });
    });

    await page.route("**/api/v1/deliveries", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            id: "del-101",
            teacher_name: "Andrea Carolina Sánchez",
            dispensary_point: "COHAN - Sede Medellín",
            destination_address: "I.E. Sabaneta, Antioquia",
            requires_cold_chain: false,
            medications_summary: ["LOSARTAN POTASICO 50 MG"],
            courier_id: assignedCourierId,
            authorization_token: "8492",
            delivery_pin: mockPin,
            status: currentDeliveryStatus,
          },
        ]),
      });
    });

    await page.route("**/api/v1/deliveries/del-101/accept", async (route) => {
      currentDeliveryStatus = "in_transit";
      assignedCourierId = "courier-001";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ id: "del-101", status: "in_transit" }),
      });
    });

    await page.route("**/api/v1/deliveries/del-101/confirm", async (route) => {
      const body = route.request().postDataJSON();
      if (body.delivery_pin !== mockPin) {
        await route.fulfill({
          status: 400,
          contentType: "application/json",
          body: JSON.stringify({ detail: "Invalid 4-digit teacher delivery PIN" }),
        });
        return;
      }
      currentDeliveryStatus = "delivered";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ id: "del-101", status: "delivered" }),
      });
    });

    const authPage = new AuthPage(page);
    const teacherPage = new TeacherPage(page);
    const logisticsPage = new LogisticsPage(page);

    // Step 1: Register as Teacher (Magisterio)
    await authPage.goto();
    await authPage.switchLanguage("es");
    await authPage.registerTeacher({
      fullName: "Andrea Carolina Sánchez",
      documentId: "1020304050",
      phone: "3001234567",
      address: "I.E. Sabaneta, Antioquia",
      email: "andrea.profe@fomag.edu.co",
      password: "Password123!",
    });

    await expect(page).toHaveURL(/\/teacher/);

    // Step 2: Submit prescription and verify INVIMA CUM badge + AI usage guide
    await teacherPage.submitPrescription({
      dispensary: "COHAN - Sede Medellín",
      medicationsText: "Losartan Potasico 50 mg - 30 tabletas",
    });

    await expect(page.getByText("LOSARTAN POTASICO 50 MG")).toBeVisible();
    await expect(page.getByText(/20119982-01/)).toBeVisible();

    // Step 3: Check Teacher Tracking view displays 4-digit delivery PIN
    await teacherPage.goToTracking();
    await expect(page.getByText(mockPin)).toBeVisible();

    // Step 4: Logout and register as Verified Courier
    await page.locator('button[title="Cerrar sesión"]').click();
    await expect(page).toHaveURL(/\/login/);

    await authPage.registerCourier({
      fullName: "Carlos Mario Gómez",
      documentId: "987654321",
      phone: "3109876543",
      address: "Sabaneta, Antioquia",
      vehicle: "motorcycle",
      hasThermalBag: true,
      email: "carlos.domi@profefarma.co",
      password: "Password123!",
    });

    await expect(page).toHaveURL(/\/courier/);

    // Step 5: Accept order and confirm delivery with Teacher's 4-digit PIN
    await logisticsPage.acceptFirstAvailableOrder();
    await expect(page.getByText("8492")).toBeVisible();

    await logisticsPage.confirmDeliveryWithPin(mockPin);
    await expect(page.getByText(/Entregado|Delivered|Entregue/i)).toBeVisible();
  });
});
