import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Pencil } from "lucide-react";
import type { Location } from "../types";
import type { AdminOutletContext } from "../AdminLayout";
import { formatDate } from "../utils";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const LocationManager = () => {
  const { status, setStatus, api, locations, loadLocations } =
    useOutletContext<AdminOutletContext>();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [viewLocation, setViewLocation] = useState<Location | null>(null);
  const [editLocation, setEditLocation] = useState<Location | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchLocations = async (
    options: Parameters<AdminOutletContext["loadLocations"]>[0] = {}
  ) => {
    setIsLoading(true);
    try {
      const meta = await loadLocations(options);
      setTotal(meta.total);
      return meta;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations({ page: 1, limit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    try {
      await api.post("/api/locations", {
        name: name.trim(),
        description: description.trim() || undefined,
      });
      setName("");
      setDescription("");
      await fetchLocations({ search: searchTerm || undefined, page, limit });
      setStatus("Location created.");
      toast.success("Location created.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create location");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUpdate = async () => {
    if (!editLocation) return;

    try {
      await api.patch(`/api/locations/${editLocation.id}`, {
        name: editName.trim() || undefined,
        description: editDescription.trim() || undefined,
      });
      await fetchLocations({ search: searchTerm || undefined, page, limit });
      setStatus("Location updated.");
      toast.success("Location updated.");
      setEditLocation(null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update location");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleDelete = async (locationId: string) => {
    try {
      await api.delete(`/api/locations/${locationId}`);
      await fetchLocations({ search: searchTerm || undefined, page, limit });
      setStatus("Location deleted.");
      toast.success("Location deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete location");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <section className="grid gap-6">
      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Add new</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Create location</h2>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-right">
              <p className="text-[0.65rem] uppercase tracking-[0.24em] text-slate-500">Visible now</p>
              <p className="mt-1 text-2xl font-semibold text-white">{total || locations.length}</p>
            </div>
          </div>

          <form className="mt-6 grid gap-4" onSubmit={handleCreate}>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                placeholder="Mustang"
                required
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Description</label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="mt-2 min-h-[130px] w-full rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                placeholder="Short context for this location."
              />
            </div>

            <div className="rounded-2xl border border-cyan-300/15 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-50">
              {status || "Keep location names short and recognizable so filtering stays easy."}
            </div>

            <button
              type="submit"
              className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white"
            >
              Create location
            </button>
          </form>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Manage</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Locations</h2>
              <p className="mt-2 text-sm text-slate-400">Search, inspect, and edit existing locations.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2">
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      setPage(1);
                      fetchLocations({ search: searchTerm || undefined, page: 1, limit });
                    }
                  }}
                  className="w-40 bg-transparent text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none"
                  placeholder="Search locations"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    fetchLocations({ search: searchTerm || undefined, page: 1, limit });
                  }}
                  className="rounded-full bg-white/5 px-3 py-1 text-[0.65rem] uppercase tracking-[0.24em] text-slate-300"
                >
                  Search
                </button>
              </div>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fetchLocations({ search: searchTerm || undefined, page, limit })}
                className="rounded-full border border-white/10 px-4 py-2 font-semibold uppercase tracking-[0.24em] text-slate-200 transition hover:border-white/20 disabled:opacity-50"
              >
                {isLoading ? "Loading..." : "Refresh"}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            {isLoading ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
                Loading locations...
              </p>
            ) : locations.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
                No locations found.
              </p>
            ) : (
              locations.map((location) => (
                <div
                  key={location.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-white">{location.name}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {location.description || "No description added."}
                    </p>
                    <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-500">
                      Created {formatDate(location.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewLocation(location)}
                      className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditLocation(location);
                        setEditName(location.name);
                        setEditDescription(location.description || "");
                      }}
                      className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(location.id)}
                      className="rounded-full border border-rose-400/40 px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-rose-200 transition hover:border-rose-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
            <span>
              Page {page} of {Math.max(1, Math.ceil(total / limit))}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={async () => {
                  const nextPage = Math.max(1, page - 1);
                  setPage(nextPage);
                  await fetchLocations({ search: searchTerm || undefined, page: nextPage, limit });
                }}
                className="rounded-full border border-white/10 px-3 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= Math.max(1, Math.ceil(total / limit))}
                onClick={async () => {
                  const nextPage = page + 1;
                  setPage(nextPage);
                  await fetchLocations({ search: searchTerm || undefined, page: nextPage, limit });
                }}
                className="rounded-full border border-white/10 px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
      <Modal open={Boolean(viewLocation)} title="Location details" onClose={() => setViewLocation(null)}>
        {viewLocation && (
          <div className="space-y-3 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</p>
              <p className="mt-1">{viewLocation.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">ID</p>
              <p className="mt-1 break-all text-slate-400">{viewLocation.id}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</p>
              <p className="mt-1 text-slate-300">{viewLocation.description || "—"}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editLocation)}
        title="Update location"
        onClose={() => setEditLocation(null)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditLocation(null)}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdate}
              className="rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-900"
            >
              Save changes
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</label>
            <input
              type="text"
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</label>
            <textarea
              value={editDescription}
              onChange={(event) => setEditDescription(event.target.value)}
              className="mt-2 min-h-[100px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default LocationManager;
