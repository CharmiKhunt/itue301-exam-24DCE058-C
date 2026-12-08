import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Lazy-load AgentPanel so its bundle chunk is only downloaded when /agent is visited
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

const AppLayout = ({ children }) => {
  const { token } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      {token && <NavBar />}
      <main className="flex-1">{children}</main>
      {token && (
        <footer className="bg-white border-t border-slate-200/80 py-5 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p className="font-semibold text-[#101D36]">
              SwiftParcel &mdash; Every Parcel. Every Mile. Every Time.
            </p>
            <p>ITUE301 Advanced Web Development Practical Platform</p>
          </div>
        </footer>
      )}
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              background: '#101D36',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 500,
            },
          }}
        />
        <AppLayout>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/book"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <Suspense fallback={<LoadingSpinner fullScreen message="Loading agent tools..." />}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
