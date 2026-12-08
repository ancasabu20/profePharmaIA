import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { I18nextProvider } from "react-i18next";
import i18n from "../i18n";
import AuthPage from "../features/auth/pages/AuthPage";
import { httpRequest } from "../shared/services/httpClient";

jest.mock("../shared/services/httpClient", () => ({
  httpRequest: jest.fn(),
}));

describe("AuthPage Feature", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("submits login credentials and invokes onAuthSuccess", async () => {
    const user = userEvent.setup();
    const mockOnAuthSuccess = jest.fn();
    const mockTeacher = {
      id: "teacher-123",
      role: "teacher",
      full_name: "Andrea Carolina Sánchez",
      email: "andrea@fomag.edu.co",
    };

    httpRequest.mockResolvedValueOnce(mockTeacher);

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={["/login"]}>
          <AuthPage onAuthSuccess={mockOnAuthSuccess} />
        </MemoryRouter>
      </I18nextProvider>
    );

    await user.type(screen.getByPlaceholderText(/Correo Electrónico/i), "andrea@fomag.edu.co");
    await user.type(screen.getByPlaceholderText(/Contraseña/i), "Secret123!");
    await user.click(screen.getByRole("button", { name: /Entrar a ProfeFarma AI/i }));

    await waitFor(() => {
      expect(httpRequest).toHaveBeenCalledWith("/auth/login", expect.any(Object));
      expect(mockOnAuthSuccess).toHaveBeenCalledWith(mockTeacher);
    });
  });

  test("displays thermal bag option when Courier role is selected during registration", async () => {
    const user = userEvent.setup();
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={["/login"]}>
          <AuthPage onAuthSuccess={jest.fn()} />
        </MemoryRouter>
      </I18nextProvider>
    );

    await user.click(screen.getByRole("button", { name: /Registrarse/i }));
    await user.click(screen.getByRole("button", { name: /Soy Domiciliario/i }));

    expect(
      screen.getByText(/Cuento con maleta térmica certificada/i)
    ).toBeInTheDocument();
  });

  test("shows error banner when backend rejects credentials", async () => {
    const user = userEvent.setup();
    httpRequest.mockRejectedValueOnce(new Error("Invalid credentials"));

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={["/login"]}>
          <AuthPage onAuthSuccess={jest.fn()} />
        </MemoryRouter>
      </I18nextProvider>
    );

    await user.type(screen.getByPlaceholderText(/Correo Electrónico/i), "wrong@fomag.edu.co");
    await user.type(screen.getByPlaceholderText(/Contraseña/i), "wrongpass");
    await user.click(screen.getByRole("button", { name: /Entrar a ProfeFarma AI/i }));

    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
  });
});
