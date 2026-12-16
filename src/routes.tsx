import { Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LandingPage } from "@/pages/landing/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardMapPage } from "@/pages/map/DashboardMapPage";
import { SoilMoisturePage } from "@/pages/SoilMoisturePage";
import { AirHumidityPage } from "@/pages/AirHumidityPage";
import { LuminosityPage } from "@/pages/LuminosityPage";
import { AirTempPage } from "@/pages/AirTempPage";
import { BatteryPage } from "@/pages/BatteryPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { SensorDetailPage } from "@/pages/SensorDetailPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path={ROUTES.LANDING} element={<LandingPage />} />
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.DASHBOARD} element={<Navigate to={ROUTES.DASHBOARD_MAP} replace />} />
          <Route path={ROUTES.DASHBOARD_MAP} element={<DashboardMapPage />} />
          <Route path={ROUTES.DASHBOARD_SOIL_MOISTURE} element={<SoilMoisturePage />} />
          <Route path={ROUTES.DASHBOARD_AIR_HUMIDITY} element={<AirHumidityPage />} />
          <Route path={ROUTES.DASHBOARD_LUMINOSITY} element={<LuminosityPage />} />
          <Route path={ROUTES.DASHBOARD_AIR_TEMP} element={<AirTempPage />} />
          <Route path={ROUTES.DASHBOARD_BATTERY} element={<BatteryPage />} />
          <Route path={ROUTES.DASHBOARD_SETTINGS} element={<SettingsPage />} />
          <Route path={ROUTES.DASHBOARD_SENSOR} element={<SensorDetailPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
