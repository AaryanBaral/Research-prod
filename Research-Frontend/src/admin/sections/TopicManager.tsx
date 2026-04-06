import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Pencil } from "lucide-react";
import type { Category, Topic } from "../types";
import type { AdminOutletContext } from "../AdminLayout";
import { formatDate } from "../utils";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const TopicManager = () => {
  const {
    status,
    setStatus,
    api,
    categories,
    topics,
    loadCategories,
    loadTopics,
  } = useOutletContext<AdminOutletContext>();
  const [filterCategoryId, setFilterCategoryId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [formCategoryId, setFormCategoryId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [viewTopic, setViewTopic] = useState<Topic | null>(null);
  const [editTopic, setEditTopic] = useState<Topic | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchTopics = async (options: Parameters<AdminOutletContext["loadTopics"]>[0] = {}) => {
    setIsLoading(true);
    try {
      const meta = await loadTopics(options);
      setTotal(meta.total);
      return meta;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
    fetchTopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((category) => map.set(category.id, category));
    return map;
  }, [categories]);

  const handleFilterChange = async (value: string) => {
    setFilterCategoryId(value);
    setPage(1);
    await fetchTopics({
      categoryId: value || undefined,
      search: searchTerm || undefined,
      page: 1,
      limit,
    });
  };

  const handleSearch = async () => {
    setPage(1);
    await fetchTopics({
      categoryId: filterCategoryId || undefined,
      search: searchTerm || undefined,
      page: 1,
      limit,
    });
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    try {
      await api.post("/api/topics", {
        categoryId: formCategoryId,
        name: name.trim(),
        description: description.trim() || undefined,
      });

      setName("");
      setDescription("");
      await fetchTopics({
        categoryId: filterCategoryId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Topic created.");
      toast.success("Topic created.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create topic");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUpdate = async () => {
    if (!editTopic) return;
    const nextName = editName.trim();
    const nextDescription = editDescription.trim();
    const nextCategoryId = editCategoryId || editTopic.category_id;

    if (!nextName && !nextDescription && !nextCategoryId) {
      setStatus("Name, description, or category is required.");
      return;
    }

    try {
      await api.patch(`/api/topics/${editTopic.id}`, {
        name: nextName || undefined,
        description: nextDescription || undefined,
        categoryId: nextCategoryId || undefined,
      });

      await fetchTopics({
        categoryId: filterCategoryId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Topic updated.");
      toast.success("Topic updated.");
      setEditTopic(null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update topic");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleDelete = async (topicId: string) => {
    try {
      await api.delete(`/api/topics/${topicId}`);

      await fetchTopics({
        categoryId: filterCategoryId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Topic deleted.");
      toast.success("Topic deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete topic");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <section className="grid gap-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Create Topic</h2>
            <p className="text-sm text-slate-400">Add a new topic under a category.</p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={async () => {
              await fetchTopics({
                categoryId: filterCategoryId || undefined,
                search: searchTerm || undefined,
                page,
                limit,
              });
            }}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200 transition hover:border-slate-500 disabled:opacity-50"
          >
            {isLoading ? "Loading..." : "Refresh list"}
          </button>
        </div>

        <form className="mt-6 grid gap-4 md:grid-cols-[1.3fr_1fr]" onSubmit={handleCreate}>
          <div className="flex flex-col gap-3">
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Category</label>
            <select
              value={formCategoryId}
              onChange={(event) => setFormCategoryId(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              required
            >
              <option value="">Select category</option>
              {categories.map((category: Category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="Temperature & Weather Changes"
              required
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-[110px] rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="text-xs text-slate-400">
              <p className="font-semibold text-slate-200">Status</p>
              <p className="mt-2 min-h-[2.5rem] text-sm text-slate-100">
                {status || "Ready to create topics."}
              </p>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-200 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-slate-900 transition hover:bg-slate-100"
            >
              Create topic
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Topics</h2>
            <p className="text-sm text-slate-400">Filter and manage topics.</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1">
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSearch();
                  }
                }}
                className="w-32 bg-transparent text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
                placeholder="Search"
              />
              <button type="button" onClick={handleSearch} className="text-[0.65rem] uppercase">
                Go
              </button>
            </div>
            <select
              value={filterCategoryId}
              onChange={(event) => handleFilterChange(event.target.value)}
              className="rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-xs text-slate-200"
            >
              <option value="">All categories</option>
              {categories.map((category: Category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <span className="rounded-full border border-slate-700 px-3 py-1">{topics.length} items</span>
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {isLoading ? (
            <p className="text-sm text-slate-400">Loading topics...</p>
          ) : topics.length === 0 ? (
            <p className="text-sm text-slate-400">No topics found.</p>
          ) : (
            topics.map((topic: Topic) => (
              <div
                key={topic.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">{topic.name}</p>
                  <p className="text-xs text-slate-500">
                    {categoryMap.get(topic.category_id)?.name || "Unknown category"} ·{" "}
                    {formatDate(topic.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewTopic(topic)}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="View topic"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditTopic(topic);
                      setEditName(topic.name);
                      setEditDescription(topic.description || "");
                      setEditCategoryId(topic.category_id);
                    }}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="Edit topic"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(topic.id)}
                    className="rounded-full border border-rose-400/60 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-rose-200 transition hover:border-rose-300"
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
              aria-busy={isLoading}
              onClick={async () => {
                const nextPage = Math.max(1, page - 1);
                setPage(nextPage);
                await fetchTopics({
                  categoryId: filterCategoryId || undefined,
                  search: searchTerm || undefined,
                  page: nextPage,
                  limit,
                });
              }}
              className="rounded-full border border-slate-700 px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= Math.max(1, Math.ceil(total / limit))}
              aria-busy={isLoading}
              onClick={async () => {
                const nextPage = page + 1;
                setPage(nextPage);
                await fetchTopics({
                  categoryId: filterCategoryId || undefined,
                  search: searchTerm || undefined,
                  page: nextPage,
                  limit,
                });
              }}
              className="rounded-full border border-slate-700 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <Modal open={Boolean(viewTopic)} title="Topic details" onClose={() => setViewTopic(null)}>
        {viewTopic && (
          <div className="space-y-3 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</p>
              <p className="mt-1">{viewTopic.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Category</p>
              <p className="mt-1 text-slate-300">
                {categoryMap.get(viewTopic.category_id)?.name || "Unknown category"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">ID</p>
              <p className="mt-1 break-all text-slate-400">{viewTopic.id}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</p>
              <p className="mt-1 text-slate-300">{viewTopic.description || "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
              <p className="mt-1 text-slate-400">{formatDate(viewTopic.created_at)}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editTopic)}
        title="Update topic"
        onClose={() => setEditTopic(null)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditTopic(null)}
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
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Category</label>
            <select
              value={editCategoryId}
              onChange={(event) => setEditCategoryId(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            >
              <option value="">Select category</option>
              {categories.map((category: Category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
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

export default TopicManager;
