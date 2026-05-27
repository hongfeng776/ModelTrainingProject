import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/user/Profile";
import FoodDatabase from "@/pages/food/Database";
import DietRecord from "@/pages/diet/Record";
import NutritionAnalysis from "@/pages/nutrition/Analysis";
import NutritionGoals from "@/pages/nutrition/Goals";
import ReportDashboard from "@/pages/report/Dashboard";
import RecipeRecommend from "@/pages/recipe/Recommend";
import AlertCenter from "@/pages/alert/Center";
import ExportReports from "@/pages/export/Reports";
import SystemSettings from "@/pages/system/Settings";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="user/profile" element={<Profile />} />
          <Route path="food/database" element={<FoodDatabase />} />
          <Route path="diet/record" element={<DietRecord />} />
          <Route path="nutrition/analysis" element={<NutritionAnalysis />} />
          <Route path="nutrition/goals" element={<NutritionGoals />} />
          <Route path="report/dashboard" element={<ReportDashboard />} />
          <Route path="recipe/recommend" element={<RecipeRecommend />} />
          <Route path="alert/center" element={<AlertCenter />} />
          <Route path="export/reports" element={<ExportReports />} />
          <Route path="system/settings" element={<SystemSettings />} />
        </Route>
      </Routes>
    </Router>
  );
}
