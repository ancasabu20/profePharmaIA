import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { httpRequest } from "../../../shared/services/httpClient";
import MaterialIcon from "../../../shared/components/MaterialIcon";

/**
 * Last-Mile Logistics Dispatch & Delivery Verification feature page.
 */
export default function LogisticsDispatchPage({ user }) {
  const { t } = useTranslation();
  const [deliveries, setDeliveries] = useState([]);
  const [pinInputs, setPinInputs] = useState({});
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    loadDeliveries();
  }, []);

  const loadDeliveries = async () => {
    try {
      const data = await httpRequest("/deliveries");
      setDeliveries(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAccept = async (deliveryId) => {
    setFeedback("");
    try {
      await httpRequest(`/deliveries/${deliveryId}/accept`, {
        method: "POST",
        body: JSON.stringify({ courier_id: user.id }),
      });
      loadDeliveries();
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleConfirmPin = async (deliveryId) => {
    setFeedback("");
    try {
      await httpRequest(`/deliveries/${deliveryId}/confirm`, {
        method: "POST",
        body: JSON.stringify({ delivery_pin: pinInputs[deliveryId] || "" }),
      });
      loadDeliveries();
    } catch (err) {
      setFeedback(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-6 pb-24 md:pb-10 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex items-start gap-3.5">
        <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl shrink-0">
          <MaterialIcon name="two_wheeler" className="text-2xl" />
        </div>
        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
            {t("courier.boardTitle")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">{t("courier.boardSubtitle")}</p>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {deliveries.map((d) => {
          const isMine = d.courier_id === user.id;
          return (
            <div
              key={d.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{d.teacher_name}</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {t(`courier.status.${d.status}`, { defaultValue: d.status })}
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  <strong>{t("courier.dispensary")}:</strong> {d.dispensary_point}
                </p>
                <p className="text-xs text-slate-600">
                  <strong>{t("courier.destination")}:</strong> {d.destination_address}
                </p>

                {d.requires_cold_chain && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800">
                    <MaterialIcon name="ac_unit" className="text-sm" />
                    <span>{t("courier.coldChainRequired")}</span>
                  </span>
                )}

                <div className="pt-2 flex flex-wrap gap-1.5">
                  {d.medications_summary?.map((m, i) => (
                    <span
                      key={i}
                      className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              {user.role === "courier" && d.status === "pending_courier" && (
                <button
                  onClick={() => handleAccept(d.id)}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2"
                >
                  <MaterialIcon name="local_shipping" className="text-lg" />
                  <span>{t("courier.acceptBtn")}</span>
                </button>
              )}

              {isMine && d.status === "in_transit" && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
                  <p className="text-xs font-bold text-amber-900">
                    {t("courier.authToken")}: <span className="text-sm">{d.authorization_token}</span>
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      placeholder={t("courier.confirmPinLabel")}
                      value={pinInputs[d.id] || ""}
                      onChange={(e) =>
                        setPinInputs((prev) => ({ ...prev, [d.id]: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 rounded-lg border border-amber-300 text-sm bg-white"
                    />
                    <button
                      onClick={() => handleConfirmPin(d.id)}
                      className="px-4 py-2 bg-teal-600 text-white font-bold rounded-lg text-xs"
                    >
                      {t("courier.confirmDeliveryBtn")}
                    </button>
                  </div>
                </div>
              )}

              {user.role === "teacher" && d.status !== "delivered" && (
                <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between text-xs font-bold text-teal-900">
                  <span>{t("courier.confirmPinLabel")}:</span>
                  <span className="text-base tracking-widest">{d.delivery_pin}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
