import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import axios, { type AxiosInstance } from "axios";
import toast from "react-hot-toast";
import { Film, Layers3, LogOut, MapPinned, PanelTop, User, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAdminAuth } from "./auth";
import type { Community, CommunityField, Field, Location, SectionKey } from "./types";
import { getErrorMessage } from "./http";

export type AdminOutletContext = {
  apiBaseUrl: string;
  status: string | null;
  setStatus: (value: string | null) => void;
  api: AxiosInstance;
  locations: Location[];
  communities: Community[];
  fields: Field[];
  communityFields: CommunityField[];
  loadLocations: (options?: {
    search?: string;
    page?: number;
    limit?: number;
  }) => Promise<{ page: number; limit: number; total: number }>;
  loadCommunities: (options?: {
    locationId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => Promise<{ page: number; limit: number; total: number }>;
  loadFields: (options?: {
    search?: string;
    page?: number;
    limit?: number;
  }) => Promise<{ page: number; limit: number; total: number }>;
  loadCommunityFields: (options?: {
    locationId?: string;
    communityId?: string;
    fieldId?: string;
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
  const location = useLocation();
  const { token, clearToken } = useAdminAuth();
  const [locations, setLocations] = useState<Location[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [communityFields, setCommunityFields] = useState<CommunityField[]>([]);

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
          (config.headers as { Authorization?: string }).Authorization = `Bearer ${token}`;
        } else {
          config.headers = { Authorization: `Bearer ${token}` };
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

  const loadLocations = async (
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
      const { data } = await api.get("/api/locations", { params });
      setLocations(data.locations || []);
      return { page: data.page || 1, limit: data.limit || 0, total: data.total || 0 };
    } catch (error) {
      const message = getErrorMessage(error, "Unable to load locations right now.");
      setStatus(message);
      toast.error(message);
      return { page: 1, limit: 0, total: 0 };
    }
  };

  const loadCommunities = async (
    options: {
      locationId?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) => {
    try {
      const params = new URLSearchParams();
      if (options.locationId) params.set("locationId", options.locationId);
      if (options.search) params.set("search", options.search);
      params.set("page", String(options.page ?? 1));
      params.set("limit", String(options.limit ?? 200));
      const { data } = await api.get("/api/communities", { params });
      setCommunities(data.communities || []);
      return { page: data.page || 1, limit: data.limit || 0, total: data.total || 0 };
    } catch (error) {
      const message = getErrorMessage(error, "Unable to load communities right now.");
      setStatus(message);
      toast.error(message);
      return { page: 1, limit: 0, total: 0 };
    }
  };

  const loadFields = async (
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
      const { data } = await api.get("/api/fields", { params });
      setFields(data.fields || []);
      return { page: data.page || 1, limit: data.limit || 0, total: data.total || 0 };
    } catch (error) {
      const message = getErrorMessage(error, "Unable to load fields right now.");
      setStatus(message);
      toast.error(message);
      return { page: 1, limit: 0, total: 0 };
    }
  };

  const loadCommunityFields = async (
    options: {
      locationId?: string;
      communityId?: string;
      fieldId?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) => {
    try {
      const params = new URLSearchParams();
      if (options.locationId) params.set("locationId", options.locationId);
      if (options.communityId) params.set("communityId", options.communityId);
      if (options.fieldId) params.set("fieldId", options.fieldId);
      if (options.search) params.set("search", options.search);
      params.set("page", String(options.page ?? 1));
      params.set("limit", String(options.limit ?? 200));
      const { data } = await api.get("/api/community-fields", { params });
      setCommunityFields(data.communityFields || []);
      return { page: data.page || 1, limit: data.limit || 0, total: data.total || 0 };
    } catch (error) {
      const message = getErrorMessage(error, "Unable to load field assignments right now.");
      setStatus(message);
      toast.error(message);
      return { page: 1, limit: 0, total: 0 };
    }
  };

  useEffect(() => {
    loadLocations();
    loadCommunities();
    loadFields();
    loadCommunityFields();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navItems: Array<{
    key: SectionKey;
    label: string;
    to: string;
    description: string;
    count?: string;
    icon: LucideIcon;
  }> = [
    {
      key: "locations",
      label: "Locations",
      to: "/admin/locations",
      description: "Places",
      count: `${locations.length}`,
      icon: MapPinned,
    },
    {
      key: "communities",
      label: "Communities",
      to: "/admin/communities",
      description: "Groups",
      count: `${communities.length}`,
      icon: Users,
    },
    {
      key: "fields",
      label: "Fields",
      to: "/admin/fields",
      description: "Assignments",
      count: `${fields.length}/${communityFields.length}`,
      icon: Layers3,
    },
    {
      key: "homepage-media",
      label: "Homepage Media",
      to: "/admin/homepage-media",
      description: "Homepage",
      count: "Intro + Hero",
      icon: Film,
    },
    {
      key: "fellows",
      label: "Fellows",
      to: "/admin/fellows",
      description: "Researchers",
      icon: User,
    },
  ];

  const sectionMeta: Record<SectionKey, { title: string; description: string }> = {
    locations: {
      title: "Locations",
      description: "Create and maintain the top-level places shown on the site.",
    },
    communities: {
      title: "Communities",
      description: "Organize each community under the correct location.",
    },
    fields: {
      title: "Fields",
      description: "Create reusable fields, assign them to communities, and attach media.",
    },
    "homepage-media": {
      title: "Homepage Media",
      description: "Manage the intro video and hero media shown on the public homepage.",
    },
    fellows: {
      title: "Fellows",
      description: "Create and manage the featured researcher records shown on the site.",
    },
  };

  const activeKey =
    navItems.find((item) => location.pathname.startsWith(item.to))?.key ?? "locations";
  const currentMeta = sectionMeta[activeKey];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="flex w-full items-center gap-4 px-4 py-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-200">
              <PanelTop className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/70">Admin panel</p>
              <h1 className="truncate text-lg font-semibold text-white">Research content manager</h1>
            </div>
          </div>

          <nav className="ml-auto flex max-w-full flex-1 items-center justify-end gap-2 overflow-x-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? "flex shrink-0 items-center gap-3 rounded-2xl border border-cyan-300/35 bg-cyan-400/10 px-4 py-3 text-white"
                    : "flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-slate-300 transition hover:border-white/20 hover:text-white"
                }
              >
                <item.icon className="h-4 w-4 text-cyan-200" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p className="text-[0.7rem] uppercase tracking-[0.2em] text-slate-500">
                    {item.description}
                    {item.count ? ` · ${item.count}` : ""}
                  </p>
                </div>
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="hidden shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200 transition hover:border-white/20 hover:text-white md:inline-flex"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="w-full px-4 py-6 md:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Current section</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">{currentMeta.title}</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-400">{currentMeta.description}</p>
          </div>

          <div className="grid gap-2 text-sm md:text-right">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-slate-300">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Status</p>
              <p className="mt-2 text-slate-100">{status || "Ready for changes."}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200 transition hover:border-white/20 hover:text-white md:hidden"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        <Outlet
          context={{
            apiBaseUrl,
            status,
            setStatus,
            api,
            locations,
            communities,
            fields,
            communityFields,
            loadLocations,
            loadCommunities,
            loadFields,
            loadCommunityFields,
          }}
        />
      </main>
    </div>
  );
};

export default AdminLayout;
