import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Pencil } from "lucide-react";
import type { Document, Subtopic } from "../types";
import type { AdminOutletContext } from "../AdminLayout";
import { formatDate } from "../utils";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const DocumentManager = () => {
  const { api, status, setStatus, subtopics, loadSubtopics } =
    useOutletContext<AdminOutletContext>();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [subtopicId, setSubtopicId] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [viewDocument, setViewDocument] = useState<Document | null>(null);
  const [editDocument, setEditDocument] = useState<Document | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSubtopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subtopicMap = useMemo(() => {
    const map = new Map<string, Subtopic>();
    subtopics.forEach((subtopic) => map.set(subtopic.id, subtopic));
    return map;
  }, [subtopics]);

  const loadDocuments = async (targetSubtopicId?: string) => {
    if (!targetSubtopicId) {
      setDocuments([]);
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await api.get("/api/subtopic-documents", {
        params: { subtopicId: targetSubtopicId, page: 1, limit: 50 },
      });
      setDocuments(data.documents || []);
      setStatus(`Loaded ${data.documents?.length || 0} documents.`);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to fetch documents");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    try {
      await api.post("/api/subtopic-documents", {
        subtopicId,
        title: title.trim(),
        url: url.trim(),
        description: description.trim() || undefined,
      });

      setTitle("");
      setUrl("");
      setDescription("");
      await loadDocuments(subtopicId);
      setStatus("Document created.");
      toast.success("Document created.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create document");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUpdate = async () => {
    if (!editDocument) return;
    const nextTitle = editTitle.trim();
    const nextUrl = editUrl.trim();
    const nextDescription = editDescription.trim();

    if (!nextTitle && !nextUrl && !nextDescription) {
      setStatus("Title, url, or description is required.");
      return;
    }

    try {
      await api.patch(`/api/subtopic-documents/${editDocument.id}`, {
        title: nextTitle || undefined,
        url: nextUrl || undefined,
        description: nextDescription || undefined,
      });

      await loadDocuments(subtopicId);
      setStatus("Document updated.");
      toast.success("Document updated.");
      setEditDocument(null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update document");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleDelete = async (documentId: string) => {
    try {
      await api.delete(`/api/subtopic-documents/${documentId}`);

      await loadDocuments(subtopicId);
      setStatus("Document deleted.");
      toast.success("Document deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete document");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <section className="grid gap-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Create Document</h2>
            <p className="text-sm text-slate-400">Attach a document to a subtopic.</p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => loadDocuments(subtopicId)}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200 transition hover:border-slate-500 disabled:opacity-50"
          >
            {isLoading ? "Loading..." : "Refresh list"}
          </button>
        </div>

        <form className="mt-6 grid gap-4 md:grid-cols-[1.3fr_1fr]" onSubmit={handleCreate}>
          <div className="flex flex-col gap-3">
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Subtopic</label>
            <select
              value={subtopicId}
              onChange={(event) => {
                setSubtopicId(event.target.value);
                loadDocuments(event.target.value);
              }}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              required
            >
              <option value="">Select subtopic</option>
              {subtopics.map((subtopic: Subtopic) => (
                <option key={subtopic.id} value={subtopic.id}>
                  {subtopic.name}
                </option>
              ))}
            </select>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Title</label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="Interview transcript"
              required
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">URL</label>
            <input
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="https://example.com/doc.pdf"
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
                {status || "Ready to create documents."}
              </p>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-200 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-slate-900 transition hover:bg-slate-100"
            >
              Create document
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Documents</h2>
            <p className="text-sm text-slate-400">Manage documents for the selected subtopic.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span className="rounded-full border border-slate-700 px-3 py-1">{documents.length} items</span>
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {isLoading ? (
            <p className="text-sm text-slate-400">Loading documents...</p>
          ) : documents.length === 0 ? (
            <p className="text-sm text-slate-400">No documents loaded yet.</p>
          ) : (
            documents.map((document) => (
              <div
                key={document.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">{document.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(document.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewDocument(document)}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="View document"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditDocument(document);
                      setEditTitle(document.title);
                      setEditUrl(document.url);
                      setEditDescription(document.description || "");
                    }}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="Edit document"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(document.id)}
                    className="rounded-full border border-rose-400/60 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-rose-200 transition hover:border-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Modal
        open={Boolean(viewDocument)}
        title="Document details"
        onClose={() => setViewDocument(null)}
      >
        {viewDocument && (
          <div className="space-y-3 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Title</p>
              <p className="mt-1">{viewDocument.title}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Subtopic</p>
              <p className="mt-1 text-slate-300">
                {subtopicMap.get(viewDocument.subtopic_id)?.name || "Unknown subtopic"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">URL</p>
              <a
                href={viewDocument.url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 block break-all text-slate-300 underline"
              >
                {viewDocument.url}
              </a>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</p>
              <p className="mt-1 text-slate-300">{viewDocument.description || "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
              <p className="mt-1 text-slate-400">{formatDate(viewDocument.created_at)}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editDocument)}
        title="Update document"
        onClose={() => setEditDocument(null)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditDocument(null)}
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
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Title</label>
            <input
              type="text"
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">URL</label>
            <input
              type="url"
              value={editUrl}
              onChange={(event) => setEditUrl(event.target.value)}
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

export default DocumentManager;
