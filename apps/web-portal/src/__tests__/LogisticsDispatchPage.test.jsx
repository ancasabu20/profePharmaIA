import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import i18n from "../i18n";
import LogisticsDispatchPage from "../features/logistics/pages/LogisticsDispatchPage";
import { httpRequest } from "../shared/services/httpClient";

jest.mock("../shared/services/httpClient", () => ({
  httpRequest: jest.fn(),
}));

describe("LogisticsDispatchPage Feature", () => {
  const courierUser = {
    id: "courier-001",
    role: "courier",
    full_name: "Carlos Mario Gómez",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("allows courier to accept pending order and confirm delivery with 4-digit PIN", async () => {
    const user = userEvent.setup();

    httpRequest.mockResolvedValueOnce([
      {
        id: "del-99",
        teacher_name: "Andrea Carolina Sánchez",
        dispensary_point: "COHAN - Medellín",
        destination_address: "I.E. Sabaneta",
        requires_cold_chain: true,
        medications_summary: ["INSULINA GLARGINA"],
        courier_id: null,
        authorization_token: "8492",
        delivery_pin: "5104",
        status: "pending_courier",
      },
    ]);
    httpRequest.mockResolvedValueOnce({ id: "del-99", status: "in_transit" });
    httpRequest.mockResolvedValueOnce([
      {
        id: "del-99",
        teacher_name: "Andrea Carolina Sánchez",
        dispensary_point: "COHAN - Medellín",
        destination_address: "I.E. Sabaneta",
        requires_cold_chain: true,
        medications_summary: ["INSULINA GLARGINA"],
        courier_id: "courier-001",
        authorization_token: "8492",
        delivery_pin: "5104",
        status: "in_transit",
      },
    ]);
    httpRequest.mockResolvedValueOnce({ id: "del-99", status: "delivered" });
    httpRequest.mockResolvedValueOnce([
      {
        id: "del-99",
        teacher_name: "Andrea Carolina Sánchez",
        dispensary_point: "COHAN - Medellín",
        destination_address: "I.E. Sabaneta",
        requires_cold_chain: true,
        medications_summary: ["INSULINA GLARGINA"],
        courier_id: "courier-001",
        authorization_token: "8492",
        delivery_pin: "5104",
        status: "delivered",
      },
    ]);

    render(
      <I18nextProvider i18n={i18n}>
        <LogisticsDispatchPage user={courierUser} />
      </I18nextProvider>
    );

    expect(await screen.findByText(/Requiere Maleta Térmica/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Aceptar Domicilio/i }));

    expect(await screen.findByText("8492")).toBeInTheDocument();
    const pinInput = screen.getByPlaceholderText(/PIN de 4 dígitos del Docente/i);
    await user.type(pinInput, "5104");
    await user.click(screen.getByRole("button", { name: /Confirmar Entrega/i }));

    await waitFor(() => {
      expect(httpRequest).toHaveBeenCalledWith(
        "/deliveries/del-99/confirm",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ delivery_pin: "5104" }),
        })
      );
    });

    expect(await screen.findByText("Entregado")).toBeInTheDocument();
  });
});
