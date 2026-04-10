import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ChevronDown,
  Star,
  User,
  Pencil,
  Trash2,
  Upload,
  Video as VideoIcon,
  Image as ImageIcon,
} from "lucide-react";
import type { AdminOutletContext } from "../AdminLayout";
import type { Video, Fellow } from "../types";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const HeroAndFellowsManager = () => {
  const { api, status, setStatus } = useOutletContext<AdminOutletContext>();

  // Intro and hero video management
  const [introVideo, setIntroVideo] = useState<Video | null>(null);
  const [heroVideo, setHeroVideo] = useState<Video | null>(null);
  const [isUploadingIntroVideo, setIsUploadingIntroVideo] = useState(false);
  const [isUploadingHeroVideo, setIsUploadingHeroVideo] = useState(false);
  const [showIntroUploader, setShowIntroUploader] = useState(false);
  const [showHeroUploader, setShowHeroUploader] = useState(false);

  // Fellows management
  const [fellows, setFellows] = useState<Fellow[]>([]);
  const [isLoadingFellows, setIsLoadingFellows] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [mediaFiles, setMediaFiles] = useState<FileList | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [showCreateFellowForm, setShowCreateFellowForm] = useState(true);
  
  const [editFellow, setEditFellow] = useState<Fellow | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editAffiliation, setEditAffiliation] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [editMediaFiles, setEditMediaFiles] = useState<FileList | null>(null);
  const [isUploadingEditVideo, setIsUploadingEditVideo] = useState(false);
  const createMediaInputRef = useRef<HTMLInputElement | null>(null);
  const editMediaInputRef = useRef<HTMLInputElement | null>(null);

  const loadIntroVideo = async () => {
    try {
      const { data } = await api.get("/api/videos/intro");
      setIntroVideo(data.video || null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to fetch intro video");
      setStatus(message);
      toast.error(message);
    }
  };

  const loadHeroVideo = async () => {
    try {
      const { data } = await api.get("/api/videos/hero");
      setHeroVideo(data.video || null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to fetch hero video");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUploadIntroVideo = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingIntroVideo(true);
    try {
      const formData = new FormData();
      formData.append("introVideo", file);

      const { data } = await api.post("/api/videos/intro", formData);
      setIntroVideo(data.video || null);
      toast.success("Intro video uploaded successfully.");
      setStatus("Intro video uploaded successfully.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to upload intro video");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsUploadingIntroVideo(false);
      event.target.value = "";
    }
  };

  const handleUploadHeroVideo = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingHeroVideo(true);
    try {
      const formData = new FormData();
      formData.append("heroVideo", file);

      const { data } = await api.post("/api/videos/hero", formData);
      setHeroVideo(data.video || null);
      toast.success("Hero video uploaded and set successfully.");
      setStatus("Hero video uploaded and set successfully.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to upload hero video");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsUploadingHeroVideo(false);
      event.target.value = "";
    }
  };

  const loadFellows = async () => {
    setIsLoadingFellows(true);
    try {
      const { data } = await api.get("/api/research-fellows");
      setFellows(data.fellows || []);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to load fellows");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsLoadingFellows(false);
    }
  };

  const uploadMediaBatch = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return [];
    }

    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("media", file);
    });
    const { data } = await api.post("/api/videos", formData);
    return (data.videos || []).map((item: Video) => item.id);
  };

  const handleCreateFellow = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);
    
    try {
      if (mediaFiles?.length) {
        setIsUploadingVideo(true);
      }

      const { data } = await api.post("/api/research-fellows", {
        name: name.trim(),
        role: role.trim() || undefined,
        affiliation: affiliation.trim() || undefined,
        bio: bio.trim() || undefined,
        avatarUrl: avatarUrl.trim() || undefined,
      });

      const fellowId = data?.fellow?.id as string | undefined;
      if (fellowId && mediaFiles?.length) {
        const videoIds = await uploadMediaBatch(mediaFiles);
        if (videoIds.length > 0) {
          await api.post(`/api/research-fellows/${fellowId}/media`, { videoIds });
        }
      }
      
      setName("");
      setRole("");
      setAffiliation("");
      setBio("");
      setAvatarUrl("");
      setMediaFiles(null);
      setShowCreateFellowForm(false);
      if (createMediaInputRef.current) {
        createMediaInputRef.current.value = "";
      }
      await loadFellows();
      toast.success("Fellow added.");
      setStatus("Fellow added.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create fellow");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const handleUploadEditVideo = async () => {
    if (!editFellow || !editMediaFiles?.length) return;
    
    setIsUploadingEditVideo(true);
    try {
      const videoIds = await uploadMediaBatch(editMediaFiles);
      if (videoIds.length > 0) {
        await api.post(`/api/research-fellows/${editFellow.id}/media`, { videoIds });
      }
      
      await loadFellows();
      setEditMediaFiles(null);
      if (editMediaInputRef.current) {
        editMediaInputRef.current.value = "";
      }
      toast.success("Media uploaded successfully.");
      setStatus("Media uploaded successfully.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to upload media");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsUploadingEditVideo(false);
    }
  };

  const handleDeleteFellowVideo = async (fellowId: string, videoId: string) => {
    try {
      await api.delete(`/api/research-fellows/${fellowId}/media/${videoId}`);
      await api.delete(`/api/videos/${videoId}`);
      await loadFellows();
      toast.success("Media deleted.");
      setStatus("Media deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete media");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUpdateFellow = async () => {
    if (!editFellow) return;
    try {
      if (editMediaFiles?.length) {
        setIsUploadingEditVideo(true);
      }

      await api.patch(`/api/research-fellows/${editFellow.id}`, {
        name: editName.trim() || undefined,
        role: editRole.trim() || undefined,
        affiliation: editAffiliation.trim() || undefined,
        bio: editBio.trim() || undefined,
        avatarUrl: editAvatarUrl.trim() || undefined,
      });
      if (editFellow.id && editMediaFiles?.length) {
        const videoIds = await uploadMediaBatch(editMediaFiles);
        if (videoIds.length > 0) {
          await api.post(`/api/research-fellows/${editFellow.id}/media`, { videoIds });
        }
      }
      await loadFellows();
      setEditFellow(null);
      setEditMediaFiles(null);
      if (editMediaInputRef.current) {
        editMediaInputRef.current.value = "";
      }
      toast.success("Fellow updated.");
      setStatus("Fellow updated.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update fellow");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsUploadingEditVideo(false);
    }
  };

  const handleDeleteFellow = async (id: string) => {
    try {
      await api.delete(`/api/research-fellows/${id}`);
      await loadFellows();
      toast.success("Fellow deleted.");
      setStatus("Fellow deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete fellow");
      setStatus(message);
      toast.error(message);
    }
  };

  useEffect(() => {
    loadIntroVideo();
    loadHeroVideo();
    loadFellows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="grid gap-6">
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Homepage</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Intro and hero video</h2>
              <p className="mt-2 text-sm text-slate-400">
                Manage the landing intro video separately from the homepage hero media.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4">
            <div className="rounded-[24px] border border-cyan-400/25 bg-slate-950/70 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Intro video</p>
                  {introVideo ? (
                    <div className="mt-3 flex items-center gap-4 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-4">
                      <Star className="h-5 w-5 shrink-0 text-cyan-300" />
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-white">{introVideo.original_name}</p>
                        <p className="mt-1 text-sm text-slate-300">Shows immediately on first page load</p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-slate-400">
                      No intro video set yet.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowIntroUploader((current) => !current)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200"
                >
                  {showIntroUploader ? "Hide upload" : "Replace intro"}
                  <ChevronDown className={`h-4 w-4 transition ${showIntroUploader ? "rotate-180" : ""}`} />
                </button>
              </div>

              {showIntroUploader ? (
                <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/70 p-4">
                  <p className="text-sm text-slate-300">
                    Upload the opening video shown before the homepage, with a skip button after a few seconds.
                  </p>
                  <label className="mt-4 block">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleUploadIntroVideo}
                      disabled={isUploadingIntroVideo}
                      className="hidden"
                    />
                    <div className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-8 text-sm text-slate-300 transition hover:border-cyan-300/60 hover:text-white">
                      {isUploadingIntroVideo ? (
                        <>
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="h-5 w-5" />
                          <span>Choose intro video</span>
                        </>
                      )}
                    </div>
                  </label>
                </div>
              ) : null}
            </div>

            <div className="rounded-[24px] border border-amber-400/25 bg-slate-950/70 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Hero video</p>
                  {heroVideo ? (
                    <div className="mt-3 flex items-center gap-4 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-4">
                      <Star className="h-5 w-5 shrink-0 text-amber-300" />
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-white">{heroVideo.original_name}</p>
                        <p className="mt-1 text-sm text-slate-300">Active homepage hero media</p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-slate-400">
                      No hero video set yet.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowHeroUploader((current) => !current)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200"
                >
                  {showHeroUploader ? "Hide upload" : "Replace hero"}
                  <ChevronDown className={`h-4 w-4 transition ${showHeroUploader ? "rotate-180" : ""}`} />
                </button>
              </div>

              {showHeroUploader ? (
                <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/70 p-4">
                  <p className="text-sm text-slate-300">
                    Upload the media used in the homepage hero section.
                  </p>
                  <label className="mt-4 block">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleUploadHeroVideo}
                      disabled={isUploadingHeroVideo}
                      className="hidden"
                    />
                    <div className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-8 text-sm text-slate-300 transition hover:border-amber-300/60 hover:text-white">
                      {isUploadingHeroVideo ? (
                        <>
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-amber-400" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="h-5 w-5" />
                          <span>Choose hero video</span>
                        </>
                      )}
                    </div>
                  </label>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Researchers</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Fellows</h2>
              <p className="mt-2 text-sm text-slate-400">
                Keep the featured researchers list concise and easy to update.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateFellowForm((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200"
            >
              {showCreateFellowForm ? "Hide form" : "New fellow"}
              <ChevronDown className={`h-4 w-4 transition ${showCreateFellowForm ? "rotate-180" : ""}`} />
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Fellows</p>
              <p className="mt-2 text-2xl font-semibold text-white">{fellows.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Intro video</p>
              <p className="mt-2 text-2xl font-semibold text-white">{introVideo ? "Set" : "Missing"}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Hero video</p>
              <p className="mt-2 text-2xl font-semibold text-white">{heroVideo ? "Set" : "Missing"}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Media</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {fellows.reduce((sum, fellow) => sum + fellow.media.length, 0)}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-cyan-300/15 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-50">
            {status || "Add only the researchers you want highlighted on the site."}
          </div>

          {showCreateFellowForm ? (
            <form className="mt-6 grid gap-4 rounded-[24px] border border-white/10 bg-white/[0.03] p-4" onSubmit={handleCreateFellow}>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                    placeholder="Researcher name"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Role</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                    placeholder="Field researcher"
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Affiliation</label>
                  <input
                    type="text"
                    value={affiliation}
                    onChange={(event) => setAffiliation(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                    placeholder="Institution or project"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Avatar URL</label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(event) => setAvatarUrl(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Bio</label>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Media (optional)</label>
                <input
                  ref={createMediaInputRef}
                  type="file"
                  multiple
                  accept="video/*,image/*"
                  onChange={(event) => setMediaFiles(event.target.files)}
                  className="mt-2 w-full rounded-2xl border border-dashed border-white/10 bg-slate-950/60 px-3 py-3 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-[0.22em] file:text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={isUploadingVideo}
                className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white disabled:opacity-50"
              >
                {isUploadingVideo ? "Uploading..." : "Add fellow"}
              </button>
            </form>
          ) : (
            <div className="mt-6 rounded-[24px] border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-slate-300">
              Expand the form when you need to add a new featured researcher.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-white">Current fellows</h2>
            <p className="mt-2 text-sm text-slate-400">
              Edit, remove, or add media to each featured researcher.
            </p>
          </div>
          <button
            type="button"
            onClick={loadFellows}
            className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200 transition hover:border-white/20"
          >
            Refresh
          </button>
        </div>

        <div className="mt-6 grid gap-3">
          {isLoadingFellows ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
              Loading fellows...
            </p>
          ) : fellows.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
              No fellows added yet.
            </p>
          ) : (
            fellows.map((fellow) => (
              <div
                key={fellow.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-slate-200">
                    {fellow.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={fellow.avatar_url}
                        alt={fellow.name}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-white">{fellow.name}</p>
                    <p className="truncate text-sm text-slate-400">
                      {[fellow.role, fellow.affiliation].filter(Boolean).join(" • ") || "No role details"}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs uppercase tracking-[0.22em] text-emerald-300">
                      <VideoIcon className="h-3 w-3" />
                      {fellow.media.length} media files
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditFellow(fellow);
                      setEditName(fellow.name);
                      setEditRole(fellow.role || "");
                      setEditAffiliation(fellow.affiliation || "");
                      setEditBio(fellow.bio || "");
                      setEditAvatarUrl(fellow.avatar_url || "");
                      setEditMediaFiles(null);
                      if (editMediaInputRef.current) {
                        editMediaInputRef.current.value = "";
                      }
                    }}
                    className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                    aria-label="Edit fellow"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFellow(fellow.id)}
                    className="rounded-full border border-rose-400/40 p-2 text-rose-200 transition hover:border-rose-300"
                    aria-label="Delete fellow"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Modal
        open={Boolean(editFellow)}
        title="Update fellow"
        onClose={() => {
          setEditFellow(null);
          setEditMediaFiles(null);
          if (editMediaInputRef.current) {
            editMediaInputRef.current.value = "";
          }
        }}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setEditFellow(null);
                setEditMediaFiles(null);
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
              onClick={handleUpdateFellow}
              disabled={isUploadingEditVideo}
              className="rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-900 disabled:opacity-50"
            >
              {isUploadingEditVideo ? "Saving..." : "Save changes"}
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
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Role</label>
            <input
              type="text"
              value={editRole}
              onChange={(event) => setEditRole(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Affiliation
            </label>
            <input
              type="text"
              value={editAffiliation}
              onChange={(event) => setEditAffiliation(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Avatar URL
            </label>
            <input
              type="url"
              value={editAvatarUrl}
              onChange={(event) => setEditAvatarUrl(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
          
          {/* Media Management Section */}
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Media Management
            </label>
            
            {editFellow && editFellow.media.length > 0 && (
              <div className="mt-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
                <p className="mb-2 text-xs font-semibold text-emerald-200">Current Media</p>
                <div className="grid gap-2">
                  {editFellow.media.map((item) => (
                    <div key={item.id} className="rounded-lg border border-slate-700 bg-slate-950/60 p-2">
                      {item.thumbnail_url && (
                        <img
                          src={item.thumbnail_url}
                          alt={item.original_name}
                          className="mb-2 h-24 w-full rounded-md object-cover"
                        />
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-slate-100">{item.original_name}</p>
                        <span className="text-emerald-300">
                          {item.mime_type.startsWith("image/") ? (
                            <ImageIcon className="h-3 w-3" />
                          ) : (
                            <VideoIcon className="h-3 w-3" />
                          )}
                        </span>
                      </div>
                      <div className="mt-2 flex gap-2">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-slate-700 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-slate-200"
                        >
                          View
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteFellowVideo(editFellow.id, item.id)}
                          className="rounded-full border border-rose-400/60 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-rose-200"
                        >
                          Delete Media
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-3">
              <input
                ref={editMediaInputRef}
                type="file"
                multiple
                accept="video/*,image/*"
                onChange={(event) => setEditMediaFiles(event.target.files)}
                className="w-full rounded-xl border border-dashed border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-widest file:text-slate-900"
              />
              {editMediaFiles && editMediaFiles.length > 0 && (
                <button
                  type="button"
                  onClick={handleUploadEditVideo}
                  disabled={isUploadingEditVideo}
                  className="mt-2 w-full rounded-xl bg-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-900 disabled:opacity-50"
                >
                  {isUploadingEditVideo ? "Uploading..." : "Upload Media"}
                </button>
              )}
            </div>
          </div>
          
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Bio</label>
            <textarea
              value={editBio}
              onChange={(event) => setEditBio(event.target.value)}
              className="mt-2 min-h-[100px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default HeroAndFellowsManager;
