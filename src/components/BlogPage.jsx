import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Search,
  Share2,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { apiClient } from "../api/client";
import { FALLBACK_BLOGS } from "../data/fallbackBlogs";

export function formatBlogDate(dateStr) {
  if (!dateStr) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    const [y, m, d] = dateStr.trim().split("-").map(Number);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d} ${months[(m || 1) - 1]} ${y}`;
  }
  return dateStr;
}

export function isRecentPost(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) return false;
  const postTime = new Date(dateStr.trim()).getTime();
  const diffDays = (Date.now() - postTime) / (1000 * 60 * 60 * 24);
  return diffDays >= -1 && diffDays <= 7;
}

export function isBlogLiveOnFrontend(post) {
  if (!post || post.published === false) return false;
  const todayStr = new Date().toISOString().slice(0, 10);
  const pubDate = (post.publishedDate || post.published_date || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(pubDate) && pubDate > todayStr) return false;
  const expDate = (post.expiresAt || post.expires_at || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(expDate) && expDate < todayStr) return false;
  return true;
}

function getBlogVideoEmbed(url) {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

function renderArticleBlocks(content = "") {
  return content
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith("### ")) {
        return (
          <h3 key={idx} className="text-xl sm:text-2xl font-bold text-slate-900 pt-3">
            {block.replace(/^###\s+/, "")}
          </h3>
        );
      }
      if (block.startsWith("## ")) {
        return (
          <h2 key={idx} className="text-2xl sm:text-3xl font-extrabold text-slate-900 pt-4">
            {block.replace(/^##\s+/, "")}
          </h2>
        );
      }
      const lines = block.split("\n");
      if (lines.every((l) => l.trim().startsWith("- "))) {
        return (
          <ul key={idx} className="list-disc pl-6 space-y-2 text-slate-700">
            {lines.map((l, i) => (
              <li key={i}>{l.trim().replace(/^-\s+/, "")}</li>
            ))}
          </ul>
        );
      }
      return (
        <p key={idx} className="text-slate-700 leading-relaxed whitespace-pre-line">
          {block}
        </p>
      );
    });
}

export default function BlogPage({
  blogs = [],
  activeBlogSlug = "",
  onNavigateHome,
  onNavigateBlog,
  onOpenOnboarding,
}) {
  const rawBlogs = blogs && blogs.length > 0 ? blogs : FALLBACK_BLOGS;

  const liveBlogs = useMemo(() => {
    return rawBlogs
      .filter(isBlogLiveOnFrontend)
      .sort((a, b) => {
        const dateA = a.publishedDate || a.published_date || "";
        const dateB = b.publishedDate || b.published_date || "";
        if (dateA !== dateB) return dateB.localeCompare(dateA);
        return (b.id || 0) - (a.id || 0);
      });
  }, [rawBlogs]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewOverrides, setViewOverrides] = useState({});
  const [fetchedPost, setFetchedPost] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const activePostFromList = useMemo(() => {
    if (!activeBlogSlug) return null;
    return (
      liveBlogs.find(
        (b) => b.slug === activeBlogSlug || String(b.id) === activeBlogSlug
      ) || null
    );
  }, [activeBlogSlug, liveBlogs]);

  const activePost =
    activePostFromList ||
    (fetchedPost && fetchedPost.slug === activeBlogSlug ? fetchedPost : null);

  // Scroll to top & increment live view count when viewing a single article
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setCopiedLink(false);

    if (!activeBlogSlug) {
      setFetchedPost(null);
      return;
    }

    let cancelled = false;
    apiClient
      .getBlogBySlug(activeBlogSlug)
      .then((fresh) => {
        if (cancelled || !fresh) return;
        const normalized = {
          id: fresh.id,
          slug: fresh.slug,
          title: fresh.title,
          excerpt: fresh.excerpt,
          content: fresh.content,
          category: fresh.category,
          tags: fresh.tags || [],
          coverImage: fresh.cover_image || fresh.coverImage,
          videoEmbedUrl: fresh.video_embed_url || fresh.videoEmbedUrl,
          authorName: fresh.author_name || fresh.authorName,
          authorRole: fresh.author_role || fresh.authorRole,
          readTime: fresh.read_time || fresh.readTime,
          published: fresh.published,
          featured: fresh.featured,
          viewsCount: fresh.views_count ?? fresh.viewsCount ?? 0,
          publishedDate: fresh.published_date || fresh.publishedDate,
          expiresAt: fresh.expires_at || fresh.expiresAt,
          updatedAt: fresh.updated_at || fresh.updatedAt,
        };
        setFetchedPost(normalized);
        setViewOverrides((prev) => ({
          ...prev,
          [normalized.slug]: normalized.viewsCount,
        }));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeBlogSlug]);

  const categories = useMemo(() => {
    const base = [
      "Video Editing",
      "Social Media Handling",
      "Website Development",
      "Branding & SEO",
    ];
    const fromPosts = liveBlogs.map((b) => b.category).filter(Boolean);
    return ["all", ...Array.from(new Set([...base, ...fromPosts]))];
  }, [liveBlogs]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return liveBlogs.filter((post) => {
      const matchesCat =
        selectedCategory === "all" ||
        post.category?.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        post.tags?.some((t) => t.toLowerCase().includes(selectedCategory.toLowerCase()));
      if (!matchesCat) return false;
      if (!q) return true;
      const hay = `${post.title} ${post.excerpt} ${post.category} ${(post.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [liveBlogs, selectedCategory, searchQuery]);

  const handleCopyShareLink = (post) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://aspiringmediasolutions.in";
    const url = `${origin}/blog/${encodeURIComponent(post.slug || post.id)}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  // =========================================================================
  // 1. STANDALONE FULL ARTICLE PAGE (/blog/{slug})
  // =========================================================================
  if (activeBlogSlug) {
    if (!activePost) {
      return (
        <section className="pt-32 pb-24 bg-white min-h-[70vh]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Article Not Found
            </h1>
            <p className="text-sm text-slate-600">
              This blog post may have been unpublished or moved. Browse all our latest insights below.
            </p>
            <button
              type="button"
              onClick={() => onNavigateBlog?.("")}
              className="px-6 py-3 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Blogs</span>
            </button>
          </div>
        </section>
      );
    }

    const embedUrl = getBlogVideoEmbed(
      activePost.videoEmbedUrl || activePost.video_embed_url
    );
    const liveViews =
      viewOverrides[activePost.slug] ??
      activePost.viewsCount ??
      activePost.views_count ??
      0;
    const relatedPosts = liveBlogs
      .filter((b) => (b.slug || b.id) !== (activePost.slug || activePost.id))
      .slice(0, 3);

    return (
      <article className="bg-white text-slate-900 pt-28 pb-20 lg:pt-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb + Back button */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <button
                type="button"
                onClick={() => onNavigateHome?.("")}
                className="hover:text-indigo-600 cursor-pointer"
              >
                Home
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => onNavigateBlog?.("")}
                className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
              >
                Blog
              </button>
              <span>/</span>
              <span className="text-slate-700 font-semibold truncate max-w-[200px]">
                {activePost.category}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigateBlog?.("")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 text-xs font-semibold text-slate-700 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Articles</span>
            </button>
          </div>

          {/* Article Header */}
          <div className="space-y-4 mb-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
              <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold">
                {activePost.category}
              </span>
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                {formatBlogDate(activePost.publishedDate || activePost.published_date)}
              </span>
              {(activePost.updatedAt || activePost.updated_at) && (
                <span className="text-emerald-700 font-semibold">
                  · Updated {formatBlogDate(activePost.updatedAt || activePost.updated_at)}
                </span>
              )}
              <span className="text-slate-500 inline-flex items-center gap-1">
                · <Clock className="w-3.5 h-3.5 text-indigo-600" />
                {activePost.readTime || activePost.read_time || "4 min read"}
              </span>
              <span className="text-slate-500 inline-flex items-center gap-1">
                · <Eye className="w-3.5 h-3.5 text-emerald-600" />
                {liveViews} reads
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 leading-tight tracking-tight">
              {activePost.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                  AMS
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {activePost.authorName || activePost.author_name || "Aspiring Media Editorial"}
                  </div>
                  <div className="text-xs text-slate-500">
                    {activePost.authorRole || activePost.author_role || "Creative & Growth Strategy"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopyShareLink(activePost)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 border border-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Share Article</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Cover Image */}
          <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm aspect-[16/9] bg-slate-100 mb-8">
            <img
              src={activePost.coverImage || activePost.cover_image}
              alt={activePost.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Optional Embedded Video */}
          {embedUrl && (
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 mb-8">
              <iframe
                src={embedUrl}
                title={activePost.title}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          )}

          {/* Lead Excerpt Callout */}
          <p className="text-base sm:text-lg text-slate-800 font-medium bg-indigo-50/70 p-5 sm:p-6 rounded-2xl border border-indigo-100 mb-8 leading-relaxed">
            {activePost.excerpt}
          </p>

          {/* Article Body */}
          <div className="space-y-5 text-base sm:text-[17px]">
            {renderArticleBlocks(activePost.content)}
          </div>

          {/* Tags */}
          {activePost.tags?.length > 0 && (
            <div className="mt-10 pt-6 border-t border-slate-200 flex items-center gap-2 flex-wrap">
              {activePost.tags.map((tag, i) => (
                <span
                  key={i}
                  className="text-xs font-mono px-3 py-1 rounded-full bg-slate-100 text-slate-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Conversion CTA Banner */}
          <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-violet-50 border border-indigo-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-indigo-700 uppercase font-bold">
                READY TO GROW?
              </div>
              <div className="text-lg font-extrabold text-slate-900 mt-1">
                Deploy our {activePost.category} team on your brand.
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Get a custom roadmap and quote from our Kolkata creative &amp; engineering leads.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenOnboarding?.(`Blog Inquiry: ${activePost.category}`)}
              className="px-6 py-3 rounded-xl btn-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>Book Discovery Call</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* More Articles Strip */}
        {relatedPosts.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                More Articles From Our Team
              </h2>
              <button
                type="button"
                onClick={() => onNavigateBlog?.("")}
                className="text-xs sm:text-sm font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>View All ({liveBlogs.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((post) => (
                <button
                  key={post.slug || post.id}
                  type="button"
                  onClick={() => onNavigateBlog?.(post.slug || String(post.id))}
                  className="text-left group rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 overflow-hidden shadow-2xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] bg-slate-100 overflow-hidden border-b border-slate-100">
                      <img
                        src={post.coverImage || post.cover_image}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <span className="text-[11px] font-mono font-bold text-indigo-600">
                        {post.category}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs font-semibold text-indigo-600 flex items-center justify-between">
                    <span>{formatBlogDate(post.publishedDate || post.published_date)}</span>
                    <span className="inline-flex items-center gap-1">
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </article>
    );
  }

  // =========================================================================
  // 2. DEDICATED ALL-BLOGS LISTING PAGE (/blog)
  // =========================================================================
  const featuredHeroPost =
    !searchQuery.trim() && selectedCategory === "all"
      ? filteredBlogs.find((b) => b.featured) || filteredBlogs[0]
      : null;

  const gridPosts = featuredHeroPost
    ? filteredBlogs.filter(
        (b) => (b.slug || b.id) !== (featuredHeroPost.slug || featuredHeroPost.id)
      )
    : filteredBlogs;

  return (
    <div className="bg-white text-slate-900 min-h-screen">
      {/* Page Hero Banner */}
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
            <span className="text-slate-900 font-semibold">Blog</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
                <Sparkles className="w-3.5 h-3.5" />
                BLOG &amp; HELPFUL GUIDES ({liveBlogs.length} ARTICLES)
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Simple Tips to Grow Your Business Online.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Easy-to-read guides on making better reels, faster websites, mobile apps, Google rankings, and profitable ads.
              </p>
            </div>

            {/* Instant Article Search Box */}
            <div className="w-full lg:w-80">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, topics, tags..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-8 pb-1 no-scrollbar">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                    isActive
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white hover:bg-indigo-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {cat === "all" ? `All Articles (${liveBlogs.length})` : cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main All-Posts Content */}
      <section className="py-14 lg:py-18 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredBlogs.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
              <p className="text-base font-bold text-slate-900">
                No articles matched your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="px-5 py-2.5 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
              >
                Show All {liveBlogs.length} Articles
              </button>
            </div>
          ) : (
            <>
              {/* Featured Hero Article */}
              {featuredHeroPost && (
                <motion.article
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() =>
                    onNavigateBlog?.(featuredHeroPost.slug || String(featuredHeroPost.id))
                  }
                  className="group mb-10 rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer grid grid-cols-1 lg:grid-cols-12"
                >
                  <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto min-h-[260px] bg-slate-900 overflow-hidden">
                    <img
                      src={featuredHeroPost.coverImage || featuredHeroPost.cover_image}
                      alt={featuredHeroPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Featured
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold">
                        {featuredHeroPost.category}
                      </span>
                      {isRecentPost(
                        featuredHeroPost.publishedDate || featuredHeroPost.published_date
                      ) && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-mono font-bold inline-flex items-center gap-1">
                          <Flame className="w-3 h-3" /> NEW
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-500 flex-wrap">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="font-semibold text-slate-700">
                          {formatBlogDate(
                            featuredHeroPost.publishedDate || featuredHeroPost.published_date
                          )}
                        </span>
                        <span>·</span>
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>
                          {featuredHeroPost.readTime || featuredHeroPost.read_time || "4 min read"}
                        </span>
                        <span>·</span>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        <span>
                          {viewOverrides[featuredHeroPost.slug] ??
                            featuredHeroPost.viewsCount ??
                            featuredHeroPost.views_count ??
                            0}{" "}
                          reads
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                        {featuredHeroPost.title}
                      </h2>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {featuredHeroPost.excerpt}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(featuredHeroPost.tags || []).map((tag, i) => (
                          <span
                            key={i}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                      <span className="text-xs text-slate-600">
                        By{" "}
                        <strong className="text-slate-900">
                          {featuredHeroPost.authorName || featuredHeroPost.author_name}
                        </strong>
                      </span>
                      <span className="px-4 py-2 rounded-xl btn-primary text-xs font-semibold inline-flex items-center gap-1.5">
                        <span>Read Full Article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </motion.article>
              )}

              {/* All Published Posts Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post, idx) => {
                  const pubDateRaw = post.publishedDate || post.published_date;
                  const isNew = isRecentPost(pubDateRaw);
                  return (
                    <motion.article
                      key={post.slug || post.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: (idx % 6) * 0.04 }}
                      onClick={() => onNavigateBlog?.(post.slug || String(post.id))}
                      className="group rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer hover:-translate-y-1"
                    >
                      <div>
                        <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden border-b border-slate-100">
                          <img
                            src={post.coverImage || post.cover_image}
                            alt={post.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className="px-3 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold">
                              {post.category}
                            </span>
                            {isNew && (
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-mono font-bold">
                                NEW
                              </span>
                            )}
                          </div>

                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-white/90">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-indigo-300" />
                              {post.readTime || post.read_time || "4 min read"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3 text-emerald-300" />
                              {viewOverrides[post.slug] ??
                                post.viewsCount ??
                                post.views_count ??
                                0}{" "}
                              reads
                            </span>
                          </div>
                        </div>

                        <div className="p-6 space-y-2.5">
                          <div className="text-xs font-mono text-slate-500 flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-indigo-600" />
                            <span className="font-semibold text-slate-700">
                              {formatBlogDate(pubDateRaw)}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {post.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(post.tags || []).slice(0, 2).map((tag, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <span className="text-xs font-bold text-indigo-600 group-hover:text-indigo-800 inline-flex items-center gap-1">
                          <span>Read</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
