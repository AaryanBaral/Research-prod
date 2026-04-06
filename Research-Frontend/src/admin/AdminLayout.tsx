import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import axios, { type AxiosInstance } from "axios";
import toast from "react-hot-toast";
import { useAdminAuth } from "./auth";
import type { Category, SectionKey, Subtopic, Topic } from "./types";
import { getErrorMessage } from "./http";

export type AdminOutletContext = {
  apiBaseUrl: string;
  status: string | null;
  setStatus: (value: string | null) => void;
  api: AxiosInstance;
  categories: Category[];
  topics: Topic[];
  subtopics: Subtopic[];
  loadCategories: (options?: {
    search?: string;
    page?: number;
    limit?: number;
  }) => Promise<{ page: number; limit: number; total: number }>;
  loadTopics: (options?: {
    categoryId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => Promise<{ page: number; limit: number; total: number }>;
  loadSubtopics: (options?: {
    topicId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => Promise<{ page: number; limit: number; total: number }>;
};

const AdminLayout = ({
  status,
  setStatus,
}: {
  status: string | null;
  setStatus: (value: string | null) => void;
}) => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const navigate = useNavigate();
  const { token, clearToken } = useAdminAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);

  const handleLogout = () => {
    clearToken();
    setStatus("Logged out.");
    navigate("/admin/login", { replace: true });
  };

  const api = useMemo(() => {
    const client = axios.create({ baseURL: apiBaseUrl });
    client.interceptors.request.use((config) => {
      if (token) {
        if (config.headers) {
          (config.headers as any).Authorization = `Bearer ${token}`;
        } else {
          config.headers = { Authorization: `Bearer ${token}` } as any;
        }
      }
      return config;
    });
    client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error?.response?.status === 401) {
          setStatus("Session expired. Please log in again.");
          toast.error("Session expired. Please log in again.");
          handleLogout();
        }
        return Promise.reject(error);
      }
    );
    return client;
  }, [apiBaseUrl, token]);

  const loadCategories = async (
    options: {
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) => {
    try {
      const params = new URLSearchParams();
      if (options.search) params.set("search", options.search);
      params.set("page", String(options.page ?? 1));
      params.set("limit", String(options.limit ?? 200));
      const { data } = await api.get("/api/categories", { params });
      setCategories(data.categories || []);
      return { page: data.page || 1, limit: data.limit || 0, total: data.total || 0 };
    } catch (error) {
      const message = getErrorMessage(error, "Failed to load categories");
      setStatus(message);
      toast.error(message);
      return { page: 1, limit: 0, total: 0 };
    }
  };

  const loadTopics = async (
    options: {
      categoryId?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) => {
    try {
      const params = new URLSearchParams();
      if (options.categoryId) params.set("categoryId", options.categoryId);
      if (options.search) params.set("search", options.search);
      params.set("page", String(options.page ?? 1));
      params.set("limit", String(options.limit ?? 200));
      const { data } = await api.get("/api/topics", { params });
      setTopics(data.topics || []);
      return { page: data.page || 1, limit: data.limit || 0, total: data.total || 0 };
    } catch (error) {
      const message = getErrorMessage(error, "Failed to load topics");
      setStatus(message);
      toast.error(message);
      return { page: 1, limit: 0, total: 0 };
    }
  };

  const loadSubtopics = async (
    options: {
      topicId?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) => {
    try {
      const params = new URLSearchParams();
      if (options.topicId) params.set("topicId", options.topicId);
      if (options.search) params.set("search", options.search);
      params.set("page", String(options.page ?? 1));
      params.set("limit", String(options.limit ?? 200));
      const { data } = await api.get("/api/subtopics", { params });
      setSubtopics(data.subtopics || []);
      return { page: data.page || 1, limit: data.limit || 0, total: data.total || 0 };
    } catch (error) {
      const message = getErrorMessage(error, "Failed to load subtopics");
      setStatus(message);
      toast.error(message);
      return { page: 1, limit: 0, total: 0 };
    }
  };

  useEffect(() => {
    loadCategories();
    loadTopics();
    loadSubtopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const location = useLocation();
  const navItems: Array<{ key: SectionKey; label: string; to: string }> = [
    { key: "categories", label: "Categories", to: "/admin/categories" },
    { key: "topics", label: "Topics", to: "/admin/topics" },
    { key: "subtopics", label: "Subtopics", to: "/admin/subtopics" },
    { key: "documents", label: "Documents", to: "/admin/documents" },
    { key: "hero-and-fellows", label: "Hero & Fellows", to: "/admin/hero-and-fellows" },
  ];

  const sectionMeta: Record<SectionKey, { title: string; description: string }> = {
    categories: {
      title: "Category Management",
      description: "Create, edit, and remove top-level categories for the menu.",
    },
    topics: {
      title: "Topic Management",
      description: "Manage topics that live under each category.",
    },
    subtopics: {
      title: "Subtopic Management",
      description: "Manage subtopics and their related media.",
    },
    documents: {
      title: "Document Management",
      description: "Attach reference documents to each subtopic.",
    },
    "hero-and-fellows": {
      title: "Hero & Fellow Researchers",
      description:
        "Choose the main hero video and manage the list of fellow researchers shown on the site.",
    },
  };

  const activeKey =
    navItems.find((item) => location.pathname.startsWith(item.to))?.key ?? "subtopics";
  const currentMeta = sectionMeta[activeKey];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl gap-6 px-4 py-10">
        <aside className="hidden w-60 flex-col gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg md:flex">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Admin</p>
            <h2 className="mt-2 text-xl font-semibold">Control Room</h2>
          </div>
          <nav className="flex flex-col gap-2 text-sm">
            {navItems.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? "rounded-2xl border border-slate-600 bg-slate-800 px-4 py-3 text-slate-100"
                    : "rounded-2xl border border-slate-800 px-4 py-3 text-slate-300 transition hover:border-slate-600 hover:text-slate-100"
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-auto rounded-2xl border border-slate-700 px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-200 transition hover:border-slate-500 hover:text-slate-100"
          >
            Logout
          </button>
        </aside>

        <main className="flex flex-1 flex-col gap-6">
          <header className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Dashboard</p>
                <h1 className="mt-2 text-2xl font-semibold text-slate-100">{currentMeta.title}</h1>
                <p className="mt-2 text-sm text-slate-400">{currentMeta.description}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs text-slate-300">
                API: {apiBaseUrl}
              </div>
            </div>
          </header>

          <Outlet
            context={{
              apiBaseUrl,
              status,
              setStatus,
              api,
              categories,
              topics,
              subtopics,
              loadCategories,
              loadTopics,
              loadSubtopics,
            }}
          />
        </main>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="fixed bottom-6 right-6 rounded-full border border-slate-700 bg-slate-950/90 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200 shadow-lg transition hover:border-slate-500 hover:text-slate-100 md:hidden"
      >
        Logout
      </button>
    </div>
  );
};

export default AdminLayout;
