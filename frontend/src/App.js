// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import SystemAdminPage from "./pages/SystemAdminPage";
import FinanceDashboardPage from "./pages/FinanceDashboardPage";
import GeneralLedgerPage from "./pages/GeneralLedgerPage";
import AccountsReceivablePage from "./pages/AccountsReceivablePage";
import AIInsightsPage from "./pages/AIInsightsPage";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/system-admin"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <SystemAdminPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/finance-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <FinanceDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/general-ledger"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <GeneralLedgerPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/accounts-receivable"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AccountsReceivablePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/ai-insights"
            element={
              <ProtectedRoute>
                <AIInsightsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
