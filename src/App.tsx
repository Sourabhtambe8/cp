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
import { ChiefDashboardPage } from './pages/chief/ChiefDashboardPage';
import { ChiefManagerAddPage } from './pages/chief/ChiefManagerAddPage';
import { ChiefManagerManagePage } from './pages/chief/ChiefManagerManagePage';
import { ChiefHeadAddPage } from './pages/chief/ChiefHeadAddPage';
import { ChiefHeadManagePage } from './pages/chief/ChiefHeadManagePage';
import { ChiefPendingBranchPage } from './pages/chief/ChiefPendingBranchPage';
import { ChiefBranchAllocationPage } from './pages/chief/ChiefBranchAllocationPage';
import { ChiefAddAffiliatePage } from './pages/chief/ChiefAddAffiliatePage';
import { HeadNewDashboardPage } from './pages/head/HeadNewDashboardPage';
import { HeadClassicDashboardPage } from './pages/head/HeadClassicDashboardPage';
import { HeadInventoryManagePage } from './pages/head/HeadInventoryManagePage';
import { HeadRecycleManagePage } from './pages/head/HeadRecycleManagePage';
import { HeadBranchAddPage } from './pages/head/HeadBranchAddPage';
import { HeadBranchManagePage } from './pages/head/HeadBranchManagePage';
import { HeadPayinStatusPage } from './pages/head/HeadPayinStatusPage';
import { HeadPayoutStatusPage } from './pages/head/HeadPayoutStatusPage';
import { HeadCurrencyOverridePage } from './pages/head/HeadCurrencyOverridePage';
import { SharedProfileRatesPage } from './pages/shared/SharedProfileRatesPage';
import { SharedBalanceLimitPage } from './pages/shared/SharedBalanceLimitPage';
import { SharedDeductRequestsPage } from './pages/shared/SharedDeductRequestsPage';
import { SharedResolvedNotificationsPage } from './pages/shared/SharedResolvedNotificationsPage';
import { SharedBalanceReportPage } from './pages/shared/SharedBalanceReportPage';
import { SharedPayinPayoutReportPage } from './pages/shared/SharedPayinPayoutReportPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = usePartner();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated, activeAccount } = usePartner();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? activeAccount.dashboardRoute : '/login'}
            replace
          />
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Commerce Partner Portal */}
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

      {/* Chief Portal */}
      <Route
        path="/chief"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ChiefDashboardPage />} />
        <Route path="manager/add" element={<ChiefManagerAddPage />} />
        <Route path="manager/manage" element={<ChiefManagerManagePage />} />
        <Route path="head/add" element={<ChiefHeadAddPage />} />
        <Route path="head/manage" element={<ChiefHeadManagePage />} />
        <Route path="head/pending-auto" element={<ChiefPendingBranchPage />} />
        <Route path="head/allocation" element={<ChiefBranchAllocationPage />} />
        <Route path="add-affiliate" element={<ChiefAddAffiliatePage />} />
        <Route path="reports/balance-report" element={<SharedBalanceReportPage />} />
        <Route path="reports/payin-payout-report" element={<SharedPayinPayoutReportPage />} />
        <Route path="chat" element={<ChatSystemPage />} />
        <Route path="sharedUserProfile" element={<SharedProfileRatesPage />} />
        <Route path="limit" element={<SharedBalanceLimitPage />} />
        <Route path="limit-logs" element={<SharedDeductRequestsPage />} />
        <Route path="resolved-notification" element={<SharedResolvedNotificationsPage />} />
      </Route>

      {/* Head Portal */}
      <Route
        path="/head"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="New-dashboard" replace />} />
        <Route path="New-dashboard" element={<HeadNewDashboardPage />} />
        <Route path="dashboard" element={<HeadClassicDashboardPage />} />
        <Route path="inventory-management" element={<HeadInventoryManagePage />} />
        <Route path="recycle-management" element={<HeadRecycleManagePage />} />
        <Route path="chat" element={<ChatSystemPage />} />
        <Route path="branch/add" element={<HeadBranchAddPage />} />
        <Route path="branch/manage" element={<HeadBranchManagePage />} />
        <Route path="reports/funds/payin/bank" element={<HeadPayinStatusPage />} />
        <Route path="reports/funds/payout/payout" element={<HeadPayoutStatusPage />} />
        <Route path="reports/balance-report" element={<SharedBalanceReportPage />} />
        <Route path="reports/payin-payout-report" element={<SharedPayinPayoutReportPage />} />
        <Route path="sharedUserProfile" element={<SharedProfileRatesPage />} />
        <Route path="override-currency-management" element={<HeadCurrencyOverridePage />} />
        <Route path="limit" element={<SharedBalanceLimitPage />} />
        <Route path="limit-logs" element={<SharedDeductRequestsPage />} />
        <Route path="resolved-notification" element={<SharedResolvedNotificationsPage />} />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? activeAccount.dashboardRoute : '/login'}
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
