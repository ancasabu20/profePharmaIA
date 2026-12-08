import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { httpRequest } from "../../../shared/services/httpClient";
import MaterialIcon from "../../../shared/components/MaterialIcon";

/**
 * Clinical Prescriptions feature page for educators.
 */
export default function TeacherPrescriptionsPage({ user }) {
  const { t, i18n } = useTranslation();
  const [dispensary, setDispensary] = useState("COHAN - Punto de Dispensación Magisterio");
  const [prescriptionText, setPrescriptionText] = useState("");
  const [imageBase64, setImageBase64] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadPrescriptions();
  }, [user.id]);

  const loadPrescriptions = async () => {
    try {
      const data = await httpRequest(`/prescriptions/teacher/${user.id}`);
      setPrescriptions(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImageBase64(reader.result);
    reader.readAsDataURL(file);
  };

  const handleAnalyzeSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await httpRequest("/prescriptions/analyze", {
        method: "POST",
        body: JSON.stringify({
          teacher_id: user.id,
          dispensary_point: dispensary,
          prescription_text: prescriptionText,
          image_base64: imageBase64,
          language: (i18n.resolvedLanguage || "es").slice(0, 2),
        }),
      });
      setPrescriptionText("");
      setImageBase64(null);
      setMessage(t("teacher.successCreated"));
      loadPrescriptions();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-6 pb-24 md:pb-10 space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex items-start gap-3 mb-5">
          <div className="p-2.5 bg-teal-50 text-teal-600 rounded-xl shrink-0">
            <MaterialIcon name="prescriptions" className="text-2xl" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
              {t("teacher.uploadTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">{t("teacher.uploadSubtitle")}</p>
          </div>
        </div>

        {message && (
          <div className="mb-4 p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs sm:text-sm font-medium flex items-center gap-2">
            <MaterialIcon name="check_circle" className="text-lg shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleAnalyzeSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                {t("teacher.dispensaryLabel")}
              </label>
              <input
                type="text"
                required
                value={dispensary}
                onChange={(e) => setDispensary(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                {t("teacher.photoLabel")}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              {t("teacher.textLabel")}
            </label>
            <textarea
              rows={3}
              required
              placeholder={t("teacher.textPlaceholder")}
              value={prescriptionText}
              onChange={(e) => setPrescriptionText(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-sm flex items-center justify-center gap-2"
          >
            <MaterialIcon name="auto_awesome" className="text-xl" />
            <span>{loading ? t("teacher.analyzing") : t("teacher.analyzeBtn")}</span>
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
          <MaterialIcon name="medication" className="text-xl text-teal-600" />
          <span>{t("teacher.historyTitle", { count: prescriptions.length })}</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {prescriptions.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-500 truncate">
                  {item.dispensary_point}
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 uppercase">
                  {item.status}
                </span>
              </div>

              <div className="space-y-2">
                {item.extracted_medications?.map((med, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900">{med.name}</span>
                      <span className="text-xs font-semibold text-slate-600">x{med.quantity}</span>
                    </div>
                    <p className="text-xs text-slate-500">{med.dosage}</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                        {t("teacher.invimaValid", { cum: med.cum_code })}
                      </span>
                      {med.shortage_alert && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                          {t("teacher.shortageWarning")}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {item.patient_usage_guide && (
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-900">
                  <strong className="block mb-1">{t("teacher.aiGuide")}:</strong>
                  <span>{item.patient_usage_guide}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
