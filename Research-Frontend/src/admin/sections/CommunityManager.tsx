import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Pencil } from "lucide-react";
import type { Community, Location } from "../types";
import type { AdminOutletContext } from "../AdminLayout";
import { formatDate } from "../utils";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const CommunityManager = () => {
  const {
    status,
    setStatus,
    api,
    locations,
    communities,
    loadLocations,
    loadCommunities,
  } = useOutletContext<AdminOutletContext>();
  const [filterLocationId, setFilterLocationId] = useState("");
  const [formLocationId, setFormLocationId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [viewCommunity, setViewCommunity] = useState<Community | null>(null);
  const [editCommunity, setEditCommunity] = useState<Community | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLocationId, setEditLocationId] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchCommunities = async (
    options: Parameters<AdminOutletContext["loadCommunities"]>[0] = {}
  ) => {
    setIsLoading(true);
    try {
      const meta = await loadCommunities(options);
      setTotal(meta.total);
      return meta;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLocations();
    fetchCommunities({ page: 1, limit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const locationMap = useMemo(() => {
    const map = new Map<string, Location>();
    locations.forEach((location) => map.set(location.id, location));
    return map;
  }, [locations]);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    try {
      await api.post("/api/communities", {
        locationId: formLocationId,
        name: name.trim(),
        description: description.trim() || undefined,
      });
      setName("");
      setDescription("");
      await fetchCommunities({
        locationId: filterLocationId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Community created.");
      toast.success("Community created.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create community");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUpdate = async () => {
    if (!editCommunity) return;

    try {
      await api.patch(`/api/communities/${editCommunity.id}`, {
        name: editName.trim() || undefined,
        description: editDescription.trim() || undefined,
        locationId: editLocationId || undefined,
      });
      await fetchCommunities({
        locationId: filterLocationId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Community updated.");
      toast.success("Community updated.");
      setEditCommunity(null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update community");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleDelete = async (communityId: string) => {
    try {
      await api.delete(`/api/communities/${communityId}`);
      await fetchCommunities({
        locationId: filterLocationId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Community deleted.");
      toast.success("Community deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete community");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <section className="grid gap-6">
      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Add new</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Create community</h2>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-right">
              <p className="text-[0.65rem] uppercase tracking-[0.24em] text-slate-500">Visible now</p>
              <p className="mt-1 text-2xl font-semibold text-white">{total || communities.length}</p>
            </div>
          </div>

          <form className="mt-6 grid gap-4" onSubmit={handleCreate}>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Location</label>
              <select
                value={formLocationId}
                onChange={(event) => setFormLocationId(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                required
              >
                <option value="">Select location</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                placeholder="Tsarang"
                required
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Description</label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="mt-2 min-h-[130px] w-full rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                placeholder="Optional summary for this community."
              />
            </div>

            <div className="rounded-2xl border border-cyan-300/15 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-50">
              {status || "Pick the location first so the community lands in the right place."}
            </div>

            <button
              type="submit"
              className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white"
            >
              Create community
            </button>
          </form>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Manage</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Communities</h2>
              <p className="mt-2 text-sm text-slate-400">
                Filter by location, search by name, and keep the hierarchy clean.
              </p>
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
                      fetchCommunities({
                        locationId: filterLocationId || undefined,
                        search: searchTerm || undefined,
                        page: 1,
                        limit,
                      });
                    }
                  }}
                  className="w-40 bg-transparent text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none"
                  placeholder="Search communities"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    fetchCommunities({
                      locationId: filterLocationId || undefined,
                      search: searchTerm || undefined,
                      page: 1,
                      limit,
                    });
                  }}
                  className="rounded-full bg-white/5 px-3 py-1 text-[0.65rem] uppercase tracking-[0.24em] text-slate-300"
                >
                  Search
                </button>
              </div>
              <select
                value={filterLocationId}
                onChange={async (event) => {
                  const nextLocationId = event.target.value;
                  setFilterLocationId(nextLocationId);
                  setPage(1);
                  await fetchCommunities({
                    locationId: nextLocationId || undefined,
                    search: searchTerm || undefined,
                    page: 1,
                    limit,
                  });
                }}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-200"
              >
                <option value="">All locations</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={isLoading}
                onClick={() =>
                  fetchCommunities({
                    locationId: filterLocationId || undefined,
                    search: searchTerm || undefined,
                    page,
                    limit,
                  })
                }
                className="rounded-full border border-white/10 px-4 py-2 font-semibold uppercase tracking-[0.24em] text-slate-200 transition hover:border-white/20 disabled:opacity-50"
              >
                {isLoading ? "Loading..." : "Refresh"}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            {isLoading ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
                Loading communities...
              </p>
            ) : communities.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
                No communities found.
              </p>
            ) : (
              communities.map((community) => (
                <div
                  key={community.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-white">{community.name}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {community.description || "No description added."}
                    </p>
                    <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-500">
                      {locationMap.get(community.location_id)?.name || "Unknown location"} ·{" "}
                      {formatDate(community.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewCommunity(community)}
                      className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditCommunity(community);
                        setEditName(community.name);
                        setEditDescription(community.description || "");
                        setEditLocationId(community.location_id);
                      }}
                      className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(community.id)}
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
                  await fetchCommunities({
                    locationId: filterLocationId || undefined,
                    search: searchTerm || undefined,
                    page: nextPage,
                    limit,
                  });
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
                  await fetchCommunities({
                    locationId: filterLocationId || undefined,
                    search: searchTerm || undefined,
                    page: nextPage,
                    limit,
                  });
                }}
                className="rounded-full border border-white/10 px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal open={Boolean(viewCommunity)} title="Community details" onClose={() => setViewCommunity(null)}>
        {viewCommunity && (
          <div className="space-y-3 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</p>
              <p className="mt-1">{viewCommunity.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Location</p>
              <p className="mt-1 text-slate-300">
                {locationMap.get(viewCommunity.location_id)?.name || "Unknown location"}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editCommunity)}
        title="Update community"
        onClose={() => setEditCommunity(null)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditCommunity(null)}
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
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Location</label>
            <select
              value={editLocationId}
              onChange={(event) => setEditLocationId(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            >
              <option value="">Select location</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>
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

export default CommunityManager;
