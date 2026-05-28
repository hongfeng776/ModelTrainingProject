import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { ToastContainer } from '@/components/ui/Toast';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { IntakePage } from '@/pages/IntakePage';
import { RecordsPage } from '@/pages/RecordsPage';
import { StatisticsPage } from '@/pages/StatisticsPage';
import { GoalsPage } from '@/pages/GoalsPage';
import { HealthPage } from '@/pages/HealthPage';
import { ExportPage } from '@/pages/ExportPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { checkAndCleanExpiredGuestData } from '@/utils/guestCleanup';
import { useSettingsStore, useIntakeStore } from '@/store';

function App() {
  const { addToast, settings } = useSettingsStore();
  const { checkAndResetDaily } = useIntakeStore();

  useEffect(() => {
    const isExpired = checkAndCleanExpiredGuestData();
    if (isExpired) {
      addToast({ 
        type: 'warning', 
        message: '游客数据已过期，已自动清除。请注册账号以永久保存数据' 
      });
    }

    if (settings.autoResetDaily) {
      const wasReset = checkAndResetDaily();
      if (wasReset) {
        addToast({
          type: 'info',
          message: '新的一天开始啦！今日饮水记录已自动重置',
        });
      }
    }
  }, [addToast, settings.autoResetDaily, checkAndResetDaily]);

  useEffect(() => {
    if (!settings.autoResetDaily) return;

    const checkReset = () => {
      const now = new Date();
      const [resetHour, resetMinute] = settings.autoResetTime.split(':').map(Number);
      
      if (now.getHours() === resetHour && now.getMinutes() === resetMinute) {
        const wasReset = checkAndResetDaily();
        if (wasReset) {
          addToast({
            type: 'info',
            message: '新的一天开始啦！今日饮水记录已自动重置',
          });
        }
      }
    };

    const intervalId = setInterval(checkReset, 60000);
    return () => clearInterval(intervalId);
  }, [settings.autoResetDaily, settings.autoResetTime, checkAndResetDaily, addToast]);

  return (
    <Router>
      <Routes>
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
        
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
