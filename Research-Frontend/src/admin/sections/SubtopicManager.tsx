import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Pencil } from "lucide-react";
import type { Subtopic, Topic, Video } from "../types";
import type { AdminOutletContext } from "../AdminLayout";
import { formatDate } from "../utils";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const SubtopicManager = () => {
  const {
    api,
    status,
    setStatus,
    topics,
    subtopics,
    loadTopics,
    loadSubtopics,
  } = useOutletContext<AdminOutletContext>();
  const [filterTopicId, setFilterTopicId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [formTopicId, setFormTopicId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [createMediaFile, setCreateMediaFile] = useState<File | null>(null);
  const [hasAnimatedDocs, setHasAnimatedDocs] = useState(false);
  const [viewSubtopic, setViewSubtopic] = useState<Subtopic | null>(null);
  const [editSubtopic, setEditSubtopic] = useState<Subtopic | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTopicId, setEditTopicId] = useState("");
  const [editAnimated, setEditAnimated] = useState(false);
  const [editMediaFile, setEditMediaFile] = useState<File | null>(null);
  const [videoMap, setVideoMap] = useState<Record<string, Video[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUploadingEditMedia, setIsUploadingEditMedia] = useState(false);
  const createMediaInputRef = useRef<HTMLInputElement | null>(null);
  const editMediaInputRef = useRef<HTMLInputElement | null>(null);

  const fetchSubtopics = async (
    options: Parameters<AdminOutletContext["loadSubtopics"]>[0] = {}
  ) => {
    setIsLoading(true);
    try {
      const meta = await loadSubtopics(options);
      setTotal(meta.total);
      return meta;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTopics();
    fetchSubtopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const topicMap = useMemo(() => {
    const map = new Map<string, Topic>();
    topics.forEach((topic) => map.set(topic.id, topic));
    return map;
  }, [topics]);

  const handleFilterChange = async (value: string) => {
    setFilterTopicId(value);
    setPage(1);
    await fetchSubtopics({
      topicId: value || undefined,
      search: searchTerm || undefined,
      page: 1,
      limit,
    });
  };

  const handleSearch = async () => {
    setPage(1);
    await fetchSubtopics({
      topicId: filterTopicId || undefined,
      search: searchTerm || undefined,
      page: 1,
      limit,
    });
  };

  const loadVideos = async (subtopicId: string) => {
    try {
      const { data } = await api.get("/api/videos", {
        params: { subtopicId, page: 1, limit: 50 },
      });
      setVideoMap((prev) => ({ ...prev, [subtopicId]: data.videos || [] }));
    } catch (error) {
      const message = getErrorMessage(error, "Failed to load videos");
      setStatus(message);
      toast.error(message);
    }
  };

  const uploadMediaForSubtopic = async (subtopicId: string, file: File) => {
    const formData = new FormData();
    formData.append("video", file);
    formData.append("subtopicId", subtopicId);
    await api.post("/api/videos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCreating) return;
    setIsCreating(true);
    setStatus(null);

    const topicIdForCreate = formTopicId;
    const hadMedia = Boolean(createMediaFile);

    try {
      const { data } = await api.post("/api/subtopics", {
        topicId: topicIdForCreate,
        name: name.trim(),
        description: description.trim() || undefined,
        hasAnimatedDocs,
      });

      const createdSubtopicId = data?.subtopic?.id as string | undefined;
      let mediaUploadFailed = false;
      if (createdSubtopicId && createMediaFile) {
        try {
          await uploadMediaForSubtopic(createdSubtopicId, createMediaFile);
          await loadVideos(createdSubtopicId);
        } catch {
          mediaUploadFailed = true;
        }
      }

      setName("");
      setDescription("");
      setCreateMediaFile(null);
      if (createMediaInputRef.current) {
        createMediaInputRef.current.value = "";
      }
      setHasAnimatedDocs(false);
      setSearchTerm("");
      setFilterTopicId(topicIdForCreate);
      setPage(1);
      await fetchSubtopics({
        topicId: topicIdForCreate || undefined,
        search: undefined,
        page: 1,
        limit,
      });

      if (hadMedia && mediaUploadFailed) {
        setStatus("Subtopic created, but media upload failed. You can upload media from Edit.");
        toast.error("Subtopic created, but media upload failed.");
      } else {
        setStatus(hadMedia ? "Subtopic and media created." : "Subtopic created.");
        toast.success(hadMedia ? "Subtopic and media created." : "Subtopic created.");
      }
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create subtopic and media");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async () => {
    if (!editSubtopic) return;
    const currentSubtopicId = editSubtopic.id;
    const nextName = editName.trim();
    const nextDescription = editDescription.trim();
    const nextTopicId = editTopicId || editSubtopic.topic_id;
    const queuedFile = editMediaFile;

    if (!nextName && !nextDescription && !nextTopicId && !queuedFile) {
      setStatus("Name, description, topic, or media is required.");
      return;
    }

    try {
      await api.patch(`/api/subtopics/${editSubtopic.id}`, {
        name: nextName || undefined,
        description: nextDescription || undefined,
        topicId: nextTopicId || undefined,
        hasAnimatedDocs: editAnimated,
      });

      if (queuedFile) {
        await uploadMediaForSubtopic(currentSubtopicId, queuedFile);
        setEditMediaFile(null);
        if (editMediaInputRef.current) {
          editMediaInputRef.current.value = "";
        }
      }

      await loadVideos(currentSubtopicId);

      await fetchSubtopics({
        topicId: filterTopicId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus(queuedFile ? "Subtopic updated and media uploaded." : "Subtopic updated.");
      toast.success(queuedFile ? "Subtopic updated and media uploaded." : "Subtopic updated.");
      setEditSubtopic(null);
      if (editMediaInputRef.current) {
        editMediaInputRef.current.value = "";
      }
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update subtopic and media");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUploadEditMediaOnly = async () => {
    if (!editSubtopic) return;
    if (!editMediaFile) {
      setStatus("Pick a media file to upload.");
      return;
    }

    setIsUploadingEditMedia(true);
    try {
      await uploadMediaForSubtopic(editSubtopic.id, editMediaFile);
      await loadVideos(editSubtopic.id);
      setEditMediaFile(null);
      if (editMediaInputRef.current) {
        editMediaInputRef.current.value = "";
      }
      setStatus("Media uploaded.");
      toast.success("Media uploaded.");
    } catch (error) {
      const message = getErrorMessage(error, "Upload failed");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsUploadingEditMedia(false);
    }
  };

  const handleDelete = async (subtopicId: string) => {
    try {
      await api.delete(`/api/subtopics/${subtopicId}`);

      await fetchSubtopics({
        topicId: filterTopicId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Subtopic deleted.");
      toast.success("Subtopic deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete subtopic");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <section className="grid gap-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Create Subtopic</h2>
            <p className="text-sm text-slate-400">Add a subtopic under a topic.</p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={async () => {
              await fetchSubtopics({
                topicId: filterTopicId || undefined,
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
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Topic</label>
            <select
              value={formTopicId}
              onChange={(event) => setFormTopicId(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              required
            >
              <option value="">Select topic</option>
              {topics.map((topic: Topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="Rising temperatures"
              required
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-[110px] rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Media (Optional)</label>
            <input
              ref={createMediaInputRef}
              type="file"
              accept="video/*,image/*"
              onChange={(event) => setCreateMediaFile(event.target.files?.[0] || null)}
              className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-3 py-2 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-widest file:text-slate-900"
            />
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="text-xs text-slate-400">
              <p className="font-semibold text-slate-200">Status</p>
              <p className="mt-2 min-h-[2.5rem] text-sm text-slate-100">
                {status || "Ready to create subtopics."}
              </p>
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="rounded-xl bg-slate-200 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-slate-900 transition hover:bg-slate-100"
            >
              {isCreating ? "Creating..." : "Create subtopic"}
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Subtopics</h2>
            <p className="text-sm text-slate-400">Filter and manage subtopics.</p>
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
              value={filterTopicId}
              onChange={(event) => handleFilterChange(event.target.value)}
              className="rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-xs text-slate-200"
            >
              <option value="">All topics</option>
              {topics.map((topic: Topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
            <span className="rounded-full border border-slate-700 px-3 py-1">{subtopics.length} items</span>
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {isLoading ? (
            <p className="text-sm text-slate-400">Loading subtopics...</p>
          ) : subtopics.length === 0 ? (
            <p className="text-sm text-slate-400">No subtopics found.</p>
          ) : (
            subtopics.map((subtopic: Subtopic) => (
              <div
                key={subtopic.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">{subtopic.name}</p>
                  <p className="text-xs text-slate-500">
                    {topicMap.get(subtopic.topic_id)?.name || "Unknown topic"} ·{" "}
                    {formatDate(subtopic.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {subtopic.has_animated_docs && (
                    <span className="rounded-full border border-slate-700 px-2 py-1 text-[0.6rem] uppercase tracking-[0.2em] text-slate-300">
                      Animated docs
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setViewSubtopic(subtopic);
                      loadVideos(subtopic.id);
                    }}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="View subtopic"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditSubtopic(subtopic);
                      setEditName(subtopic.name);
                      setEditDescription(subtopic.description || "");
                      setEditTopicId(subtopic.topic_id);
                      setEditAnimated(subtopic.has_animated_docs);
                      setEditMediaFile(null);
                      if (editMediaInputRef.current) {
                        editMediaInputRef.current.value = "";
                      }
                      loadVideos(subtopic.id);
                    }}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="Edit subtopic"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(subtopic.id)}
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
                await fetchSubtopics({
                  topicId: filterTopicId || undefined,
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
                await fetchSubtopics({
                  topicId: filterTopicId || undefined,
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
        open={Boolean(viewSubtopic)}
        title="Subtopic details"
        onClose={() => setViewSubtopic(null)}
      >
        {viewSubtopic && (
          <div className="space-y-4 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</p>
              <p className="mt-1">{viewSubtopic.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Topic</p>
              <p className="mt-1 text-slate-300">
                {topicMap.get(viewSubtopic.topic_id)?.name || "Unknown topic"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">ID</p>
              <p className="mt-1 break-all text-slate-400">{viewSubtopic.id}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</p>
              <p className="mt-1 text-slate-300">{viewSubtopic.description || "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
              <p className="mt-1 text-slate-400">{formatDate(viewSubtopic.created_at)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Media</p>
              <div className="mt-2 grid gap-2">
                {(videoMap[viewSubtopic.id] || []).length === 0 ? (
                  <p className="text-xs text-slate-400">No media yet.</p>
                ) : (
                  (videoMap[viewSubtopic.id] || []).map((video) => (
                    <div
                      key={video.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                    >
                      {video.thumbnail_url && (
                        <img
                          src={video.thumbnail_url}
                          alt={video.original_name}
                          className="mb-2 h-32 w-full rounded-lg object-cover"
                        />
                      )}
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs text-slate-100">
                            {video.original_name || "Untitled media"}
                          </p>
                          <p className="text-[0.65rem] text-slate-500">{formatDate(video.created_at)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-slate-700 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-slate-200"
                          >
                            View
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await api.delete(`/api/videos/${video.id}`);
                                await loadVideos(viewSubtopic.id);
                                setStatus("Media deleted.");
                                toast.success("Media deleted.");
                              } catch (error) {
                                const message = getErrorMessage(error, "Failed to delete media");
                                setStatus(message);
                                toast.error(message);
                              }
                            }}
                            className="rounded-full border border-rose-400/60 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-rose-200"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editSubtopic)}
        title="Update subtopic"
        onClose={() => {
          setEditSubtopic(null);
          setEditMediaFile(null);
          if (editMediaInputRef.current) {
            editMediaInputRef.current.value = "";
          }
        }}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setEditSubtopic(null);
                setEditMediaFile(null);
                if (editMediaInputRef.current) {
                  editMediaInputRef.current.value = "";
                }
              }}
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
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Topic</label>
            <select
              value={editTopicId}
              onChange={(event) => setEditTopicId(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            >
              <option value="">Select topic</option>
              {topics.map((topic: Topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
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
          {editSubtopic && (
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Media Management</p>
              
              {/* Show existing media */}
              {(videoMap[editSubtopic.id] || []).length > 0 && (
                <div className="mt-2 rounded-xl border border-amber-500/30 bg-amber-950/20 p-3">
                  <p className="mb-2 text-xs font-semibold text-amber-200">Current Media (1/1)</p>
                  {(videoMap[editSubtopic.id] || []).map((video) => (
                    <div key={video.id} className="rounded-lg border border-slate-700 bg-slate-950/60 p-2">
                      {video.thumbnail_url && (
                        <img
                          src={video.thumbnail_url}
                          alt={video.original_name}
                          className="mb-2 h-24 w-full rounded-md object-cover"
                        />
                      )}
                      <p className="truncate text-xs text-slate-100">{video.original_name}</p>
                      <p className="text-[0.65rem] text-slate-500">{formatDate(video.created_at)}</p>
                      <div className="mt-2 flex gap-2">
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-slate-700 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-slate-200"
                        >
                          View
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await api.delete(`/api/videos/${video.id}`);
                              await loadVideos(editSubtopic.id);
                              setStatus("Media deleted.");
                              toast.success("Media deleted.");
                            } catch (error) {
                              const message = getErrorMessage(error, "Failed to delete media");
                              setStatus(message);
                              toast.error(message);
                            }
                          }}
                          className="rounded-full border border-rose-400/60 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-rose-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                  <p className="mt-2 text-[0.65rem] text-amber-300/80">
                    Uploading new media will add it to this subtopic. Delete existing media first if you want only one.
                  </p>
                </div>
              )}

              {/* Upload new media */}
              <div className="mt-3 grid gap-2">
                <input
                  ref={editMediaInputRef}
                  type="file"
                  accept="video/*,image/*"
                  onChange={(event) => setEditMediaFile(event.target.files?.[0] || null)}
                  className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-3 py-2 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-widest file:text-slate-900"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUploadEditMediaOnly}
                    disabled={isUploadingEditMedia}
                  className="rounded-full bg-slate-200 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-widest text-slate-900"
                  >
                    {isUploadingEditMedia
                      ? "Uploading..."
                      : (videoMap[editSubtopic.id] || []).length > 0
                        ? "Add Another Media"
                        : "Upload Media"}
                  </button>
                  <button
                    type="button"
                    onClick={() => loadVideos(editSubtopic.id)}
                    className="rounded-full border border-slate-700 px-3 py-2 text-[0.65rem] uppercase tracking-widest text-slate-200"
                  >
                    Refresh
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </section>
  );
};

export default SubtopicManager;
