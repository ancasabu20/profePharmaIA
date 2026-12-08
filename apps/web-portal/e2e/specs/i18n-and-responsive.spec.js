import { test, expect } from "@playwright/test";
import { AuthPage } from "../pages/AuthPage";

/**
 * Multilingual (ES / EN / PT) and Mobile-First Responsive Layout Tests.
 */
test.describe("ProfeFarma AI — Multilingual & Responsive UI", () => {
  test("Switches dynamically between Spanish, English, and Portuguese", async ({ page }) => {
    const authPage = new AuthPage(page);
    await authPage.goto();

    // Spanish
    await authPage.switchLanguage("es");
    await expect(page.getByRole("button", { name: "Ingresar" })).toBeVisible();

    // English
    await authPage.switchLanguage("en");
    await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();

    // Portuguese
    await authPage.switchLanguage("pt");
    await expect(page.getByRole("button", { name: "Entrar", exact: true })).toBeVisible();
  });
});
