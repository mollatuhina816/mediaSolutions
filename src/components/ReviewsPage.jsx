import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ExternalLink,
  Heart,
  Images,
  Play,
  PlusCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { proposalData } from "../data/proposalData";
import { apiClient } from "../api/client";
import ReviewWorkLightbox, {
  resolveReviewWork,
  buildReviewMediaItems,
  getReviewMedia,
  normalizeWorkUrl,
} from "./ReviewWorkLightbox";

export default function ReviewsPage({
  reviews: dynamicReviews,
  works = [],
  onNavigateHome,
  onOpenReviewPage,
  onOpenProjectMedia,
  onOpenOnboarding,
}) {
  const testimonials =
    dynamicReviews && dynamicReviews.length > 0
      ? dynamicReviews
      : proposalData.clientTestimonials || [];

  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedReviewForWork, setSelectedReviewForWork] = useState(null);
  const [likedIds, setLikedIds] = useState({});
  const [extraLikes, setExtraLikes] = useState({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const avgRating = testimonials.length
    ? (
        testimonials.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) /
        testimonials.length
      ).toFixed(2)
    : "4.98";

  const getPrimaryBucket = (t) => {
    const cat = (t.category || "").toLowerCase();
    if (cat.includes("brand")) return "branding";
    if (
      cat.includes("social") ||
      cat.includes("seo") ||
      cat.includes("performance") ||
      cat.includes("orm")
    ) {
      return "social";
    }
    if (cat.includes("app") || cat.includes("web")) return "web";
    return "video";
  };

  const categories = [
    { id: "all", label: "All Reviews", count: testimonials.length },
    {
      id: "video",
      label: "Video & Studio",
      count: testimonials.filter((t) => getPrimaryBucket(t) === "video").length,
    },
    {
      id: "web",
      label: "Web & App Dev",
      count: testimonials.filter((t) => getPrimaryBucket(t) === "web").length,
    },
    {
      id: "social",
      label: "Social & SEO",
      count: testimonials.filter((t) => getPrimaryBucket(t) === "social").length,
    },
    {
      id: "branding",
      label: "Branding",
      count: testimonials.filter((t) => getPrimaryBucket(t) === "branding").length,
    },
  ];

  const filtered = testimonials.filter((t) =>
    activeCategory === "all" ? true : getPrimaryBucket(t) === activeCategory
  );

  const handleToggleLike = (item, e) => {
    e.stopPropagation();
    const key = item.slug || item.id;
    const alreadyLiked = Boolean(likedIds[key]);
    setLikedIds((prev) => ({ ...prev, [key]: !alreadyLiked }));
    setExtraLikes((prev) => ({
      ...prev,
      [key]: (prev[key] || 0) + (alreadyLiked ? -1 : 1),
    }));
    if (!alreadyLiked) {
      apiClient.likeReview(key).catch(() => {});
    }
  };

  return (
    <div className="bg-white text-slate-900 min-h-screen">
      {/* Page Header */}
      <section className="pt-28 pb-12 lg:pt-32 lg:pb-16 hero-mesh border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-5">
            <button
              type="button"
              onClick={() => onNavigateHome?.("")}
              className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <span>/</span>
            <span className="text-slate-900 font-semibold">All Client Reviews</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
                <Sparkles className="w-3.5 h-3.5" />
                ALL VERIFIED CLIENT REVIEWS ({testimonials.length})
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Client Reviews &amp; Delivered Work.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Click any client review card below to open its project photos, videos, and live work URL.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                </div>
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-extrabold text-slate-900">{avgRating}</span>
                    <span className="text-xs font-mono text-slate-500">/ 5.0</span>
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700">
                    {testimonials.length} Verified Partners
                  </div>
                </div>
              </div>

              <div className="hidden sm:block w-[1px] h-10 bg-slate-200" />

              <button
                type="button"
                onClick={() => onOpenReviewPage?.()}
                className="px-4 py-2.5 rounded-xl btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Leave a Review</span>
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-8 pb-1 no-scrollbar">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer border flex items-center gap-2 ${
                    isActive
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.2 rounded-full ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* All Clickable Review Cards Grid */}
      <section className="py-14 lg:py-18 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, idx) => {
              const key = item.slug || item.id || idx;
              const isLiked = Boolean(likedIds[key]);
              const displayLikes =
                (item.likesCount ?? item.likes_count ?? 12) + (extraLikes[key] || 0);
              const reviewMedia = getReviewMedia(item);
              const linkedWork = resolveReviewWork(item, works);
              const mediaItems = buildReviewMediaItems(item, linkedWork);
              const photoCount = mediaItems.filter((m) => m.type === "photo").length;
              const videoCount = mediaItems.filter((m) => m.type === "video").length;
              const thumbImage = reviewMedia.workPhotos[0] || linkedWork?.image || "";
              const thumbTitle = linkedWork?.title || `${item.company} — ${item.service}`;
              const liveWorkUrl =
                reviewMedia.websiteUrl ||
                normalizeWorkUrl(
                  linkedWork?.demoUrl ||
                    linkedWork?.demo_url ||
                    linkedWork?.videoUrl ||
                    linkedWork?.video_url ||
                    ""
                );

              return (
                <motion.article
                  key={key}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: (idx % 6) * 0.04 }}
                  onClick={() => {
                    if (onOpenProjectMedia && (item.slug || item.id)) {
                      onOpenProjectMedia(item.slug || String(item.id));
                    } else {
                      setSelectedReviewForWork(item);
                    }
                  }}
                  className="group rounded-3xl bg-white border border-slate-200 hover:border-indigo-400 overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-xl hover:shadow-indigo-950/10 transition-all duration-300 cursor-pointer hover:-translate-y-1"
                >
                  {/* Top Linked Work Animated Preview Strip */}
                  {thumbImage && (
                    <div className="relative h-40 bg-gradient-to-br from-[#eef2ff] via-slate-900 to-slate-950 overflow-hidden border-b border-slate-100">
                      <img
                        src={thumbImage}
                        alt={thumbTitle}
                        loading="lazy"
                        className="w-full h-full object-cover object-top opacity-90 group-hover:scale-108 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 text-[10px] font-bold inline-flex items-center gap-1 shadow-xs">
                          <Images className="w-3 h-3 text-indigo-600" />
                          <span>{photoCount} Photos</span>
                        </span>
                        {videoCount > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold inline-flex items-center gap-1 shadow-xs">
                            <Play className="w-2.5 h-2.5 fill-white" />
                            <span>Video</span>
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-white text-xs font-bold truncate">
                        {thumbTitle}
                      </div>
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Client Profile Header */}
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.avatar}
                            alt={item.name}
                            loading="lazy"
                            className="w-11 h-11 rounded-full object-cover object-top border-2 border-indigo-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-bold text-slate-900 truncate">
                                {item.name}
                              </h3>
                              {item.verified !== false && (
                                <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-slate-600 truncate">{item.role}</p>
                            <p className="text-[11px] font-medium text-indigo-700 flex items-center gap-1 truncate">
                              <Building2 className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.company}</span>
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleToggleLike(item, e)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-semibold border transition-colors cursor-pointer shrink-0 ${
                            isLiked
                              ? "bg-rose-50 border-rose-200 text-rose-600"
                              : "bg-slate-50 hover:bg-rose-50 border-slate-200 text-slate-600 hover:text-rose-600"
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked ? "fill-rose-500 text-rose-500" : ""
                            }`}
                          />
                          <span>{displayLikes}</span>
                        </button>
                      </div>

                      {/* Rating + Service */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-0.5">
                          {[...Array(Number(item.rating) || 5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          ))}
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 truncate max-w-[60%]">
                          {item.service}
                        </span>
                      </div>

                      {/* Quote */}
                      <div className="relative">
                        <Quote className="w-5 h-5 text-indigo-100 absolute -top-1 -left-1 pointer-events-none" />
                        <p className="text-sm text-slate-700 leading-relaxed pl-3 line-clamp-4">
                          &ldquo;{item.comment}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Bottom Metrics + Work Actions */}
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <div className="text-xs font-mono font-bold text-emerald-700 flex items-center gap-1 truncate">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{item.metrics}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-indigo-600 group-hover:text-indigo-800 inline-flex items-center gap-1">
                          <span>View Project Media</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>

                        {liveWorkUrl && (
                          <a
                            href={liveWorkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                          >
                            <span>{reviewMedia.websiteUrl ? "Website" : "See More"}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Work Photos, Videos & "See Me" Redirect Lightbox */}
      {selectedReviewForWork && (
        <ReviewWorkLightbox
          review={selectedReviewForWork}
          works={works}
          onClose={() => setSelectedReviewForWork(null)}
          onOpenOnboarding={onOpenOnboarding}
        />
      )}
    </div>
  );
}
