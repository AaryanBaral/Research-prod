import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Pencil } from "lucide-react";
import type { Category } from "../types";
import type { AdminOutletContext } from "../AdminLayout";
import { formatDate } from "../utils";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const CategoryManager = () => {
  const { status, setStatus, api, categories, loadCategories } =
    useOutletContext<AdminOutletContext>();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [viewCategory, setViewCategory] = useState<Category | null>(null);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchCategories = async (
    options: Parameters<AdminOutletContext["loadCategories"]>[0] = {}
  ) => {
    setIsLoading(true);
    try {
      const meta = await loadCategories(options);
      setTotal(meta.total);
      return meta;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories({ page: 1, limit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    try {
      await api.post("/api/categories", {
        name: name.trim(),
        description: description.trim() || undefined,
      });

      setName("");
      setDescription("");
      await fetchCategories({ search: searchTerm || undefined, page, limit });
      setStatus("Category created.");
      toast.success("Category created.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create category");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUpdate = async () => {
    if (!editCategory) return;
    const nextName = editName.trim();
    const nextDescription = editDescription.trim();

    if (!nextName && !nextDescription) {
      setStatus("Name or description is required.");
      return;
    }

    try {
      await api.patch(`/api/categories/${editCategory.id}`, {
        name: nextName || undefined,
        description: nextDescription || undefined,
      });

      await fetchCategories({ search: searchTerm || undefined, page, limit });
      setStatus("Category updated.");
      toast.success("Category updated.");
      setEditCategory(null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update category");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleDelete = async (categoryId: string) => {
    try {
      await api.delete(`/api/categories/${categoryId}`);

      await fetchCategories({ search: searchTerm || undefined, page, limit });
      setStatus("Category deleted.");
      toast.success("Category deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete category");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <section className="grid gap-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Create Category</h2>
            <p className="text-sm text-slate-400">Define a top-level category for the menu.</p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={async () => {
              await fetchCategories({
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
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="Upper Mustang"
              required
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-[110px] rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="text-xs text-slate-400">
              <p className="font-semibold text-slate-200">Status</p>
              <p className="mt-2 min-h-[2.5rem] text-sm text-slate-100">
                {status || "Ready to create categories."}
              </p>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-200 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-slate-900 transition hover:bg-slate-100"
            >
              Create category
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Categories</h2>
            <p className="text-sm text-slate-400">Edit or remove categories.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1">
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    setPage(1);
                    fetchCategories({ search: searchTerm || undefined, page: 1, limit });
                  }
                }}
                className="w-32 bg-transparent text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
                placeholder="Search"
              />
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  fetchCategories({ search: searchTerm || undefined, page: 1, limit });
                }}
                className="text-[0.65rem] uppercase"
              >
                Go
              </button>
            </div>
            <span className="rounded-full border border-slate-700 px-3 py-1">{categories.length} items</span>
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {isLoading ? (
            <p className="text-sm text-slate-400">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-sm text-slate-400">No categories found.</p>
          ) : (
            categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">{category.name}</p>
                  <p className="text-xs text-slate-500">Created {formatDate(category.created_at)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewCategory(category)}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="View category"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditCategory(category);
                      setEditName(category.name);
                      setEditDescription(category.description || "");
                    }}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="Edit category"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(category.id)}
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
                await fetchCategories({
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
                await fetchCategories({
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

      <Modal
        open={Boolean(viewCategory)}
        title="Category details"
        onClose={() => setViewCategory(null)}
      >
        {viewCategory && (
          <div className="space-y-3 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</p>
              <p className="mt-1">{viewCategory.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">ID</p>
              <p className="mt-1 break-all text-slate-400">{viewCategory.id}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</p>
              <p className="mt-1 text-slate-300">{viewCategory.description || "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
              <p className="mt-1 text-slate-400">{formatDate(viewCategory.created_at)}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editCategory)}
        title="Update category"
        onClose={() => setEditCategory(null)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditCategory(null)}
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

export default CategoryManager;
