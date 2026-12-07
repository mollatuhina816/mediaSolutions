import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Quote,
  Star,
  ArrowRight,
  Building2,
  ShieldCheck,
  TrendingUp,
  Heart,
  PlusCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Play,
  Images,
  Sparkles,
  LayoutGrid,
  Film,
} from "lucide-react";
import { apiClient } from "../api/client";
import {
  buildReviewMediaItems,
  buildReviewProject,
  normalizeWorkUrl,
  resolveReviewWork,
} from "./ReviewWorkLightbox";
import {
  FALLBACK_HOMEPAGE_REVIEWS,
  FALLBACK_HOMEPAGE_WORKS,
  selectHomepageReviews,
} from "../data/homepageReviews";

export default function ClientSaySection({
  reviews = [],
  works = [],
  onOpenReviewPage,
  onNavigateAllReviews,
  onOpenProjectMedia,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [mediaCycleIdx, setMediaCycleIdx] = useState(0);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [likedIds, setLikedIds] = useState({});

  const liveHomepageReviews = useMemo(() => selectHomepageReviews(reviews), [reviews]);
  const usingFallback = liveHomepageReviews.length === 0;
  const homepageReviews = usingFallback ? FALLBACK_HOMEPAGE_REVIEWS : liveHomepageReviews;
  const workPool = usingFallback ? FALLBACK_HOMEPAGE_WORKS : works;

  const safeIndex = currentIndex % homepageReviews.length;
  const activeReview = homepageReviews[safeIndex];
  const linkedWork = resolveReviewWork(activeReview, workPool);
  const project = buildReviewProject(activeReview, workPool) || {
    title: activeReview.highlight || activeReview.service,
    tagline: "",
    badge: activeReview.service,
  };

  const mediaItems = useMemo(
    () => buildReviewMediaItems(activeReview, linkedWork),
    [activeReview, linkedWork]
  );

  // Ordered project photos (excluding client portrait when project photos exist)
  const showcasePhotos = useMemo(() => {
    const allPhotos = mediaItems.filter((m) => m.type === "photo");
    const workOnly = allPhotos.filter((m) => m.id !== "review-client-photo");
    return workOnly.length > 0 ? workOnly : allPhotos;
  }, [mediaItems]);

  const photoCount = showcasePhotos.length;
  const videoCount = mediaItems.filter((m) => m.type === "video").length;
  const isMobileDisplay = project.aspectRatio === "mobile";

  const liveWorkUrl = normalizeWorkUrl(
    activeReview.websiteUrl ||
      activeReview.website_url ||
      linkedWork?.demoUrl ||
      linkedWork?.demo_url ||
      linkedWork?.videoUrl ||
      linkedWork?.video_url ||
      ""
  );
  const activeAvatar =
    activeReview.avatar || activeReview.clientPhoto || activeReview.client_photo;
  const rating = Number(activeReview.rating) || 5;

  // Reset screenshot cycle index whenever the user switches review
  useEffect(() => {
    setMediaCycleIdx(0);
  }, [activeReview?.slug]);

  // Smoothly animate / cycle through project photos & screenshots on the card (pauses on hover)
  useEffect(() => {
    if (showcasePhotos.length <= 1 || isCardHovered) return;
    const id = window.setInterval(() => {
      setMediaCycleIdx((prev) => (prev + 1) % showcasePhotos.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [showcasePhotos.length, isCardHovered, activeReview?.slug]);

  const primaryPhoto = showcasePhotos[mediaCycleIdx % Math.max(1, showcasePhotos.length)] || null;
  const secondaryPhoto =
    showcasePhotos.length > 1
      ? showcasePhotos[(mediaCycleIdx + 1) % showcasePhotos.length]
      : null;

  const openProjectMedia = (e) => {
    e?.stopPropagation();
    onOpenProjectMedia?.(activeReview.slug);
  };

  const handleSlidePrev = (e) => {
    e?.stopPropagation();
    setDirection(-1);
    setCurrentIndex((safeIndex - 1 + homepageReviews.length) % homepageReviews.length);
  };

  const handleSlideNext = (e) => {
    e?.stopPropagation();
    setDirection(1);
    setCurrentIndex((safeIndex + 1) % homepageReviews.length);
  };

  const handleJumpTo = (idx) => {
    if (idx === safeIndex) return;
    setDirection(idx > safeIndex ? 1 : -1);
    setCurrentIndex(idx);
  };

  const handleToggleLike = (item, e) => {
    e.stopPropagation();
    const key = item.slug || item.id;
    const alreadyLiked = Boolean(likedIds[key]);
    setLikedIds((prev) => ({ ...prev, [key]: !alreadyLiked }));
    if (!alreadyLiked && !usingFallback) {
      apiClient.likeReview(key).catch(() => {});
    }
  };

  const key = activeReview.slug || safeIndex;
  const isLiked = Boolean(likedIds[key]);
  const displayLikes =
    (Number(activeReview.likesCount ?? activeReview.likes_count) || 0) + (isLiked ? 1 : 0);

  return (
    <section
      id="client-say"
      className="relative py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 border-b border-slate-200/80 overflow-hidden"
    >
      {/* Subtle decorative ambient background */}
      <div className="pointer-events-none absolute inset-0 dot-grid-bg opacity-45" />
      <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-indigo-200/25 blur-3xl" />

      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* TOP SECTION HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-indigo-200/90 shadow-2xs text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Verified Client Stories</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 tracking-tight leading-tight">
              What Our Clients Say.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Real outcomes, live app screenshots, and delivered work from brands scaling with Aspiring Media Solutions.
            </p>
          </div>

          {/* Right Header Controls */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-slate-900">5.0</span>
              <span className="text-xs text-slate-500 hidden sm:inline">Verified</span>
            </div>

            <button
              type="button"
              onClick={() => onOpenReviewPage?.()}
              className="px-4 py-2.5 rounded-2xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <PlusCircle className="w-4 h-4 text-indigo-600" />
              <span>Leave a Review</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateAllReviews?.()}
              className="px-5 py-2.5 rounded-2xl btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-indigo-500/25 ring-2 ring-indigo-300/60 cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>See All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* MAIN SPOTLIGHT CARD + RIGHT-SIDE SLIDE CONTROLS */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 lg:gap-5">
          {/* Animated Review + Project Showcase Card */}
          <div
            className="flex-1 min-w-0"
            onMouseEnter={() => setIsCardHovered(true)}
            onMouseLeave={() => setIsCardHovered(false)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={key}
                initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="group relative w-full rounded-[28px] bg-white border border-slate-200/90 hover:border-indigo-300 shadow-[0_24px_65px_-22px_rgba(79,70,229,0.18)] overflow-hidden transition-colors duration-300"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* ======================================================
                      LEFT PANEL (7 COLS): CLEAN CLIENT IDENTITY & REVIEW
                     ====================================================== */}
                  <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                    {/* Top Row: Story Badge + Product Tag + Helpful Like */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600 text-white text-[11px] font-mono font-bold uppercase tracking-wider shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                          {safeIndex === 0 ? "Featured Story" : `Story 0${safeIndex + 1}`}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-bold">
                          {activeReview.service}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleToggleLike(activeReview, e)}
                        aria-label="Mark review helpful"
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-semibold border transition-all cursor-pointer ${
                          isLiked
                            ? "bg-rose-50 border-rose-200 text-rose-600 shadow-2xs"
                            : "bg-slate-50 hover:bg-rose-50 border-slate-200 text-slate-600 hover:text-rose-600"
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-transform ${
                            isLiked ? "fill-rose-500 text-rose-500 scale-110" : ""
                          }`}
                        />
                        <span>{displayLikes}</span>
                      </button>
                    </div>

                    {/* Client Identity Card (Left) + Editorial Review Text (Right) */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start my-auto">
                      {/* Client Profile Column */}
                      <div className="sm:col-span-4 flex flex-row sm:flex-col items-center sm:items-start gap-4 sm:pr-5 sm:border-r sm:border-slate-100">
                        <div className="relative shrink-0">
                          <div className="p-1 rounded-2xl bg-gradient-to-br from-indigo-200 via-violet-100 to-slate-200 shadow-sm">
                            <img
                              src={activeAvatar}
                              alt={activeReview.name}
                              className="w-18 h-18 sm:w-24 sm:h-24 rounded-xl object-cover object-top bg-slate-100 block"
                            />
                          </div>
                          <span
                            title="Verified Client"
                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-sm"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-white" />
                          </span>
                        </div>

                        <div className="min-w-0 space-y-1">
                          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                            {activeReview.name}
                          </h3>
                          <p className="text-xs font-semibold text-slate-500">
                            {activeReview.role}
                          </p>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/90 border border-indigo-100 text-indigo-700 text-xs font-bold max-w-full">
                            <Building2 className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                            <span className="truncate">{activeReview.company}</span>
                          </div>
                        </div>
                      </div>

                      {/* Review Text Column */}
                      <div className="sm:col-span-8 space-y-4">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-center gap-0.5">
                              {[...Array(rating)].map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-4 h-4 text-amber-400 fill-amber-400"
                                />
                              ))}
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-700">
                              {rating}.0 / 5.0
                            </span>
                          </div>
                          {activeReview.date && (
                            <span className="text-[11px] font-mono text-slate-400">
                              {activeReview.date}
                            </span>
                          )}
                        </div>

                        <div className="relative pl-4 border-l-[3px] border-indigo-200/90">
                          <Quote className="w-6 h-6 text-indigo-100 absolute -top-2 right-0 pointer-events-none" />
                          <blockquote className="text-sm sm:text-base lg:text-[17px] font-medium text-slate-700 leading-relaxed">
                            &ldquo;{activeReview.comment}&rdquo;
                          </blockquote>
                        </div>

                        {activeReview.metrics && (
                          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs font-mono font-bold text-emerald-800">
                            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{activeReview.metrics}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive Client Story Switcher Pills (Quick Jump Across 3 Stories) */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full py-0.5">
                        {homepageReviews.map((rev, idx) => {
                          const isCurrent = idx === safeIndex;
                          const revAvatar = rev.avatar || rev.clientPhoto || rev.client_photo;
                          return (
                            <button
                              key={rev.slug || idx}
                              type="button"
                              onClick={() => handleJumpTo(idx)}
                              className={`relative flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-left border transition-all cursor-pointer shrink-0 ${
                                isCurrent
                                  ? "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-2xs"
                                  : "bg-slate-50/70 hover:bg-slate-100 border-slate-200/70 text-slate-600"
                              }`}
                            >
                              <img
                                src={revAvatar}
                                alt={rev.company}
                                className="w-6 h-6 rounded-full object-cover object-top shrink-0 border border-white"
                              />
                              <span className="text-[11px] font-bold max-w-[115px] truncate">
                                {rev.company}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={openProjectMedia}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer shrink-0 transition-colors"
                      >
                        <span>Full Case &amp; Media</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* ======================================================
                      RIGHT PANEL (5 COLS): UNOBSTRUCTED ANIMATED SHOWCASE
                      + CLEAN SEPARATED PROJECT FOOTER (ZERO TEXT OVERLAP!)
                     ====================================================== */}
                  <div className="lg:col-span-5 flex flex-col border-t lg:border-t-0 lg:border-l border-slate-200/80 bg-white">
                    {/* ZONE A: Pure Animated Photos / Screenshots Stage */}
                    <div
                      onClick={openProjectMedia}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openProjectMedia(e);
                        }
                      }}
                      className="relative flex-1 min-h-[280px] sm:min-h-[320px] bg-gradient-to-br from-[#eef2ff] via-[#f7f9ff] to-[#e0e7ff] overflow-hidden cursor-pointer select-none flex flex-col justify-between p-4 sm:p-5"
                    >
                      {/* Soft ambient studio glow */}
                      <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-indigo-300/30 blur-2xl" />
                      <div className="pointer-events-none absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-violet-300/25 blur-2xl" />

                      {/* Top Floating Media Status Bar */}
                      <div className="relative z-20 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-slate-800 text-[11px] font-bold shadow-xs border border-slate-200/80 inline-flex items-center gap-1.5">
                            <Images className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{photoCount} {photoCount === 1 ? "Photo" : "Photos"}</span>
                          </span>
                          {videoCount > 0 && (
                            <span className="px-2.5 py-1 rounded-full bg-indigo-600 text-white text-[11px] font-bold shadow-xs inline-flex items-center gap-1">
                              <Film className="w-3 h-3" />
                              <span>{videoCount} {videoCount === 1 ? "Video" : "Videos"}</span>
                            </span>
                          )}
                        </div>

                        {showcasePhotos.length > 1 && (
                          <span className="px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md text-[10px] font-mono font-bold text-indigo-700 border border-indigo-100 shadow-2xs">
                            {(mediaCycleIdx % showcasePhotos.length) + 1} / {showcasePhotos.length}
                          </span>
                        )}
                      </div>

                      {/* CENTER ANIMATED SHOWCASE STAGE */}
                      <div className="relative z-10 flex-1 flex items-center justify-center py-4">
                        {isMobileDisplay && primaryPhoto ? (
                          /* ANIMATED DUAL-PHONE FLOATING SHOWCASE (ALWAYS 2 CLEAN PHONES) */
                          <div className="relative w-full max-w-[320px] h-[230px] sm:h-[255px] flex items-center justify-center">
                            {/* Back-Left Tilted Floating Phone */}
                            {secondaryPhoto && (
                              <motion.div
                                animate={{ y: [0, -7, 0] }}
                                transition={{
                                  duration: 4.4,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                                }}
                                className="relative z-10 w-[44%] max-w-[132px] -mr-6 -translate-y-2 -rotate-[8deg] rounded-[20px] p-[3px] bg-white/95 shadow-[0_20px_40px_-14px_rgba(30,41,59,0.28)] ring-1 ring-slate-900/10"
                              >
                                <div className="rounded-[17px] overflow-hidden bg-slate-100 aspect-[9/18.5] relative">
                                  <AnimatePresence mode="wait">
                                    <motion.img
                                      key={secondaryPhoto.url}
                                      src={secondaryPhoto.url}
                                      alt={`${project.title} — ${secondaryPhoto.label}`}
                                      initial={{ opacity: 0, scale: 1.04 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.97 }}
                                      transition={{ duration: 0.45 }}
                                      className="w-full h-full object-cover object-top block"
                                    />
                                  </AnimatePresence>
                                </div>
                              </motion.div>
                            )}

                            {/* Front-Right Dark-Bezel Hero Phone (Counter-Floating) */}
                            <motion.div
                              animate={{ y: [0, 7, 0] }}
                              transition={{
                                duration: 5.0,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              whileHover={{ scale: 1.04, rotate: 2 }}
                              className="relative z-20 w-[48%] max-w-[146px] translate-y-2 rotate-[5deg] rounded-[24px] p-[5px] bg-slate-950 shadow-[0_26px_50px_-14px_rgba(15,23,42,0.45)] ring-1 ring-slate-700/80"
                            >
                              {/* Subtle phone speaker notch */}
                              <div className="absolute top-[7px] left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-slate-800 z-20" />
                              <div className="rounded-[19px] overflow-hidden bg-white aspect-[9/18.5] relative">
                                <AnimatePresence mode="wait">
                                  <motion.img
                                    key={primaryPhoto.url}
                                    src={primaryPhoto.url}
                                    alt={`${project.title} — ${primaryPhoto.label}`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.45 }}
                                    className="w-full h-full object-cover object-top block"
                                  />
                                </AnimatePresence>
                              </div>
                            </motion.div>
                          </div>
                        ) : primaryPhoto ? (
                          /* ANIMATED DUAL-CARD FLOATING SHOWCASE FOR WEB / VIDEO / BRANDING */
                          <div className="relative w-full max-w-[360px] h-[205px] sm:h-[225px] flex items-center justify-center">
                            {/* Back Angled Secondary Photo Card */}
                            {secondaryPhoto && (
                              <motion.div
                                animate={{ y: [0, -6, 0] }}
                                transition={{
                                  duration: 4.8,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                                }}
                                className="absolute right-1 top-1 w-[74%] aspect-[16/10] rounded-2xl overflow-hidden bg-white p-1 shadow-[0_18px_36px_-14px_rgba(30,41,59,0.24)] ring-1 ring-slate-900/10 rotate-[5deg] opacity-90"
                              >
                                <AnimatePresence mode="wait">
                                  <motion.img
                                    key={secondaryPhoto.url}
                                    src={secondaryPhoto.url}
                                    alt={`${project.title} — ${secondaryPhoto.label}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.5 }}
                                    className="w-full h-full object-cover rounded-xl"
                                  />
                                </AnimatePresence>
                              </motion.div>
                            )}

                            {/* Front Foreground Hero Photo Card with Subtle Ken Burns Motion */}
                            <motion.div
                              animate={{ y: [0, 6, 0] }}
                              transition={{
                                duration: 5.2,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              whileHover={{ scale: 1.03 }}
                              className="relative z-20 left-0 bottom-0 w-[82%] aspect-[16/10] rounded-2xl overflow-hidden bg-white p-1.5 shadow-[0_24px_48px_-14px_rgba(15,23,42,0.34)] ring-1 ring-slate-200 -rotate-[2deg]"
                            >
                              <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-900">
                                <AnimatePresence mode="wait">
                                  <motion.img
                                    key={primaryPhoto.url}
                                    src={primaryPhoto.url}
                                    alt={`${project.title} — ${primaryPhoto.label}`}
                                    initial={{ opacity: 0, scale: 1.07 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.6 }}
                                    className="w-full h-full object-cover"
                                  />
                                </AnimatePresence>

                                {videoCount > 0 && (
                                  <div className="absolute inset-0 bg-slate-950/20 flex items-center justify-center">
                                    <span className="w-12 h-12 rounded-full bg-white/95 text-indigo-600 shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                      <Play className="w-5 h-5 fill-indigo-600 ml-0.5" />
                                    </span>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          </div>
                        ) : (
                          <div className="text-xs font-medium text-slate-400">
                            No project media uploaded yet
                          </div>
                        )}
                      </div>

                      {/* Interactive Mini Photo Cycle Dots (Click any screen live on the card) */}
                      {showcasePhotos.length > 1 && (
                        <div
                          className="relative z-20 flex items-center justify-center gap-1.5 pt-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {showcasePhotos.map((photo, idx) => {
                            const active = idx === mediaCycleIdx % showcasePhotos.length;
                            return (
                              <button
                                key={photo.id}
                                type="button"
                                onClick={() => setMediaCycleIdx(idx)}
                                aria-label={`Preview ${photo.label}`}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                  active
                                    ? "w-6 bg-indigo-600"
                                    : "w-1.5 bg-indigo-300/70 hover:bg-indigo-400"
                                }`}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* ZONE B: Clean Separated White Project Info & Action Footer */}
                    <div className="bg-white border-t border-slate-200/80 p-5 space-y-3.5">
                      <div className="space-y-1">
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600">
                          {project.badge || "Delivered Project"}
                        </div>
                        <h4 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug line-clamp-1">
                          {project.title}
                        </h4>
                        {project.tagline && (
                          <p className="text-xs text-slate-500 line-clamp-1">
                            {project.tagline}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={openProjectMedia}
                          className="flex-1 min-w-[140px] py-2.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                        >
                          <Images className="w-3.5 h-3.5" />
                          <span>View Project Media</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        {liveWorkUrl && (
                          <a
                            href={liveWorkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="py-2.5 px-3.5 rounded-xl bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-800 hover:text-indigo-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
                          >
                            <span>See More</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* RIGHT-SIDE NAVIGATION RAIL (Vertical on Tablet/Desktop, Horizontal on Mobile) */}
          <div className="flex flex-row md:flex-col items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSlidePrev}
              aria-label="Previous review"
              title="Previous review"
              className="md:order-3 w-11 h-11 rounded-2xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-400 text-slate-700 hover:text-indigo-700 flex items-center justify-center shadow-xs cursor-pointer transition-all hover:scale-105"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="md:order-2 flex flex-row md:flex-col items-center gap-2 px-1 py-1">
              {homepageReviews.map((r, idx) => (
                <button
                  key={r.slug || idx}
                  type="button"
                  onClick={() => handleJumpTo(idx)}
                  aria-label={`View review ${idx + 1}: ${r.company}`}
                  className={`rounded-full transition-all duration-300 cursor-pointer ${
                    idx === safeIndex
                      ? "w-8 h-2.5 md:w-2.5 md:h-8 bg-indigo-600 shadow-xs"
                      : "w-2.5 h-2.5 bg-slate-300 hover:bg-indigo-400"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleSlideNext}
              aria-label="Next review"
              title="Next review"
              className="md:order-1 w-11 h-11 rounded-2xl btn-primary flex items-center justify-center shadow-lg shadow-indigo-500/25 cursor-pointer transition-transform hover:scale-105"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <span className="md:order-4 text-[11px] font-mono font-bold text-slate-500">
              0{safeIndex + 1}/0{homepageReviews.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
