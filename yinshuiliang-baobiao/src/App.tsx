import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { ToastContainer } from '@/components/ui/Toast';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { IntakePage } from '@/pages/IntakePage';
import { RecordsPage } from '@/pages/RecordsPage';
import { StatisticsPage } from '@/pages/StatisticsPage';
import { GoalsPage } from '@/pages/GoalsPage';
import { HealthPage } from '@/pages/HealthPage';
import { ExportPage } from '@/pages/ExportPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DashboardPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/intake"
          element={
            <ProtectedRoute>
              <MainLayout>
                <IntakePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/records"
          element={
            <ProtectedRoute>
              <MainLayout>
                <RecordsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/statistics"
          element={
            <ProtectedRoute>
              <MainLayout>
                <StatisticsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/goals"
          element={
            <ProtectedRoute>
              <MainLayout>
                <GoalsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/health"
          element={
            <ProtectedRoute>
              <MainLayout>
                <HealthPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/export"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ExportPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </Router>
  );
}

export default App;
