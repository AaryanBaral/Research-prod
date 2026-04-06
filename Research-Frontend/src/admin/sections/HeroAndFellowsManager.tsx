import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Star, User, Pencil, Trash2, Upload, Video as VideoIcon, Image as ImageIcon } from "lucide-react";
import type { AdminOutletContext } from "../AdminLayout";
import type { Subtopic, Video, Fellow } from "../types";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const HeroAndFellowsManager = () => {
  const { api, subtopics, setStatus } = useOutletContext<AdminOutletContext>() as AdminOutletContext & {
    subtopics: Subtopic[];
  };

  // Hero video management
  const [heroVideo, setHeroVideo] = useState<Video | null>(null);
  const [isUploadingHeroVideo, setIsUploadingHeroVideo] = useState(false);

  // Fellows management
  const [fellows, setFellows] = useState<Fellow[]>([]);
  const [isLoadingFellows, setIsLoadingFellows] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  
  const [editFellow, setEditFellow] = useState<Fellow | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editAffiliation, setEditAffiliation] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [editVideoFile, setEditVideoFile] = useState<File | null>(null);
  const [isUploadingEditVideo, setIsUploadingEditVideo] = useState(false);
  const createMediaInputRef = useRef<HTMLInputElement | null>(null);
  const editMediaInputRef = useRef<HTMLInputElement | null>(null);

  const subtopicMap = useMemo(() => {
    const map = new Map<string, Subtopic>();
    subtopics.forEach((s) => map.set(s.id, s));
    return map;
  }, [subtopics]);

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

  const handleUploadHeroVideo = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingHeroVideo(true);
    try {
      // Upload video without subtopicId
      const formData = new FormData();
      formData.append("video", file);

      const { data } = await api.post("/api/videos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Set as hero video
      await api.post(`/api/videos/${data.video.id}/hero`);
      await loadHeroVideo();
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

  const handleCreateFellow = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);
    
    try {
      let videoId: string | undefined;
      
      // Upload video first if provided
      if (videoFile) {
        setIsUploadingVideo(true);
        const formData = new FormData();
        formData.append("video", videoFile);
        
        const { data } = await api.post("/api/videos", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        videoId = data.video.id;
      }
      
      // Create fellow with or without video
      await api.post("/api/research-fellows", {
        name: name.trim(),
        role: role.trim() || undefined,
        affiliation: affiliation.trim() || undefined,
        bio: bio.trim() || undefined,
        avatarUrl: avatarUrl.trim() || undefined,
        videoId,
      });
      
      setName("");
      setRole("");
      setAffiliation("");
      setBio("");
      setAvatarUrl("");
      setVideoFile(null);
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
    if (!editFellow || !editVideoFile) return;
    
    setIsUploadingEditVideo(true);
    try {
      const formData = new FormData();
      formData.append("video", editVideoFile);
      
      const { data } = await api.post("/api/videos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      // Update fellow with new video
      await api.patch(`/api/research-fellows/${editFellow.id}`, {
        videoId: data.video.id,
      });
      
      await loadFellows();
      setEditVideoFile(null);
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
      // Delete the video
      await api.delete(`/api/videos/${videoId}`);
      
      // Update fellow to remove video reference
      await api.patch(`/api/research-fellows/${fellowId}`, {
        videoId: null,
      });
      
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
      let uploadedVideoId: string | undefined;

      if (editVideoFile) {
        setIsUploadingEditVideo(true);
        const formData = new FormData();
        formData.append("video", editVideoFile);

        const { data } = await api.post("/api/videos", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedVideoId = data.video.id;
      }

      await api.patch(`/api/research-fellows/${editFellow.id}`, {
        name: editName.trim() || undefined,
        role: editRole.trim() || undefined,
        affiliation: editAffiliation.trim() || undefined,
        bio: editBio.trim() || undefined,
        avatarUrl: editAvatarUrl.trim() || undefined,
        videoId: uploadedVideoId,
      });
      await loadFellows();
      setEditFellow(null);
      setEditVideoFile(null);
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
    loadHeroVideo();
    loadFellows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="grid gap-6">
      {/* Hero video section */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Hero Section</h2>
            <p className="text-sm text-slate-400">
              Upload a video to be featured in the home hero section.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                Current hero video
              </p>
              {heroVideo ? (
                <div className="mt-3 flex items-center gap-4 rounded-xl border border-amber-500/50 bg-slate-950/80 px-4 py-3">
                  <Star className="h-5 w-5 text-amber-400" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {heroVideo.original_name}
                    </p>
                    {heroVideo.subtopic_id && (
                      <p className="text-xs text-slate-500">
                        Subtopic: {subtopicMap.get(heroVideo.subtopic_id)?.name || "Unknown"}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-400">No hero video set yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Upload hero video
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Upload a standalone video for the hero section. No subtopic required.
            </p>
            <label className="mt-4 block">
              <input
                type="file"
                accept="video/*"
                onChange={handleUploadHeroVideo}
                disabled={isUploadingHeroVideo}
                className="hidden"
              />
              <div className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-950/80 px-4 py-8 text-sm text-slate-300 transition hover:border-amber-400/70 hover:text-amber-100">
                {isUploadingHeroVideo ? (
                  <>
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-amber-400" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    <span>Click to upload video</span>
                  </>
                )}
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Fellows section */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Fellow Researchers</h2>
            <p className="text-sm text-slate-400">
              Manage the list of researchers with their dedicated videos.
            </p>
          </div>
          <button
            type="button"
            onClick={loadFellows}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200 transition hover:border-slate-500"
          >
            Refresh
          </button>
        </div>

        <form className="mt-6 grid gap-4 md:grid-cols-[1.3fr_1fr]" onSubmit={handleCreateFellow}>
          <div className="flex flex-col gap-3">
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Name</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="Researcher name"
              required
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Role</label>
            <input
              type="text"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="Field researcher, Anthropologist..."
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Affiliation</label>
            <input
              type="text"
              value={affiliation}
              onChange={(event) => setAffiliation(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="Institution or project"
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Avatar URL</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              placeholder="https://example.com/avatar.jpg"
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Media (Optional)</label>
            <input
              ref={createMediaInputRef}
              type="file"
              accept="video/*,image/*"
              onChange={(event) => setVideoFile(event.target.files?.[0] || null)}
              className="rounded-xl border border-dashed border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-widest file:text-slate-900"
            />
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Bio</label>
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              className="min-h-[110px] rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">
              Add researchers with optional dedicated media. Each fellow can have their own image or video.
            </p>
            <button
              type="submit"
              disabled={isUploadingVideo}
              className="rounded-xl bg-slate-200 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-slate-900 transition hover:bg-slate-100 disabled:opacity-50"
            >
              {isUploadingVideo ? "Uploading..." : "Add fellow"}
            </button>
          </div>
        </form>

        <div className="mt-8 grid gap-3">
          {isLoadingFellows ? (
            <p className="text-sm text-slate-400">Loading fellows...</p>
          ) : fellows.length === 0 ? (
            <p className="text-sm text-slate-400">No fellows added yet.</p>
          ) : (
            fellows.map((fellow) => (
              <div
                key={fellow.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-200">
                    {fellow.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={fellow.avatar_url}
                        alt={fellow.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {fellow.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {[fellow.role, fellow.affiliation].filter(Boolean).join(" • ")}
                    </p>
                    {fellow.video && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400">
                        {fellow.video.mime_type.startsWith("image/") ? (
                          <ImageIcon className="h-3 w-3" />
                        ) : (
                          <VideoIcon className="h-3 w-3" />
                        )}
                        {fellow.video.original_name}
                      </p>
                    )}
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
                      setEditVideoFile(null);
                      if (editMediaInputRef.current) {
                        editMediaInputRef.current.value = "";
                      }
                    }}
                    className="rounded-full border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                    aria-label="Edit fellow"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFellow(fellow.id)}
                    className="rounded-full border border-rose-400/60 p-2 text-rose-200 transition hover:border-rose-300"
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
          setEditVideoFile(null);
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
                setEditVideoFile(null);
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
            
            {editFellow?.video && (
              <div className="mt-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
                <p className="mb-2 text-xs font-semibold text-emerald-200">Current Media</p>
                <div className="rounded-lg border border-slate-700 bg-slate-950/60 p-2">
                  {editFellow.video.thumbnail_url && (
                    <img
                      src={editFellow.video.thumbnail_url}
                      alt={editFellow.video.original_name}
                      className="mb-2 h-24 w-full rounded-md object-cover"
                    />
                  )}
                  <p className="truncate text-xs text-slate-100">{editFellow.video.original_name}</p>
                  <div className="mt-2 flex gap-2">
                    <a
                      href={editFellow.video.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-slate-700 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-slate-200"
                    >
                      View
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteFellowVideo(editFellow.id, editFellow.video_id!)}
                      className="rounded-full border border-rose-400/60 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-rose-200"
                    >
                      Delete Media
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Upload new/replacement media */}
            <div className="mt-3">
              <input
                ref={editMediaInputRef}
                type="file"
                accept="video/*,image/*"
                onChange={(event) => setEditVideoFile(event.target.files?.[0] || null)}
                className="w-full rounded-xl border border-dashed border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-widest file:text-slate-900"
              />
              {editVideoFile && (
                <button
                  type="button"
                  onClick={handleUploadEditVideo}
                  disabled={isUploadingEditVideo}
                  className="mt-2 w-full rounded-xl bg-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-900 disabled:opacity-50"
                >
                  {isUploadingEditVideo ? "Uploading..." : editFellow?.video ? "Replace Media" : "Upload Media"}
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
