import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Optimizations from './pages/Opportunities';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Signup from './pages/Signup';
import BillingAlerts from './pages/BillingAlerts';
import Instances from './pages/Instances';

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
      <Route path="/signup" element={isAuthenticated ? <Navigate to="/" /> : <Signup />} />
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <MainLayout>
              <Dashboard />
            </MainLayout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/instances" 
        element={
          <ProtectedRoute>
            <MainLayout>
              <Instances />
            </MainLayout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/optimizations" 
        element={
          <ProtectedRoute>
            <MainLayout>
              <Optimizations />
            </MainLayout>
          </ProtectedRoute>
        } 
      />
       <Route 
        path="/billing-alerts" 
        element={
          <ProtectedRoute>
            <MainLayout>
              <BillingAlerts />
            </MainLayout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/settings" 
        element={
          <ProtectedRoute>
            <MainLayout>
              <Settings />
            </MainLayout>
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}


export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
}