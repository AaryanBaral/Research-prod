import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { useGalleryMedia } from "@/hooks/useGalleryMedia";

type MediaFilter = "all" | "image" | "video";

const Gallery = () => {
  const { categories, media, loading, error } = useGalleryMedia();
  const [typeFilter, setTypeFilter] = useState<MediaFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filteredMedia = useMemo(() => {
    const term = search.trim().toLowerCase();
    return media.filter((item) => {
      if (typeFilter !== "all" && item.media_type !== typeFilter) {
        return false;
      }
      if (categoryFilter !== "all" && item.category_id !== categoryFilter) {
        return false;
      }
      if (!term) {
        return true;
      }
      const haystack = `${item.name} ${item.description || ""} ${item.category_name || ""}`.toLowerCase();
      return haystack.includes(term);
    });
  }, [media, typeFilter, categoryFilter, search]);

  return (
    <>
      <Helmet>
        <title>Gallery | Doc Research</title>
      </Helmet>
      <Layout>
        <div className="min-h-screen overflow-auto bg-[#0b0d10] text-slate-100">
          <div className="mx-auto w-full max-w-[1700px] px-4 py-6 md:px-6 md:py-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 rounded-2xl border border-slate-700/80 bg-gradient-to-r from-slate-900 to-slate-800 p-4 md:p-5"
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-950/80 px-3 py-3 text-sm">
                  <Filter className="h-4 w-4 text-slate-300" />
                <button
                  type="button"
                  onClick={() => setTypeFilter("all")}
                  className={`rounded-lg px-4 py-2 ${typeFilter === "all" ? "bg-white text-black" : "text-slate-300 hover:bg-slate-800"}`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setTypeFilter("image")}
                  className={`rounded-lg px-4 py-2 ${typeFilter === "image" ? "bg-white text-black" : "text-slate-300 hover:bg-slate-800"}`}
                >
                  Images
                </button>
                <button
                  type="button"
                  onClick={() => setTypeFilter("video")}
                  className={`rounded-lg px-4 py-2 ${typeFilter === "video" ? "bg-white text-black" : "text-slate-300 hover:bg-slate-800"}`}
                >
                  Videos
                </button>
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-xl border border-slate-600 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <label className="flex min-w-[260px] flex-1 items-center gap-2 rounded-xl border border-slate-600 bg-slate-950/80 px-4 py-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name or category"
                  className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
              </label>
              </div>
            </motion.div>

            {loading && <p className="mb-4 text-sm text-slate-300">Loading gallery...</p>}
            {error && <p className="mb-4 text-sm text-rose-300">{error}</p>}

            <div className="columns-2 gap-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6">
              {filteredMedia.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.015 }}
                  className="mb-2 break-inside-avoid overflow-hidden rounded-lg"
                >
                  {item.media_type === "video" ? (
                    <video
                      src={item.media_url}
                      poster={item.thumbnail_url || undefined}
                      muted
                      loop
                      playsInline
                      autoPlay
                      className="h-auto w-full"
                    />
                  ) : (
                    <img src={item.media_url} alt="Gallery item" className="h-auto w-full" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
};

export default Gallery;
