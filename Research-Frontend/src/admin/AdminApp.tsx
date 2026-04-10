import { Route, Routes, Navigate } from "react-router-dom";
import { AdminAuthProvider } from "./auth";
import AdminLogin from "./AdminLogin";
import AdminLayout from "./AdminLayout";
import AdminProtectedRoute from "./AdminProtectedRoute";
import LocationManager from "./sections/LocationManager";
import CommunityManager from "./sections/CommunityManager";
import FieldManager from "./sections/FieldManager";
import HomepageMediaManager from "./sections/HomepageMediaManager";
import FellowsManager from "./sections/FellowsManager";
import { useState } from "react";
import { Toaster } from "react-hot-toast";

const AdminApp = () => {
  const [status, setStatus] = useState<string | null>(null);

  return (
    <AdminAuthProvider>
      <Toaster position="top-right" />
      <Routes>
        <Route path="login" element={<AdminLogin status={status} setStatus={setStatus} />} />
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout status={status} setStatus={setStatus} />}>
            <Route index element={<Navigate to="locations" replace />} />
            <Route path="locations" element={<LocationManager />} />
            <Route path="communities" element={<CommunityManager />} />
            <Route path="fields" element={<FieldManager />} />
            <Route path="homepage-media" element={<HomepageMediaManager />} />
            <Route path="fellows" element={<FellowsManager />} />
            <Route path="hero-and-fellows" element={<Navigate to="/admin/homepage-media" replace />} />
          </Route>
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
};

export default AdminApp;
