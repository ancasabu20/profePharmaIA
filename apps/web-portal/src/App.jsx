import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import AppShell from "./shared/components/AppShell";
import AuthPage from "./features/auth/pages/AuthPage";
import TeacherPrescriptionsPage from "./features/prescriptions/pages/TeacherPrescriptionsPage";
import LogisticsDispatchPage from "./features/logistics/pages/LogisticsDispatchPage";

/**
 * Root application router organizing domain feature modules.
 */
export default function App() {
  const [user, setUser] = useState(null);

  const handleLogout = () => setUser(null);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={user.role === "teacher" ? "/teacher" : "/courier"} replace />
            ) : (
              <AuthPage onAuthSuccess={setUser} />
            )
          }
        />
        <Route
          path="/teacher"
          element={
            user?.role === "teacher" ? (
              <AppShell user={user} onLogout={handleLogout}>
                <TeacherPrescriptionsPage user={user} />
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/courier"
          element={
            user?.role === "courier" ? (
              <AppShell user={user} onLogout={handleLogout}>
                <LogisticsDispatchPage user={user} />
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/tracking"
          element={
            user ? (
              <AppShell user={user} onLogout={handleLogout}>
                <LogisticsDispatchPage user={user} />
              </AppShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={
            <Navigate
              to={user ? (user.role === "teacher" ? "/teacher" : "/courier") : "/login"}
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
