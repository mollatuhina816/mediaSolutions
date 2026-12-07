import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  Send,
  Star,
  ChevronDown,
  Palette,
  Globe,
  Smartphone,
  Film,
  Share2,
  Search,
  TrendingUp,
  Camera,
  Layers,
  ExternalLink,
  Building2,
  X,
  Play,
} from "lucide-react";
import confetti from "canvas-confetti";
import { apiClient } from "../api/client";
import { proposalData } from "../data/proposalData";
import ReviewWorkLightbox from "./ReviewWorkLightbox";

const ICON_MAP = {
  Palette,
  Globe,
  Smartphone,
  Film,
  Share2,
  Search,
  TrendingUp,
  ShieldCheck,
  Camera,
  Layers,
};

function matchesKeywords(text, keywords = []) {
  if (!keywords || keywords.length === 0) return true;
  const hay = (text || "").toLowerCase();
  return keywords.some((kw) => hay.includes(kw.toLowerCase()));
}

function getEmbedVideoUrl(url) {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  return null;
}

export default function ServiceDetailPage({
  service,
  allServices = [],
  works = [],
  reviews = [],
  blogs = [],
  onNavigateHome,
  onNavigateService,
  onOpenBlog,
  onOpenOnboarding,
  onLeadSubmitted,
}) {
  const Icon = ICON_MAP[service.icon] || Layers;

  const [openFaq, setOpenFaq] = useState(0);
  const [selectedWork, setSelectedWork] = useState(null);
  const [selectedReviewForWork, setSelectedReviewForWork] = useState(null);
  const [form, setForm] = useState({
    client_name: "",
    company_name: "",
    client_email: "",
    client_phone: "",
    brand_notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Reset form & scroll to top cleanly when switching between standalone service pages
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSubmitted(false);
    setSubmitError("");
    setSelectedWork(null);
    setOpenFaq(0);
  }, [service.slug]);

  // Filter live backend works, reviews & blogs relevant to this service (with clean fallback to top items)
  const workKeywords = service.workKeywords || service.work_keywords || [];
  const reviewKeywords = service.reviewKeywords || service.review_keywords || [];
  const blogKeywords = service.blogKeywords || service.blog_keywords || [];

  const matchedWorks = works.filter((w) =>
    matchesKeywords(`${w.category} ${w.title} ${w.client} ${w.deliverable}`, workKeywords)
  );
  const displayWorks = (matchedWorks.length > 0 ? matchedWorks : works).slice(0, 3);

  const matchedReviews = reviews.filter((r) =>
    matchesKeywords(`${r.category} ${r.service} ${r.comment}`, reviewKeywords)
  );
  const displayReviews = (matchedReviews.length > 0 ? matchedReviews : reviews).slice(0, 3);

  const matchedBlogs = blogs.filter((b) =>
    matchesKeywords(`${b.category} ${b.title} ${(b.tags || []).join(" ")}`, blogKeywords)
  );
  const displayBlogs = (matchedBlogs.length > 0 ? matchedBlogs : blogs).slice(0, 3);

  const otherServices = allServices.filter((s) => s.slug !== service.slug);

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      await apiClient.submitOnboarding({
        selected_package: service.title,
        client_name: form.client_name.trim(),
        company_name: form.company_name.trim() || "Direct Service Inquiry",
        client_email: form.client_email.trim(),
        client_phone: form.client_phone.trim(),
        discovery_date: "",
        brand_hex_codes: "",
        brand_notes: form.brand_notes.trim(),
        signature_type: "service_inquiry",
        signature_data: `Service Page: ${service.title}`,
        source: "service_page",
        page_path: typeof window !== "undefined" ? window.location.pathname : `/services/${service.slug}`,
      });
      onLeadSubmitted?.();
      setSubmitted(true);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#4f46e5", "#7c3aed", "#10b981"],
      });
    } catch (err) {
      setSubmitError(
        err.message || "Could not send your request right now. Please call or WhatsApp us."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-slate-900">
      {/* 1. STANDALONE SERVICE HERO + SERVICE-PREFILLED CONSULTATION FORM */}
      <section className="pt-28 pb-16 lg:pt-32 lg:pb-20 hero-mesh border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Clean Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6 flex-wrap">
            <button
              type="button"
              onClick={() => onNavigateHome?.()}
              className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigateHome?.("services")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Services
            </button>
            <span>/</span>
            <span className="text-slate-900 font-semibold">{service.shortTitle || service.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Service Value Proposition (7 cols) */}
            <motion.div
              key={service.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-800">
                <Icon className="w-4 h-4 text-indigo-600" />
                <span>
                  Service {service.number} · {service.badge}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.12] tracking-tight">
                {service.heroHeadline || service.hero_headline || service.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {service.heroSubheadline || service.hero_subheadline || service.shortDesc}
              </p>

              {/* Service KPI Cards */}
              {service.kpis?.length > 0 && (
                <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2">
                  {service.kpis.map((kpi, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs"
                    >
                      <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 font-mono">
                        {kpi.value}
                      </div>
                      <div className="text-xs font-medium text-slate-500 mt-0.5">
                        {kpi.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Cover Visual */}
              <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm aspect-[16/9] bg-slate-100">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Tools / Tech / Production Stack */}
              {service.tools?.length > 0 && (
                <div className="pt-2">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    Tools, Platforms &amp; Stack We Use
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {service.tools.map((tool, i) => (
                      <span
                        key={i}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Right Sticky Consultation Form Pre-selected for This Service (5 cols) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-3xl bg-white border border-slate-200 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.1)] p-6 sm:p-8">
                {!submitted ? (
                  <form onSubmit={handleSubmitQuote} className="space-y-4">
                    <div className="pb-3 border-b border-slate-100">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-indigo-600">
                        <Sparkles className="w-3.5 h-3.5" />
                        FREE SERVICE QUOTE
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                        Start Your {service.shortTitle || service.title} Project
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Speak directly with our {service.shortTitle || service.title} lead in Kolkata. Response within 12 hours.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs font-semibold text-indigo-800 flex items-center justify-between">
                      <span>Selected Service:</span>
                      <span className="font-bold text-indigo-950">{service.shortTitle || service.title}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.client_name}
                          onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                          placeholder="e.g. Rohan Sharma"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Company / Brand *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.company_name}
                          onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                          placeholder="e.g. Apex Brands"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Work Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={form.client_email}
                          onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                          placeholder="you@company.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Phone / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          value={form.client_phone}
                          onChange={(e) => setForm({ ...form, client_phone: e.target.value })}
                          placeholder={proposalData.company.phone}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Project Requirements / Timeline
                      </label>
                      <textarea
                        rows={3}
                        value={form.brand_notes}
                        onChange={(e) => setForm({ ...form, brand_notes: e.target.value })}
                        placeholder={`Tell us about your ${service.shortTitle || service.title} goals...`}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500 resize-none"
                      />
                    </div>

                    {submitError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1.5">
                        <div className="font-semibold">{submitError}</div>
                        <div className="flex flex-wrap gap-3 text-[11px]">
                          <a
                            href={`tel:${proposalData.company.phoneHref}`}
                            className="font-bold text-indigo-700 underline"
                          >
                            Call {proposalData.company.phone}
                          </a>
                          <a
                            href={proposalData.company.whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-emerald-700 underline"
                          >
                            WhatsApp Us
                          </a>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-5 rounded-xl btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? "Sending Request..." : `Get ${service.shortTitle || "Service"} Proposal`}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenOnboarding?.(service.title)}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Or Pick a Call Date &amp; Start Directly →
                    </button>

                    <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        Reply Within 12 Hours
                      </span>
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        100% Ownership Yours
                      </span>
                    </div>
                  </form>
                ) : (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Request Logged!</h3>
                    <p className="text-sm text-slate-600">
                      Thank you, <strong>{form.client_name}</strong>. Our specialist for{" "}
                      <strong>{service.title}</strong> will contact you within 12 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DELIVERABLES & BUSINESS OUTCOME BREAKDOWN */}
      <section className="py-16 lg:py-20 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
              WHAT YOU GET
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Complete Deliverables for {service.shortTitle || service.title}.
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">{service.benefits}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(service.deliverables || []).map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs transition-colors flex items-start gap-3.5"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-indigo-600 font-bold mb-1">
                    DELIVERABLE 0{idx + 1}
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-snug">{item}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. RELATED LIVE PORTFOLIO WORKS FROM DATABASE */}
      {displayWorks.length > 0 && (
        <section className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
                  FEATURED CLIENT WORK
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Recent Client Projects
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateHome?.("portfolio")}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>View Full Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayWorks.map((w, idx) => (
                <button
                  key={w.dbId || w.id || idx}
                  type="button"
                  onClick={() => setSelectedWork(w)}
                  className="text-left group rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 overflow-hidden shadow-2xs hover:shadow-xl transition-all flex flex-col justify-between cursor-pointer hover:-translate-y-1"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden border-b border-slate-100">
                      <img
                        src={w.image}
                        alt={w.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow-xs">
                        {w.category}
                      </span>
                      {(w.videoUrl || w.video_url) && (
                        <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md">
                          <Play className="w-4 h-4 fill-white ml-0.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-5 space-y-2.5">
                      <div className="text-xs font-mono text-indigo-600 font-semibold">
                        {w.client} {w.year ? `· ${w.year}` : ""}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                        {w.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{w.deliverable}</p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 bg-emerald-50/70 border-t border-emerald-100 text-xs font-mono font-bold text-emerald-800 flex items-center justify-between gap-2">
                    <span className="truncate">{w.metrics}</span>
                    <span className="text-indigo-700 font-sans font-semibold shrink-0 inline-flex items-center gap-1">
                      Inspect <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. RELATED VERIFIED CLIENT REVIEWS FROM DATABASE */}
      {displayReviews.length > 0 && (
        <section className="py-16 lg:py-20 bg-slate-50/70 border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
                CLIENT FEEDBACK
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                What Clients Say About Our Execution
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayReviews.map((r, idx) => (
                <button
                  key={r.id || idx}
                  type="button"
                  onClick={() => setSelectedReviewForWork(r)}
                  className="text-left group rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 p-6 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-lg transition-all cursor-pointer hover:-translate-y-0.5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={r.avatar}
                        alt={r.name}
                        className="w-11 h-11 rounded-full object-cover border border-indigo-200"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">{r.name}</div>
                        <div className="text-xs text-slate-600 truncate flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span className="truncate">{r.company}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[...Array(Number(r.rating) || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed line-clamp-4">
                      &ldquo;{r.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-emerald-700 truncate">{r.metrics}</span>
                    <span className="text-indigo-600 group-hover:text-indigo-800 font-semibold inline-flex items-center gap-1 shrink-0">
                      Work Media <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. SERVICE FAQS + RELATED BLOGS + EXPLORE OTHER SERVICES */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Service FAQs */}
          {service.faqs?.length > 0 && (
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-center mb-8">
                Common Questions About {service.shortTitle || service.title}
              </h2>
              <div className="space-y-3">
                {service.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50"
                      >
                        <span className="text-sm sm:text-base font-bold text-slate-900">
                          {faq.q}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                            isOpen ? "rotate-180 text-indigo-600" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 pt-3 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Related Blog Articles */}
          {displayBlogs.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Helpful Guides &amp; Tips
                </h3>
                <button
                  type="button"
                  onClick={() => (onOpenBlog ? onOpenBlog("") : onNavigateHome?.(""))}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  All Blog Articles →
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {displayBlogs.map((post) => (
                  <button
                    key={post.slug || post.id}
                    type="button"
                    onClick={() => {
                      if (onOpenBlog) {
                        onOpenBlog(post.slug || String(post.id));
                      } else {
                        onNavigateHome?.("blog");
                      }
                    }}
                    className="text-left p-5 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 transition-all cursor-pointer space-y-2"
                  >
                    <span className="text-[11px] font-mono font-bold text-indigo-600">
                      {post.category}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-2">
                      {post.title}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Explore Other Services Grid */}
          <div className="pt-8 border-t border-slate-200">
            <h3 className="text-xl font-extrabold text-slate-900 mb-5">
              Explore Our Other Services
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {otherServices.map((svc) => {
                const SvcIcon = ICON_MAP[svc.icon] || Layers;
                return (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() => onNavigateService?.(svc.slug)}
                    className="text-left p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0">
                        <SvcIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 truncate">
                          {svc.shortTitle || svc.title}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{svc.badge}</div>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      {/* RELATED PROJECT LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedWork && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedWork(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl text-slate-900"
            >
              <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                {getEmbedVideoUrl(selectedWork.videoUrl || selectedWork.video_url) ? (
                  <iframe
                    src={getEmbedVideoUrl(selectedWork.videoUrl || selectedWork.video_url)}
                    title={selectedWork.title}
                    className="w-full h-full"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                  />
                ) : (
                  <img
                    src={selectedWork.image}
                    alt={selectedWork.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <button
                  type="button"
                  onClick={() => setSelectedWork(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-slate-900 flex items-center justify-center shadow-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                    {selectedWork.category}
                  </span>
                  <span className="text-slate-500">
                    {selectedWork.client} {selectedWork.year ? `· ${selectedWork.year}` : ""}
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900">{selectedWork.title}</h3>
                {selectedWork.tagline && (
                  <p className="text-sm font-medium text-indigo-700">{selectedWork.tagline}</p>
                )}
                <p className="text-sm text-slate-600 leading-relaxed">{selectedWork.deliverable}</p>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-mono font-bold text-emerald-800">
                  Impact: {selectedWork.metrics}
                </div>
                {selectedWork.highlights?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedWork.highlights.map((h, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
                      >
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                )}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  {(selectedWork.demoUrl || selectedWork.demo_url) ? (
                    <a
                      href={selectedWork.demoUrl || selectedWork.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline"
                    >
                      <span>Open Live Demo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const title = selectedWork.title;
                      setSelectedWork(null);
                      onOpenOnboarding?.(`Similar to ${title}`);
                    }}
                    className="px-5 py-2.5 rounded-xl btn-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Request Similar Project</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* REVIEW -> LINKED WORK PHOTOS/VIDEOS + "SEE ME" LIGHTBOX */}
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
