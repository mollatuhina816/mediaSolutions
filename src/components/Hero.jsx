import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Star,
  PlayCircle,
  Smartphone,
  Film,
  Globe,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Clock,
  Zap,
} from "lucide-react";
import telecallerScreen1 from "../assets/telecaller-screen-1-dashboard.jpg";
import telecallerScreen2 from "../assets/telecaller-screen-2-dialer.jpg";

const HERO_SERVICE_PILLS = [
  { label: "Video Editing & Reels", slug: "video-editing" },
  { label: "Social Media Handling", slug: "social-media" },
  { label: "Website Development", slug: "web-development" },
  { label: "Mobile Apps", slug: "app-development" },
  { label: "Logo & Branding", slug: "branding" },
  { label: "SEO & Paid Ads", slug: "performance-marketing" },
  { label: "4K Studio Shoots", slug: "4k-studio" },
];

const CLIENT_BRANDS = [
  "Innovation Education",
  "Cubix Control Systems",
  "Hindware Bath & Living",
  "FinFlow Mobile Suite",
  "Somany Ceramics",
  "LogiSync Global",
  "Lumina Apparel",
  "Apex Cloud",
];

const SHOWCASE_SLIDES = [
  {
    id: "apps",
    slug: "app-development",
    tabLabel: "Mobile Apps",
    badge: "Android & iOS",
    title: "Custom Business & Telecaller Apps",
    subtitle: "Built for Innovation Education & growing teams",
    statValue: "2.8x",
    statLabel: "Faster Team Calls",
    icon: Smartphone,
    accent: "from-indigo-600 to-violet-600",
    type: "mobile",
  },
  {
    id: "studio",
    slug: "4k-studio",
    tabLabel: "4K Studio",
    badge: "Kolkata In-House Studio",
    title: "Reels, Product Shoots & Promo Films",
    subtitle: "Walk in, film in 4K & get edited videos in 48 hours",
    statValue: "48h",
    statLabel: "Edited Delivery",
    icon: Film,
    accent: "from-violet-600 to-fuchsia-600",
    image:
      "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1000&auto=format&fit=crop",
    type: "studio",
  },
  {
    id: "web",
    slug: "web-development",
    tabLabel: "Websites",
    badge: "Under 1s Load Speed",
    title: "Fast, Mobile-First Business Websites",
    subtitle: "Designed to turn Google & Instagram visitors into calls",
    statValue: "+240%",
    statLabel: "More Inquiries",
    icon: Globe,
    accent: "from-blue-600 to-indigo-600",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000&auto=format&fit=crop",
    type: "web",
  },
  {
    id: "ads",
    slug: "performance-marketing",
    tabLabel: "Paid Ads",
    badge: "Google & Meta Ads",
    title: "Daily Calls, WhatsApp Leads & Sales",
    subtitle: "Smart ad targeting with clear weekly reporting",
    statValue: "4.2x",
    statLabel: "Avg. Return on Ads",
    icon: TrendingUp,
    accent: "from-emerald-600 to-teal-600",
    type: "growth",
  },
];

export default function Hero({
  worksCount = 5,
  reviewsCount = 8,
  onOpenOnboarding,
  onNavigateService,
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-cycle the right-side animated showcase smoothly every 4 seconds
  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [isPaused]);

  const slide = SHOWCASE_SLIDES[activeSlide];
  const SlideIcon = slide.icon;

  const scrollToContactForm = () => {
    const el = document.getElementById("contact-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      onOpenOnboarding?.();
    }
  };

  return (
    <section className="relative pt-28 pb-16 lg:pt-32 lg:pb-20 hero-mesh border-b border-slate-200/70 overflow-hidden">
      {/* Subtle decorative ambient blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 w-[440px] h-[440px] rounded-full bg-violet-200/25 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT COLUMN (6 COLS): Clean Headline, Value Prop, Service Chips & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6 text-left"
          >
            {/* Trust Rating Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-indigo-200/90 shadow-2xs text-xs font-semibold text-indigo-900">
              <span className="flex items-center gap-0.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span>4.98/5 Rating</span>
              <span className="text-indigo-200">|</span>
              <span className="text-indigo-700">{reviewsCount}+ Happy Clients</span>
            </div>

            {/* Bold, Simple Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-900 leading-[1.08] tracking-tight">
              Websites, Apps,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600">
                Videos &amp; Marketing
              </span>{" "}
              Made Simple.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              From <strong className="text-slate-900">Video Editing &amp; 4K Studio Shoots</strong> to{" "}
              <strong className="text-slate-900">Social Media, Fast Websites, Mobile Apps, Branding &amp; Paid Ads</strong> — get everything your business needs from one friendly team in Kolkata.
            </p>

            {/* Quick Service Capability Chips -> Open Standalone Service Pages */}
            <div className="flex flex-wrap gap-2">
              {HERO_SERVICE_PILLS.map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => onNavigateService?.(pill.slug)}
                  className="px-3.5 py-1.5 rounded-full bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-slate-700 hover:text-indigo-700 transition-all shadow-2xs cursor-pointer hover:-translate-y-0.5"
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={scrollToContactForm}
                className="px-6 py-3.5 rounded-xl btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/25"
              >
                <span>Get a Free Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#portfolio"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-2xs"
              >
                <PlayCircle className="w-4 h-4 text-indigo-600" />
                <span>See {worksCount}+ Client Works</span>
              </a>
            </div>

            {/* Key Agency Proof Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-200/80">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">4.2x</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Avg. Return on Ads</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">42+</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Happy Clients</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">&lt;1s</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">Fast Website Speed</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">48h</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">4K Studio Delivery</div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN (6 COLS): INTERACTIVE ANIMATED AGENCY SHOWCASE HUB */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="lg:col-span-6 relative"
          >
            {/* Floating Top-Right Trust Badge */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -top-4 -right-2 lg:-right-4 z-30 items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-xl shadow-indigo-950/10"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-900 leading-tight">
                  100% In-House Team
                </div>
                <div className="text-[10px] font-medium text-slate-500">
                  Zero outsourcing delays
                </div>
              </div>
            </motion.div>

            {/* Floating Bottom-Left Live Studio Badge */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -bottom-4 -left-2 lg:-left-5 z-30 items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-xl shadow-indigo-950/10"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <div className="text-xs font-extrabold text-slate-900 leading-tight">
                  Kolkata 4K Studio Open
                </div>
                <div className="text-[10px] font-medium text-slate-500">
                  48-hr edited reel delivery
                </div>
              </div>
            </motion.div>

            {/* Main Interactive Showcase Card */}
            <div className="relative rounded-[30px] bg-white border border-slate-200/90 shadow-[0_28px_70px_-24px_rgba(79,70,229,0.25)] overflow-hidden">
              {/* Top Interactive Switcher Tabs */}
              <div className="px-4 sm:px-5 py-3.5 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1.5">
                  {SHOWCASE_SLIDES.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === activeSlide;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200/80"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-bold text-indigo-600 shrink-0">
                  <Sparkles className="w-3 h-3" />
                  LIVE
                </span>
              </div>

              {/* Animated Visual Stage */}
              <div
                onClick={() => onNavigateService?.(slide.slug)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onNavigateService?.(slide.slug);
                }}
                className="relative h-[300px] sm:h-[335px] bg-gradient-to-br from-[#eef2ff] via-[#f8f9ff] to-[#e0e7ff] overflow-hidden cursor-pointer flex items-center justify-center p-5"
              >
                <div className="pointer-events-none absolute inset-0 dot-grid-bg opacity-55" />

                <AnimatePresence mode="wait">
                  {slide.type === "mobile" && (
                    <motion.div
                      key="mobile"
                      initial={{ opacity: 0, y: 18, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14, scale: 0.96 }}
                      transition={{ duration: 0.4 }}
                      className="relative z-10 w-full h-full flex items-center justify-center"
                    >
                      <motion.div
                        animate={{ y: [0, -7, 0] }}
                        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                        className="w-[132px] sm:w-[148px] -mr-6 -rotate-[8deg] rounded-[20px] p-1 bg-white shadow-2xl ring-1 ring-slate-900/10"
                      >
                        <img
                          src={telecallerScreen2}
                          alt="Telecaller App Automatic Dialer"
                          className="w-full aspect-[9/18] object-cover object-top rounded-[16px]"
                        />
                      </motion.div>

                      <motion.div
                        animate={{ y: [0, 7, 0] }}
                        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                        className="relative z-20 w-[144px] sm:w-[162px] rotate-[6deg] rounded-[24px] p-[5px] bg-slate-950 shadow-2xl ring-1 ring-slate-700"
                      >
                        <img
                          src={telecallerScreen1}
                          alt="Telecaller App Dashboard"
                          className="w-full aspect-[9/18] object-cover object-top rounded-[19px]"
                        />
                      </motion.div>
                    </motion.div>
                  )}

                  {slide.type === "studio" && (
                    <motion.div
                      key="studio"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4 }}
                      className="relative z-10 w-full max-w-md"
                    >
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                        className="relative rounded-2xl overflow-hidden bg-slate-900 p-1.5 shadow-2xl border border-white/60"
                      >
                        <div className="relative aspect-[16/10] rounded-xl overflow-hidden">
                          <img
                            src={slide.image}
                            alt="4K Video & Photo Studio"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-mono font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            REC · 4K 60FPS
                          </div>
                          {/* Animated Studio Audio Equalizer Bars */}
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                            <div className="flex items-end gap-1 h-5">
                              {[12, 20, 10, 18, 14, 20, 9].map((h, i) => (
                                <motion.span
                                  key={i}
                                  animate={{ height: [6, h, 8] }}
                                  transition={{
                                    duration: 0.9 + i * 0.1,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                  }}
                                  className="w-1 rounded-full bg-emerald-400"
                                />
                              ))}
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] font-bold">
                              Kolkata Studio
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}

                  {slide.type === "web" && (
                    <motion.div
                      key="web"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.4 }}
                      className="relative z-10 w-full max-w-md"
                    >
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
                        className="rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
                      >
                        <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 bg-white px-2.5 py-0.5 rounded-md border border-slate-200">
                            yourbusiness.in
                          </span>
                          <span className="text-[10px] font-mono font-bold text-emerald-600">
                            0.8s ⚡
                          </span>
                        </div>
                        <div className="aspect-[16/9] overflow-hidden bg-slate-900 relative">
                          <img
                            src={slide.image}
                            alt="Modern Responsive Website"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </motion.div>
                    </motion.div>
                  )}

                  {slide.type === "growth" && (
                    <motion.div
                      key="growth"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.4 }}
                      className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                            Monthly Client Growth
                          </div>
                          <div className="text-2xl font-extrabold text-slate-900">
                            4.2x Ad Return
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                          +182% Orders
                        </span>
                      </div>

                      {/* Animated Rising Bars */}
                      <div className="flex items-end justify-between gap-2.5 h-32 pt-2">
                        {[
                          { label: "M1", pct: 32 },
                          { label: "M2", pct: 48 },
                          { label: "M3", pct: 62 },
                          { label: "M4", pct: 78 },
                          { label: "M5", pct: 90 },
                          { label: "M6", pct: 100 },
                        ].map((bar, i) => (
                          <div key={bar.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: `${bar.pct}%` }}
                              transition={{ duration: 0.65, delay: i * 0.08, ease: "easeOut" }}
                              className={`w-full rounded-t-lg ${
                                i === 5
                                  ? "bg-gradient-to-t from-indigo-600 to-violet-500"
                                  : "bg-indigo-200/90"
                              }`}
                            />
                            <span className="text-[10px] font-mono font-bold text-slate-500">
                              {bar.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Clean Separated Bottom Showcase Info Bar */}
              <div className="p-5 sm:p-6 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${slide.accent} text-white flex items-center justify-center shadow-md shrink-0`}
                  >
                    <SlideIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600">
                        {slide.badge}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {slide.statValue} {slide.statLabel}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5 truncate">
                      {slide.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{slide.subtitle}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateService?.(slide.slug)}
                  className="px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom Quick Assurance Row under showcase */}
            <div className="mt-4 px-2 flex flex-wrap items-center justify-center sm:justify-between gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                Reply within 12 hours
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                100% Ownership Yours
              </span>
            </div>
          </motion.div>
        </div>

        {/* TRUSTED CLIENT PARTNERS MARQUEE STRIP */}
        <div className="mt-14 pt-8 border-t border-slate-200/80">
          <div className="text-center text-xs font-semibold uppercase tracking-widest text-slate-400 mb-5">
            Trusted by Growing Businesses &amp; Brands Across India
          </div>
          <div className="relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
            <div className="animate-marquee flex items-center gap-4">
              {[...CLIENT_BRANDS, ...CLIENT_BRANDS].map((brand, i) => (
                <div
                  key={i}
                  className="px-5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm font-bold text-slate-700 whitespace-nowrap"
                >
                  {brand}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
