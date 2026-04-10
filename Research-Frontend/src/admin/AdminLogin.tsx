import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useAdminAuth } from "./auth";
import { getErrorMessage } from "./http";

const AdminLogin = ({
  status,
  setStatus,
}: {
  status: string | null;
  setStatus: (value: string | null) => void;
}) => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const { setToken } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    try {
      const { data } = await axios.post(`${apiBaseUrl}/api/auth/login`, {
        email,
        password,
      });
      setToken(data.token);
      setStatus("Welcome back. Redirecting to dashboard.");
      toast.success("Logged in.");
      navigate("/admin/fields", { replace: true });
    } catch (error) {
      const message = getErrorMessage(error, "Login failed");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-lg">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Admin Access</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-100">Login</h1>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to manage locations, communities, fields, media, and featured researchers.
          </p>

          <form className="mt-6 flex flex-col gap-4" onSubmit={handleLogin}>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="admin@research.io"
              required
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="••••••••"
              required
            />
            <button
              type="submit"
              className="mt-2 rounded-xl bg-slate-200 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-slate-900 transition hover:bg-slate-100"
            >
              Log in
            </button>
          </form>

          <p className="mt-4 min-h-[1.5rem] text-xs text-slate-400">
            {status || "Secure login only."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
