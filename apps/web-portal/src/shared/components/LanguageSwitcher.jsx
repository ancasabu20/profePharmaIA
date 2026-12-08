import React from "react";
import { useTranslation } from "react-i18next";
import MaterialIcon from "./MaterialIcon";

const LANGUAGES = [
  { code: "es", label: "ES", name: "Español" },
  { code: "en", label: "EN", name: "English" },
  { code: "pt", label: "PT", name: "Português" },
];

/**
 * Responsive language selector (ES / EN / PT).
 */
export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage || i18n.language || "es").slice(0, 2);

  const changeLng = (code) => {
    i18n.changeLanguage(code);
    document.documentElement.lang = code;
  };

  return (
    <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
      <MaterialIcon name="language" className="text-base text-slate-500 mx-1.5 hidden sm:inline-flex" />
      {LANGUAGES.map((lng) => (
        <button
          key={lng.code}
          type="button"
          onClick={() => changeLng(lng.code)}
          title={lng.name}
          className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
            current === lng.code
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {lng.label}
        </button>
      ))}
    </div>
  );
}
