import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Sparkles,
  Users,
  Video,
  CheckCircle2,
  MapPin,
  Clock,
  HeartHandshake,
  Layers,
  Target,
  ExternalLink,
  Briefcase,
  Phone,
  Camera,
} from "lucide-react";
import { proposalData } from "../data/proposalData";
import { FALLBACK_TEAM_MEMBERS } from "../data/teamFallback";

const IMPACT_STATS = [
  { value: "50+", label: "Happy Brands & Founders" },
  { value: "9+", label: "Digital & Studio Services" },
  { value: "48 Hrs", label: "In-House Video Turnaround" },
  { value: "5.0 ★", label: "Average Client Rating" },
];

const CORE_VALUES = [
  {
    icon: HeartHandshake,
    title: "Simple, Honest Communication",
    desc: "No confusing tech jargon or hidden fees. We explain everything in plain language and share clear weekly updates on WhatsApp and calls.",
    accent: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: Layers,
    title: "Everything Under One Roof",
    desc: "Your website, mobile app, Instagram reels, Google Ads, and 4K studio shoots are all handled by one connected team — so everything matches.",
    accent: "bg-violet-50 text-violet-600",
  },
  {
    icon: Clock,
    title: "Fast, Dependable Delivery",
    desc: "Because we film, edit, design, and build in-house at our Kolkata office, we don't wait on outside vendors and always hit agreed timelines.",
    accent: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Target,
    title: "Focused on Real Growth",
    desc: "Pretty designs aren't enough. Every website, app, video, and ad we create is designed to bring you real phone calls, leads, and paying customers.",
    accent: "bg-amber-50 text-amber-600",
  },
];

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// Full class strings so Tailwind keeps them in the build.
const TEAM_GRID_COLS = {
  1: "grid-cols-1 max-w-sm mx-auto",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
  6: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
};

function TeamMemberCard({ member, index }) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [member.photo]);
  const showImage = Boolean(member.photo) && !imgFailed;
  const posX = Math.max(0, Math.min(100, Number(member.photo_pos_x ?? member.photoPosX ?? 50)));
  const posY = Math.max(0, Math.min(100, Number(member.photo_pos_y ?? member.photoPosY ?? 50)));
  const zoom = Math.max(100, Math.min(250, Number(member.photo_zoom ?? member.photoZoom ?? 100)));

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.25) }}
      className="group rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-xl hover:shadow-indigo-900/5 transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Portrait Container */}
      <div className="relative aspect-[4/4.2] bg-gradient-to-br from-indigo-50 via-slate-100 to-violet-50 overflow-hidden">
        {showImage ? (
          <div className="w-full h-full group-hover:scale-[1.04] transition-transform duration-500">
            <img
              src={member.photo}
              alt={`${member.name} — ${member.role}`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              style={{
                objectPosition: `${posX}% ${posY}%`,
                transform: zoom !== 100 ? `scale(${zoom / 100})` : undefined,
                transformOrigin: `${posX}% ${posY}%`,
              }}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-indigo-600">
            <div className="w-20 h-20 rounded-full bg-white border border-indigo-200 shadow-xs flex items-center justify-center text-2xl font-extrabold">
              {getInitials(member.name)}
            </div>
            <span className="text-xs font-medium text-slate-500">{member.department || "Core Team"}</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          {member.department && (
            <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-slate-200/80 text-[11px] font-bold text-slate-800 shadow-2xs truncate">
              {member.department}
            </span>
          )}
          {member.experience && (
            <span className="px-2.5 py-1 rounded-full bg-indigo-600/95 text-[11px] font-semibold text-white shadow-2xs shrink-0 inline-flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              {member.experience}
            </span>
          )}
        </div>
      </div>

      {/* Member Details */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold text-slate-900 leading-snug group-hover:text-indigo-700 transition-colors">
              {member.name}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-indigo-600 mt-0.5">
              {member.role}
            </p>
          </div>
          {member.linkedin_url && (
            <a
              href={member.linkedin_url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${member.name} on LinkedIn`}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-indigo-600 text-slate-600 hover:text-white flex items-center justify-center transition-colors shrink-0"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
          )}
        </div>

        {member.bio && (
          <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
            {member.bio}
          </p>
        )}
      </div>
    </motion.article>
  );
}

export default function AboutPage({
  teamMembers = [],
  teamLayout,
  onNavigateHome,
  onNavigateContact,
  onOpenOnboarding,
}) {
  const { company } = proposalData;
  const [selectedDept, setSelectedDept] = useState("All");
  const [showAllTeam, setShowAllTeam] = useState(false);

  // Admin-controlled grid: rows = 0 means "show everyone".
  const teamRows = Math.max(0, Math.min(50, Number(teamLayout?.rows) || 0));
  const teamPerRow = Math.max(1, Math.min(6, Number(teamLayout?.per_row) || 4));
  const teamGridCols = TEAM_GRID_COLS[teamPerRow] || TEAM_GRID_COLS[4];

  const activeTeam = useMemo(() => {
    const source = Array.isArray(teamMembers) && teamMembers.length > 0 ? teamMembers : FALLBACK_TEAM_MEMBERS;
    return source
      .filter((m) => m && m.active !== false)
      .sort((a, b) => (a.sort_order ?? a.sortOrder ?? 100) - (b.sort_order ?? b.sortOrder ?? 100));
  }, [teamMembers]);

  const departments = useMemo(() => {
    const set = new Set();
    activeTeam.forEach((m) => {
      if (m.department && m.department.trim()) set.add(m.department.trim());
    });
    return ["All", ...Array.from(set)];
  }, [activeTeam]);

  const filteredTeam = useMemo(() => {
    if (selectedDept === "All") return activeTeam;
    return activeTeam.filter((m) => (m.department || "").trim() === selectedDept);
  }, [activeTeam, selectedDept]);

  const teamLimit = teamRows > 0 ? teamRows * teamPerRow : Infinity;
  const visibleTeam = showAllTeam ? filteredTeam : filteredTeam.slice(0, teamLimit);
  const hiddenTeamCount = filteredTeam.length - visibleTeam.length;

  return (
    <div className="bg-white text-slate-900">
      {/* HERO SECTION */}
      <section className="relative pt-28 sm:pt-32 pb-16 lg:pb-20 hero-mesh border-b border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-6">
            <button
              type="button"
              onClick={() => onNavigateHome?.("")}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">About Us</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-5"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
                <Sparkles className="w-3.5 h-3.5" />
                ABOUT ASPIRING MEDIA SOLUTIONS
              </span>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                One Friendly Kolkata Team for Your{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Website, Apps, Ads &amp; 4K Studio.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                We started Aspiring Media Solutions with one simple goal: to make growing a business online stress-free. Instead of juggling separate freelancers for your logo, website, mobile app, social media reels, and Google ads, you get one dedicated team working together under one roof in Kolkata.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenOnboarding?.("General Consultation")}
                  className="px-6 py-3.5 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateContact?.()}
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 hover:border-indigo-300 text-slate-800 hover:text-indigo-700 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-indigo-600" />
                  <span>Contact Our Team</span>
                </button>
              </div>
            </motion.div>

            {/* Right Stats Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-900/5 p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">Built for Growing Businesses</div>
                    <div className="text-xs text-slate-500">Clinics, coaching centers, retail brands &amp; companies</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {IMPACT_STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl bg-slate-50 border border-slate-100 p-4 text-left"
                    >
                      <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 tracking-tight">
                        {stat.value}
                      </div>
                      <div className="text-xs font-semibold text-slate-600 mt-1 leading-snug">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-4 flex items-start gap-3">
                  <Video className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong className="text-slate-900">Our own 4K Video Studio in Rajdanga, Kolkata</strong> lets our clients shoot a full month of reels and product videos in a single 3-hour visit.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* OUR STORY & MISSION */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="rounded-3xl bg-slate-50 border border-slate-200/80 p-7 sm:p-9 space-y-4"
            >
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-indigo-700">
                OUR MISSION
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Help Local &amp; Growing Brands Look World-Class Online.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Great businesses often lose customers simply because their website looks outdated, their Instagram is quiet, or nobody can find them on Google. We fix all of that with clear plans, clean design, high-quality video, and honest pricing.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-slate-700">
                {[
                  "Clear step-by-step plans with zero confusing jargon",
                  "Direct access to the designers, editors & developers doing your work",
                  "Monthly reports showing real leads, calls, and growth",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.06 }}
              className="rounded-3xl bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/70 border border-indigo-200/70 p-7 sm:p-9 space-y-4"
            >
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-indigo-200 text-xs font-bold text-indigo-700">
                WHO WE WORK WITH
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Trusted by Founders, Doctors, Educators &amp; Brands.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Whether you are launching a brand-new venture or scaling an established company, we tailor our work to your exact industry and budget.
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                {[
                  "Education & Coaching",
                  "Doctors & Clinics",
                  "Manufacturing & B2B",
                  "Retail & E-Commerce",
                  "Restaurants & Cafes",
                  "Real Estate & Builders",
                  "Startups & Apps",
                  "Creators & Coaches",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* MEET OUR TEAM SECTION */}
      <section id="team" className="py-16 lg:py-24 bg-slate-50/80 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
                <Users className="w-3.5 h-3.5" />
                MEET OUR TEAM
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                The People Behind Your Growth.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Get to know the strategists, designers, video directors, developers, and marketers who bring your brand to life every day.
              </p>
            </div>

            {/* Department Filter Pills */}
            {departments.length > 2 && (
              <div className="flex flex-wrap gap-2">
                {departments.map((dept) => {
                  const isSelected = selectedDept === dept;
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => {
                        setSelectedDept(dept);
                        setShowAllTeam(false);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                      }`}
                    >
                      {dept}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className={`grid ${teamGridCols} gap-6`}>
            {visibleTeam.map((member, idx) => (
              <TeamMemberCard key={member.id || `${member.name}-${idx}`} member={member} index={idx} />
            ))}
          </div>

          {(hiddenTeamCount > 0 || (showAllTeam && filteredTeam.length > teamLimit)) && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllTeam((v) => !v)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-all cursor-pointer shadow-xs"
              >
                {showAllTeam ? "Show fewer" : `View all team members (+${hiddenTeamCount})`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
              HOW WE WORK
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              What Makes Working With Us Different.
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Four simple promises we keep on every single project.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <motion.div
                  key={val.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05 }}
                  className="rounded-3xl bg-slate-50/70 border border-slate-200/80 p-6 space-y-3.5 hover:bg-white hover:border-indigo-200 hover:shadow-md transition-all"
                >
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${val.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{val.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{val.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* VISIT OUR KOLKATA STUDIO & OFFICE */}
      <section className="pb-16 lg:pb-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 border border-slate-200 p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xs">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100/80 text-indigo-700 text-xs font-bold">
                <Camera className="w-3.5 h-3.5" />
                KOLKATA OFFICE &amp; IN-HOUSE 4K STUDIO
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Drop By for a Coffee or a Quick Studio Tour.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Prefer meeting face-to-face? Visit our workspace and 4K video studio in Rajdanga, Kolkata. Meet the team, see our studio lights and cameras in action, and plan your next campaign together.
              </p>
              <div className="flex items-start gap-2.5 text-sm font-medium text-slate-800 pt-1">
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
                <span>{company.address}</span>
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateContact?.()}
                  className="px-6 py-3 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Book a Visit / Contact Us</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={company.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 text-slate-800 hover:text-indigo-700 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>Open Google Maps</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                <iframe
                  title="Aspiring Media Solutions Office Map"
                  src={company.mapEmbedUrl}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
