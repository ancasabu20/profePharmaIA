import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { httpRequest } from "../../../shared/services/httpClient";
import MaterialIcon from "../../../shared/components/MaterialIcon";
import LanguageSwitcher from "../../../shared/components/LanguageSwitcher";

/**
 * Identity & Onboarding feature page for Teachers and Couriers.
 */
export default function AuthPage({ onAuthSuccess }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("teacher");
  const [form, setForm] = useState({
    full_name: "",
    document_id: "",
    phone: "",
    school_or_address: "",
    email: "",
    password: "",
    vehicle: "motorcycle",
    has_thermal_bag: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user =
        mode === "register"
          ? await httpRequest("/auth/register", {
              method: "POST",
              body: JSON.stringify({
                role,
                full_name: form.full_name,
                document_id: form.document_id,
                email: form.email,
                password: form.password,
                phone: form.phone,
                school_or_address: form.school_or_address,
                courier_profile:
                  role === "courier"
                    ? { vehicle: form.vehicle, has_thermal_bag: form.has_thermal_bag }
                    : null,
              }),
            })
          : await httpRequest("/auth/login", {
              method: "POST",
              body: JSON.stringify({ email: form.email, password: form.password }),
            });

      onAuthSuccess(user);
      navigate(user.role === "teacher" ? "/teacher" : "/courier");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-900 via-teal-800 to-slate-900 flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl p-6 sm:p-8">
        <div className="flex justify-end mb-4">
          <LanguageSwitcher />
        </div>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-teal-600 text-white rounded-2xl shadow-md flex items-center justify-center mb-3">
            <MaterialIcon name="local_pharmacy" className="text-4xl" filled />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t("app.name")}</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{t("app.tagline")}</p>
        </div>

        <div className="grid grid-cols-2 bg-slate-100 p-1.5 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`py-2.5 text-sm font-bold rounded-xl transition-all ${
              mode === "login" ? "bg-white text-teal-700 shadow-sm" : "text-slate-600"
            }`}
          >
            {t("auth.signIn")}
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`py-2.5 text-sm font-bold rounded-xl transition-all ${
              mode === "register" ? "bg-white text-teal-700 shadow-sm" : "text-slate-600"
            }`}
          >
            {t("auth.register")}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-2">
            <MaterialIcon name="error" className="text-lg shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("teacher")}
                  className={`p-3 rounded-2xl border-2 text-left flex flex-col gap-1 transition-all ${
                    role === "teacher"
                      ? "border-teal-600 bg-teal-50 text-teal-900"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <MaterialIcon name="school" className="text-2xl text-teal-600" />
                  <span className="text-xs font-bold">{t("roles.teacher")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("courier")}
                  className={`p-3 rounded-2xl border-2 text-left flex flex-col gap-1 transition-all ${
                    role === "courier"
                      ? "border-teal-600 bg-teal-50 text-teal-900"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <MaterialIcon name="two_wheeler" className="text-2xl text-teal-600" />
                  <span className="text-xs font-bold">{t("roles.courier")}</span>
                </button>
              </div>

              <input
                type="text"
                name="full_name"
                required
                placeholder={t("auth.fullName")}
                value={form.full_name}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  name="document_id"
                  required
                  placeholder={t("auth.documentId")}
                  value={form.document_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
                />
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder={t("auth.phone")}
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
                />
              </div>
              <input
                type="text"
                name="school_or_address"
                required
                placeholder={t("auth.address")}
                value={form.school_or_address}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
              />

              {role === "courier" && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    {t("auth.vehicle")}
                  </label>
                  <select
                    name="vehicle"
                    value={form.vehicle}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="motorcycle">{t("auth.vehicles.motorcycle")}</option>
                    <option value="bicycle">{t("auth.vehicles.bicycle")}</option>
                    <option value="car">{t("auth.vehicles.car")}</option>
                  </select>
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      name="has_thermal_bag"
                      checked={form.has_thermal_bag}
                      onChange={handleChange}
                      className="w-4 h-4 accent-teal-600"
                    />
                    <span>{t("auth.thermalBag")}</span>
                  </label>
                </div>
              )}
            </>
          )}

          <input
            type="email"
            name="email"
            required
            placeholder={t("auth.email")}
            value={form.email}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
          />
          <input
            type="password"
            name="password"
            required
            placeholder={t("auth.password")}
            value={form.password}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm shadow-md transition-colors flex items-center justify-center gap-2"
          >
            <MaterialIcon name="verified_user" className="text-xl" />
            <span>{mode === "register" ? t("auth.submitRegister") : t("auth.submitLogin")}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
