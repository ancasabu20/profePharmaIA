import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import i18n from "../i18n";
import LanguageSwitcher from "../shared/components/LanguageSwitcher";

describe("LanguageSwitcher Component", () => {
  test("renders ES, EN, and PT language buttons and switches active language", async () => {
    const user = userEvent.setup();
    render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>
    );

    const esBtn = screen.getByRole("button", { name: "ES" });
    const enBtn = screen.getByRole("button", { name: "EN" });
    const ptBtn = screen.getByRole("button", { name: "PT" });

    expect(esBtn).toBeInTheDocument();
    expect(enBtn).toBeInTheDocument();
    expect(ptBtn).toBeInTheDocument();

    // Switch to English
    await user.click(enBtn);
    expect(i18n.language.startsWith("en")).toBe(true);
    expect(document.documentElement.lang).toBe("en");

    // Switch to Portuguese
    await user.click(ptBtn);
    expect(i18n.language.startsWith("pt")).toBe(true);
    expect(document.documentElement.lang).toBe("pt");
  });
});
