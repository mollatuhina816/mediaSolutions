import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Smartphone,
  Video,
  Globe,
  Palette,
  ExternalLink,
  ArrowRight,
  X,
  CheckCircle2,
  Play,
  Clock,
  Layers,
} from "lucide-react";
import { proposalData } from "../data/proposalData";

function getWorkIcon(work) {
  const ratio = (work.aspectRatio || work.aspect_ratio || "").toLowerCase();
  const cat = (work.category || "").toLowerCase();
  if (ratio === "mobile" || cat.includes("app")) return Smartphone;
  if (ratio === "browser" || cat.includes("web")) return Globe;
  if (ratio === "showcase" || cat.includes("brand")) return Palette;
  return Video;
}

function getEmbedUrl(url) {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

export default function FeaturedWorks({
  works: dynamicWorks,
  focusedWorkSlug,
  onClearFocusedWork,
  onOpenOnboarding,
}) {
  const allWorks =
    dynamicWorks && dynamicWorks.length > 0 ? dynamicWorks : proposalData.featuredWorks;

  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);

  // Allow jumping straight to a specific project when clicked from a Client Review card
  useEffect(() => {
    if (!focusedWorkSlug) return;
    const match = allWorks.find(
      (w) => w.slug === focusedWorkSlug || w.id === focusedWorkSlug
    );
    if (match) {
      setSelectedProject(match);
    }
    onClearFocusedWork?.();
  }, [focusedWorkSlug, allWorks, onClearFocusedWork]);

  // Dynamically derive unique filter categories from live backend works
  const categoryList = [
    "All",
    ...Array.from(new Set(allWorks.map((w) => w.category).filter(Boolean))),
  ];

  const filteredWorks =
    activeCategory === "All"
      ? allWorks
      : allWorks.filter((w) => w.category === activeCategory);

  return (
    <section id="portfolio" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
              <Layers className="w-3.5 h-3.5" />
              OUR PORTFOLIO
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Real Projects. Real Business Results.
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              See examples of websites, mobile apps, promo videos, social media reels, and brand designs we created for our clients.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenOnboarding("Custom Portfolio Scope")}
            className="self-start md:self-auto px-5 py-2.5 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span>Build Something Similar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
          {categoryList.map((cat) => {
            const isActive = activeCategory === cat;
            const count =
              cat === "All"
                ? allWorks.length
                : allWorks.filter((w) => w.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer border flex items-center gap-2 ${
                  isActive
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Responsive Portfolio Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {filteredWorks.map((work, idx) => {
            const Icon = getWorkIcon(work);
            const demoUrl = work.demoUrl || work.demo_url;
            const videoUrl = work.videoUrl || work.video_url;
            const palette = work.colorPalette || work.color_palette || [];

            return (
              <motion.article
                key={work.dbId || work.id || idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: (idx % 3) * 0.06 }}
                onClick={() => setSelectedProject(work)}
                className="group rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-xl hover:shadow-indigo-950/5 transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer hover:-translate-y-1"
              >
                <div>
                  {/* Project Media Thumbnail */}
                  <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden border-b border-slate-100">
                    <img
                      src={work.image}
                      alt={work.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />

                    {/* Top Left Category + Icon */}
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-xs font-bold text-slate-900 shadow-xs">
                        <Icon className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{work.category}</span>
                      </span>
                    </div>

                    {/* Top Right Year / Duration / OS Badge */}
                    <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                      {work.duration && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-mono font-semibold">
                          <Clock className="w-3 h-3 text-rose-400" />
                          {work.duration}
                        </span>
                      )}
                      {work.os && (
                        <span className="px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-mono font-semibold">
                          {work.os}
                        </span>
                      )}
                      {work.year && (
                        <span className="px-2.5 py-1 rounded-full bg-black/70 text-slate-200 text-[11px] font-mono">
                          {work.year}
                        </span>
                      )}
                    </div>

                    {/* Play Indicator if Video URL exists */}
                    {videoUrl && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/90 text-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 fill-indigo-600 ml-0.5" />
                        </div>
                      </div>
                    )}

                    {/* Bottom Client Label on Image */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/95">
                      <span className="font-semibold truncate">{work.client}</span>
                      {work.badge && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-600/90 text-white shrink-0">
                          {work.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 space-y-3.5">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug line-clamp-2">
                      {work.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {work.tagline}
                    </p>

                    {/* Outcome Metric Pill */}
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs font-bold text-emerald-800">
                      {work.metrics}
                    </div>

                    {/* Dynamic Brand Palette Swatches (if present) */}
                    {palette.length > 0 && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="text-[11px] font-mono text-slate-500 mr-1">Palette:</span>
                        {palette.slice(0, 5).map((hex, i) => (
                          <span
                            key={i}
                            className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    )}

                    {/* Highlights Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(work.highlights || []).slice(0, 3).map((h, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Bottom Action Row */}
                <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
                  {demoUrl ? (
                    <span className="font-mono text-indigo-600 font-semibold truncate max-w-[55%]">
                      {demoUrl.replace(/^https?:\/\//, "")}
                    </span>
                  ) : (
                    <span className="text-slate-500 font-medium">Verified Deliverable</span>
                  )}

                  <span className="inline-flex items-center gap-1 font-bold text-indigo-600 group-hover:text-indigo-800">
                    <span>View Details</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* CLEAN FULL CASE LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectLightboxModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onOpenOnboarding={onOpenOnboarding}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function ProjectLightboxModal({ project, onClose, onOpenOnboarding }) {
  const demoUrl = project.demoUrl || project.demo_url;
  const videoUrl = project.videoUrl || project.video_url;
  const embedUrl = getEmbedUrl(videoUrl);
  const palette = project.colorPalette || project.color_palette || [];

  const normalizedDemoUrl =
    demoUrl && !demoUrl.startsWith("http") ? `https://${demoUrl}` : demoUrl;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-3xl shadow-2xl text-slate-900"
      >
        {/* Top Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-md border-b border-slate-200">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700">
              {project.category}
            </span>
            <span className="text-sm font-semibold text-slate-700">
              {project.client} {project.year ? `· ${project.year}` : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Media Area (Embedded Video OR Cover Image) */}
        <div className="relative aspect-[16/9] w-full bg-slate-950 overflow-hidden">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={project.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <>
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {project.title}
                </h3>
                <p className="text-sm text-slate-200 max-w-2xl">{project.tagline}</p>
              </div>
            </>
          )}
        </div>

        {/* Project Details Grid */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div>
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 mb-2">
                What We Built
              </h4>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {project.deliverable}
              </p>
            </div>

            {project.highlights?.length > 0 && (
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 mb-3">
                  Key Highlights
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {project.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-800"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {palette.length > 0 && (
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 mb-2">
                  Brand Colors Used
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  {palette.map((hex, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: hex }}
                      />
                      <span>{hex}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Outcome & CTA Box */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="text-xs font-mono font-bold uppercase text-indigo-600">
                Results Achieved
              </div>
              <div className="text-lg font-extrabold text-emerald-700 leading-snug">
                {project.metrics}
              </div>
              <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-200">
                {project.os && <div>Platform: <strong>{project.os}</strong></div>}
                {project.duration && <div>Runtime: <strong>{project.duration}</strong></div>}
                <div>Execution: <strong>100% In-House Team</strong></div>
              </div>
            </div>

            <div className="space-y-2.5">
              {normalizedDemoUrl && (
                <a
                  href={normalizedDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <span>Visit Live Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {videoUrl && !embedUrl && (
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Watch Video Deliverable</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOnboarding(`Similar to: ${project.title}`);
                }}
                className="w-full py-3 px-4 rounded-xl btn-primary text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Request Similar Project</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
