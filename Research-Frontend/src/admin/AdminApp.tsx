import { Route, Routes, Navigate } from "react-router-dom";
import { AdminAuthProvider } from "./auth";
import AdminLogin from "./AdminLogin";
import AdminLayout from "./AdminLayout";
import AdminProtectedRoute from "./AdminProtectedRoute";
import CategoryManager from "./sections/CategoryManager";
import TopicManager from "./sections/TopicManager";
import SubtopicManager from "./sections/SubtopicManager";
import DocumentManager from "./sections/DocumentManager";
import HeroAndFellowsManager from "./sections/HeroAndFellowsManager";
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
            <Route index element={<Navigate to="subtopics" replace />} />
            <Route path="categories" element={<CategoryManager />} />
            <Route path="topics" element={<TopicManager />} />
            <Route path="subtopics" element={<SubtopicManager />} />
            <Route path="documents" element={<DocumentManager />} />
            <Route path="hero-and-fellows" element={<HeroAndFellowsManager />} />
          </Route>
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
};

export default AdminApp;
