import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PartnerProvider, usePartner } from './services/partnerStore';
import { ToastContainer } from './components/common/Toast';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/auth/LoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ThreadManagementPage } from './pages/management/ThreadManagementPage';
import { ResendWebhookPage } from './pages/management/ResendWebhookPage';
import { AddPortalPage } from './pages/portals/AddPortalPage';
import { ManagePortalPage } from './pages/portals/ManagePortalPage';
import { ChatSystemPage } from './pages/chat/ChatSystemPage';
import { FundsReportPage } from './pages/reports/FundsReportPage';
import { BalanceReportPage } from './pages/reports/BalanceReportPage';
import { ProfileOverviewPage } from './pages/settings/ProfileOverviewPage';
import { CurrencyManagementPage } from './pages/settings/CurrencyManagementPage';
import { LinkGeneratorPage } from './pages/settings/LinkGeneratorPage';
import { ApiDocumentationPage } from './pages/settings/ApiDocumentationPage';
import { BalanceRequestPage } from './pages/settings/BalanceRequestPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = usePartner();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = usePartner();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? '/commerce-partner/commerce-dashboard' : '/login'}
            replace
          />
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route
        path="/commerce-partner"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="commerce-dashboard" replace />} />
        <Route path="commerce-dashboard" element={<DashboardPage />} />
        <Route path="thread" element={<ThreadManagementPage />} />
        <Route path="resend-webhook" element={<ResendWebhookPage />} />
        <Route path="portal/add" element={<AddPortalPage />} />
        <Route path="portal/manage" element={<ManagePortalPage />} />
        <Route path="chat" element={<ChatSystemPage />} />
        <Route path="reports/fund" element={<FundsReportPage />} />
        <Route path="reports/portal-report" element={<BalanceReportPage />} />
        <Route path="view-profile-compart" element={<ProfileOverviewPage />} />
        <Route path="currency-allotment" element={<CurrencyManagementPage />} />
        <Route path="link-generator" element={<LinkGeneratorPage />} />
        <Route path="api-documentation" element={<ApiDocumentationPage />} />
        <Route path="limit-logs" element={<BalanceRequestPage />} />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? '/commerce-partner/commerce-dashboard' : '/login'}
            replace
          />
        }
      />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <PartnerProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </PartnerProvider>
  );
};

export default App;
