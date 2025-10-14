import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ErrorBoundary } from "@/lib/error-boundary";
import { setupGlobalErrorHandling } from "@/lib/global-error-handler";
import { setupPromiseInterceptor } from "@/lib/promise-interceptor";

// Setup global error handling and promise interception on app initialization
setupGlobalErrorHandling();
setupPromiseInterceptor();

// Remove unhandled rejection handler to prevent console errors in production
import { useMobile } from "@/hooks/use-mobile";
import Welcome from "@/pages/welcome";
import Terms from "@/pages/terms";
import UserTypeSelection from "@/pages/user-type-selection";
import Login from "@/pages/login";
import Register from "@/pages/register";
import RegisterNew from "@/pages/register-new";
import CadastreSe from "@/pages/cadastre-se";
import CadastreSeNew from "@/pages/cadastre-se-new";
import CadastreseMixapp from "@/pages/cadastre-se-mixapp";
import CreateProfile from "@/pages/create-profile";
import UploadPhotos from "@/pages/upload-photos";
import Premium from "@/pages/premium";
import LikesReceived from "@/pages/likes-received";
import SuperLikes from "@/pages/super-likes";
import BoostProfile from "@/pages/boost-profile";
import RealTimeChat from "@/pages/real-time-chat";
import NearbyUsers from "@/pages/nearby-users";
import Notifications from "@/pages/notifications";
import PaymentSuccess from "@/pages/payment-success";
import Subscribe from "@/pages/subscribe";
import SubscriptionManagement from "@/pages/subscription-management";
import SubscriptionPlans from "@/pages/subscription-plans";
import Location from "@/pages/location";
import Landing from "@/pages/landing";
import Discover from "@/pages/discover";
import Matches from "@/pages/matches";
import MatchesGrid from "@/pages/matches-grid";
import Messages from "@/pages/messages";
import Chat from "@/pages/chat";
import Profile from "@/pages/profile";
import ProfileDetail from "@/pages/profile-detail";
import ForgotPassword from "@/pages/forgot-password";
import PhoneAuth from "@/pages/phone-auth";
import OAuthWelcome from "@/pages/oauth-welcome";
import ResetPassword from "@/pages/reset-password";
import Help from "@/pages/help";
import Likes from "@/pages/likes";
import Views from "@/pages/views";
import Subscription from "@/pages/subscription";
import Plans from "@/pages/plans";
import EditProfile from "@/pages/edit-profile";
import SeuMix from "@/pages/seu-mix";
import NotFound from "@/pages/not-found";
import Games from "@/pages/games";
import Favorites from "@/pages/favorites";
import SafetyTools from "@/pages/safety-tools";
import Security from "@/pages/security";
import Support from "@/pages/support";
import Splash from "@/pages/splash";
import Download from "@/pages/download";
import Product from "@/pages/product";
import Checkout from "@/pages/checkout";
import PremiumSettings from "@/pages/premium-settings";
import Swipe from "@/pages/Swipe";
import Payment from "@/pages/payment";
import SwipeLimit from "@/pages/swipe-limit";

// Admin pages
import AdminLogin from "@/pages/admin/admin-login";
import AdminDashboard from "@/pages/admin/admin-dashboard";
import AdminUsersNew from "@/pages/admin/admin-users-new";
import AdminUserEdit from "@/pages/admin/admin-user-edit";
import AdminMatchesNew from "@/pages/admin/admin-matches-new";
import AdminMatchEdit from "@/pages/admin/admin-match-edit";
import AdminMessagesNew from "@/pages/admin/admin-messages-new";
import AdminMessageEdit from "@/pages/admin/admin-message-edit";
import AdminSubscriptionsNew from "@/pages/admin/admin-subscriptions-new";
import AdminPayments from "@/pages/admin/admin-payments";
import AdminReportsNew from "@/pages/admin/admin-reports-new";
import AdminVerifications from "@/pages/admin/admin-verifications";
import AdminNotifications from "@/pages/admin/admin-notifications";
import AdminAnalytics from "@/pages/admin/admin-analytics";
import AdminSettingsNew from "@/pages/admin/admin-settings-new";
import AdminAppConfig from "@/pages/admin/admin-app-config";

// Admin Detail Pages
import AdminUserDetail from "@/pages/admin/admin-user-detail";
import AdminMatchDetail from "@/pages/admin/admin-match-detail";
import AdminMessageDetail from "@/pages/admin/admin-message-detail";
import AdminSubscriptionDetail from "@/pages/admin/admin-subscription-detail";
import AdminPaymentDetail from "@/pages/admin/admin-payment-detail";
import AdminVerificationDetail from "@/pages/admin/admin-verification-detail";
import AdminNotificationDetail from "@/pages/admin/admin-notification-detail";
import AdminReportDetail from "@/pages/admin/admin-report-detail";

import OAuthSetup from "@/pages/oauth-setup";
import TestOAuth from "@/pages/test-oauth";
import OAuthTestResult from "@/pages/oauth-test-result";
import PaymentTest from "@/pages/payment-test";



function Router() {
  const isMobile = useMobile();

  return (
    <Switch>
      <Route path="/" component={() => isMobile ? <Welcome /> : <Landing />} />
      <Route path="/welcome" component={Welcome} />
      {/* Mobile-only routes */}
      {isMobile && (
        <>
          <Route path="/welcome" component={Welcome} />
          <Route path="/terms" component={Terms} />
          <Route path="/user-type" component={UserTypeSelection} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/register-new" component={RegisterNew} />
          <Route path="/phone-auth" component={PhoneAuth} />
          <Route path="/oauth-welcome" component={OAuthWelcome} />
          <Route path="/oauth-setup" component={OAuthSetup} />
          <Route path="/test-oauth" component={TestOAuth} />
          <Route path="/oauth-test-result" component={OAuthTestResult} />
          <Route path="/payment-test" component={PaymentTest} />
          <Route path="/cadastre-se" component={CadastreSe} />
          <Route path="/cadastre-se-new" component={CadastreSeNew} />
          <Route path="/cadastre-se-mixapp" component={CadastreseMixapp} />
          <Route path="/create-profile" component={CreateProfile} />
        <Route path="/upload-photos" component={CreateProfile} />
        <Route path="/premium" component={Premium} />
        <Route path="/likes-received" component={LikesReceived} />
        <Route path="/super-likes" component={SuperLikes} />
        <Route path="/boost-profile" component={BoostProfile} />
        <Route path="/chat/:matchId" component={RealTimeChat} />
        <Route path="/nearby" component={NearbyUsers} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/payment-success" component={PaymentSuccess} />
          <Route path="/location" component={Location} />
          <Route path="/discover" component={Discover} />
          <Route path="/swipe" component={Swipe} />
          <Route path="/swipe-limit" component={SwipeLimit} />
          <Route path="/matches" component={Matches} />
          <Route path="/matches-grid" component={MatchesGrid} />
          <Route path="/matches-grid" component={MatchesGrid} />
          <Route path="/messages" component={Messages} />
          <Route path="/chat/:matchId" component={Chat} />
          <Route path="/message/:matchId" component={Chat} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile/:profileId" component={ProfileDetail} />
          <Route path="/forgot-password" component={ForgotPassword} />
          <Route path="/reset-password" component={ResetPassword} />
          <Route path="/help" component={Help} />
          <Route path="/likes" component={Likes} />
          <Route path="/views" component={Views} />
          <Route path="/subscription" component={Subscription} />
          <Route path="/plans" component={Plans} />
          <Route path="/edit-profile" component={EditProfile} />
          <Route path="/seu-mix" component={SeuMix} />
          <Route path="/payment" component={Payment} />
          <Route path="/subscribe" component={Subscribe} />
          <Route path="/subscription-management" component={SubscriptionManagement} />
          <Route path="/subscription-plans" component={SubscriptionPlans} />
          <Route path="/payment-success" component={PaymentSuccess} />
          <Route path="/games" component={Games} />
          <Route path="/favorites" component={Favorites} />
          <Route path="/safety-tools" component={SafetyTools} />
          <Route path="/security" component={Security} />
          <Route path="/support" component={Support} />
          <Route path="/splash" component={Splash} />
          <Route path="/download" component={Download} />
          <Route path="/product" component={Product} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/premium-settings" component={PremiumSettings} />
          

        </>
      )}
      
      {/* Universal routes - disponíveis para mobile e desktop */}
      <Route path="/welcome" component={Welcome} />
      <Route path="/terms" component={Terms} />
      <Route path="/user-type" component={UserTypeSelection} />
      <Route path="/phone-auth" component={PhoneAuth} />
      <Route path="/cadastre-se-new" component={CadastreSeNew} />
      <Route path="/cadastre-se-mixapp" component={CadastreseMixapp} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/register-new" component={RegisterNew} />
      <Route path="/oauth-welcome" component={OAuthWelcome} />
      <Route path="/create-profile" component={CreateProfile} />
      <Route path="/location" component={Location} />
      <Route path="/discover" component={Discover} />
      <Route path="/swipe" component={Swipe} />
      <Route path="/matches" component={Matches} />
      <Route path="/messages" component={Messages} />
      <Route path="/profile" component={Profile} />
      <Route path="/chat/:matchId" component={Chat} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      
      {/* Admin routes - disponíveis universalmente */}
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsersNew} />
      <Route path="/admin/matches" component={AdminMatchesNew} />
      <Route path="/admin/messages" component={AdminMessagesNew} />
      <Route path="/admin/subscriptions" component={AdminSubscriptionsNew} />
      <Route path="/admin/reports" component={AdminReportsNew} />
      <Route path="/admin/analytics" component={AdminAnalytics} />
      <Route path="/admin/settings" component={AdminSettingsNew} />
      <Route path="/admin/app-config" component={AdminAppConfig} />
      <Route path="/admin/payments" component={AdminPayments} />
      <Route path="/admin/verifications" component={AdminVerifications} />
      <Route path="/admin/notifications" component={AdminNotifications} />
      
      {/* Admin Detail Pages */}
      <Route path="/admin/user-details/:id" component={AdminUserDetail} />
      <Route path="/admin/users/:id" component={AdminUserDetail} />
      <Route path="/admin/users/:id/edit" component={AdminUserEdit} />
      <Route path="/admin/user-edit/:id" component={AdminUserEdit} />
      <Route path="/admin/matches/:id" component={AdminMatchDetail} />
      <Route path="/admin/matches/:id/edit" component={AdminMatchEdit} />
      <Route path="/admin/messages/:id" component={AdminMessageDetail} />
      <Route path="/admin/messages/:id/edit" component={AdminMessageEdit} />
      <Route path="/admin/subscription-details/:id" component={AdminSubscriptionDetail} />
      <Route path="/admin/subscriptions/:id" component={AdminSubscriptionDetail} />
      <Route path="/admin/payments/:id" component={AdminPaymentDetail} />
      <Route path="/admin/verifications/:id" component={AdminVerificationDetail} />
      <Route path="/admin/notifications/:id" component={AdminNotificationDetail} />
      <Route path="/admin/reports/:id" component={AdminReportDetail} />
      
      {/* Development Status - Removed */}
      
      {/* Desktop routes - páginas extras para desktop */}
      {!isMobile && (
        <>
          <Route path="/premium" component={Premium} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/swipe-limit" component={SwipeLimit} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Toaster />
        <Router />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;