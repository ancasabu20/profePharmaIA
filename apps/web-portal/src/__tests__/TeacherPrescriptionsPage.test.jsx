import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import i18n from "../i18n";
import TeacherPrescriptionsPage from "../features/prescriptions/pages/TeacherPrescriptionsPage";
import { httpRequest } from "../shared/services/httpClient";

jest.mock("../shared/services/httpClient", () => ({
  httpRequest: jest.fn(),
}));

describe("TeacherPrescriptionsPage Feature", () => {
  const teacherUser = {
    id: "teacher-001",
    role: "teacher",
    full_name: "Andrea Carolina Sánchez",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("submits prescription text, calls LLM + INVIMA analyze endpoint, and renders CUM badge", async () => {
    const user = userEvent.setup();

    httpRequest.mockResolvedValueOnce([]);
    httpRequest.mockResolvedValueOnce({
      prescription: { id: "rx-1" },
      delivery: { id: "del-1" },
    });
    httpRequest.mockResolvedValueOnce([
      {
        id: "rx-1",
        dispensary_point: "COHAN - Punto de Dispensación Magisterio",
        status: "open_for_courier",
        extracted_medications: [
          {
            name: "LOSARTAN POTASICO 50 MG",
            quantity: 30,
            dosage: "1 tableta cada 12 horas",
            cum_code: "20119982-01",
            invima_status: "VIGENTE",
            shortage_alert: true,
          },
        ],
        patient_usage_guide: "Tome 1 tableta cada 12 horas con agua.",
      },
    ]);

    render(
      <I18nextProvider i18n={i18n}>
        <TeacherPrescriptionsPage user={teacherUser} />
      </I18nextProvider>
    );

    const textarea = screen.getByPlaceholderText(/Losartan Potasico 50 mg/i);
    await user.type(textarea, "Losartan Potasico 50 mg - 30 tabletas");
    await user.click(
      screen.getByRole("button", { name: /Analizar Fórmula con IA y Solicitar Domicilio/i })
    );

    await waitFor(() => {
      expect(httpRequest).toHaveBeenCalledWith(
        "/prescriptions/analyze",
        expect.objectContaining({ method: "POST" })
      );
    });

    expect(await screen.findByText("LOSARTAN POTASICO 50 MG")).toBeInTheDocument();
    expect(screen.getByText(/CUM: 20119982-01/i)).toBeInTheDocument();
    expect(screen.getByText(/Alerta INVIMA: Posible desabastecimiento/i)).toBeInTheDocument();
  });
});
