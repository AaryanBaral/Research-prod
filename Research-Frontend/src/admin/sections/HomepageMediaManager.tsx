import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronDown, Star, Upload } from "lucide-react";
import type { AdminOutletContext } from "../AdminLayout";
import type { Video } from "../types";
import { getErrorMessage } from "../http";

const HomepageMediaManager = () => {
  const { api, status, setStatus } = useOutletContext<AdminOutletContext>();
  const [introVideo, setIntroVideo] = useState<Video | null>(null);
  const [heroVideo, setHeroVideo] = useState<Video | null>(null);
  const [isUploadingIntroVideo, setIsUploadingIntroVideo] = useState(false);
  const [isUploadingHeroVideo, setIsUploadingHeroVideo] = useState(false);
  const [showIntroUploader, setShowIntroUploader] = useState(false);
  const [showHeroUploader, setShowHeroUploader] = useState(false);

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

  useEffect(() => {
    loadIntroVideo();
    loadHeroVideo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Homepage</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Intro video</h2>
              <p className="mt-2 text-sm text-slate-400">
                This is the opening video shown on initial page load before the homepage appears.
              </p>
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

          <div className="mt-6 rounded-[24px] border border-cyan-400/25 bg-slate-950/70 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Current selection</p>
            {introVideo ? (
              <div className="mt-3 flex items-center gap-4 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-4">
                <Star className="h-5 w-5 shrink-0 text-cyan-300" />
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-white">{introVideo.original_name}</p>
                  <p className="mt-1 text-sm text-slate-300">Skip button appears after a short delay</p>
                </div>
              </div>
            ) : (
              <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-slate-400">
                No intro video set yet.
              </p>
            )}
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

        <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-amber-200/70">Homepage</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Hero media</h2>
              <p className="mt-2 text-sm text-slate-400">
                This media appears in the homepage hero section after the intro finishes.
              </p>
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

          <div className="mt-6 rounded-[24px] border border-amber-400/25 bg-slate-950/70 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Current selection</p>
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
                No hero media set yet.
              </p>
            )}
          </div>

          {showHeroUploader ? (
            <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/70 p-4">
              <p className="text-sm text-slate-300">Upload the media used in the homepage hero section.</p>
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

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Intro video</p>
          <p className="mt-2 text-2xl font-semibold text-white">{introVideo ? "Set" : "Missing"}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Hero media</p>
          <p className="mt-2 text-2xl font-semibold text-white">{heroVideo ? "Set" : "Missing"}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-cyan-300/15 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-50">
        {status || "Upload and manage the two homepage media slots here."}
      </div>
    </section>
  );
};

export default HomepageMediaManager;
