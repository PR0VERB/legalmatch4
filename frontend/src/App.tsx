import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';

// Authentication
import { AuthProvider } from './contexts/AuthContext';
import { MockAuthProvider } from './contexts/MockAuthContext';
import { shouldUseMockAuth } from './config/mockConfig';

// Pages
import HomePage from './pages/HomePage';
import LegalIntakePage from './pages/LegalIntakePage';
import LawyerMatchesPage from './pages/LawyerMatchesPage';
import LawyerProfilePage from './pages/LawyerProfilePage';
import BookingPage from './pages/BookingPage';
import DashboardPage from './pages/DashboardPage';
import ChatPage from './pages/ChatPage';
import PaymentPage from './pages/PaymentPage';

// Auth Pages
import { LoginPage, RegisterPage } from './pages/auth';

// Lawyer Pages
import LawyerOnboardingPage from './pages/lawyer/LawyerOnboardingPage';
import LawyerDashboardPage from './pages/lawyer/LawyerDashboardPage';
import LawyerAvailabilityPage from './pages/lawyer/LawyerAvailabilityPage';
import LawyerClientsPage from './pages/lawyer/LawyerClientsPage';
import LawyerEarningsPage from './pages/lawyer/LawyerEarningsPage';

// Components
import Layout from './components/Layout';
import LawyerLayout from './components/LawyerLayout';

// Create a client with configuration for mock mode
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldUseMockAuth() ? 0 : 1, // No retries in mock mode
      refetchOnWindowFocus: false,
      staleTime: shouldUseMockAuth() ? 10 * 60 * 1000 : 5 * 60 * 1000, // Longer stale time for mock data
    },
    mutations: {
      retry: shouldUseMockAuth() ? 0 : 1, // No retries in mock mode
    },
  },
});

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      
      {/* Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/auth/login" element={<LoginPage />} />
      <Route path="/auth/register" element={<RegisterPage />} />
      
      {/* Application Routes - No authentication required */}
      <Route
        path="/legal-intake"
        element={
          <Layout>
            <LegalIntakePage />
          </Layout>
        }
      />
      <Route
        path="/matches/:queryId"
        element={
          <Layout>
            <LawyerMatchesPage />
          </Layout>
        }
      />
      <Route
        path="/lawyer/:lawyerId"
        element={
          <Layout>
            <LawyerProfilePage />
          </Layout>
        }
      />
      <Route
        path="/book/:lawyerId"
        element={
          <Layout>
            <BookingPage />
          </Layout>
        }
      />
      <Route
        path="/dashboard"
        element={
          <Layout>
            <DashboardPage />
          </Layout>
        }
      />
      <Route
        path="/chat/:consultationId"
        element={
          <Layout>
            <ChatPage />
          </Layout>
        }
      />
      <Route
        path="/payment/:consultationId"
        element={
          <Layout>
            <PaymentPage />
          </Layout>
        }
      />

      {/* Lawyer Routes - No authentication required */}
      <Route
        path="/lawyer/onboarding"
        element={<LawyerOnboardingPage />}
      />
      <Route
        path="/lawyer/dashboard"
        element={
          <LawyerLayout>
            <LawyerDashboardPage />
          </LawyerLayout>
        }
      />
      <Route
        path="/lawyer/availability"
        element={
          <LawyerLayout>
            <LawyerAvailabilityPage />
          </LawyerLayout>
        }
      />
      <Route
        path="/lawyer/clients"
        element={
          <LawyerLayout>
            <LawyerClientsPage />
          </LawyerLayout>
        }
      />
      <Route
        path="/lawyer/earnings"
        element={
          <LawyerLayout>
            <LawyerEarningsPage />
          </LawyerLayout>
        }
      />

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  // Choose auth provider based on configuration
  const AuthProviderComponent = shouldUseMockAuth() ? MockAuthProvider : AuthProvider;
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProviderComponent>
        <Router>
          <div className="App">
            <AppRoutes />
            <Toaster
              position="bottom-center"
              toastOptions={{
                duration: 4000,
                className: 'toast',
                style: {
                  background: '#fff',
                  color: '#374151',
                  border: '1px solid #e4e7ec',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                },
              }}
            />
          </div>
        </Router>
      </AuthProviderComponent>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
