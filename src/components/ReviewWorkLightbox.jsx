import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ExternalLink,
  Play,
  Image as ImageIcon,
  Film,
  ChevronLeft,
  ChevronRight,
  Star,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Building2,
} from "lucide-react";

export function normalizeWorkUrl(rawUrl) {
  const clean = (rawUrl || "").trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean) || clean.startsWith("/")) return clean;
  return `https://${clean}`;
}

export function getEmbedVideoUrl(url) {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]+)/
  );
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

export function resolveWorkForReview(review, works = []) {
  if (!review || !Array.isArray(works) || works.length === 0) return null;

  const targetSlug = (review.workSlug || review.work_slug || "").toLowerCase().trim();
  if (targetSlug) {
    const exact = works.find(
      (w) =>
        (w.slug || "").toLowerCase() === targetSlug ||
        String(w.id || "").toLowerCase() === targetSlug
    );
    if (exact) return exact;
  }

  // Secondary match: company/client name overlap
  const company = (review.company || "").toLowerCase();
  if (company) {
    const byCompany = works.find((w) => {
      const client = (w.client || "").toLowerCase();
      return client && (company.includes(client.split(" ")[0]) || client.includes(company.split(" ")[0]));
    });
    if (byCompany) return byCompany;
  }

  // Tertiary match: category / service keywords
  const hay = `${review.category || ""} ${review.service || ""}`.toLowerCase();
  const byCategory = works.find((w) => {
    const wCat = `${w.category || ""} ${w.title || ""}`.toLowerCase();
    if (hay.includes("brand") && wCat.includes("brand")) return true;
    if ((hay.includes("social") || hay.includes("reel")) && (wCat.includes("social") || wCat.includes("reel"))) return true;
    if (hay.includes("app") && wCat.includes("app")) return true;
    if (hay.includes("web") && wCat.includes("web")) return true;
    if ((hay.includes("video") || hay.includes("studio") || hay.includes("film")) && (wCat.includes("video") || wCat.includes("film"))) return true;
    return false;
  });

  return byCategory || works[0];
}

export function buildWorkMediaItems(work) {
  if (!work) return [];
  const items = [];
  const rawPhotos = [
    work.image,
    ...(work.galleryImages || work.gallery_images || []),
  ].filter(Boolean);
  const uniquePhotos = Array.from(new Set(rawPhotos));

  const videoUrl = work.videoUrl || work.video_url;
  if (videoUrl) {
    items.push({
      id: "video-0",
      type: "video",
      url: videoUrl,
      embedUrl: getEmbedVideoUrl(videoUrl),
      thumb: uniquePhotos[0] || "",
      label: "Project Video",
    });
  }

  uniquePhotos.forEach((photoUrl, idx) => {
    items.push({
      id: `photo-${idx}`,
      type: "photo",
      url: photoUrl,
      thumb: photoUrl,
      label: idx === 0 ? "Featured Photo" : `Photo ${idx + 1}`,
    });
  });

  return items;
}

export function getReviewMedia(review) {
  if (!review) return {};
  return {
    clientPhoto: review.clientPhoto || review.client_photo || "",
    workPhoto: review.workPhoto || review.work_photo || "",
    workPhotos: Array.from(
      new Set(
        [
          ...(review.workPhotos || review.work_photos || []),
          review.workPhoto || review.work_photo || "",
        ].filter(Boolean)
      )
    ),
    workVideo: review.workVideo || review.work_video || "",
    workVideos: Array.from(
      new Set(
        [
          review.workVideo || review.work_video || "",
          ...(review.workVideos || review.work_videos || []),
        ].filter(Boolean)
      )
    ),
    websiteUrl: normalizeWorkUrl(review.websiteUrl || review.website_url || ""),
    youtubeUrl: normalizeWorkUrl(review.youtubeUrl || review.youtube_url || ""),
  };
}

// Media uploaded directly on the review comes first, then the linked work's media.
export function buildReviewMediaItems(review, work) {
  const m = getReviewMedia(review);
  const items = [];
  if (m.youtubeUrl) {
    items.push({
      id: "review-youtube",
      type: "video",
      url: m.youtubeUrl,
      embedUrl: getEmbedVideoUrl(m.youtubeUrl),
      thumb: m.workPhotos[0] || "",
      label: "YouTube Video",
    });
  }
  m.workVideos.forEach((url, idx) => {
    if (url === m.youtubeUrl) return;
    items.push({
      id: `review-video-${idx}`,
      type: "video",
      url,
      embedUrl: getEmbedVideoUrl(url),
      thumb: m.workPhotos[0] || "",
      label: m.workVideos.length > 1 ? `Project Video ${idx + 1}` : "Project Video",
    });
  });
  m.workPhotos.forEach((url, idx) => {
    items.push({
      id: `review-work-photo-${idx}`,
      type: "photo",
      url,
      thumb: url,
      label: m.workPhotos.length > 1 ? `Work Photo ${idx + 1}` : "Work Photo",
    });
  });
  if (m.clientPhoto) {
    items.push({ id: "review-client-photo", type: "photo", url: m.clientPhoto, thumb: m.clientPhoto, label: "Client Photo" });
  }
  const seen = new Set(items.map((i) => i.url));
  buildWorkMediaItems(work).forEach((item) => {
    if (!seen.has(item.url)) {
      seen.add(item.url);
      items.push(item);
    }
  });
  return items;
}

// Like resolveWorkForReview, but when the review carries its own media it only uses an
// explicitly linked work (never a guessed, possibly unrelated one).
export function resolveReviewWork(review, works = []) {
  const m = getReviewMedia(review);
  const hasOwnMedia = !!(m.workPhotos.length || m.workVideos.length || m.youtubeUrl);
  const hasExplicitWork = !!(review?.workSlug || review?.work_slug);
  if (hasOwnMedia && !hasExplicitWork) return null;
  return resolveWorkForReview(review, works);
}

// The project shown next to a review: the linked portfolio work (if any) with the review's own
// project details (managed per review in /admin/reviews) taking priority.
export function buildReviewProject(review, works = []) {
  if (!review) return null;
  const linked = resolveReviewWork(review, works);
  const title = review.projectTitle || review.project_title || "";
  const tagline = review.projectTagline || review.project_tagline || "";
  const badge = review.projectBadge || review.project_badge || "";
  const description = review.projectDescription || review.project_description || "";
  const highlights = review.projectHighlights || review.project_highlights || [];
  const display = review.mediaDisplay || review.media_display || "";
  if (!linked && !title && !description && !highlights.length) return null;
  return {
    ...(linked || {}),
    slug: linked?.slug || review.slug,
    category: linked?.category || review.category,
    client: linked?.client || review.company,
    title: title || linked?.title || review.highlight || review.service,
    tagline: tagline || linked?.tagline || "",
    badge: badge || linked?.badge || review.service,
    deliverable: description || linked?.deliverable || "",
    metrics: linked?.metrics || review.metrics || "",
    highlights: highlights.length ? highlights : linked?.highlights || [],
    aspectRatio:
      display === "mobile"
        ? "mobile"
        : display === "standard" && !linked
          ? "video"
          : linked?.aspectRatio || linked?.aspect_ratio || "video",
  };
}

export default function ReviewWorkLightbox({
  review,
  works = [],
  onClose,
  onOpenOnboarding,
  variant = "modal", // "modal" (overlay) | "page" (dedicated /project-media/{slug} page)
}) {
  const isPage = variant === "page";
  const reviewMedia = useMemo(() => getReviewMedia(review), [review]);
  const linkedWork = useMemo(() => resolveReviewWork(review, works), [review, works]);
  const work = useMemo(() => buildReviewProject(review, works), [review, works]);
  const mediaItems = useMemo(() => buildReviewMediaItems(review, linkedWork), [review, linkedWork]);
  const stageRef = React.useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [mediaFilter, setMediaFilter] = useState("all"); // all | photo | video

  useEffect(() => {
    setActiveIdx(0);
    setMediaFilter("all");
  }, [review?.slug, review?.id, linkedWork?.slug]);

  useEffect(() => {
    if (!review) return;
    const handleKey = (e) => {
      if (e.key === "Escape" && !isPage) onClose?.();
      if (e.key === "ArrowRight" && filteredMedia.length > 1) {
        setActiveIdx((prev) => (prev + 1) % filteredMedia.length);
      }
      if (e.key === "ArrowLeft" && filteredMedia.length > 1) {
        setActiveIdx((prev) => (prev - 1 + filteredMedia.length) % filteredMedia.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  if (!review) return null;

  const photoItems = mediaItems.filter((m) => m.type === "photo");
  const videoItems = mediaItems.filter((m) => m.type === "video");
  const filteredMedia =
    mediaFilter === "photo"
      ? photoItems
      : mediaFilter === "video"
        ? videoItems
        : mediaItems;

  const currentMedia = filteredMedia[activeIdx] || filteredMedia[0] || null;
  const workLiveUrl =
    reviewMedia.websiteUrl ||
    normalizeWorkUrl(work?.demoUrl || work?.demo_url || work?.videoUrl || work?.video_url || "");
  const isMobileDisplay = (work?.aspectRatio || work?.aspect_ratio) === "mobile";

  const jumpToMedia = (filter, idx) => {
    setMediaFilter(filter);
    setActiveIdx(idx);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const content = (
    <>
          {/* Sticky Top Modal Header */}
          <div className={`${isPage ? "rounded-t-3xl" : "sticky top-0"} z-20 px-5 sm:px-7 py-4 bg-white/95 backdrop-blur-md border-b border-slate-200 flex items-center justify-between gap-4`}>
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={reviewMedia.clientPhoto || review.avatar}
                alt={review.name}
                className="w-11 h-11 rounded-full object-cover object-top border-2 border-indigo-200 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-900 truncate">
                    {review.name}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                    <ShieldCheck className="w-3 h-3" /> Verified Review
                  </span>
                </div>
                <div className="text-xs text-slate-500 truncate flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-indigo-500 shrink-0" />
                  <span>
                    {review.company} · {review.service}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {workLiveUrl && (
                <a
                  href={workLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <span>{reviewMedia.websiteUrl ? "Visit Website" : "See More"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {!isPage && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close work media viewer"
                  className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Body: Photos & Videos Stage + Project & Review Details */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT 7 COLS: Work Photos & Videos Gallery */}
            <div className="lg:col-span-7 p-5 sm:p-6 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between space-y-4">
              {/* Media Type Filter Pills */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMediaFilter("all");
                      setActiveIdx(0);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      mediaFilter === "all"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-indigo-50"
                    }`}
                  >
                    All Media ({mediaItems.length})
                  </button>
                  {photoItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMediaFilter("photo");
                        setActiveIdx(0);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        mediaFilter === "photo"
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-indigo-50"
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Photos ({photoItems.length})</span>
                    </button>
                  )}
                  {videoItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMediaFilter("video");
                        setActiveIdx(0);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        mediaFilter === "video"
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-indigo-50"
                      }`}
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Videos ({videoItems.length})</span>
                    </button>
                  )}
                </div>

                {filteredMedia.length > 1 && (
                  <span className="text-[11px] font-mono font-semibold text-slate-500">
                    {activeIdx + 1} / {filteredMedia.length}
                  </span>
                )}
              </div>

              {/* Primary Stage (Animated Video Player or Photo Viewer) */}
              <div ref={stageRef} className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm">
                <AnimatePresence mode="wait">
                  {currentMedia?.type === "video" ? (
                    <motion.div
                      key={currentMedia.url}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                      className="w-full h-full"
                    >
                      {currentMedia.embedUrl ? (
                        <iframe
                          src={currentMedia.embedUrl}
                          title={work?.title || "Project Video"}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={currentMedia.url}
                          controls
                          className="w-full h-full object-contain bg-black"
                        />
                      )}
                    </motion.div>
                  ) : currentMedia ? (
                    <motion.img
                      key={currentMedia.url}
                      src={currentMedia.url}
                      alt={`${work?.title || review.company} — ${currentMedia.label}`}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.3 }}
                      className={
                        isMobileDisplay
                          ? "w-full h-full object-contain bg-gradient-to-br from-[#eef2ff] via-white to-[#e0e7ff] p-3"
                          : "w-full h-full object-cover"
                      }
                    />
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="w-full h-full flex items-center justify-center text-slate-400 text-sm"
                    >
                      No media uploaded for this project yet.
                    </motion.div>
                  )}
                </AnimatePresence>

                {filteredMedia.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx(
                          (prev) => (prev - 1 + filteredMedia.length) % filteredMedia.length
                        )
                      }
                      aria-label="Previous media"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((prev) => (prev + 1) % filteredMedia.length)
                      }
                      aria-label="Next media"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Strip */}
              {filteredMedia.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  {filteredMedia.map((item, idx) => {
                    const isSelected = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className={`relative w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                          isSelected
                            ? "border-indigo-600 ring-2 ring-indigo-200 scale-[1.03]"
                            : "border-slate-200 opacity-75 hover:opacity-100"
                        }`}
                      >
                        {item.thumb ? (
                          <img
                            src={item.thumb}
                            alt={item.label}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-800" />
                        )}
                        {item.type === "video" && (
                          <span className="absolute inset-0 bg-slate-950/45 flex items-center justify-center">
                            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                              <Play className="w-3 h-3 fill-white ml-0.5" />
                            </span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT 5 COLS: Linked Work Overview + Client Review + Prominent "See Me" CTA */}
            <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                {work && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] font-mono font-bold text-indigo-700">
                        {work.category}
                      </span>
                      {work.year && (
                        <span className="text-xs font-mono text-slate-500">
                          {work.client} · {work.year}
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                      {work.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {work.deliverable}
                    </p>

                    {work.metrics && (
                      <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-mono font-bold text-emerald-800 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{work.metrics}</span>
                      </div>
                    )}

                    {work.highlights?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {work.highlights.map((h, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>{h}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Client Testimonial Box */}
                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {[...Array(Number(review.rating) || 5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 text-amber-400 fill-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">
                      {review.date}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>
              </div>

              {/* Action Footer with Prominent "See Me" Redirect Button */}
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                {workLiveUrl && (
                  <a
                    href={workLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-xl btn-primary text-sm font-bold flex items-center justify-center gap-2 shadow-md"
                  >
                    <span>{reviewMedia.websiteUrl ? "Visit Website" : "See More — Open Live Work"}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}

                {reviewMedia.youtubeUrl && (
                  <a
                    href={reviewMedia.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Watch on YouTube</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const label = work?.title || review.company;
                    if (!isPage) onClose?.();
                    onOpenOnboarding?.(`Similar Project to ${label}`);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-800 hover:text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Build Something Similar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
    </>
  );

  if (isPage) {
    return (
      <section className="bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 pt-24 sm:pt-28 pb-16 min-h-[75vh]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-700 shadow-2xs cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Reviews</span>
            </button>

            <span className="text-xs font-mono text-slate-500">
              {photoItems.length} Photos · {videoItems.length} Videos
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative w-full rounded-3xl bg-white border border-slate-200 shadow-xl text-slate-900 overflow-hidden"
          >
            {content}
          </motion.div>

          {/* PHOTOS SECTION */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Photos
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700">
                  {photoItems.length}
                </span>
              </div>
              <span className="text-xs text-slate-500">
                Click any photo to view it on the main stage
              </span>
            </div>
            {photoItems.length ? (
              <div
                className={`grid gap-3.5 sm:gap-5 ${
                  isMobileDisplay
                    ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {photoItems.map((item, idx) => {
                  const isActiveOnStage = currentMedia?.url === item.url;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.35, delay: (idx % 4) * 0.05 }}
                      whileHover={{ y: -4 }}
                      onClick={() => jumpToMedia("photo", idx)}
                      className={`group relative rounded-2xl overflow-hidden border-2 bg-white shadow-sm hover:shadow-xl cursor-pointer transition-all ${
                        isActiveOnStage
                          ? "border-indigo-600 ring-4 ring-indigo-100"
                          : "border-slate-200 hover:border-indigo-400"
                      } ${
                        isMobileDisplay
                          ? "aspect-[9/16] bg-gradient-to-br from-[#eef2ff] via-white to-[#e0e7ff]"
                          : "aspect-[4/3]"
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={`${work?.title || review.company} — ${item.label}`}
                        loading="lazy"
                        className={`w-full h-full group-hover:scale-105 transition-transform duration-500 ${
                          isMobileDisplay ? "object-cover object-top" : "object-cover"
                        }`}
                      />
                      <span className="absolute left-2.5 bottom-2.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-bold text-slate-800 shadow-sm border border-slate-200/80">
                        {item.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <p className="p-6 rounded-2xl bg-white border border-dashed border-slate-300 text-sm text-slate-500 text-center">
                No photos uploaded for this project yet.
              </p>
            )}
          </div>

          {/* VIDEOS SECTION */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                <Film className="w-4 h-4" />
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Videos
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700">
                {videoItems.length}
              </span>
            </div>
            {videoItems.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {videoItems.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: (idx % 2) * 0.08 }}
                    className="rounded-2xl overflow-hidden border border-slate-200 hover:border-indigo-300 bg-white shadow-sm hover:shadow-lg transition-all"
                  >
                    <div className="aspect-video bg-slate-900">
                      {item.embedUrl ? (
                        <iframe
                          src={item.embedUrl}
                          title={`${work?.title || review.company} — ${item.label}`}
                          className="w-full h-full"
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={item.url}
                          controls
                          preload="metadata"
                          className="w-full h-full object-contain bg-black"
                        />
                      )}
                    </div>
                    <div className="px-4 py-3 flex items-center justify-between gap-2 text-sm font-semibold text-slate-800">
                      <span className="inline-flex items-center gap-2">
                        <Play className="w-4 h-4 text-indigo-600" />
                        <span>{item.label}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => jumpToMedia("video", idx)}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        Play on Stage ↑
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="p-6 rounded-2xl bg-white border border-dashed border-slate-300 text-sm text-slate-500 text-center">
                No videos uploaded for this project yet.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <AnimatePresence>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 18 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl text-slate-900"
        >
          {content}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
