import React from "react";
import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import MaterialIcon from "./MaterialIcon";
import LanguageSwitcher from "./LanguageSwitcher";

/**
 * Responsive application layout shell with desktop header and mobile bottom navigation.
 */
export default function AppShell({ user, onLogout, children }) {
  const { t } = useTranslation();

  const navItems =
    user?.role === "teacher"
      ? [
          { to: "/teacher", label: t("nav.prescriptions"), icon: "prescriptions" },
          { to: "/tracking", label: t("nav.deliveries"), icon: "local_shipping" },
        ]
      : [
          { to: "/courier", label: t("nav.availableRoutes"), icon: "two_wheeler" },
          { to: "/tracking", label: t("nav.myDeliveries"), icon: "inventory_2" },
        ];

  const desktopLink = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
      isActive ? "bg-teal-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
    }`;

  const mobileLink = ({ isActive }) =>
    `flex flex-col items-center justify-center flex-1 py-2 text-xs font-semibold min-h-[56px] ${
      isActive ? "text-teal-600" : "text-slate-500"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="bg-teal-600 text-white p-2 rounded-xl shadow-sm shrink-0">
              <MaterialIcon name="local_pharmacy" className="text-xl sm:text-2xl" filled />
            </div>
            <div className="truncate">
              <span className="font-extrabold text-sm sm:text-lg text-slate-900 block truncate">
                {t("app.name")}
              </span>
              <span className="text-[11px] text-slate-500 hidden sm:block">
                {user?.role === "teacher" ? t("roles.teacherBadge") : t("roles.courierBadge")}
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={desktopLink}>
                <MaterialIcon name={item.icon} className="text-xl" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <button
              onClick={onLogout}
              title={t("nav.signOut")}
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
            >
              <MaterialIcon name="logout" className="text-xl" />
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 flex items-center justify-around px-2 shadow-lg">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={mobileLink}>
            {({ isActive }) => (
              <>
                <MaterialIcon name={item.icon} className="text-2xl mb-0.5" filled={isActive} />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
