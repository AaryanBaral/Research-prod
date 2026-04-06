import { createContext, useContext, useEffect, useMemo, useState } from "react";

type AdminAuthContextValue = {
  token: string | null;
  setToken: (token: string) => void;
  clearToken: () => void;
};

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);
const storageKey = "admin_auth_token";

export const AdminAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setTokenState] = useState<string | null>(() => {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  });

  const setToken = (nextToken: string) => {
    setTokenState(nextToken);
    try {
      localStorage.setItem(storageKey, nextToken);
    } catch {
      // Ignore storage errors (e.g. private mode).
    }
  };
  const clearToken = () => {
    setTokenState(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors (e.g. private mode).
    }
  };

  const value = useMemo(() => ({ token, setToken, clearToken }), [token]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === storageKey) {
        setTokenState(event.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
};
